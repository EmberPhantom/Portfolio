import { useId } from 'react';
import type { ProjectSlug } from '@/data/projects';
import { cn } from '@/lib/utils';

type NodeAccent = 'default' | 'amber' | 'dashed';

interface NodeProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  title2?: string;
  sub?: string;
  index?: string;
  accent?: NodeAccent;
  compact: boolean;
  topBar?: boolean;
  rows?: ReadonlyArray<{ label: string; color?: string }>;
}

interface ArrowProps {
  d: string;
  active?: boolean;
  dashed?: boolean;
  label?: string;
  lx?: number;
  ly?: number;
  markerAmber: string;
  markerMuted: string;
  compact: boolean;
}

interface SchematicMeta {
  code: string;
  title: string;
  description: string;
  footer: string;
}

const SCHEMATIC_META: Record<ProjectSlug, SchematicMeta> = {
  obi: {
    code: 'SYS-01 / OBI',
    title: 'OBI voice and messaging orchestration architecture',
    description:
      'Caller, Web, and WhatsApp channels stream into VoicePixel, which feeds the Agent Orchestrator with memory and tool calls, branching to BookPixel calendar scheduling, Business APIs, and the planned InsightPixel module.',
    footer: 'Ingress → Real-time voice stream → Orchestrator → Branching tool targets',
  },
  'skill-sentry': {
    code: 'SYS-02 / SKILL-SENTRY',
    title: 'Skill Sentry isolated verification pipeline',
    description:
      'A Skill Folder passes through SKILL.md and typosquat checks before executing inside an isolated Docker sandbox with no internet access. Activity flows through a DNS/HTTP sinkhole with decoy credentials and a local LLM review to produce a SAFE, SUSPICIOUS, MALICIOUS, or UNSCANNED verdict.',
    footer: 'Static check → No-egress sandbox & sinkhole + offline LLM review → Verdict',
  },
  cymatic: {
    code: 'SYS-03 / CYMATIC',
    title: 'Cymatic simulation generation and VR rendering pipeline',
    description:
      'Prompt and Builder UI in Next.js submits requests to the FastAPI control plane using simulation_spec, dispatching to an LLM Router and Background Worker backed by PostgreSQL, Redis, and MinIO, feeding a Unity Render Server that streams to the Android VR Client.',
    footer: 'Control plane spec → LLM & async worker → Stores → Unity VR pipeline',
  },
  'ansertech-platform': {
    code: 'SYS-04 / ANSERTECH',
    title: 'AnserTech multi-tenant platform architecture',
    description:
      'Client applications connect through an API and WebSocket layer built with Django/DRF and FastAPI, gated by a Tenant Isolation Guard before accessing PostgreSQL, Redis, task workers, and external integrations.',
    footer: 'API & WebSocket ingress → Tenant isolation boundary → Data & workers',
  },
  healthx: {
    code: 'SYS-05 / HEALTHX',
    title: 'HealthX mobile, API, and data architecture',
    description:
      'Flutter mobile and web clients using Provider communicate with a Node.js, Express, and TypeScript API, passing through an Auth and Service Layer to MongoDB primary storage and Redis cache, deployed behind Nginx with Docker Compose.',
    footer: 'Flutter client → Express/TS services → MongoDB & Redis → Nginx/Compose',
  },
};

function SchematicNode({
  x,
  y,
  w,
  h,
  title,
  title2,
  sub,
  index,
  accent = 'default',
  compact,
  topBar = false,
  rows,
}: NodeProps) {
  const isAmber = accent === 'amber';
  const isDashed = accent === 'dashed';

  const fill = isAmber
    ? 'var(--signal-amber-bg)'
    : isDashed
      ? 'var(--bg-canvas)'
      : 'var(--bg-elevated)';
  const stroke = isAmber
    ? 'var(--signal-amber)'
    : 'var(--border-strong)';
  const strokeWidth = isAmber ? 1.25 : 1;

  const cx = x + w / 2;

  const hasSub = Boolean(sub);
  const hasTitle2 = Boolean(title2);

  let titleY = y + h / 2 + 4;
  let title2Y = y + h / 2 + 10;
  let subY = y + h / 2 + 20;

  if (rows && rows.length > 0) {
    titleY = y + (compact ? 22 : 26);
  } else if (hasTitle2 && hasSub) {
    titleY = y + h / 2 - 12;
    title2Y = y + h / 2 + 4;
    subY = y + h / 2 + 20;
  } else if (hasTitle2 && !hasSub) {
    titleY = y + h / 2 - 4;
    title2Y = y + h / 2 + 12;
  } else if (!hasTitle2 && hasSub) {
    titleY = y + h / 2 - 4;
    subY = y + h / 2 + 13;
  }

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={2}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={isDashed ? '4 3' : undefined}
      />
      {(isAmber || topBar) && (
        <line
          x1={x}
          y1={y + 0.5}
          x2={x + w}
          y2={y + 0.5}
          stroke="var(--signal-amber)"
          strokeWidth={2}
        />
      )}
      {index && !compact && (
        <text
          x={x + 8}
          y={y + 13}
          fontFamily="var(--font-mono)"
          fontSize={8.5}
          fill={isAmber ? 'var(--signal-amber)' : 'var(--ink-muted)'}
        >
          {index}
        </text>
      )}
      <text
        x={cx}
        y={titleY}
        textAnchor="middle"
        fontFamily="var(--font-sans)"
        fontSize={compact ? 12.5 : 12}
        fontWeight={500}
        fill={isDashed ? 'var(--ink-secondary)' : 'var(--ink-primary)'}
      >
        {title}
      </text>
      {title2 && (
        <text
          x={cx}
          y={title2Y}
          textAnchor="middle"
          fontFamily="var(--font-sans)"
          fontSize={compact ? 12.5 : 12}
          fontWeight={500}
          fill={isDashed ? 'var(--ink-secondary)' : 'var(--ink-primary)'}
        >
          {title2}
        </text>
      )}
      {sub && !rows && (
        <text
          x={cx}
          y={subY}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize={9.5}
          fill={isAmber ? 'var(--ink-secondary)' : 'var(--ink-muted)'}
        >
          {sub}
        </text>
      )}
      {rows && rows.length > 0 && (
        <>
          <line
            x1={x + 14}
            y1={titleY + 10}
            x2={x + w - 14}
            y2={titleY + 10}
            stroke="var(--border-subtle)"
            strokeWidth={1}
          />
          {rows.map((row, i) => (
            <text
              key={row.label}
              x={cx}
              y={titleY + 26 + i * 17}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize={9.5}
              fill={row.color ?? 'var(--ink-secondary)'}
            >
              {row.label}
            </text>
          ))}
        </>
      )}
    </g>
  );
}

function SchematicArrow({
  d,
  active = false,
  dashed = false,
  label,
  lx,
  ly,
  markerAmber,
  markerMuted,
  compact,
}: ArrowProps) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={active ? 'var(--signal-amber)' : 'var(--border-strong)'}
        strokeWidth={active ? 1.5 : 1.15}
        strokeDasharray={dashed ? '4 3' : undefined}
        strokeLinejoin="round"
        markerEnd={`url(#${active ? markerAmber : markerMuted})`}
      />
      {label && !compact && lx !== undefined && ly !== undefined && (
        <text
          x={lx}
          y={ly}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize={8.5}
          fill={active ? 'var(--signal-amber)' : 'var(--ink-muted)'}
        >
          {label}
        </text>
      )}
    </g>
  );
}

function renderDiagram(
  slug: ProjectSlug,
  compact: boolean,
  markerAmber: string,
  markerMuted: string,
) {
  const arrowCommon = { markerAmber, markerMuted, compact };

  switch (slug) {
    case 'obi':
      return (
        <>
          <SchematicArrow
            d="M178 146 H208"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M370 146 H402"
            active
            label="msg"
            lx={386}
            ly={138}
            {...arrowCommon}
          />
          <SchematicArrow
            d="M588 146 H612 V84 H636"
            active
            {...arrowCommon}
          />
          <SchematicArrow d="M588 146 H636" {...arrowCommon} />
          <SchematicArrow
            d="M588 146 H612 V208 H636"
            dashed
            {...arrowCommon}
          />

          <SchematicNode
            x={28}
            y={108}
            w={150}
            h={76}
            index="01"
            title="Caller / Web"
            title2="WhatsApp"
            sub="ingress channels"
            compact={compact}
          />
          <SchematicNode
            x={212}
            y={108}
            w={158}
            h={76}
            index="02"
            title="VoicePixel"
            sub="Real-Time Stream"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={406}
            y={100}
            w={182}
            h={92}
            index="03"
            title="Agent Orchestrator"
            sub="Memory + Tool Calls"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={640}
            y={56}
            w={172}
            h={56}
            title="BookPixel"
            sub="Calendar Scheduling"
            topBar
            compact={compact}
          />
          <SchematicNode
            x={640}
            y={118}
            w={172}
            h={56}
            title="Business APIs"
            sub="CRM & Webhooks"
            compact={compact}
          />
          <SchematicNode
            x={640}
            y={180}
            w={172}
            h={56}
            title="InsightPixel"
            sub="Planned Module"
            accent="dashed"
            compact={compact}
          />
        </>
      );

    case 'skill-sentry':
      return (
        <>
          <path
            d="M302 52 H648 V142 H456 V198 H302 Z"
            fill="var(--bg-canvas)"
            fillOpacity={0.65}
            stroke="var(--border-strong)"
            strokeWidth={1}
            strokeDasharray="4 3"
          />
          {!compact && (
            <text
              x={312}
              y={65}
              fontFamily="var(--font-mono)"
              fontSize={8.5}
              fill="var(--ink-muted)"
            >
              NO-EGRESS BOUNDARY
            </text>
          )}

          <SchematicArrow d="M130 146 H150" active {...arrowCommon} />
          <SchematicArrow d="M286 146 H308" active {...arrowCommon} />
          <SchematicArrow
            d="M446 146 H460 V100 H470"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M446 146 H460 V192 H470"
            {...arrowCommon}
          />
          <SchematicArrow
            d="M638 100 H652 V146 H662"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M638 192 H652 V146 H662"
            {...arrowCommon}
          />

          <SchematicNode
            x={28}
            y={108}
            w={102}
            h={76}
            index="01"
            title="Skill"
            title2="Folder"
            compact={compact}
          />
          <SchematicNode
            x={154}
            y={108}
            w={132}
            h={76}
            index="02"
            title="SKILL.md +"
            title2="Typosquat Check"
            compact={compact}
          />
          <SchematicNode
            x={312}
            y={108}
            w={134}
            h={76}
            index="03"
            title="Isolated Docker"
            title2="Sandbox"
            sub="No Internet"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={474}
            y={68}
            w={164}
            h={64}
            title="DNS/HTTP Sinkhole"
            sub="+ Decoy Creds"
            topBar
            compact={compact}
          />
          <SchematicNode
            x={474}
            y={160}
            w={164}
            h={64}
            title="Local LLM Review"
            sub="Trace Analysis"
            compact={compact}
          />
          <SchematicNode
            x={666}
            y={88}
            w={146}
            h={118}
            title="Verdict"
            topBar
            compact={compact}
            rows={[
              { label: 'SAFE', color: 'var(--status-shipped)' },
              { label: 'SUSPICIOUS', color: 'var(--signal-amber)' },
              { label: 'MALICIOUS', color: 'var(--status-confidential)' },
              { label: 'UNSCANNED', color: 'var(--ink-muted)' },
            ]}
          />
        </>
      );

    case 'cymatic':
      return (
        <>
          <SchematicArrow d="M150 146 H172" active {...arrowCommon} />
          <SchematicArrow
            d="M322 146 H338 V100 H350"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M322 146 H338 V192 H350"
            {...arrowCommon}
          />
          <SchematicArrow
            d="M486 100 H502 V146 H514"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M486 192 H502 V146 H514"
            {...arrowCommon}
          />
          <SchematicArrow
            d="M654 146 H668 V99 H676"
            active
            {...arrowCommon}
          />
          <SchematicArrow d="M746 130 V158" active {...arrowCommon} />

          <SchematicNode
            x={28}
            y={104}
            w={122}
            h={84}
            index="01"
            title="Prompt /"
            title2="Builder UI"
            sub="Next.js"
            compact={compact}
          />
          <SchematicNode
            x={176}
            y={104}
            w={146}
            h={84}
            index="02"
            title="FastAPI"
            title2="Control Plane"
            sub="simulation_spec"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={354}
            y={68}
            w={132}
            h={64}
            title="LLM Router"
            sub="spec synthesis"
            topBar
            compact={compact}
          />
          <SchematicNode
            x={354}
            y={160}
            w={132}
            h={64}
            title="Background"
            title2="Worker"
            compact={compact}
          />
          <SchematicNode
            x={518}
            y={94}
            w={136}
            h={104}
            index="04"
            title="Data Layer"
            compact={compact}
            rows={[
              { label: 'PostgreSQL' },
              { label: 'Redis' },
              { label: 'MinIO' },
            ]}
          />
          <SchematicNode
            x={680}
            y={68}
            w={132}
            h={62}
            title="Unity Render"
            title2="Server"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={680}
            y={162}
            w={132}
            h={62}
            title="Android VR"
            title2="Client"
            topBar
            compact={compact}
          />
        </>
      );

    case 'ansertech-platform':
      return (
        <>
          <SchematicArrow
            d="M144 146 H168"
            active
            label="WS"
            lx={156}
            ly={138}
            {...arrowCommon}
          />
          <SchematicArrow
            d="M324 146 H348"
            active
            label="ctx"
            lx={336}
            ly={138}
            {...arrowCommon}
          />
          <SchematicArrow
            d="M494 146 H518"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M660 146 H684"
            label="sync"
            lx={672}
            ly={138}
            {...arrowCommon}
          />

          <SchematicNode
            x={28}
            y={106}
            w={116}
            h={80}
            index="01"
            title="Client Apps"
            sub="web & mobile"
            compact={compact}
          />
          <SchematicNode
            x={172}
            y={100}
            w={152}
            h={92}
            index="02"
            title="API & WebSocket"
            title2="Layer"
            sub="Django/DRF, FastAPI"
            compact={compact}
          />
          <SchematicNode
            x={352}
            y={96}
            w={142}
            h={100}
            index="03"
            title="Tenant Isolation"
            title2="Guard"
            sub="boundary check"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={522}
            y={92}
            w={138}
            h={108}
            index="04"
            title="Core Services"
            compact={compact}
            rows={[
              { label: 'PostgreSQL' },
              { label: 'Redis' },
              { label: 'Task Workers' },
            ]}
          />
          <SchematicNode
            x={688}
            y={106}
            w={124}
            h={80}
            index="05"
            title="External"
            title2="Integrations"
            sub="third-party APIs"
            compact={compact}
          />
        </>
      );

    case 'healthx':
      return (
        <>
          <SchematicArrow
            d="M156 146 H180"
            active
            label="REST"
            lx={168}
            ly={138}
            {...arrowCommon}
          />
          <SchematicArrow d="M318 146 H342" active {...arrowCommon} />
          <SchematicArrow
            d="M478 146 H494 V100 H506"
            active
            {...arrowCommon}
          />
          <SchematicArrow
            d="M478 146 H494 V192 H506"
            {...arrowCommon}
          />
          <SchematicArrow
            d="M642 100 H658 V146 H670"
            dashed
            {...arrowCommon}
          />
          <SchematicArrow
            d="M642 192 H658 V146 H670"
            dashed
            {...arrowCommon}
          />

          <SchematicNode
            x={28}
            y={104}
            w={128}
            h={84}
            index="01"
            title="Flutter"
            title2="Mobile / Web"
            sub="Provider"
            compact={compact}
          />
          <SchematicNode
            x={184}
            y={104}
            w={134}
            h={84}
            index="02"
            title="Node.js /"
            title2="Express / TS"
            sub="API layer"
            compact={compact}
          />
          <SchematicNode
            x={346}
            y={104}
            w={132}
            h={84}
            index="03"
            title="Auth &"
            title2="Service Layer"
            sub="guards & domain"
            accent="amber"
            compact={compact}
          />
          <SchematicNode
            x={510}
            y={68}
            w={132}
            h={64}
            title="MongoDB"
            sub="Primary"
            topBar
            compact={compact}
          />
          <SchematicNode
            x={510}
            y={160}
            w={132}
            h={64}
            title="Redis"
            sub="Cache"
            compact={compact}
          />
          <SchematicNode
            x={674}
            y={104}
            w={138}
            h={84}
            index="05"
            title="Nginx /"
            title2="Docker Compose"
            sub="proxy & deploy"
            compact={compact}
          />
        </>
      );
  }
}

export interface ArchitectureSvgProps {
  slug: ProjectSlug;
  compact?: boolean;
  className?: string;
}

export function ArchitectureSvg({
  slug,
  compact = false,
  className,
}: ArchitectureSvgProps) {
  const rawId = useId().replace(/:/g, '');
  const gridId = `grid-${rawId}`;
  const markerAmber = `arrow-amber-${rawId}`;
  const markerMuted = `arrow-muted-${rawId}`;
  const titleId = `title-${rawId}`;
  const descId = `desc-${rawId}`;
  const meta = SCHEMATIC_META[slug];

  return (
    <svg
      viewBox="0 0 840 280"
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className={cn('block h-auto w-full', className)}
    >
      <title id={titleId}>{meta.title}</title>
      <desc id={descId}>{meta.description}</desc>

      <defs>
        <pattern
          id={gridId}
          width={28}
          height={28}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M28 0 H0 V28"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth={0.5}
            strokeOpacity={0.35}
          />
        </pattern>
        <marker
          id={markerAmber}
          viewBox="0 0 8 8"
          refX={7}
          refY={4}
          markerWidth={6}
          markerHeight={6}
          orient="auto"
        >
          <path d="M1 1 L7 4 L1 7 Z" fill="var(--signal-amber)" />
        </marker>
        <marker
          id={markerMuted}
          viewBox="0 0 8 8"
          refX={7}
          refY={4}
          markerWidth={6}
          markerHeight={6}
          orient="auto"
        >
          <path d="M1 1 L7 4 L1 7 Z" fill="var(--border-strong)" />
        </marker>
      </defs>

      {/* Surface & hairline drafting grid */}
      <rect
        x={0.5}
        y={0.5}
        width={839}
        height={279}
        fill="var(--bg-surface)"
        stroke="var(--border-subtle)"
        strokeWidth={1}
      />
      <rect
        x={1}
        y={1}
        width={838}
        height={278}
        fill={`url(#${gridId})`}
      />

      {/* Corner registration ticks */}
      <g stroke="var(--border-strong)" strokeWidth={1} fill="none">
        <path d="M10 18 V10 H18" />
        <path d="M822 10 H830 V18" />
        <path d="M10 262 V270 H18" />
        <path d="M822 270 H830 V262" />
      </g>

      {/* Header bar (hidden in compact mode) */}
      {!compact && (
        <g>
          <text
            x={28}
            y={28}
            fontFamily="var(--font-mono)"
            fontSize={9.5}
            fill="var(--ink-muted)"
          >
            {meta.code}
          </text>
          <line
            x1={666}
            y1={24.5}
            x2={686}
            y2={24.5}
            stroke="var(--signal-amber)"
            strokeWidth={1.5}
          />
          <text
            x={692}
            y={28}
            fontFamily="var(--font-mono)"
            fontSize={9}
            fill="var(--ink-muted)"
          >
            PRIMARY SIGNAL PATH
          </text>
          <line
            x1={28}
            y1={38}
            x2={812}
            y2={38}
            stroke="var(--border-subtle)"
            strokeWidth={1}
          />
        </g>
      )}

      {/* Diagram body */}
      <g transform={compact ? 'translate(0 -6)' : undefined}>
        {renderDiagram(slug, compact, markerAmber, markerMuted)}
      </g>

      {/* Footer line (hidden in compact mode) */}
      {!compact && (
        <g>
          <line
            x1={28}
            y1={248}
            x2={812}
            y2={248}
            stroke="var(--border-subtle)"
            strokeWidth={1}
          />
          <text
            x={28}
            y={264}
            fontFamily="var(--font-mono)"
            fontSize={9}
            fill="var(--ink-muted)"
          >
            {meta.footer}
          </text>
          <text
            x={812}
            y={264}
            textAnchor="end"
            fontFamily="var(--font-mono)"
            fontSize={8.5}
            fill="var(--ink-muted)"
          >
            SCHEMATIC / NOT TO SCALE
          </text>
        </g>
      )}
    </svg>
  );
}
