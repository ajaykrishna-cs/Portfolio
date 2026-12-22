import type { InterestDomain } from '@/types/portfolio';

/**
 * Technical interests & focus domains.
 * Intentionally excludes arbitrary percentages, star ratings, or unverified claims.
 */
export const interestDomains: InterestDomain[] = [
  {
    id: 'software-development',
    index: '01',
    title: 'Software Development',
    description:
      'Designing maintainable applications, clean data models, and pragmatic systems that solve real problems.',
    relatedTerms: ['TypeScript', 'Python', 'JavaScript', 'Architecture'],
  },
  {
    id: 'artificial-intelligence',
    index: '02',
    title: 'Artificial Intelligence',
    description:
      'Exploring applied language models, evaluation workflows, and reliable tooling around intelligent software.',
    relatedTerms: ['Evaluation', 'Applied AI', 'Automation', 'Tooling'],
  },
  {
    id: 'ai-infrastructure',
    index: '03',
    title: 'AI Infrastructure',
    description:
      'Curiosity around deployment pipelines, containerization, orchestration, and dependable execution environments.',
    relatedTerms: ['Docker', 'Pipelines', 'Systems', 'Reliability'],
  },
  {
    id: 'cybersecurity',
    index: '04',
    title: 'Cybersecurity',
    description:
      'Understanding secure defaults, defensive thinking, threat surfaces, and resilient web engineering practices.',
    relatedTerms: ['App Security', 'Threat Modeling', 'Hardening', 'Auditing'],
  },
  {
    id: 'web-technologies',
    index: '05',
    title: 'Web Technologies',
    description:
      'Building fast, accessible, interactive experiences from semantic HTML and CSS to modern React and fluid motion design.',
    relatedTerms: ['Next.js', 'React', 'HTML & CSS', 'Motion'],
  },
  {
    id: 'open-source',
    index: '06',
    title: 'Open-Source Development',
    description:
      'Publishing work in the open, writing clear documentation, and learning from collaborative software standards.',
    relatedTerms: ['Git', 'GitHub', 'MIT License', 'Documentation'],
  },
];

export const verifiedLanguagesAndTools = [
  'Python',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'React',
  'Next.js',
  'GSAP',
  'Docker',
  'PowerShell',
  'Git & GitHub',
];
