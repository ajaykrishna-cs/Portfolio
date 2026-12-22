import type { ExperienceItem } from '@/types/portfolio';

/**
 * Data-driven experience, milestones, and achievements timeline.
 *
 * Only verified public milestones are active below.
 * Expandable placeholder slots are clearly marked so future internships,
 * hackathons, certifications, and open-source work can be added directly here.
 */
export const experienceItems: ExperienceItem[] = [
  {
    id: 'degeneric-release',
    period: 'Dec 2026',
    title: 'Degeneric — Open-Source Release',
    organization: 'Independent Project',
    category: 'Open Source',
    summary:
      'Published Degeneric under the MIT License — a website design intelligence platform built with Python and TypeScript for evaluating digital experiences and producing deterministic improvement plans.',
    details: [
      'Website analysis and structured design principle evaluation.',
      'Multiple input modes paired with evidence-based action plans.',
    ],
    linkLabel: 'View repository',
    linkUrl: 'https://github.com/ajaykrishna-cs/Degeneric',
  },
  {
    id: 'everyday-tools-launch',
    period: 'Dec 2026',
    title: 'Everyday Tools — Live Platform',
    organization: 'Independent Project',
    category: 'Project',
    summary:
      'Shipped a unified web utility platform containing 25 working browser-based tools using HTML, JavaScript, and CSS, deployed live on Netlify.',
    details: [
      'Consolidated 25 everyday utilities into one accessible interface.',
      'Deployed for fast, zero-install browser usage.',
    ],
    linkLabel: 'Visit live site',
    linkUrl: 'https://everday-tools.netlify.app/',
  },
  {
    id: 'cs-studies',
    period: 'Present',
    title: 'B.S. / Undergraduate Computer Science',
    organization: '2nd Year Computer Science Student',
    category: 'Education',
    summary:
      'Building foundations across software engineering, algorithms, web technologies, artificial intelligence, and security while learning through independent shipping.',
    details: [
      'Focus areas include web engineering, AI tooling, infrastructure, and cybersecurity.',
    ],
  },
  {
    id: 'future-milestone-slot',
    period: 'Next Slot',
    title: 'Future Milestone',
    organization: 'Internships · Hackathons · Certifications',
    category: 'Milestone',
    summary:
      'Reserved timeline space for upcoming internships, open-source contributions, hackathon builds, and certifications.',
    placeholder: true,
  },
];
