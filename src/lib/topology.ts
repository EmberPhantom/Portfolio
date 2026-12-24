import type { ProjectCategory, ProjectSlug } from '../data/projects';

export type TopologyNodeId = 'voice' | 'agents' | 'backend' | 'sandbox' | 'hardware';

export interface TopologyNode {
  id: TopologyNodeId;
  index: string;
  label: string;
  sublabel: string;
  readout: string;
  category: ProjectCategory;
  targetSlug: ProjectSlug;
  x: number;
  y: number;
}

export interface TopologyEdge {
  id: string;
  from: TopologyNodeId;
  to: TopologyNodeId;
  curveOffset: number;
}

export interface TopologyPoint {
  x: number;
  y: number;
}

export const TOPOLOGY_VIEWBOX = { width: 520, height: 400 } as const;

export const TOPOLOGY_NODES: TopologyNode[] = [
  {
    id: 'voice',
    index: '01',
    label: 'Voice',
    sublabel: 'OBI / VoicePixel',
    readout: 'Real-time voice routing, agent call handling, and booking triggers.',
    category: 'ai-agents',
    targetSlug: 'obi',
    x: 96,
    y: 175,
  },
  {
    id: 'agents',
    index: '02',
    label: 'Agents',
    sublabel: 'Orchestration',
    readout: 'Structured agent workflows across OBI modules and simulation specs.',
    category: 'ai-agents',
    targetSlug: 'obi',
    x: 245,
    y: 86,
  },
  {
    id: 'backend',
    index: '03',
    label: 'Backend',
    sublabel: 'APIs / Real-Time',
    readout: 'Multi-tenant SaaS APIs, WebSocket streams, queues, and persistence.',
    category: 'backend-platforms',
    targetSlug: 'ansertech-platform',
    x: 260,
    y: 224,
  },
  {
    id: 'sandbox',
    index: '04',
    label: 'Sandbox',
    sublabel: 'SkillSentry / Audit',
    readout: 'Offline Docker isolation, sinkholed DNS, and deterministic verdicts.',
    category: 'security-hardware',
    targetSlug: 'skill-sentry',
    x: 424,
    y: 118,
  },
  {
    id: 'hardware',
    index: '05',
    label: 'Platform',
    sublabel: 'HealthX / Monorepo',
    readout: 'Full-stack mobile, API, caching, and deployment systems.',
    category: 'backend-platforms',
    targetSlug: 'healthx',
    x: 396,
    y: 316,
  },
];

export const TOPOLOGY_EDGES: TopologyEdge[] = [
  { id: 'voice-agents', from: 'voice', to: 'agents', curveOffset: -26 },
  { id: 'voice-backend', from: 'voice', to: 'backend', curveOffset: 24 },
  { id: 'agents-backend', from: 'agents', to: 'backend', curveOffset: 16 },
  { id: 'agents-sandbox', from: 'agents', to: 'sandbox', curveOffset: -20 },
  { id: 'backend-sandbox', from: 'backend', to: 'sandbox', curveOffset: 22 },
  { id: 'backend-hardware', from: 'backend', to: 'hardware', curveOffset: 26 },
];

export function getControlPoint(
  from: TopologyPoint,
  to: TopologyPoint,
  curveOffset: number,
): TopologyPoint {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);

  if (length === 0) {
    return { x: midX, y: midY };
  }

  const normalX = -dy / length;
  const normalY = dx / length;

  return {
    x: midX + normalX * curveOffset,
    y: midY + normalY * curveOffset,
  };
}

export function getQuadraticPoint(
  from: TopologyPoint,
  to: TopologyPoint,
  curveOffset: number,
  t: number,
): TopologyPoint {
  const control = getControlPoint(from, to, curveOffset);
  const inv = 1 - t;

  return {
    x: inv * inv * from.x + 2 * inv * t * control.x + t * t * to.x,
    y: inv * inv * from.y + 2 * inv * t * control.y + t * t * to.y,
  };
}

export function getEdgePath(
  from: TopologyPoint,
  to: TopologyPoint,
  curveOffset: number,
): string {
  const control = getControlPoint(from, to, curveOffset);

  return `M ${from.x.toFixed(2)} ${from.y.toFixed(2)} Q ${control.x.toFixed(2)} ${control.y.toFixed(2)} ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}
