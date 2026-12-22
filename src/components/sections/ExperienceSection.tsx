'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { experienceItems } from '@/data/experience';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !listRef.current || !spineRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 72%',
            end: 'bottom 62%',
            scrub: 0.45,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-heading"
      className="relative bg-canvas px-6 py-28 sm:px-10 lg:px-14 lg:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeader
                index="04"
                eyebrow="Timeline"
                headingId="experience-heading"
                theme="light"
                title="Experience & Milestones"
                description="A verified log of independent releases, academic focus, and open space structured to grow with future internships, contributions, and achievements."
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol ref={listRef} className="relative space-y-6 pl-6 sm:pl-9">
              {/* Base timeline track + scroll-drawn electric-cobalt filament */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-0 w-[2px] overflow-hidden rounded-full bg-surface-soft"
              >
                <div
                  ref={spineRef}
                  className="h-full w-full origin-top bg-gradient-to-b from-cobalt via-cyan to-violet"
                  style={prefersReduced ? undefined : { transform: 'scaleY(0)' }}
                />
              </div>

              {experienceItems.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: MOTION.duration.base,
                    delay: idx * 0.06,
                    ease: MOTION.easeExpo,
                  }}
                  className="group relative"
                >
                  {/* Milestone node indicator */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-7 -left-[29px] z-10 flex h-3 w-3 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-125 sm:-left-[41px]',
                      item.placeholder
                        ? 'border-2 border-dashed border-muted bg-canvas'
                        : 'bg-cobalt ring-4 ring-canvas'
                    )}
                  />

                  <SpotlightCard
                    theme="light"
                    className={cn(
                      'rounded-2xl border p-6 transition-all duration-300 sm:p-7',
                      item.placeholder
                        ? 'border-dashed border-line-light-strong bg-surface/65'
                        : 'border-line-light bg-surface shadow-sm shadow-navy/[0.03] hover:-translate-y-0.5 hover:border-cobalt/35 hover:shadow-lg hover:shadow-cobalt/[0.07]'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-cobalt uppercase">
                        {item.period}
                      </span>
                      <span className="rounded-full bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-navy uppercase transition-colors group-hover:bg-canvas-ice group-hover:text-cobalt">
                        {item.placeholder ? 'Expandable Slot' : item.category}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-navy">
                      {item.title}
                    </h3>

                    {item.organization ? (
                      <p className="mt-1 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
                        {item.organization}
                      </p>
                    ) : null}

                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {item.summary}
                    </p>

                    {item.details?.length ? (
                      <ul className="mt-4 space-y-1.5 border-t border-line-light pt-4">
                        {item.details.map((detail) => (
                          <li
                            key={detail}
                            className="flex items-start gap-2 text-xs leading-relaxed text-navy/85"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {item.linkUrl && item.linkLabel ? (
                      <div className="mt-5">
                        <a
                          href={item.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="OPEN"
                          className="group/link inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-cobalt uppercase transition-colors hover:text-navy"
                        >
                          <span className="link-underline">{item.linkLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                        </a>
                      </div>
                    ) : null}
                  </SpotlightCard>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
