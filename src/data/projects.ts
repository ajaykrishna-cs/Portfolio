import type { Project } from '@/types/portfolio';

/**
 * Central project data source.
 *
 * Adding a new project automatically populates:
 * - The Featured Projects showcase on `/` (when `featured: true`)
 * - The `/projects` archive index and category filter
 * - A statically generated case-study route at `/projects/[slug]`
 * - `sitemap.xml`
 */
export const projects: Project[] = [
  {
    id: 'degeneric',
    slug: 'degeneric',
    index: '01',
    name: 'Degeneric',
    tagline: 'Evidence-backed website design intelligence platform',
    shortDescription:
      'A website design intelligence tool focused on identifying generic design patterns, measuring concrete design signals, and producing deterministic action plans.',
    fullDescription:
      'An open-source website design intelligence platform that inspects live URLs, uploaded screenshots, ZIP source archives, or multi-page sets across nine documented dimensions — turning measured DOM, CSS, and visual evidence into ordered improvement plans.',
    thumbnail: '/images/projects/degeneric-cover.svg',
    thumbnailAlt: 'Architectural concept plate representing Degeneric optical design evaluation system',
    accentColor: '#2455F4',
    secondaryTone: '#10182B',
    geometryVariant: 'aperture',
    technologies: ['Python', 'Next.js', 'TypeScript', 'Playwright', 'Docker', 'CSS'],
    githubUrl: 'https://github.com/ajaykrishna-cs/Degeneric',
    featured: true,
    category: 'Design Intelligence',
    status: 'Open Source',
    year: '2026',
    license: 'MIT',
    highlights: [
      'Four-stage deterministic pipeline: Capture → Measure → Findings → Action Plan',
      'Four input modes: Public URL, Screenshot, ZIP project source, and 2–5 Multi-page URLs',
      'Evaluates nine documented dimensions including typography, layout, colour, and accessibility',
      'Every finding cites measured DOM, computed style, or pixel evidence — no subjective overall score',
      'Optional AI interpretation is off by default; deterministic rules build the full report alone',
    ],
    screenshots: [],
    caseStudy: {
      overview:
        'Modern websites often converge on indistinguishable layouts, arbitrary colour choices, and fragile responsiveness. Degeneric is an open-source design intelligence platform built to give developers and designers verifiable, checkable findings instead of vague opinions.',
      problem:
        'Design feedback is frequently subjective, inconsistent, and disconnected from engineering workflows. A simple "score" hides what actually needs fixing and why.',
      whatWasBuilt:
        'A full-stack analysis platform pairing a Python FastAPI service (degeneric_api) and Playwright Chromium capture runner with a Next.js 15 TypeScript web interface (apps/web). It inspects live URLs, screenshots, ZIP source archives, or multi-page URLs across nine documented dimensions and outputs an ordered action plan with observable acceptance criteria.',
      approach:
        'Built around a strict evidence schema: Capture → Measure → Findings → Action Plan. Any finding without measured values, elements, or viewports is rejected. Related findings are grouped into sequenced engineering tasks marked for either reanalysis or manual verification.',
      challenges: [
        'Designing deterministic rules across nine dimensions (visual identity, typography, layout, colour, components, imagery, content presentation, responsiveness, accessibility) without false-positive noise.',
        'Supporting both live Chromium DOM/computed-style capture and static ZIP/pixel-only screenshot modes while clearly marking unmeasured dimensions as unavailable rather than passing them by default.',
        'Separating measurable structural problems from stylistic choices so common patterns are not treated as defects without evidence.',
      ],
      architectureNotes: [
        'Verified repository languages & stack: Python 3.11+, Next.js 15, TypeScript, Playwright Chromium, Docker, PowerShell, and CSS.',
        'Released openly under the MIT License at github.com/ajaykrishna-cs/Degeneric.',
      ],
      roadmapNote:
        'Live deployment URL and captured runtime screenshots are not yet published in the repository.',
    },
  },
  {
    id: 'everyday-tools',
    slug: 'everyday-tools',
    index: '02',
    name: 'Everyday Tools',
    tagline: '25 browser-based calculators, image & document utilities',
    shortDescription:
      'A unified, local-first web platform bringing 25 working calculators, converters, and image/document processing tools into one clean interface.',
    fullDescription:
      'A lightweight, privacy-conscious web platform combining 15 everyday calculators and converters with 10 local-processing image and document utilities — running directly in the browser without accounts or file uploads.',
    thumbnail: '/images/projects/everyday-tools-main.png',
    thumbnailAlt: 'Live interface of Everyday Tools showing the hero introduction, tool search, and Money category',
    accentColor: '#18B6E8',
    secondaryTone: '#10182B',
    geometryVariant: 'matrix',
    technologies: ['HTML', 'JavaScript', 'CSS', 'Netlify'],
    githubUrl: 'https://github.com/ajaykrishna-cs/Everday-Tools',
    liveUrl: 'https://everday-tools.netlify.app/',
    featured: true,
    category: 'Web Utilities',
    status: 'Active',
    year: '2026',
    highlights: [
      '25 working tools organized across Money (01–06), Everyday (07–12), Home & Health (13–15), and Images & Documents (16–25)',
      'Local browser processing for image/PDF tools — files are processed on-device without being uploaded',
      'Instant search by tool name or purpose plus clear stated assumptions on calculation results',
      'Built purely with HTML, JavaScript, and CSS for fast loading and zero framework bloat',
    ],
    screenshots: [
      {
        src: '/images/projects/everyday-tools-main.png',
        alt: 'Everyday Tools main landing view with search bar and Money section',
        caption: 'Main landing view — editorial layout, search bar, and 25-tool index',
      },
      {
        src: '/images/projects/everyday-tools-grid.png',
        alt: 'Everyday Tools numbered grid showing Money and Everyday utilities',
        caption: 'Numbered utility grid across Money (01–06) and Everyday (07–12)',
      },
      {
        src: '/images/projects/everyday-tools-emi.png',
        alt: 'Everyday Tools Loan and EMI Calculator showing sliders, payment breakdown, and schedule',
        caption: 'Loan and EMI Calculator — interactive sliders, proportion bar, and amortization table',
      },
    ],
    caseStudy: {
      overview:
        'Routine tasks like splitting a bill, estimating loan EMI, converting units, compressing a photo, or combining images into a PDF often push people onto ad-heavy, slow websites that upload private files to unknown servers.',
      problem:
        'Users need fast, trustworthy everyday utilities that respect privacy, state their calculation assumptions clearly, and work immediately in any browser without sign-ups.',
      whatWasBuilt:
        'A cohesive 25-tool web application spanning four categories: Money (Standard Calculator, Currency Converter, Discount, Loan & EMI, Compound Savings, Income Tax), Everyday (Unit, Salary, Tip Splitter, Time Zone, Countdown, Age), Home & Health (Cooking, BMI, Paint), and 10 local Images & Documents utilities (Images to PDF, Photo/Video Compressor, Resizer, EXIF Remover, Blur Sensitive Details, Screenshot Cleaner, Passport/ID Maker, Before-and-After, Document Scanner).',
      approach:
        'Engineered directly in vanilla HTML, JavaScript, and CSS so every calculator and media workflow opens instantaneously, processes image and PDF files locally on the user’s device, and stays maintainable with zero build-time complexity.',
      challenges: [
        'Keeping 25 distinct tools — from financial amortization tables to canvas-based EXIF stripping, corner-corrected document scanning, and multi-page PDF export — consistent in UX and visual clarity.',
        'Performing image compression, video re-encoding, and PDF generation client-side on-device without server uploads.',
        'Documenting reference data sources and calculation assumptions transparently inside each utility.',
      ],
      architectureNotes: [
        'Verified GitHub repository: https://github.com/ajaykrishna-cs/Everday-Tools (HTML, JavaScript, CSS).',
        'Verified live deployment: https://everday-tools.netlify.app/.',
      ],
      roadmapNote:
        'Ongoing refinement of individual tool modules and browser media workflows.',
    },
  },
];

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectCategories(): string[] {
  return Array.from(new Set(projects.map((project) => project.category)));
}
