import type { NavItem, SocialLink } from '@/types/portfolio';

const contactEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'ajaykrishnn0@gmail.com';
const linkedinUrl =
  process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() ||
  'https://www.linkedin.com/in/ajay-krishna-567aa144b/';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://ajaykrishna.dev';

export const siteConfig = {
  name: 'Ajay Krishna',
  displayName: 'AJAY KRISHNA',
  identity: 'Independent Developer',
  heroHeadlineLines: ['Building things', 'that matter.'] as const,
  heroSubline:
    'Designing and engineering focused software, developer tools, and interactive web experiences.',
  location: 'Kerala, India',
  statusLine: 'Computer Science Student · Open to thoughtful collaborations',
  aboutLead:
    'I build digital products, explore emerging technologies, and turn ambitious ideas into working software.',
  aboutParagraphs: [
    'As an independent developer and second-year computer science student, I focus on creating practical software that respects clarity, engineering discipline, and visual craft.',
    'My curiosity sits at the intersection of modern web engineering, artificial intelligence, infrastructure, and cybersecurity — learning directly by designing, shipping, and refining real systems.',
  ],
  aboutPrinciples: [
    {
      index: '01',
      title: 'Purposeful Engineering',
      description: 'Software should solve a tangible problem cleanly rather than adding noise.',
    },
    {
      index: '02',
      title: 'Systems Curiosity',
      description: 'Understanding how interfaces, APIs, models, and infrastructure fit together.',
    },
    {
      index: '03',
      title: 'Craft Through Iteration',
      description: 'Shipping early prototypes, measuring real behavior, and sharpening every detail.',
    },
  ],
  contactHeadline: 'Have something interesting in mind?',
  contactSubline:
    'Whether it is an engineering role, an open-source collaboration, or a technical problem worth solving — feel free to reach out.',
  githubProfileUrl: 'https://github.com/ajaykrishna-cs',
  seo: {
    title: 'Ajay Krishna — Independent Developer',
    description:
      'Portfolio of Ajay Krishna, an independent developer building thoughtful software, web utilities, design intelligence tools, and interactive 3D web experiences.',
    keywords: [
      'Ajay Krishna',
      'Independent Developer',
      'Software Engineer',
      'Creative Developer',
      'Web Engineering',
      'Degeneric',
      'Everyday Tools',
    ],
  },
  nav: [
    { label: 'Home', href: '/#home', sectionId: 'home' },
    { label: 'Projects', href: '/#projects', sectionId: 'projects' },
    { label: 'About', href: '/#about', sectionId: 'about' },
    { label: 'Experience', href: '/#experience', sectionId: 'experience' },
    { label: 'Contact', href: '/#contact', sectionId: 'contact' },
  ] satisfies NavItem[],
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/ajaykrishna-cs',
      href: 'https://github.com/ajaykrishna-cs',
      isPlaceholder: false,
    },
    {
      id: 'email',
      label: 'Email',
      value: contactEmail,
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`,
      copyValue: contactEmail,
      isPlaceholder: false,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: linkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: linkedinUrl,
      isPlaceholder: false,
    },
  ] satisfies SocialLink[],
};
