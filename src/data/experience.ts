import type { ProjectSlug } from './projects';

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  domain: string;
  summary: string;
  highlights: string[];
  confidential?: boolean;
  projectRef?: {
    label: string;
    slug?: ProjectSlug;
    confidentialLabel?: string;
  };
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'ansertech',
    role: 'Founder & CTO',
    company: 'AnserTech',
    companyUrl: 'https://ansertech.com',
    period: 'Oct 2025 – Present',
    domain: 'AI Voice Agents / SaaS Infrastructure',
    summary:
      'Leading architecture and engineering for AnserTech, building OBI and its underlying multi-tenant backend platform.',
    highlights: [
      'Architecting OBI to orchestrate voice communication (VoicePixel) and appointment booking automation (BookPixel).',
      'Designing multi-tenant backend APIs, WebSocket streams, and containerized deployment workflows using Python, Django, DRF, FastAPI, PostgreSQL, and Redis.',
      'Scoping downstream modules (InsightPixel and Contexia AI) while maintaining private core platform infrastructure.',
    ],
    projectRef: {
      label: 'OBI',
      slug: 'obi',
    },
  },
  {
    id: 'nextent',
    role: 'Engineering Intern',
    company: 'NextENT',
    period: 'Jun 2026 – Sep 2026',
    domain: 'Security Telemetry / Data Pipelines',
    summary:
      'Contributed to confidential internal security engineering work centered on endpoint telemetry and event processing.',
    highlights: [
      'Worked on endpoint telemetry and event ingestion workflows.',
      'Supported security-oriented data pipelines processing structured event streams.',
      'Contributed to AI/ML-assisted threat scoring tasks within a confidential project scope.',
    ],
    confidential: true,
    projectRef: {
      label: 'NanoPanda',
      confidentialLabel: 'Confidential',
    },
  },
  {
    id: 'happypay',
    role: 'Engineering Intern',
    company: 'HappyPay',
    period: 'Mar 2026 – May 2026',
    domain: 'Fullstack Health Platform',
    summary:
      'Built HealthX end-to-end as a fullstack AI-focused diet and health platform across backend services and cross-platform client apps.',
    highlights: [
      'Built the entire backend in Node.js, Express, TypeScript, MongoDB, and Redis.',
      'Built the entire cross-platform frontend in Flutter and Dart using Provider for iOS, Android, and Web.',
      'Configured Docker Compose, Nginx, Jest tests, and Flutter tests for local development and verification.',
    ],
    projectRef: {
      label: 'HealthX',
      slug: 'healthx',
    },
  },
];
