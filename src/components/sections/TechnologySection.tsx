'use client';

import { motion } from 'framer-motion';
import { interestDomains, verifiedLanguagesAndTools } from '@/data/interests';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { RevealText } from '@/components/ui/RevealText';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function TechnologySection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="technology"
      aria-labelledby="technology-heading"
      className="relative border-t border-line-light bg-surface px-6 py-28 sm:px-10 lg:px-14 lg:py-36"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="max-w-3xl">
          <SectionHeader
            index="05"
            eyebrow="Focus & Interests"
            headingId="technology-heading"
            theme="light"
            title="Technology & Domains"
            description="Areas I actively explore and build within — presented transparently without arbitrary skill percentages or fabricated proficiency scores."
          />
        </div>

        {/* Hairline-divided studio grid with cursor spotlight per cell */}
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line-light bg-line-light shadow-sm shadow-navy/[0.03] sm:grid-cols-2 lg:grid-cols-3">
          {interestDomains.map((domain, idx) => (
            <motion.div
              key={domain.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: MOTION.duration.base,
                delay: idx * 0.05,
                ease: MOTION.easeExpo,
              }}
              className="h-full bg-surface"
            >
              <SpotlightCard
                theme="light"
                className="group relative flex h-full flex-col justify-between bg-surface p-7 transition-colors duration-300 hover:bg-canvas/75 sm:p-8"
              >
                {/* Top cobalt hover accent bar */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-cobalt via-cyan to-violet transition-transform duration-300 group-hover:scale-x-100"
                />

                <div className="flex h-full flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-cobalt">
                        {domain.index}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-cobalt/25 transition-all duration-300 group-hover:scale-125 group-hover:bg-cobalt"
                      />
                    </div>
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-navy transition-colors duration-300 group-hover:text-cobalt">
                      {domain.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      {domain.description}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-2 border-t border-line-light pt-4">
                    {domain.relatedTerms.map((term) => (
                      <span
                        key={term}
                        className="rounded-md bg-canvas px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-muted uppercase transition-colors duration-200 group-hover:bg-canvas-ice/80 group-hover:text-navy"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Interactive working stack strip */}
        <RevealText delay={0.1}>
          <div className="flex flex-col gap-4 rounded-2xl border border-line-light bg-canvas px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-cobalt uppercase">
              Languages & Tools
            </span>
            <div className="flex flex-wrap gap-2">
              {verifiedLanguagesAndTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-line-light bg-surface px-3.5 py-1.5 font-mono text-xs tracking-[0.04em] text-navy/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-cobalt/40 hover:text-cobalt hover:shadow-sm"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </RevealText>
      </div>
    </section>
  );
}
