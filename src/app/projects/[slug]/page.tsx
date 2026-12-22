import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { GitHubIcon } from '@/components/ui/SocialIcons';
import { getProjectBySlug, projects } from '@/data/projects';
import { ClipReveal } from '@/components/motion/ClipReveal';
import { Footer } from '@/components/layout/Footer';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };

  return {
    title: project.name,
    description: project.shortDescription,
    openGraph: {
      title: `${project.name} — Ajay Krishna`,
      description: project.shortDescription,
      images: [{ url: project.thumbnail, alt: project.thumbnailAlt }],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const currentIdx = projects.findIndex((p) => p.slug === project.slug);
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIdx + 1) % projects.length];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas text-navy">
      <div aria-hidden="true" className="bg-grid-light pointer-events-none fixed inset-0 z-0 opacity-60" />

      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-6xl px-6 pt-32 pb-24 sm:px-10 lg:px-14"
      >
        <Link
          href="/projects"
          className="group mb-10 inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.16em] text-muted uppercase transition-colors hover:text-cobalt"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="link-underline">Back to Projects</span>
        </Link>

        {/* 1. Project Introduction */}
        <header className="space-y-6 border-b border-line-light pb-12">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            <span className="font-semibold text-cobalt">PROJECT {project.index}</span>
            <span className="h-px w-6 bg-line-light-strong" aria-hidden="true" />
            <span>{project.category}</span>
            <span className="h-px w-6 bg-line-light-strong" aria-hidden="true" />
            <span>{project.year}</span>
          </div>

          <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-navy sm:text-6xl">
            {project.name}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-xl">
            {project.fullDescription}
          </p>

          {/* 9. Live & GitHub Links */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase shadow-md shadow-cobalt/20 transition-all duration-300 hover:bg-navy active:scale-[0.97]"
              >
                <span>View Live Project</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line-light-strong bg-surface px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-navy uppercase transition-all duration-200 hover:border-cobalt hover:text-cobalt active:scale-[0.97]"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>Explore GitHub</span>
            </a>
          </div>
        </header>

        {/* 2. Main Project Visual */}
        <ClipReveal radius="1.5rem" className="mt-12">
          <figure className="group overflow-hidden rounded-3xl border border-line-light bg-surface shadow-lg shadow-navy/[0.05]">
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src={project.thumbnail}
                alt={project.thumbnailAlt}
                fill
                priority
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <figcaption className="border-t border-line-light px-6 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
              {project.screenshots.length > 0
                ? 'Live application interface'
                : 'Architectural concept plate'}
            </figcaption>
          </figure>
        </ClipReveal>

        {/* Metadata bar */}
        <dl className="mt-10 grid grid-cols-2 gap-6 rounded-2xl border border-line-light bg-surface p-6 shadow-sm shadow-navy/[0.03] sm:grid-cols-4 sm:p-8">
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Status</dt>
            <dd className="mt-2 font-display text-sm font-semibold text-navy">{project.status}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Year</dt>
            <dd className="mt-2 font-display text-sm font-semibold text-navy">{project.year}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">License</dt>
            <dd className="mt-2 font-display text-sm font-semibold text-navy">
              {project.license || 'Public Repository'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Category</dt>
            <dd className="mt-2 font-display text-sm font-semibold text-navy">{project.category}</dd>
          </div>
        </dl>

        {/* 3–7. Structured Case Study Narrative */}
        {project.caseStudy ? (
          <div className="mt-16 space-y-12 rounded-3xl border border-line-light bg-surface p-7 shadow-sm shadow-navy/[0.03] sm:p-12">
            {/* Overview + Problem / Purpose */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase lg:col-span-4">
                Problem & Purpose
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-navy/85 lg:col-span-8">
                <p>{project.caseStudy.overview}</p>
                <p>{project.caseStudy.problem}</p>
              </div>
            </div>

            <div className="h-px bg-line-light" aria-hidden="true" />

            {/* What Was Built */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase lg:col-span-4">
                What Was Built
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-navy/85 lg:col-span-8">
                <p>{project.caseStudy.whatWasBuilt}</p>
                <p>{project.caseStudy.approach}</p>
              </div>
            </div>

            <div className="h-px bg-line-light" aria-hidden="true" />

            {/* Key Features */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase lg:col-span-4">
                Key Features
              </h2>
              <ul className="space-y-3 lg:col-span-8">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-navy/85 sm:text-base"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-px bg-line-light" aria-hidden="true" />

            {/* Challenges & Implementation */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase lg:col-span-4">
                Challenges & Implementation
              </h2>
              <ul className="space-y-3 lg:col-span-8">
                {project.caseStudy.challenges.map((challenge) => (
                  <li
                    key={challenge}
                    className="flex items-start gap-3 text-sm leading-relaxed text-navy/85 sm:text-base"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan"
                    />
                    <span>{challenge}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-px bg-line-light" aria-hidden="true" />

            {/* Technologies Used */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase lg:col-span-4">
                Technologies Used
              </h2>
              <div className="space-y-6 lg:col-span-8">
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-line-light bg-canvas px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] text-navy uppercase"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <ul className="space-y-2 text-sm leading-relaxed text-muted">
                  {project.caseStudy.architectureNotes.map((note) => (
                    <li key={note}>— {note}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {/* 8. Relevant Screenshots Gallery */}
        {project.screenshots.length > 0 ? (
          <section className="mt-16 space-y-6">
            <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase">
              Live Interface Screenshots
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {project.screenshots.map((shot) => (
                <figure
                  key={shot.src}
                  className="group overflow-hidden rounded-2xl border border-line-light bg-surface shadow-sm transition-shadow duration-300 hover:shadow-lg hover:shadow-cobalt/[0.08]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="border-t border-line-light px-4 py-3 text-xs text-muted">
                    {shot.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {/* Project-to-Project Navigation */}
        {projects.length > 1 ? (
          <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href={`/projects/${prevProject.slug}`}
              className="group flex items-center justify-between gap-4 rounded-3xl border border-line-light bg-surface p-7 transition-all duration-300 hover:border-cobalt"
            >
              <ArrowLeft className="h-5 w-5 text-muted transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-cobalt" />
              <div className="text-right">
                <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  Previous — {prevProject.index}
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-navy group-hover:text-cobalt">
                  {prevProject.name}
                </p>
              </div>
            </Link>

            <Link
              href={`/projects/${nextProject.slug}`}
              data-cursor="NEXT"
              className="btn-sheen group flex items-center justify-between gap-4 rounded-3xl border border-line-light bg-navy p-7 text-canvas transition-all duration-300 hover:-translate-y-0.5 hover:bg-cobalt hover:shadow-lg hover:shadow-cobalt/20"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-cyan uppercase group-hover:text-white/80">
                  Next — {nextProject.index}
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-white">
                  {nextProject.name}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-cyan transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
