export type ProjectCategory =
  | 'Design Intelligence'
  | 'Developer Tools'
  | 'Web Utilities'
  | 'AI & Systems'
  | 'Open Source'
  | 'Experiment';

export type ProjectGeometryVariant = 'aperture' | 'matrix' | 'monolith' | 'orbital';

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectCaseStudy {
  overview: string;
  problem: string;
  whatWasBuilt: string;
  approach: string;
  challenges: string[];
  architectureNotes: string[];
  roadmapNote?: string;
}

export interface Project {
  id: string;
  slug: string;
  index: string;
  name: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  thumbnailAlt: string;
  accentColor: string;
  secondaryTone: string;
  geometryVariant: ProjectGeometryVariant;
  technologies: string[];
  githubUrl: string;
  liveUrl?: string;
  featured: boolean;
  category: ProjectCategory;
  status: 'Active' | 'Open Source' | 'In Development' | 'Archived';
  year: string;
  license?: string;
  highlights: string[];
  screenshots: ProjectScreenshot[];
  caseStudy?: ProjectCaseStudy;
}

export type MilestoneCategory =
  | 'Project'
  | 'Milestone'
  | 'Open Source'
  | 'Education'
  | 'Internship'
  | 'Certification'
  | 'Hackathon';

export interface ExperienceItem {
  id: string;
  period: string;
  title: string;
  organization?: string;
  category: MilestoneCategory;
  summary: string;
  details?: string[];
  linkLabel?: string;
  linkUrl?: string;
  placeholder?: boolean;
}

export interface InterestDomain {
  id: string;
  index: string;
  title: string;
  description: string;
  relatedTerms: string[];
}

export interface NavItem {
  label: string;
  href: string;
  sectionId?: string;
}

export interface SocialLink {
  id: 'github' | 'email' | 'linkedin';
  label: string;
  value: string;
  href: string;
  copyValue?: string;
  isPlaceholder: boolean;
}
