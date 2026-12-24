import type { TopologyNodeId } from '../lib/topology';

export type ProjectSlug =
  | 'obi'
  | 'skill-sentry'
  | 'cymatic'
  | 'ansertech-platform'
  | 'healthx';

export type ProjectCategory =
  | 'ai-agents'
  | 'backend-platforms'
  | 'security-hardware';

export type ProjectStatus = 'active-build' | 'shipped-foundation' | 'prototype';

export type BadgeTone = ProjectStatus | 'planned' | 'confidential';

export interface ProjectModule {
  name: string;
  summary: string;
  status: ProjectStatus | 'planned';
}

export interface ProjectMonograph {
  slug: ProjectSlug;
  index: string;
  title: string;
  tagline: string;
  summary: string;
  category: ProjectCategory;
  categoryLabel: string;
  status: ProjectStatus;
  statusLabel: string;
  organization?: string;
  repoUrl?: string;
  liveUrl?: string;
  packageInfo?: {
    label: string;
    command: string;
    url: string;
  };
  eventRef?: string;
  recognition?: string;
  problem: string;
  built: string[];
  howItWorks: string[];
  stack: string[];
  scopeNote: string;
  modules?: ProjectModule[];
  featured?: boolean;
  topologyNodeId?: TopologyNodeId;
}

export const PROJECT_CATEGORIES: Array<{ id: 'all' | ProjectCategory; label: string }> = [
  { id: 'all', label: 'All Systems' },
  { id: 'ai-agents', label: 'AI & Agents' },
  { id: 'backend-platforms', label: 'Backend & Platforms' },
  { id: 'security-hardware', label: 'Security & Hardware' },
];

export const PROJECTS: ProjectMonograph[] = [
  {
    slug: 'obi',
    index: '01',
    title: 'OBI',
    tagline: 'Voice agent orchestrator for business communication and automation at AnserTech.',
    summary:
      'Coordinates AI voice agents, appointment booking workflows, and planned post-call intelligence modules inside a single business communication product.',
    category: 'ai-agents',
    categoryLabel: 'AI & Agents',
    status: 'active-build',
    statusLabel: 'Active Build',
    organization: 'AnserTech',
    liveUrl: 'https://ansertech.com',
    featured: true,
    topologyNodeId: 'voice',
    problem:
      'Small and growing teams often rely on fragmented tools to answer inbound calls, qualify inquiries, and schedule appointments. OBI brings voice handling and follow-up workflows under one orchestrated system.',
    built: [
      'Defined the modular orchestration architecture connecting voice handling, booking actions, and future insight pipelines.',
      'Built the active VoicePixel and BookPixel tracks to coordinate live voice communication with calendar and appointment automation.',
      'Scoped InsightPixel and Contexia AI as planned extensions so future analytics and campaign automation plug into shared event flows.',
    ],
    howItWorks: [
      'VoicePixel handles incoming and outgoing voice interactions as the primary communication and agent layer.',
      'Structured call intent and slot requests route into BookPixel to manage appointment scheduling and calendar updates.',
      'Planned modules (InsightPixel and Contexia AI) are designed to consume downstream call transcripts and business events once released.',
    ],
    stack: ['Python', 'FastAPI', 'Django', 'PostgreSQL', 'Redis', 'WebSockets', 'Docker'],
    scopeNote:
      'VoicePixel and BookPixel are currently in active build under AnserTech. InsightPixel and Contexia AI are planned modules and are not yet shipped.',
    modules: [
      {
        name: 'VoicePixel',
        summary: 'Voice communication and AI agent interaction layer.',
        status: 'active-build',
      },
      {
        name: 'BookPixel',
        summary: 'Appointment booking and calendar automation workflows.',
        status: 'active-build',
      },
      {
        name: 'InsightPixel',
        summary: 'Call transcripts and conversational insights.',
        status: 'planned',
      },
      {
        name: 'Contexia AI',
        summary: 'Marketing and ad automation direction connected to business workflows.',
        status: 'planned',
      },
    ],
  },
  {
    slug: 'skill-sentry',
    index: '02',
    title: 'SkillSentry',
    tagline: 'Local security auditing CLI for inspecting AI agent skills before installation.',
    summary:
      'Validates SKILL.md metadata, runs untrusted skills inside an offline Docker sandbox with sinkholed network access, and combines decoy credentials with deterministic checks.',
    category: 'security-hardware',
    categoryLabel: 'Security & Hardware',
    status: 'shipped-foundation',
    statusLabel: 'Shipped Foundation',
    repoUrl: 'https://github.com/EmberPhantom/SkillSentry',
    packageInfo: {
      label: 'PyPI: skill-sentry-cli v2.1.1',
      command: 'pipx install skill-sentry-cli',
      url: 'https://pypi.org/project/skill-sentry-cli/',
    },
    recognition: 'Runner-Up: MLH Hacktoberfest × AI for Vizag',
    featured: true,
    topologyNodeId: 'sandbox',
    problem:
      'Installing third-party AI agent skills often grants arbitrary script execution and file access with minimal visibility into what the skill attempts to read, modify, or exfiltrate.',
    built: [
      'Published MIT-licensed Python CLI (skill-sentry-cli v2.1.1) on PyPI with GitHub Actions CI and CodeQL analysis.',
      'Implemented SKILL.md validation along with typosquat flagging to catch suspicious package names and malformed manifests before execution.',
      'Built an offline Docker sandbox enforcing memory and time limits paired with a local DNS and HTTP sinkhole.',
      'Added a decoy credential "Poisoned Well" active defense mechanism and deterministic ground-truth checks that a local LLM cannot override.',
      'Structured final audit verdicts as SAFE, SUSPICIOUS, MALICIOUS, or UNSCANNED, citing exact file paths and line numbers.',
    ],
    howItWorks: [
      'Static inspection checks the skill manifest (SKILL.md), naming similarity for typosquats, and referenced scripts prior to launch.',
      'Dynamic execution runs inside a resource-bounded offline Docker container where outbound DNS and HTTP requests hit a local sinkhole.',
      'Decoy credentials ("Poisoned Well") monitor for credential harvesting or exfiltration attempts during sandboxed execution.',
      'Deterministic ground-truth rules evaluate findings first; the local LLM assists with explanation but cannot override hard security verdicts.',
    ],
    stack: [
      'Python 3.11+',
      'Docker',
      'TypeScript',
      'Shell',
      'C',
      'Local LLM',
      'GitHub Actions CI',
      'CodeQL',
    ],
    scopeNote:
      'MIT-licensed open-source CLI published on PyPI as skill-sentry-cli v2.1.1. Security verdicts are designed to reduce risk prior to installation rather than guarantee total safety against unknown threats.',
  },
  {
    slug: 'cymatic',
    index: '03',
    title: 'Cymatic',
    tagline: 'No-code AI simulation builder platform for real estate and heritage VR walkthroughs.',
    summary:
      'Monorepo platform combining a Next.js web studio, FastAPI backend, background worker, LLM router, Unity render/streaming server, and Android VR client around a shared simulation specification.',
    category: 'ai-agents',
    categoryLabel: 'AI & Agents',
    status: 'prototype',
    statusLabel: 'Prototype',
    repoUrl: 'https://github.com/EmberPhantom/Cymatic',
    eventRef: 'Smart India Hackathon 2026 / Team Moon Phoenix / SIH26219',
    featured: true,
    problem:
      'Producing interactive real estate and heritage VR walkthroughs typically requires specialized 3D tooling and manual scene scripting, limiting rapid iteration for non-technical teams.',
    built: [
      'Structured a multi-service monorepo spanning apps/web (Next.js), services/api (FastAPI), a background worker, and an LLM router.',
      'Defined a shared simulation_spec contract validated with Pydantic on the backend and mirrored in TypeScript for the frontend.',
      'Integrated Unity (C#, ShaderLab) render and streaming components with an Android VR client (Kotlin).',
      'Configured local service orchestration with PostgreSQL, Redis, MinIO, and Docker Compose.',
    ],
    howItWorks: [
      'Users author simulation inputs through the Next.js studio (apps/web), which calls the FastAPI service (services/api).',
      'An LLM router and background worker translate prompts and parameters into a typed simulation_spec stored via PostgreSQL, Redis, and MinIO.',
      'The Unity render/streaming server consumes the specification and delivers interactive walkthroughs to the Kotlin Android VR client.',
    ],
    stack: [
      'Next.js',
      'FastAPI',
      'Python',
      'TypeScript',
      'Pydantic',
      'Unity',
      'C#',
      'ShaderLab',
      'Kotlin',
      'PostgreSQL',
      'Redis',
      'MinIO',
      'Docker Compose',
    ],
    scopeNote:
      'Built as a hackathon prototype for Smart India Hackathon 2026 (Team Moon Phoenix / SIH26219). Kubernetes (k8s) deployment manifests are explicitly marked future/planned in the repository.',
  },
  {
    slug: 'ansertech-platform',
    index: '04',
    title: 'AnserTech Platform',
    tagline: 'Multi-tenant backend and real-time SaaS platform powering AnserTech products.',
    summary:
      'Provides tenant-isolated data layers, real-time WebSocket event streams, live application state, external integrations, and containerized deployment infrastructure.',
    category: 'backend-platforms',
    categoryLabel: 'Backend & Platforms',
    status: 'active-build',
    statusLabel: 'Active Build',
    organization: 'AnserTech',
    liveUrl: 'https://ansertech.com',
    topologyNodeId: 'backend',
    problem:
      'Multiple AI-driven communication modules need consistent tenant isolation, predictable APIs, low-friction external integrations, and live state updates across client dashboards.',
    built: [
      'Architected multi-tenant isolation boundaries across backend APIs and persistent storage.',
      'Implemented real-time WebSocket streams to push live call and workflow state updates to connected clients.',
      'Built REST and async service layers with Django, DRF, and FastAPI backed by PostgreSQL and Redis.',
      'Maintained Docker-based deployment configuration and external service integration boundaries.',
    ],
    howItWorks: [
      'Client applications communicate through authenticated, tenant-scoped REST APIs for CRUD and configuration workflows.',
      'Stateful events flow through Redis and WebSocket channels so active sessions and dashboards reflect live changes.',
      'External integrations are isolated behind service adapters to keep core domain logic independent of third-party providers.',
    ],
    stack: [
      'Python',
      'Django',
      'DRF',
      'FastAPI',
      'PostgreSQL',
      'Redis',
      'WebSockets',
      'Docker',
    ],
    scopeNote:
      'The platform codebase is maintained privately as part of AnserTech and is not publicly linked on GitHub.',
  },
  {
    slug: 'healthx',
    index: '05',
    title: 'HealthX',
    tagline: 'Fullstack AI-focused diet and health platform built end-to-end during the HappyPay internship.',
    summary:
      'Monorepo application with a Node.js, Express, TypeScript, MongoDB, and Redis backend paired with a cross-platform Flutter and Dart client for iOS, Android, and Web.',
    category: 'backend-platforms',
    categoryLabel: 'Backend & Platforms',
    status: 'shipped-foundation',
    statusLabel: 'Shipped Foundation',
    organization: 'HappyPay',
    repoUrl: 'https://github.com/EmberPhantom/HealthX',
    problem:
      'Delivering a cohesive diet and health tracking experience across mobile and web requires aligned API contracts, fast session/cache handling, and a single frontend codebase that targets multiple platforms.',
    built: [
      'Built the entire backend (/src) in Node.js, Express, and TypeScript with MongoDB persistence and Redis caching.',
      'Built the entire cross-platform frontend (/frontend) in Flutter and Dart using Provider for state management across iOS, Android, and Web.',
      'Containerized and configured services with Docker Compose and Nginx.',
      'Added automated test coverage across backend (Jest) and client (Flutter tests).',
    ],
    howItWorks: [
      'The Flutter client communicates with the Express TypeScript API using shared models managed via Provider state.',
      'MongoDB stores core user and diet/health records while Redis supports caching and transient backend state.',
      'Docker Compose and Nginx orchestrate the backend runtime, data stores, and reverse-proxy routing.',
    ],
    stack: [
      'Node.js',
      'Express',
      'TypeScript',
      'MongoDB',
      'Redis',
      'Flutter',
      'Dart',
      'Provider',
      'Docker Compose',
      'Nginx',
      'Jest',
    ],
    scopeNote:
      'Built solo end-to-end (entire backend and frontend) during the HappyPay engineering internship.',
  },
];

export function getProjectBySlug(slug: string): ProjectMonograph | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: ProjectSlug): {
  prev: ProjectMonograph;
  next: ProjectMonograph;
} {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const safeIndex = index === -1 ? 0 : index;
  const total = PROJECTS.length;

  return {
    prev: PROJECTS[(safeIndex - 1 + total) % total],
    next: PROJECTS[(safeIndex + 1) % total],
  };
}
