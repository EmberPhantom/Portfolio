import { useId } from 'react';
import {
  TOPOLOGY_EDGES,
  TOPOLOGY_NODES,
  TOPOLOGY_VIEWBOX,
  getEdgePath,
  type TopologyNode,
  type TopologyNodeId,
} from '@/lib/topology';

interface LabelPlacement {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  sublabelY: number;
}

export const NODE_LABEL_PLACEMENTS: Record<TopologyNodeId, LabelPlacement> = {
  voice: { x: 88, y: 214, anchor: 'middle', sublabelY: 229 },
  agents: { x: 245, y: 46, anchor: 'middle', sublabelY: 61 },
  backend: { x: 244, y: 262, anchor: 'end', sublabelY: 277 },
  sandbox: { x: 430, y: 74, anchor: 'middle', sublabelY: 89 },
  hardware: { x: 396, y: 352, anchor: 'middle', sublabelY: 367 },
};

export interface SignalFallbackSvgProps {
  className?: string;
  'aria-hidden'?: boolean;
}

const NODE_MAP: Record<TopologyNodeId, TopologyNode> = Object.fromEntries(
  TOPOLOGY_NODES.map((node) => [node.id, node]),
) as Record<TopologyNodeId, TopologyNode>;

const GRID_X = [60, 120, 180, 240, 300, 360, 420, 460];
const GRID_Y = [50, 100, 150, 200, 250, 300, 350];

export function SignalFallbackSvg({
  className,
  'aria-hidden': ariaHidden,
}: SignalFallbackSvgProps) {
  const titleId = useId();
  const descId = useId();
  const { width, height } = TOPOLOGY_VIEWBOX;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaHidden ? undefined : 'img'}
      aria-hidden={ariaHidden || undefined}
      aria-labelledby={ariaHidden ? undefined : `${titleId} ${descId}`}
      className={className}
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      {!ariaHidden && (
        <>
          <title id={titleId}>RELAY system architecture signal topology</title>
          <desc id={descId}>
            Interactive architecture map linking five domains: 01 Voice (OBI / VoicePixel), 02
            Agents (Orchestration), 03 Backend (APIs / Real-Time), 04 Sandbox (SkillSentry / Audit),
            and 05 Platform (HealthX / Monorepo).
          </desc>
        </>
      )}

      {/* Architectural hairline cross-grid */}
      <g stroke="var(--border-subtle)" strokeWidth="1" opacity="0.5">
        {GRID_X.map((gx) => (
          <line key={`vx-${gx}`} x1={gx} y1={18} x2={gx} y2={height - 18} strokeOpacity="0.4" />
        ))}
        {GRID_Y.map((gy) => (
          <line key={`hy-${gy}`} x1={18} y1={gy} x2={width - 18} y2={gy} strokeOpacity="0.4" />
        ))}
      </g>

      {/* Precision grid intersection ticks */}
      <g fill="var(--border-strong)" opacity="0.65">
        {GRID_X.map((gx) =>
          GRID_Y.map((gy) => (
            <rect key={`pt-${gx}-${gy}`} x={gx - 1} y={gy - 1} width="2" height="2" />
          )),
        )}
      </g>

      {/* Corner registration brackets */}
      <g stroke="var(--border-strong)" strokeWidth="1" strokeLinecap="square">
        <path d="M 14 28 L 14 14 L 28 14" />
        <path d={`M ${width - 28} 14 L ${width - 14} 14 L ${width - 14} 28`} />
        <path d={`M 14 ${height - 28} L 14 ${height - 14} L 28 ${height - 14}`} />
        <path
          d={`M ${width - 28} ${height - 14} L ${width - 14} ${height - 14} L ${width - 14} ${height - 28}`}
        />
      </g>

      {/* Signal traces (quadratic Bezier edges) */}
      <g strokeLinecap="round">
        {TOPOLOGY_EDGES.map((edge) => {
          const from = NODE_MAP[edge.from];
          const to = NODE_MAP[edge.to];
          const path = getEdgePath(from, to, edge.curveOffset);
          const isPrimary = edge.id === 'voice-agents' || edge.id === 'voice-backend';

          return (
            <path
              key={edge.id}
              d={path}
              stroke={isPrimary ? 'var(--signal-amber-border)' : 'var(--border-strong)'}
              strokeWidth={isPrimary ? '1.35' : '1.15'}
              strokeOpacity={isPrimary ? '0.95' : '0.85'}
            />
          );
        })}
      </g>

      {/* Precision node markers & labels */}
      {TOPOLOGY_NODES.map((node) => {
        const placement = NODE_LABEL_PLACEMENTS[node.id];
        const isSquareMarker = node.id === 'backend' || node.id === 'sandbox';
        const isAnchorNode = node.id === 'voice';

        return (
          <g key={node.id}>
            {/* Subtle outer frame */}
            {isSquareMarker ? (
              <rect
                x={node.x - 13}
                y={node.y - 13}
                width="26"
                height="26"
                rx="2"
                fill="var(--bg-surface)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
            ) : (
              <circle
                cx={node.x}
                cy={node.y}
                r="13"
                fill="var(--bg-surface)"
                stroke={isAnchorNode ? 'var(--signal-amber-border)' : 'var(--border-strong)'}
                strokeWidth="1"
              />
            )}

            {/* Inner crisp core */}
            {isSquareMarker ? (
              <rect
                x={node.x - 3.5}
                y={node.y - 3.5}
                width="7"
                height="7"
                fill="var(--ink-primary)"
              />
            ) : (
              <circle
                cx={node.x}
                cy={node.y}
                r="3.5"
                fill={isAnchorNode ? 'var(--signal-amber)' : 'var(--ink-primary)'}
              />
            )}

            {/* Index + Label */}
            <text
              x={placement.x}
              y={placement.y}
              textAnchor={placement.anchor}
              fill="var(--ink-primary)"
              fontSize="12"
              fontWeight="500"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              <tspan
                fill={isAnchorNode ? 'var(--signal-amber)' : 'var(--ink-muted)'}
                fontSize="10.5"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {node.index}{' '}
              </tspan>
              {node.label}
            </text>

            {/* Sublabel */}
            <text
              x={placement.x}
              y={placement.sublabelY}
              textAnchor={placement.anchor}
              fill="var(--ink-muted)"
              fontSize="10.5"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {node.sublabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
