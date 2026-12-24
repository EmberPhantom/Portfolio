'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ProjectCategory } from '@/data/projects';
import {
  TOPOLOGY_EDGES,
  TOPOLOGY_NODES,
  TOPOLOGY_VIEWBOX,
  getControlPoint,
  getQuadraticPoint,
  type TopologyNode,
  type TopologyNodeId,
} from '@/lib/topology';
import { NODE_LABEL_PLACEMENTS, SignalFallbackSvg } from './SignalFallbackSvg';

export interface SignalTopologyProps {
  onSelectCategory?: (category: ProjectCategory) => void;
  className?: string;
}

interface Palette {
  bgSurface: string;
  borderSubtle: string;
  borderStrong: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  signalAmber: string;
  signalAmberBorder: string;
  fontSans: string;
  fontMono: string;
}

interface SignalPacket {
  edgeIndex: number;
  progress: number;
  speed: number;
}

const NODE_MAP: Record<TopologyNodeId, TopologyNode> = Object.fromEntries(
  TOPOLOGY_NODES.map((node) => [node.id, node]),
) as Record<TopologyNodeId, TopologyNode>;

const GRID_X = [60, 120, 180, 240, 300, 360, 420, 460];
const GRID_Y = [50, 100, 150, 200, 250, 300, 350];

const DEFAULT_READOUT = 'Select a node to filter systems';

function resolveFont(styles: CSSStyleDeclaration, primaryVar: string, fallbackVar: string, fallbackStack: string): string {
  const primary = styles.getPropertyValue(primaryVar).trim();
  if (primary && !primary.includes('var(')) {
    return `${primary}, ${fallbackStack}`;
  }
  const secondary = styles.getPropertyValue(fallbackVar).trim();
  if (secondary && !secondary.includes('var(')) {
    return `${secondary}, ${fallbackStack}`;
  }
  return fallbackStack;
}

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();

  return {
    bgSurface: read('--bg-surface'),
    borderSubtle: read('--border-subtle'),
    borderStrong: read('--border-strong'),
    inkPrimary: read('--ink-primary'),
    inkSecondary: read('--ink-secondary'),
    inkMuted: read('--ink-muted'),
    signalAmber: read('--signal-amber'),
    signalAmberBorder: read('--signal-amber-border'),
    fontSans: resolveFont(
      styles,
      '--font-instrument-sans',
      '--font-sans',
      'ui-sans-serif, system-ui, sans-serif',
    ),
    fontMono: resolveFont(
      styles,
      '--font-ibm-plex-mono',
      '--font-mono',
      'ui-monospace, SFMono-Regular, monospace',
    ),
  };
}

function lerp(current: number, target: number, factor: number): number {
  const next = current + (target - current) * factor;
  return Math.abs(next - target) < 0.002 ? target : next;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function SignalTopology({ onSelectCategory, className }: SignalTopologyProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hoveredNodeId, setHoveredNodeId] = useState<TopologyNodeId | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<TopologyNodeId | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const activeNodeId: TopologyNodeId | null = hoveredNodeId ?? focusedNodeId;
  const activeNode = activeNodeId ? NODE_MAP[activeNodeId] : null;

  const activeNodeIdRef = useRef<TopologyNodeId | null>(null);
  const reducedMotionRef = useRef(false);
  const inViewRef = useRef(true);
  const tabVisibleRef = useRef(true);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: TOPOLOGY_VIEWBOX.width,
    height: TOPOLOGY_VIEWBOX.height,
  });
  const paletteRef = useRef<Palette | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const packetsRef = useRef<SignalPacket[]>([
    { edgeIndex: 0, progress: 0.12, speed: 0.2 },
    { edgeIndex: 4, progress: 0.58, speed: 0.17 },
  ]);

  // Smooth interpolation weights
  const nodeAlphaRef = useRef<Record<TopologyNodeId, number>>({
    voice: 0,
    agents: 0,
    backend: 0,
    sandbox: 0,
    hardware: 0,
  });
  const edgeAlphaRef = useRef<Record<string, number>>(
    Object.fromEntries(TOPOLOGY_EDGES.map((edge) => [edge.id, 0])),
  );
  const dimFactorRef = useRef<number>(0);

  const drawFrame = useCallback((showPackets: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = paletteRef.current ?? readPalette();
    paletteRef.current = palette;

    const { width, height } = sizeRef.current;
    const scaleX = width / TOPOLOGY_VIEWBOX.width;
    const scaleY = height / TOPOLOGY_VIEWBOX.height;
    const scale = Math.min(scaleX, scaleY);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const dpr = canvas.width / Math.max(width, 1);
    ctx.scale(dpr, dpr);

    // Base fill covering fallback SVG seamlessly
    ctx.fillStyle = palette.bgSurface;
    ctx.fillRect(0, 0, width, height);

    // Coordinate transform to viewBox (520x400)
    const offsetX = (width - TOPOLOGY_VIEWBOX.width * scale) / 2;
    const offsetY = (height - TOPOLOGY_VIEWBOX.height * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    const vbW = TOPOLOGY_VIEWBOX.width;
    const vbH = TOPOLOGY_VIEWBOX.height;

    // Hairline architectural cross-grid
    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    for (const gx of GRID_X) {
      ctx.moveTo(gx, 18);
      ctx.lineTo(gx, vbH - 18);
    }
    for (const gy of GRID_Y) {
      ctx.moveTo(18, gy);
      ctx.lineTo(vbW - 18, gy);
    }
    ctx.stroke();

    // Grid intersection ticks
    ctx.fillStyle = palette.borderStrong;
    ctx.globalAlpha = 0.65;
    for (const gx of GRID_X) {
      for (const gy of GRID_Y) {
        ctx.fillRect(gx - 1, gy - 1, 2, 2);
      }
    }

    // Corner registration brackets
    ctx.strokeStyle = palette.borderStrong;
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(14, 28);
    ctx.lineTo(14, 14);
    ctx.lineTo(28, 14);

    ctx.moveTo(vbW - 28, 14);
    ctx.lineTo(vbW - 14, 14);
    ctx.lineTo(vbW - 14, 28);

    ctx.moveTo(14, vbH - 28);
    ctx.lineTo(14, vbH - 14);
    ctx.lineTo(28, vbH - 14);

    ctx.moveTo(vbW - 28, vbH - 14);
    ctx.lineTo(vbW - 14, vbH - 14);
    ctx.lineTo(vbW - 14, vbH - 28);
    ctx.stroke();

    const dimFactor = dimFactorRef.current;

    // Quadratic edges
    ctx.lineCap = 'round';
    for (const edge of TOPOLOGY_EDGES) {
      const from = NODE_MAP[edge.from];
      const to = NODE_MAP[edge.to];
      const control = getControlPoint(from, to, edge.curveOffset);
      const emphasis = edgeAlphaRef.current[edge.id] ?? 0;
      const isIdlePrimary = edge.id === 'voice-agents' || edge.id === 'voice-backend';

      // Base trace
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(control.x, control.y, to.x, to.y);
      ctx.strokeStyle = isIdlePrimary ? palette.signalAmberBorder : palette.borderStrong;
      ctx.lineWidth = isIdlePrimary ? 1.3 : 1.15;
      ctx.globalAlpha = Math.max(0.2, 0.9 - dimFactor * 0.62);
      ctx.stroke();

      // Active highlighted overlay trace
      if (emphasis > 0.01) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(control.x, control.y, to.x, to.y);
        ctx.strokeStyle = palette.signalAmber;
        ctx.lineWidth = 1.65;
        ctx.globalAlpha = emphasis * 0.95;
        ctx.stroke();
      }
    }

    // Two calm traveling amber signal packets
    if (showPackets) {
      for (const packet of packetsRef.current) {
        const edge = TOPOLOGY_EDGES[packet.edgeIndex];
        if (!edge) continue;
        const from = NODE_MAP[edge.from];
        const to = NODE_MAP[edge.to];
        const edgeEmphasis = edgeAlphaRef.current[edge.id] ?? 0;

        // Subtle tail of 4 discrete ticks
        const tailSteps = 4;
        for (let i = tailSteps; i >= 1; i--) {
          const tailT = packet.progress - i * 0.022;
          if (tailT < 0 || tailT > 1) continue;
          const pt = getQuadraticPoint(from, to, edge.curveOffset, tailT);
          const fade = (1 - i / (tailSteps + 1)) * 0.55;
          ctx.fillStyle = palette.signalAmber;
          ctx.globalAlpha = fade * Math.max(0.35, 1 - dimFactor * 0.55 + edgeEmphasis * 0.45);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp packet head
        const head = getQuadraticPoint(from, to, edge.curveOffset, packet.progress);
        const edgeFade = Math.sin(packet.progress * Math.PI);
        ctx.fillStyle = palette.signalAmber;
        ctx.globalAlpha = Math.max(0.25, edgeFade) * (1 - dimFactor * 0.5 + edgeEmphasis * 0.5);
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Precision node markers & labels
    const activeId = activeNodeIdRef.current;
    for (const node of TOPOLOGY_NODES) {
      const emphasis = nodeAlphaRef.current[node.id] ?? 0;
      const isConnected =
        activeId === null ||
        node.id === activeId ||
        TOPOLOGY_EDGES.some(
          (edge) =>
            (edge.from === activeId && edge.to === node.id) ||
            (edge.to === activeId && edge.from === node.id),
        );
      const isSquare = node.id === 'backend' || node.id === 'sandbox';
      const isAnchor = node.id === 'voice';
      const baseAlpha = isConnected ? 1 : 0.42;
      const nodeOpacity = lerp(1, baseAlpha, dimFactor);

      ctx.globalAlpha = nodeOpacity;

      // Outer crisp ring / square frame
      if (isSquare) {
        drawRoundedRect(ctx, node.x - 13, node.y - 13, 26, 26, 2);
      } else {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 13, 0, Math.PI * 2);
      }
      ctx.fillStyle = palette.bgSurface;
      ctx.fill();
      ctx.lineWidth = emphasis > 0.25 ? 1.5 : 1;
      ctx.strokeStyle =
        emphasis > 0.15
          ? palette.signalAmber
          : isAnchor
            ? palette.signalAmberBorder
            : palette.borderStrong;
      ctx.stroke();

      // Inner precision crosshair ring when active
      if (emphasis > 0.05) {
        ctx.save();
        ctx.globalAlpha = emphasis * 0.55;
        ctx.strokeStyle = palette.signalAmberBorder;
        ctx.lineWidth = 1;
        if (isSquare) {
          drawRoundedRect(ctx, node.x - 18, node.y - 18, 36, 36, 2);
        } else {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Inner marker core
      ctx.fillStyle =
        emphasis > 0.15 || (isAnchor && dimFactor < 0.3)
          ? palette.signalAmber
          : palette.inkPrimary;
      if (isSquare) {
        ctx.fillRect(node.x - 3.5, node.y - 3.5, 7, 7);
      } else {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Labels in guaranteed open quadrants
      const placement = NODE_LABEL_PLACEMENTS[node.id];
      const indexText = `${node.index} `;
      const labelText = node.label;

      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';

      ctx.font = `400 10.5px ${palette.fontMono}`;
      const indexWidth = ctx.measureText(indexText).width;
      ctx.font = `500 12px ${palette.fontSans}`;
      const labelWidth = ctx.measureText(labelText).width;
      const totalWidth = indexWidth + labelWidth;

      let startX = placement.x;
      if (placement.anchor === 'middle') {
        startX = placement.x - totalWidth / 2;
      } else if (placement.anchor === 'end') {
        startX = placement.x - totalWidth;
      }

      ctx.font = `400 10.5px ${palette.fontMono}`;
      ctx.fillStyle = emphasis > 0.2 || (isAnchor && dimFactor < 0.3) ? palette.signalAmber : palette.inkMuted;
      ctx.fillText(indexText, startX, placement.y);

      ctx.font = `500 12px ${palette.fontSans}`;
      ctx.fillStyle = palette.inkPrimary;
      ctx.fillText(labelText, startX + indexWidth, placement.y);

      ctx.textAlign =
        placement.anchor === 'middle'
          ? 'center'
          : placement.anchor === 'end'
            ? 'right'
            : 'left';
      ctx.font = `400 10.5px ${palette.fontMono}`;
      ctx.fillStyle = emphasis > 0.35 ? palette.inkSecondary : palette.inkMuted;
      ctx.fillText(node.sublabel, placement.x, placement.sublabelY);
    }

    ctx.restore();
  }, []);

  const syncWeightsInstant = useCallback((activeId: TopologyNodeId | null) => {
    dimFactorRef.current = activeId ? 1 : 0;
    for (const node of TOPOLOGY_NODES) {
      nodeAlphaRef.current[node.id] = node.id === activeId ? 1 : 0;
    }
    for (const edge of TOPOLOGY_EDGES) {
      const incident = activeId !== null && (edge.from === activeId || edge.to === activeId);
      edgeAlphaRef.current[edge.id] = incident ? 1 : 0;
    }
  }, []);

  const resizeCanvas = useCallback(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const rect = stage.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    sizeRef.current = { width, height };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    drawFrame(!reducedMotionRef.current);
  }, [drawFrame]);

  // Keep active node ref synchronized & trigger instant static redraw when reduced motion is active
  useEffect(() => {
    activeNodeIdRef.current = activeNodeId;
    if (reducedMotionRef.current) {
      syncWeightsInstant(activeNodeId);
      drawFrame(false);
    }
  }, [activeNodeId, drawFrame, syncWeightsInstant]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    paletteRef.current = readPalette();
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = motionQuery.matches;

    const stopLoop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimeRef.current = null;
    };

    const tick = (now: number) => {
      if (reducedMotionRef.current || !inViewRef.current || !tabVisibleRef.current) {
        stopLoop();
        return;
      }

      const prev = lastTimeRef.current ?? now;
      const dt = Math.min((now - prev) / 1000, 0.05);
      lastTimeRef.current = now;

      const activeId = activeNodeIdRef.current;
      const smooth = Math.min(1, dt * 10);

      dimFactorRef.current = lerp(dimFactorRef.current, activeId ? 1 : 0, smooth);

      for (const node of TOPOLOGY_NODES) {
        const target = node.id === activeId ? 1 : 0;
        nodeAlphaRef.current[node.id] = lerp(nodeAlphaRef.current[node.id], target, smooth);
      }

      for (const edge of TOPOLOGY_EDGES) {
        const incident = activeId !== null && (edge.from === activeId || edge.to === activeId);
        edgeAlphaRef.current[edge.id] = lerp(
          edgeAlphaRef.current[edge.id],
          incident ? 1 : 0,
          smooth,
        );
      }

      // Advance the 2 calm signal packets
      for (const packet of packetsRef.current) {
        packet.progress += packet.speed * dt;
        if (packet.progress >= 1) {
          packet.progress -= 1;
          packet.edgeIndex = (packet.edgeIndex + 1) % TOPOLOGY_EDGES.length;
        }
      }

      drawFrame(true);
      rafRef.current = requestAnimationFrame(tick);
    };

    const startLoopIfAllowed = () => {
      if (reducedMotionRef.current) {
        stopLoop();
        syncWeightsInstant(activeNodeIdRef.current);
        drawFrame(false);
        return;
      }
      if (inViewRef.current && tabVisibleRef.current && rafRef.current === null) {
        lastTimeRef.current = null;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    resizeCanvas();
    setCanvasReady(true);

    // Re-draw once fonts finish loading so crisp sans/mono metrics apply
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        paletteRef.current = readPalette();
        drawFrame(!reducedMotionRef.current);
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(stage);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inViewRef.current = entry ? entry.isIntersecting : true;
        if (inViewRef.current) {
          startLoopIfAllowed();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(stage);

    const handleVisibilityChange = () => {
      tabVisibleRef.current = !document.hidden;
      if (tabVisibleRef.current) {
        startLoopIfAllowed();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      startLoopIfAllowed();
    };
    motionQuery.addEventListener('change', handleMotionChange);

    startLoopIfAllowed();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [drawFrame, resizeCanvas, syncWeightsInstant]);

  const handleSelectNode = useCallback(
    (node: TopologyNode) => {
      onSelectCategory?.(node.category);
      const target = document.getElementById('systems');
      if (target) {
        target.scrollIntoView({
          behavior: reducedMotionRef.current ? 'auto' : 'smooth',
        });
      } else {
        window.location.hash = 'systems';
      }
    },
    [onSelectCategory],
  );

  return (
    <div
      className={[
        'w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[2px] relative overflow-hidden',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Diagram stage with exact 520:400 aspect ratio for zero CLS */}
      <div ref={stageRef} className="relative w-full aspect-[520/400]">
        <SignalFallbackSvg className="w-full h-full block" aria-hidden={canvasReady} />

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={[
            'absolute inset-0 w-full h-full block pointer-events-none transition-opacity duration-200',
            canvasReady ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        />

        {/* Accessible keyboard-focusable node hit targets */}
        <div className="absolute inset-0" role="group" aria-label="Interactive architecture nodes">
          {TOPOLOGY_NODES.map((node) => {
            const leftPct = (node.x / TOPOLOGY_VIEWBOX.width) * 100;
            const topPct = (node.y / TOPOLOGY_VIEWBOX.height) * 100;

            return (
              <button
                key={node.id}
                type="button"
                aria-label={`${node.index} ${node.label} (${node.sublabel}): ${node.readout} Filter selected systems.`}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId((prev) => (prev === node.id ? null : prev))}
                onFocus={() => setFocusedNodeId(node.id)}
                onBlur={() => setFocusedNodeId((prev) => (prev === node.id ? null : prev))}
                onClick={() => handleSelectNode(node)}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-[15%] h-[19%] min-w-[44px] min-h-[44px] rounded-[2px] bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal-amber)] focus-visible:outline-offset-2"
              />
            );
          })}
        </div>
      </div>

      {/* Precision readout bar */}
      <div className="border-t border-[var(--border-subtle)] px-3 py-2 flex items-center justify-between gap-2 text-[12px] bg-[var(--bg-surface)] min-h-[36px]">
        <span
          className="text-[var(--ink-secondary)] truncate"
          aria-live="polite"
        >
          {activeNode ? (
            <>
              <span className="font-mono text-[var(--signal-amber)] mr-1.5">
                {activeNode.index}
              </span>
              <span>{activeNode.readout}</span>
            </>
          ) : (
            DEFAULT_READOUT
          )}
        </span>
        <span className="font-mono text-[11px] text-[var(--ink-muted)] shrink-0">
          Interactive map
        </span>
      </div>
    </div>
  );
}
