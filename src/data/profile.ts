export type SocialId = 'github' | 'linkedin' | 'x' | 'youtube' | 'ansertech';

export interface SocialLink {
  id: SocialId;
  label: string;
  handle: string;
  url: string;
}

export interface ProfileData {
  name: string;
  roleLine: string;
  headline: string;
  heroSummary: string;
  shortBio: string;
  location: string;
  email: string;
  website: string;
  company: {
    name: string;
    role: string;
    url: string;
  };
  socials: SocialLink[];
  education: {
    degree: string;
    institution: string;
    location: string;
  };
}

export const profile: ProfileData = {
  name: 'Pranay Chandra',
  roleLine: 'AI Engineer / Backend Engineer / Founder & CTO',
  headline: 'Engineering intelligent systems. Building products that solve real problems.',
  heroSummary:
    'Building AI voice agents, backend infrastructure, and local security tools, from architecture to shipped systems.',
  shortBio:
    'Pranay Chandra is the Founder & CTO of AnserTech, focused on AI voice orchestration, backend platforms, and security-oriented developer tooling. His work spans full-stack SaaS systems, local sandboxing tools, and occasional embedded hardware prototypes.',
  location: 'Visakhapatnam, Andhra Pradesh, India',
  email: 'pranaychandra751@gmail.com',
  website: 'https://pranaychandra.dev',
  company: {
    name: 'AnserTech',
    role: 'Founder & CTO',
    url: 'https://ansertech.com',
  },
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'EmberPhantom',
      url: 'https://github.com/EmberPhantom',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'pranay-chandra-wdp',
      url: 'https://www.linkedin.com/in/pranay-chandra-wdp',
    },
    {
      id: 'x',
      label: 'X',
      handle: '@_PranayChandra_',
      url: 'https://x.com/_PranayChandra_',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      handle: '@pranaychandra5969',
      url: 'https://www.youtube.com/@pranaychandra5969',
    },
    {
      id: 'ansertech',
      label: 'AnserTech',
      handle: 'ansertech.com',
      url: 'https://ansertech.com',
    },
  ],
  education: {
    degree: 'B.Tech in Computer Science and Engineering',
    institution: 'Dr. L. Bullayya College',
    location: 'Visakhapatnam, Andhra Pradesh, India',
  },
};
