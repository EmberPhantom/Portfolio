export interface SkillCategory {
  id: string;
  category: string;
  used: string[];
  exploring: string[];
}

export const SKILLS: SkillCategory[] = [
  {
    id: 'languages',
    category: 'Languages',
    used: ['Python', 'TypeScript', 'JavaScript', 'Dart', 'C', 'C++', 'Shell'],
    exploring: ['C#', 'Kotlin'],
  },
  {
    id: 'backend-realtime',
    category: 'Backend & Real-Time',
    used: ['FastAPI', 'Django', 'DRF', 'Node.js', 'Express', 'WebSockets', 'Pydantic'],
    exploring: ['Event-driven worker topologies', 'Distributed rate limiting'],
  },
  {
    id: 'frontend-mobile',
    category: 'Frontend & Mobile',
    used: ['Next.js', 'React', 'Flutter', 'Provider', 'TypeScript UI'],
    exploring: ['Canvas 2D telemetry visuals', 'Android VR clients'],
  },
  {
    id: 'databases-data',
    category: 'Databases & Data',
    used: ['PostgreSQL', 'Redis', 'MongoDB', 'MinIO'],
    exploring: ['Time-series telemetry indexing', 'Query tuning at tenant scale'],
  },
  {
    id: 'ai-agents',
    category: 'AI & Agent Systems',
    used: [
      'Voice agent orchestration',
      'LLM routing',
      'Tool-use workflows',
      'Local LLM evaluation',
      'Security-first agent sandboxing',
    ],
    exploring: ['Conversational insight extraction', 'Structured simulation generation'],
  },
  {
    id: 'infrastructure-deployment',
    category: 'Infrastructure & Deployment',
    used: ['Docker', 'Docker Compose', 'Nginx', 'GitHub Actions CI', 'CodeQL', 'PyPI packaging'],
    exploring: ['Kubernetes (planned for Cymatic)', 'Hardened container isolation'],
  },
];
