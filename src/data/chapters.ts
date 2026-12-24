import type { ProjectSlug } from './projects';

export type MorphShape =
  | 'portrait'
  | 'voice-mic'
  | 'firewall-shield'
  | 'vr-pavilion'
  | 'telemetry-sweep'
  | 'health-helix'
  | 'system-stack'
  | 'portrait-close';

export interface ChapterProjectRef {
  title: string;
  slug?: ProjectSlug;
  tag?: string;
  note?: string;
  href?: string;
  tone?: 'paper' | 'ink';
  confidential?: boolean;
}

export interface ChapterStop {
  id: string;
  stopYear: string;
  stopShort: string;
  stopName: string;
  kind: 'intro' | 'chapter' | 'contact';
  morph: MorphShape;
  polarity: 'dark' | 'light';
  plinthTitle: string;
  /* Left column */
  years?: string;
  role?: string;
  lead?: string;
  about?: string;
  work?: string;
  note?: string;
  team?: string;
  /* Right column */
  didLabel?: string;
  did?: string[];
  projectsLabel?: string;
  projects?: ChapterProjectRef[];
  stack?: string;
}

export const CHAPTERS: ChapterStop[] = [
  {
    id: 'intro',
    stopYear: 'Intro',
    stopShort: 'Intro',
    stopName: 'Pranay Chandra',
    kind: 'intro',
    morph: 'portrait',
    polarity: 'dark',
    plinthTitle: 'PRANAY CHANDRA',
    lead: 'AI Engineer, Backend Engineer & Founder.',
    note: 'I build intelligent products and reliable backend systems, from voice agent orchestration and real-time infrastructure to local AI security tooling.',
  },
  {
    id: 'ansertech',
    stopYear: '2025 to Now',
    stopShort: '25+',
    stopName: 'AnserTech',
    kind: 'chapter',
    morph: 'voice-mic',
    polarity: 'light',
    plinthTitle: 'ANSERTECH',
    years: '2025 to Now',
    role: 'Founder & CTO / AnserTech',
    about: 'Leading technical architecture and product engineering for AI-powered business automation.',
    work: 'Building OBI, a voice agent orchestrator designed to automate customer calls, appointment booking, and operational workflows across multi-tenant business setups.',
    didLabel: 'Focus',
    did: [
      'Real-time voice and WebSocket communication systems',
      'Multi-tenant backend architecture and business isolation',
      'AI agent orchestration, caller memory, and tool calling',
      'Booking automation and calendar workflow integrations',
    ],
    projectsLabel: 'Systems',
    projects: [
      {
        title: 'OBI',
        slug: 'obi',
        tag: 'case',
        note: 'voice agent orchestrator (active build)',
        tone: 'paper',
      },
      {
        title: 'AnserTech Platform',
        slug: 'ansertech-platform',
        tag: 'case',
        note: 'multi-tenant backend & real-time streams',
        tone: 'ink',
      },
    ],
    stack: 'Python, Django, DRF, FastAPI, PostgreSQL, Redis, WebSockets, Docker',
  },
  {
    id: 'skillsentry',
    stopYear: '2026',
    stopShort: 'Sec',
    stopName: 'SkillSentry',
    kind: 'chapter',
    morph: 'firewall-shield',
    polarity: 'dark',
    plinthTitle: 'SKILLSENTRY',
    years: '2026',
    role: 'Creator / Open-Source Security Tool',
    about: 'Audit AI agent skills before you install them. Locally, in a sandbox, with evidence.',
    work: 'Recognized as Runner-Up at MLH Hacktoberfest × AI for Vizag and published on PyPI as skill-sentry-cli v2.1.1 (MIT).',
    didLabel: 'How it defends',
    did: [
      'Validates SKILL.md manifests and flags typosquats',
      'Runs entrypoints inside an offline Docker sandbox with DNS/HTTP sinkhole',
      'Plants decoy credentials to prove outbound exfiltration attempts',
      'Pairs local LLM review with deterministic checks the model cannot override',
    ],
    projectsLabel: 'Artifact',
    projects: [
      {
        title: 'SkillSentry',
        slug: 'skill-sentry',
        tag: 'case',
        note: 'pipx install skill-sentry-cli (PyPI v2.1.1)',
        tone: 'ink',
      },
    ],
    stack: 'Python 3.11+, Docker, TypeScript, Shell, C, Local LLM, CodeQL',
  },
  {
    id: 'cymatic',
    stopYear: '2026',
    stopShort: 'SIH',
    stopName: 'Cymatic',
    kind: 'chapter',
    morph: 'vr-pavilion',
    polarity: 'dark',
    plinthTitle: 'CYMATIC',
    years: '2026',
    role: 'Smart India Hackathon 2026 / Team Moon Phoenix',
    about: 'No-code AI simulation builder turning prompts into structured 3D environments and VR walkthroughs.',
    work: 'Built for problem reference SIH26219: Smart Automation, uniting a Next.js builder, FastAPI control plane, LLM Router, Unity render server, and Kotlin Android VR client.',
    didLabel: 'Pipeline',
    did: [
      'Structured simulation_spec contract across Python/Pydantic and TypeScript',
      'FastAPI control plane with async worker and LLM provider router',
      'PostgreSQL, Redis, and MinIO object storage via Docker Compose',
      'Unity C# / ShaderLab render server streaming to Android VR',
    ],
    projectsLabel: 'Build',
    projects: [
      {
        title: 'Cymatic',
        slug: 'cymatic',
        tag: 'case',
        note: 'SIH26219 monorepo (prototype)',
        tone: 'paper',
      },
    ],
    stack: 'Python, FastAPI, Next.js, Unity (C#), Kotlin, PostgreSQL, Redis, MinIO',
  },
  {
    id: 'nextent',
    stopYear: 'Jun to Sep 26',
    stopShort: 'NE',
    stopName: 'NextENT',
    kind: 'chapter',
    morph: 'telemetry-sweep',
    polarity: 'light',
    plinthTitle: 'NEXTENT',
    years: 'Jun to Sep 26',
    role: 'Engineering Intern / NextENT',
    about: 'Worked on NanoPanda, an internal product involving endpoint telemetry and AI/ML-assisted threat scoring.',
    work: 'Gained hands-on exposure to system-level event ingestion, security-oriented data pipelines, and analyzing endpoint activity for suspicious behavior.',
    didLabel: 'Scope (high-level)',
    did: [
      'Endpoint telemetry and system event ingestion',
      'Security-oriented data processing pipelines',
      'AI/ML-assisted threat scoring workflows',
    ],
    projectsLabel: 'Boundary',
    projects: [
      {
        title: 'NanoPanda',
        tag: 'confidential',
        note: 'internal product, no public internals disclosed',
        confidential: true,
      },
    ],
  },
  {
    id: 'happypay',
    stopYear: 'Mar to May 26',
    stopShort: 'HP',
    stopName: 'HappyPay',
    kind: 'chapter',
    morph: 'health-helix',
    polarity: 'light',
    plinthTitle: 'HAPPYPAY',
    years: 'Mar to May 26',
    role: 'Engineering Intern / HappyPay',
    about: 'Built the entire backend and frontend of HealthX, an AI-focused diet and health application.',
    work: 'Owned full-stack delivery from database schemas and API architecture through cross-platform Flutter client state management and containerized setup.',
    didLabel: 'Ownership',
    did: [
      'Designed and built the Node.js, Express, and TypeScript backend API',
      'Modeled MongoDB persistence and Redis caching layers',
      'Built the Flutter mobile and web application with Provider',
      'Set up Docker Compose, Nginx configuration, Jest, and Flutter tests',
    ],
    projectsLabel: 'Shipped',
    projects: [
      {
        title: 'HealthX',
        slug: 'healthx',
        tag: 'case',
        note: 'full backend + frontend monorepo',
        tone: 'paper',
      },
    ],
    stack: 'Flutter, Dart, TypeScript, Node.js, Express, MongoDB, Redis, Docker',
  },
  {
    id: 'stack',
    stopYear: 'Stack',
    stopShort: 'Stack',
    stopName: 'Core Stack',
    kind: 'chapter',
    morph: 'system-stack',
    polarity: 'dark',
    plinthTitle: 'CORE STACK',
    years: 'Stack',
    role: 'Core Engineering Capabilities',
    about: 'Focused across AI orchestration, backend systems, real-time APIs, and production deployment.',
    work: 'Every layer connects, from user interfaces and mobile clients down through agent pipelines, WebSocket backends, and containerized infrastructure.',
    didLabel: 'Used in real projects',
    did: [
      'Python, TypeScript, JavaScript, Dart, Shell',
      'Django, DRF, FastAPI, Node.js, Express, WebSockets, Celery',
      'Next.js, React, Flutter, PostgreSQL, MongoDB, Redis, MinIO',
      'Docker, Linux, GitHub Actions CI, CodeQL, PyPI packaging',
    ],
    projectsLabel: 'AI & Agents',
    projects: [
      {
        title: 'Voice AI & tool calling',
        note: 'real-time conversational orchestration',
      },
      {
        title: 'Sandboxed LLM auditing',
        note: 'deterministic ground-truth checks + local models',
      },
    ],
    stack: 'Exploring: RAG pipelines, Nginx, Traefik, distributed concurrency',
  },
  {
    id: 'contact',
    stopYear: 'Contact',
    stopShort: 'End',
    stopName: "Let's talk",
    kind: 'contact',
    morph: 'portrait-close',
    polarity: 'dark',
    plinthTitle: 'PRANAYCHANDRA751@GMAIL.COM',
    years: 'Contact',
    lead: 'Good engineering is more than shipping features.',
    note: 'Open to AI engineering roles, Python/Django backend work, early-stage product teams, and technical collaborations.',
  },
];
