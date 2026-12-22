'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { getFeaturedProjects, projects } from '@/data/projects';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { RevealText } from '@/components/ui/RevealText';
import { ClipReveal } from '@/components/motion/ClipReveal';
import { DegenericStage } from '@/components/projects/DegenericStage';
import { EverydayToolsStage } from '@/components/projects/EverydayToolsStage';
import { ProjectShowcaseCard } from '@/components/projects/ProjectShowcaseCard';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const railProgressRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  const featured = getFeaturedProjects();

  useEffect(() => {
    if (!sectionRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 55%',
        end: 'bottom 65%',
        scrub: true,
        onUpdate: (self) => {
          if (railProgressRef.current) {
            railProgressRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });

      stageRefs.current.forEach((el, idx) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const scrollToProject = (idx: number) => {
    const target = stageRefs.current[idx];
    if (!target) return;
    setActiveIndex(idx);
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative bg-canvas px-6 py-28 sm:px-10 lg:px-14 lg:py-36"
    >
      <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0 opacity-65" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-12">
        {/* Section Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader
            index="02"
            eyebrow="Selected Work"
            headingId="projects-heading"
            theme="light"
            title="Featured Projects"
            description="Distinct interactive environments tailored to each build — inspect their real architecture, workflows, and live interfaces."
          />

          <RevealText delay={0.1}>
            <Link
              href="/projects"
              className="btn-sheen group inline-flex items-center gap-2.5 rounded-full border border-line-light-strong bg-surface px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-navy uppercase shadow-sm transition-all duration-300 hover:border-cobalt hover:bg-cobalt hover:text-white hover:shadow-md hover:shadow-cobalt/20 active:scale-[0.97]"
            >
              <span>View Archive ({String(projects.length).padStart(2, '0')})</span>
              <span className="relative inline-flex h-3.5 w-3.5 items-center justify-center overflow-hidden">
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-4" />
                <ArrowRight className="absolute h-3.5 w-3.5 -translate-x-4 transition-transform duration-300 group-hover:translate-x-0" />
              </span>
            </Link>
          </RevealText>
        </div>

        {/* Hybrid Project Navigation Rail (non-overlapping above stages) */}
        <div className="rounded-2xl border border-line-light bg-surface/95 px-5 py-3 shadow-sm shadow-navy/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {featured.map((project, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => scrollToProject(idx)}
                    className={cn(
                      'relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors duration-200 active:scale-[0.97]',
                      isActive ? 'text-white' : 'text-muted hover:text-navy'
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'project-rail-pill'}
                        transition={MOTION.spring.stiff}
                        className="absolute inset-0 rounded-full bg-cobalt shadow-sm shadow-cobalt/25"
                      />
                    ) : null}
                    <span className="relative z-10">{project.index}</span>
                    <span className="relative z-10 opacity-60">/</span>
                    <span className="relative z-10">{project.name}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
              0{activeIndex + 1} of 0{featured.length}
            </span>
          </div>
          <div className="mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-surface-soft">
            <div
              ref={railProgressRef}
              className="h-full w-full origin-left bg-gradient-to-r from-cobalt via-cyan to-violet"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        {/* Distinct Project Stages with aperture reveal */}
        <div className="space-y-16 lg:space-y-24">
          {featured.map((project, idx) => (
            <div
              key={project.id}
              ref={(el) => {
                stageRefs.current[idx] = el;
              }}
            >
              <ClipReveal radius="2rem">
                {project.id === 'degeneric' ? (
                  <DegenericStage project={project} />
                ) : project.id === 'everyday-tools' ? (
                  <EverydayToolsStage project={project} />
                ) : (
                  <ProjectShowcaseCard project={project} reversed={idx % 2 === 1} />
                )}
              </ClipReveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
