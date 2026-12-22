import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/site-config';
import { interestDomains } from '@/data/interests';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Background, engineering principles, and technical interests of Ajay Krishna — Independent Developer.',
};

export default function AboutPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas text-navy">
      <div aria-hidden="true" className="bg-grid-light pointer-events-none fixed inset-0 z-0 opacity-60" />

      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-5xl px-6 pt-32 pb-24 sm:px-10 lg:px-14"
      >
        <Link
          href="/"
          className="group mb-10 inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.16em] text-muted uppercase transition-colors hover:text-cobalt"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="link-underline">Back Home</span>
        </Link>

        <SectionHeader
          index="03"
          eyebrow="Profile"
          as="h1"
          theme="light"
          title={siteConfig.name}
          description={`${siteConfig.identity} · ${siteConfig.location}`}
        />

        <SpotlightCard
          theme="light"
          className="mt-12 rounded-3xl border border-line-light bg-surface p-7 shadow-sm shadow-navy/[0.04] transition-shadow duration-300 hover:shadow-lg hover:shadow-cobalt/[0.06] sm:p-10"
        >
          <div className="space-y-6">
            <p className="font-display text-2xl leading-snug tracking-[-0.02em] text-navy sm:text-3xl">
              “{siteConfig.aboutLead}”
            </p>
            {siteConfig.aboutParagraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        </SpotlightCard>

        <section className="mt-16 space-y-8">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase">
            Engineering Principles
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {siteConfig.aboutPrinciples.map((principle) => (
              <SpotlightCard
                key={principle.index}
                theme="light"
                className="rounded-2xl border border-line-light bg-surface p-6 shadow-sm shadow-navy/[0.03] transition-all duration-300 hover:-translate-y-0.5 hover:border-cobalt/35 hover:shadow-md"
              >
                <div className="space-y-3">
                  <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-cobalt">
                    {principle.index}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-navy">
                    {principle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {principle.description}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        <section className="mt-16 space-y-8">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt uppercase">
            Areas of Curiosity
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {interestDomains.map((domain) => (
              <SpotlightCard
                key={domain.id}
                theme="light"
                className="rounded-2xl border border-line-light bg-surface p-6 shadow-sm shadow-navy/[0.03] transition-all duration-300 hover:-translate-y-0.5 hover:border-cobalt/35 hover:shadow-md"
              >
                <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-cobalt">
                  {domain.index}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-navy">{domain.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {domain.description}
                </p>
              </SpotlightCard>
            ))}
          </div>
        </section>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line-light pt-8">
          <Link
            href="/projects"
            className="btn-sheen inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase shadow-md shadow-cobalt/20 transition-all duration-300 hover:bg-navy active:scale-[0.97]"
          >
            <span>Explore Projects</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <a
            href={siteConfig.githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline font-mono text-[11px] font-medium tracking-[0.16em] text-muted uppercase transition-colors hover:text-cobalt"
          >
            github.com/ajaykrishna-cs ↗
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
