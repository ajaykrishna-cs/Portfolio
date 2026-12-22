# Ajay Krishna — Portfolio

Immersive, scroll-driven 3D developer portfolio for **Ajay Krishna** (Independent Developer), built with Next.js App Router, React, TypeScript, React Three Fiber, Drei, GSAP ScrollTrigger, Framer Motion, and Tailwind CSS.

## Features

- **Procedural Studio-Lit 3D Sculpture**: Central fluted obsidian-glass core, brushed titanium outer ring, ceramic counter-arcs, and steel-ice gimbal rings lit by procedural studio softboxes (`<Environment>` + `<Lightformer>` — zero fragile external HDR downloads).
- **Continuous Scroll-Driven Storytelling**: Synchronized via GSAP `ScrollTrigger` so camera framing, sculpture expansion, and lighting temperature shift smoothly across Hero, About, Projects, Experience, Technology, and Contact.
- **Data-Driven Projects & Case Studies**: Add new projects solely in `src/data/projects.ts` — the featured showcase (`/`), archive filter (`/projects`), statically generated detail pages (`/projects/[slug]`), and `sitemap.xml` update automatically.
- **Verified External Links**:
  - GitHub Profile: https://github.com/ajaykrishna-cs
  - LinkedIn: https://www.linkedin.com/in/ajay-krishna-567aa144b/
  - Email: mailto:ajaykrishnn0@gmail.com
  - Degeneric: https://github.com/ajaykrishna-cs/Degeneric
  - Everyday Tools: https://github.com/ajaykrishna-cs/Everday-Tools (live: https://everday-tools.netlify.app/)
- **Adaptive Performance & Fallbacks**: Device capability detection, Drei `PerformanceMonitor`, GPU geometry disposal, `prefers-reduced-motion` support, and a CSS/SVG architectural fallback when WebGL is unavailable or context is lost.
- **Accessibility & SEO**: Semantic HTML, skip link, keyboard navigation, visible focus states, metadata, Open Graph tags, `sitemap.ts`, and `robots.ts`.

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Quality Checks & Build

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Customization & Placeholders

1. **Contact info**: Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SITE_URL` — your production domain (used for Open Graph, `sitemap.xml`, `robots.txt`)
   - `NEXT_PUBLIC_CONTACT_EMAIL` — your real email address (optional; defaults to placeholder in `src/data/site-config.ts`)
   - `NEXT_PUBLIC_LINKEDIN_URL` — your real LinkedIn URL (optional; defaults to placeholder in `src/data/site-config.ts`)
2. **Add a project**: Append an entry to `projects` in `src/data/projects.ts`. Place real screenshots in `public/images/projects/` and reference them inside `screenshots`.
3. **Update milestones**: Edit `experienceItems` in `src/data/experience.ts` and replace the expandable placeholder slot as you add internships, hackathon builds, certifications, or open-source work.

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Framework preset is auto-detected as **Next.js** (also configured in `vercel.json`).
4. Add environment variables (`NEXT_PUBLIC_SITE_URL`, and optionally `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_LINKEDIN_URL`).
5. Click **Deploy**.
