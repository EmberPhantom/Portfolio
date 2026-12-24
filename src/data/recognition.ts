import type { ProjectSlug } from './projects';

export interface RecognitionItem {
  id: string;
  title: string;
  context: string;
  note: string;
  slug?: ProjectSlug;
}

export const RECOGNITION: RecognitionItem[] = [
  {
    id: 'mlh-vizag',
    title: 'Runner-Up: MLH Hacktoberfest × AI for Vizag',
    context: 'SkillSentry',
    note: 'Recognized for building a local security auditing CLI that validates AI agent skills and runs them inside an offline Docker sandbox with deterministic checks.',
    slug: 'skill-sentry',
  },
  {
    id: 'sih-2026',
    title: 'Smart India Hackathon 2026: Participant',
    context: 'Team Moon Phoenix / SIH26219 / Cymatic',
    note: 'Participated with a multi-service prototype for no-code AI simulation and VR walkthrough generation targeting real estate and heritage use cases.',
    slug: 'cymatic',
  },
];
