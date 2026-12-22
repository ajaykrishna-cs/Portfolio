'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Monitor } from 'lucide-react';
import { GitHubIcon } from '@/components/ui/SocialIcons';
import type { Project } from '@/types/portfolio';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

const CATEGORIES = [
  { label: 'Money', range: '01–06' },
  { label: 'Everyday', range: '07–12' },
  { label: 'Home & Health', range: '13–15' },
  { label: 'Images & Docs', range: '16–25' },
] as const;

interface EverydayToolsStageProps {
  project: Project;
}

export function EverydayToolsStage({ project }: EverydayToolsStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const frontImgRef = useRef<HTMLDivElement>(null);
  const backLayerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const { allowCursorEffects, reducedMotion, isLowPower } = usePerformanceTier();

  const shots = project.screenshots;
  const activeShot = shots[activeShotIdx] ?? shots[0];
  const secondaryShot = shots[(activeShotIdx + 1) % shots.length] ?? activeShot;

  useEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    const front = frontImgRef.current;
    const back = backLayerRef.current;
    const glow = glowRef.current;
    if (!stage || !frame || !front || !allowCursorEffects || isLowPower) return;

    gsap.set(frame, { transformPerspective: 1200, transformStyle: 'preserve-3d' });
    const rotY = gsap.quickTo(frame, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const rotX = gsap.quickTo(frame, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const xFront = gsap.quickTo(front, 'x', { duration: 0.55, ease: 'power3.out' });
    const yFront = gsap.quickTo(front, 'y', { duration: 0.55, ease: 'power3.out' });
    const xBack = back ? gsap.quickTo(back, 'x', { duration: 0.65, ease: 'power3.out' }) : null;
    const yBack = back ? gsap.quickTo(back, 'y', { duration: 0.65, ease: 'power3.out' }) : null;
    const xGlow = glow ? gsap.quickTo(glow, 'x', { duration: 0.38, ease: 'power3.out' }) : null;
    const yGlow = glow ? gsap.quickTo(glow, 'y', { duration: 0.38, ease: 'power3.out' }) : null;

    const onMove = (event: MouseEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 8);
      rotX(ny * -6);
      xFront(nx * -14);
      yFront(ny * -10);
      xBack?.(nx * 22);
      yBack?.(ny * 16);
      xGlow?.(event.clientX - rect.left);
      yGlow?.(event.clientY - rect.top);
    };

    const onLeave = () => {
      rotY(0);
      rotX(0);
      xFront(0);
      yFront(0);
      xBack?.(0);
      yBack?.(0);
    };

    stage.addEventListener('mousemove', onMove);
    stage.addEventListener('mouseleave', onLeave);
    return () => {
      stage.removeEventListener('mousemove', onMove);
      stage.removeEventListener('mouseleave', onLeave);
      gsap.set(frame, { rotationX: 0, rotationY: 0 });
      gsap.set(front, { x: 0, y: 0 });
      if (back) gsap.set(back, { x: 0, y: 0 });
    };
  }, [allowCursorEffects, isLowPower]);

  return (
    <motion.article
      ref={stageRef}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: MOTION.duration.base, ease: MOTION.easeExpo }}
      className="group relative overflow-hidden rounded-[2rem] border border-line-light bg-surface p-6 text-navy shadow-xl shadow-navy/[0.06] transition-all duration-500 hover:border-cobalt/35 hover:shadow-2xl hover:shadow-cobalt/[0.09] sm:p-10 lg:p-12"
    >
      <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0 opacity-50" />

      {/* Top perimeter cobalt light rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cobalt/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Cursor-reactive soft cobalt sheen */}
      {allowCursorEffects && !isLowPower ? (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle, rgba(36,85,244,0.085) 0%, rgba(24,182,232,0.05) 45%, transparent 72%)',
          }}
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6%] h-96 w-96 rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(24,182,232,0.14) 0%, rgba(36,85,244,0.06) 50%, transparent 72%)',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* LEFT — Editorial Identity & Utility Categories */}
        <div className="order-2 flex flex-col justify-between space-y-6 lg:order-1 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-line-light pb-4">
              <span className="font-display text-6xl font-semibold tracking-[-0.04em] text-navy/12 transition-colors duration-500 group-hover:text-cobalt/22 sm:text-7xl">
                {project.index}
              </span>
              <div className="text-right font-mono text-[11px] tracking-[0.16em] uppercase">
                <p className="text-cobalt">{project.category}</p>
                <p className="mt-1 text-muted">
                  {project.status} · {project.year}
                </p>
              </div>
            </div>

            <h3 className="font-display text-4xl font-semibold tracking-[-0.035em] text-navy sm:text-5xl">
              <Link
                href={`/projects/${project.slug}`}
                data-cursor="VIEW"
                className="inline-flex items-center gap-2 transition-colors hover:text-cobalt"
              >
                <span>{project.name}</span>
                <ArrowUpRight className="h-7 w-7 text-cobalt transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </h3>

            <p className="text-sm leading-relaxed text-muted sm:text-base">
              {project.fullDescription}
            </p>

            {/* Real 4-category breakdown with micro-hover highlight */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-line-light pt-5">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.label}
                  className="group/cat relative overflow-hidden rounded-xl border border-line-light bg-canvas px-3.5 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cobalt/35 hover:bg-surface hover:shadow-sm"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-cobalt to-cyan transition-transform duration-300 group-hover/cat:scale-x-100"
                  />
                  <p className="font-mono text-[10px] tracking-[0.16em] text-cobalt">
                    {cat.range}
                  </p>
                  <p className="mt-0.5 font-display text-sm font-medium text-navy">
                    {cat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-line-light bg-canvas px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-navy uppercase transition-colors duration-200 hover:border-cobalt/30 hover:bg-canvas-ice hover:text-cobalt"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line-light pt-6">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
                className="btn-sheen group/btn inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase shadow-lg shadow-cobalt/20 transition-all duration-300 hover:bg-navy active:scale-[0.97]"
              >
                <span>View Live Project</span>
                <ExternalLink className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </a>
            ) : null}

            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-line-light-strong bg-surface px-5 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-navy uppercase transition-all duration-200 hover:border-cobalt hover:text-cobalt active:scale-[0.97]"
            >
              <span>Case Study</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-navy"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* RIGHT — Layered Real-Screenshot Browser Theater */}
        <div className="order-1 space-y-4 lg:order-2 lg:col-span-7">
          <div className="relative pt-3 pr-3 pb-4 pl-0 sm:pt-5 sm:pr-5">
            {/* Background floating secondary screenshot layer for real spatial depth */}
            {secondaryShot ? (
              <div
                ref={backLayerRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 hidden h-[76%] w-[78%] overflow-hidden rounded-2xl border border-line-light bg-surface-soft opacity-60 shadow-lg sm:block"
              >
                <Image
                  src={secondaryShot.src}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-top"
                />
              </div>
            ) : null}

            {/* Primary 3D-tilting browser frame with real live screenshot & glass sheen */}
            <div ref={frameRef} className="relative z-10 will-change-transform">
              <Link
                href={`/projects/${project.slug}`}
                data-cursor="VIEW"
                className="btn-sheen block overflow-hidden rounded-2xl border border-line-light-strong bg-surface shadow-2xl shadow-navy/15 transition-shadow duration-500 group-hover:shadow-[0_24px_70px_-15px_rgba(36,85,244,0.2)]"
              >
                {/* Minimal browser chrome */}
                <div className="flex items-center justify-between border-b border-line-light bg-canvas px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-cobalt/70" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full border border-line-light bg-surface px-3 py-0.5 font-mono text-[10px] text-muted">
                    <Monitor className="h-3 w-3 text-cobalt" aria-hidden="true" />
                    <span>everday-tools.netlify.app</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cobalt uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-cobalt" aria-hidden="true" />
                    <span>Live</span>
                  </span>
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-soft">
                  <div ref={frontImgRef} className="relative h-full w-full scale-[1.03]">
                    <AnimatePresence mode="wait" initial={false}>
                      {activeShot ? (
                        <motion.div
                          key={activeShot.src}
                          initial={reducedMotion ? false : { opacity: 0, scale: 1.035 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0 }}
                          transition={{ duration: 0.35, ease: MOTION.easeExpo }}
                          className="relative h-full w-full"
                        >
                          <Image
                            src={activeShot.src}
                            alt={activeShot.alt}
                            fill
                            sizes="(max-width: 1024px) 100vw, 56vw"
                            className="object-cover object-top"
                          />
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Interactive Screenshot Switcher with animated spring pill */}
          {shots.length > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Everyday Tools views">
                {['Landing', '25-Tool Grid', 'EMI Utility'].map((label, idx) => {
                  const active = activeShotIdx === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveShotIdx(idx)}
                      className={cn(
                        'relative rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors duration-200 active:scale-[0.97]',
                        active
                          ? 'border-cobalt text-white'
                          : 'border-line-light-strong bg-canvas text-muted hover:border-cobalt/50 hover:text-navy'
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId={reducedMotion ? undefined : 'et-view-pill'}
                          transition={MOTION.spring.stiff}
                          className="absolute inset-0 rounded-full bg-cobalt shadow-sm shadow-cobalt/25"
                        />
                      ) : null}
                      <span className="relative z-10">
                        0{idx + 1} · {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={activeShot?.caption}
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="font-mono text-[10px] text-muted"
                >
                  {activeShot?.caption}
                </motion.p>
              </AnimatePresence>
            </div>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
