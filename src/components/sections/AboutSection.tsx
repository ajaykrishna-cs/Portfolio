'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/site-config';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { RevealText } from '@/components/ui/RevealText';
import { SpotlightCard } from '@/components/motion/SpotlightCard';

export function AboutSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden px-6 py-28 text-canvas sm:px-10 lg:px-14 lg:py-36"
      style={{
        background:
          'radial-gradient(circle at 82% 18%, rgba(36,85,244,0.34) 0%, transparent 45%), radial-gradient(circle at 12% 88%, rgba(109,94,249,0.22) 0%, transparent 48%), linear-gradient(180deg, #122044 0%, #142552 100%)',
      }}
    >
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] bottom-[-120px] h-[440px] w-[440px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(36,85,244,0.35) 0%, rgba(109,94,249,0.14) 50%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl space-y-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SectionHeader
              index="03"
              eyebrow="About"
              headingId="about-heading"
              theme="dark"
              title="Independent by craft. Driven by curiosity."
            />
          </div>

          <div className="space-y-8 lg:col-span-7">
            <RevealText delay={0.08} className="space-y-6">
              <div className="relative pl-5 sm:pl-6">
                <motion.span
                  aria-hidden="true"
                  initial={prefersReduced ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.85, ease: MOTION.easeExpo }}
                  className="absolute inset-y-1 left-0 w-[2px] origin-top rounded-full bg-gradient-to-b from-cyan via-cobalt-bright to-violet"
                />
                <p className="font-display text-2xl leading-snug font-normal tracking-[-0.02em] text-white sm:text-3xl">
                  “{siteConfig.aboutLead}”
                </p>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-muted-light sm:text-base">
                {siteConfig.aboutParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </RevealText>

            <RevealText delay={0.14} className="flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-6">
              <span className="font-mono text-[11px] tracking-[0.16em] text-muted-light uppercase">
                {siteConfig.identity} · {siteConfig.location}
              </span>
              <Link
                href="/about"
                data-cursor="OPEN"
                className="group inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-cyan uppercase transition-colors hover:text-white"
              >
                <span className="link-underline">Read Full Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </RevealText>
          </div>
        </div>

        {/* Principles strip with cursor-reactive spotlight & staggered entrance */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {siteConfig.aboutPrinciples.map((principle, idx) => (
            <motion.div
              key={principle.index}
              initial={prefersReduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: MOTION.duration.base,
                delay: 0.08 * idx,
                ease: MOTION.easeExpo,
              }}
            >
              <SpotlightCard
                theme="dark"
                className="group h-full rounded-2xl border border-line-dark bg-navy-elevated/75 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/45 hover:bg-navy-elevated hover:shadow-xl hover:shadow-black/25"
              >
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[11px] tracking-[0.2em] text-cyan">
                    {principle.index}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-cyan/40 transition-all duration-300 group-hover:scale-125 group-hover:bg-cyan"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-medium text-white">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-light">
                  {principle.description}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
