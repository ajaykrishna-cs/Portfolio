'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Layers, ScanLine, ShieldCheck } from 'lucide-react';
import { GitHubIcon } from '@/components/ui/SocialIcons';
import type { Project } from '@/types/portfolio';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

const INPUT_MODES = [
  {
    id: 'url',
    label: 'URL',
    detail: 'Captures desktop and mobile views in Chromium with DOM structure and computed styles.',
  },
  {
    id: 'screenshot',
    label: 'Screenshot',
    detail: 'Validates and re-encodes PNG, JPEG, and WebP files, then analyses them as pixels.',
  },
  {
    id: 'zip',
    label: 'ZIP Project',
    detail: 'Inspects HTML, React, and Next.js source statically without executing uploaded code.',
  },
  {
    id: 'multi',
    label: 'Multi-page URLs',
    detail: 'Analyses 2–5 related pages individually, then compares repeated structural patterns.',
  },
] as const;

const PIPELINE = ['Capture', 'Measure', 'Findings', 'Action Plan'] as const;

const DIMENSIONS = [
  { name: 'Visual identity', focus: 'Consistency of type styles and accent colours across views.' },
  { name: 'Typography', focus: 'Heading scale, body size, line height, font count, and legibility.' },
  { name: 'Layout', focus: 'Spacing rhythm, container width discipline, and section padding.' },
  { name: 'Colour', focus: 'Palette restraint and detection of near-duplicate colour tokens.' },
  { name: 'Components', focus: 'Button consistency, corner radii alignment, and shadow treatment.' },
  { name: 'Imagery', focus: 'Rendered size vs. natural resolution and aspect ratio integrity.' },
  { name: 'Content presentation', focus: 'Semantic heading hierarchy and comfortable measure/paragraph length.' },
  { name: 'Responsiveness', focus: 'Horizontal overflow checks, mobile navigation, and touch target sizing.' },
  { name: 'Accessibility', focus: 'Contrast estimates, alt text, landmarks, heading order, and language tags.' },
] as const;

interface DegenericStageProps {
  project: Project;
}

export function DegenericStage({ project }: DegenericStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [selectedMode, setSelectedMode] = useState<string>('url');
  const [selectedDim, setSelectedDim] = useState<number>(1);
  const { allowCursorEffects, reducedMotion, isLowPower } = usePerformanceTier();

  useEffect(() => {
    const stage = stageRef.current;
    const rig = rigRef.current;
    const glow = glowRef.current;
    if (!stage || !rig || !allowCursorEffects || isLowPower) return;

    gsap.set(rig, { transformPerspective: 1200, transformStyle: 'preserve-3d' });
    const rotY = gsap.quickTo(rig, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const rotX = gsap.quickTo(rig, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const xGlow = glow ? gsap.quickTo(glow, 'x', { duration: 0.35, ease: 'power3.out' }) : null;
    const yGlow = glow ? gsap.quickTo(glow, 'y', { duration: 0.35, ease: 'power3.out' }) : null;

    const onMove = (event: MouseEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 8);
      rotX(ny * -6);
      xGlow?.(event.clientX - rect.left);
      yGlow?.(event.clientY - rect.top);
    };

    const onLeave = () => {
      rotY(0);
      rotX(0);
    };

    stage.addEventListener('mousemove', onMove);
    stage.addEventListener('mouseleave', onLeave);
    return () => {
      stage.removeEventListener('mousemove', onMove);
      stage.removeEventListener('mouseleave', onLeave);
      gsap.set(rig, { rotationX: 0, rotationY: 0 });
    };
  }, [allowCursorEffects, isLowPower]);

  const activeMode = INPUT_MODES.find((m) => m.id === selectedMode) ?? INPUT_MODES[0];
  const activeDimension = DIMENSIONS[selectedDim] ?? DIMENSIONS[1];

  return (
    <motion.article
      ref={stageRef}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: MOTION.duration.base, ease: MOTION.easeExpo }}
      className="group relative overflow-hidden rounded-[2rem] border border-line-dark bg-navy p-6 text-canvas shadow-2xl shadow-navy/25 transition-shadow duration-500 hover:shadow-[0_28px_80px_-20px_rgba(36,85,244,0.32)] sm:p-10 lg:p-12"
      style={{
        background:
          'radial-gradient(circle at 22% 18%, rgba(36,85,244,0.38) 0%, transparent 48%), radial-gradient(circle at 86% 84%, rgba(24,182,232,0.18) 0%, transparent 46%), linear-gradient(165deg, #122044 0%, #0E1936 100%)',
      }}
    >
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0 opacity-60" />

      {/* Top perimeter luminous cobalt-cyan light rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cyan/60 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Cursor-following cobalt spotlight */}
      {allowCursorEffects && !isLowPower ? (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle, rgba(24,182,232,0.2) 0%, rgba(36,85,244,0.09) 45%, transparent 72%)',
          }}
        />
      ) : null}

      <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* LEFT — Interactive Design Intelligence Visual Architecture */}
        <div className="lg:col-span-7">
          <div
            ref={rigRef}
            className="relative overflow-hidden rounded-2xl border border-line-dark-strong bg-navy-deep/90 p-5 shadow-2xl shadow-black/40 will-change-transform sm:p-7"
          >
            {/* Subtle sweeping optical scanline */}
            <div
              aria-hidden="true"
              className="animate-optical-scan pointer-events-none absolute inset-x-0 top-0 z-20 h-20 opacity-0 group-hover:opacity-100"
              style={{
                background:
                  'linear-gradient(180deg, transparent 0%, rgba(24,182,232,0.07) 75%, rgba(24,182,232,0.35) 100%)',
              }}
            />

            {/* Top analytical bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-dark pb-4">
              <div className="flex items-center gap-2.5">
                <ScanLine className="h-4 w-4 text-cyan" aria-hidden="true" />
                <span className="font-mono text-[11px] tracking-[0.18em] text-white uppercase">
                  Deterministic Analysis Pipeline
                </span>
              </div>
              <span className="rounded-full border border-cyan/35 bg-cyan/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-cyan uppercase">
                No Subjective Score
              </span>
            </div>

            {/* 4-stage pipeline with hover illumination */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PIPELINE.map((stageName, idx) => (
                <div
                  key={stageName}
                  className="group/step relative overflow-hidden rounded-xl border border-line-dark bg-white/[0.03] px-3.5 py-3 transition-colors duration-300 hover:border-cyan/45 hover:bg-white/[0.06]"
                >
                  <span className="font-mono text-[9px] tracking-[0.18em] text-cyan">
                    0{idx + 1}
                  </span>
                  <p className="mt-1 font-display text-sm font-medium text-white">
                    {stageName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-cobalt to-cyan transition-transform duration-300 group-hover/step:scale-x-100"
                  />
                </div>
              ))}
            </div>

            {/* Interactive Input Modes with smooth layout pill & crossfading detail */}
            <div className="mt-6 space-y-3">
              <p className="font-mono text-[10px] tracking-[0.18em] text-muted-light uppercase">
                Input Modes — Select to inspect
              </p>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Degeneric input modes">
                {INPUT_MODES.map((mode) => {
                  const isActive = selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedMode(mode.id)}
                      className={cn(
                        'relative rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors duration-200 active:scale-[0.97]',
                        isActive
                          ? 'border-cyan text-white'
                          : 'border-line-dark bg-white/[0.04] text-muted-light hover:border-cyan/50 hover:text-white'
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId={reducedMotion ? undefined : 'degeneric-mode-pill'}
                          transition={MOTION.spring.stiff}
                          className="absolute inset-0 rounded-full bg-cobalt shadow-md shadow-cobalt/30"
                        />
                      ) : null}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative min-h-[54px] overflow-hidden rounded-xl border border-line-dark bg-white/[0.03] px-4 py-3">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={activeMode.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: MOTION.easeExpo }}
                    className="text-xs leading-relaxed text-muted-light sm:text-sm"
                  >
                    {activeMode.detail}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* 9 Documented Evaluation Dimensions with interactive focus readout */}
            <div className="mt-6 space-y-3 border-t border-line-dark pt-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-light uppercase">
                  <Layers className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                  <span>Nine Evaluation Dimensions</span>
                </span>
                <span className="font-mono text-[10px] text-cyan">
                  0{selectedDim + 1} / 09
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {DIMENSIONS.map((dim, idx) => {
                  const active = selectedDim === idx;
                  return (
                    <button
                      key={dim.name}
                      type="button"
                      onClick={() => setSelectedDim(idx)}
                      className={cn(
                        'relative rounded-lg border px-2.5 py-2 text-left font-mono text-[10px] leading-snug tracking-[0.04em] break-words transition-colors duration-200 active:scale-[0.98] sm:text-[11px]',
                        active
                          ? 'border-cyan/70 text-white'
                          : 'border-line-dark bg-white/[0.02] text-muted-light hover:border-line-dark-strong hover:text-white'
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId={reducedMotion ? undefined : 'degeneric-dim-pill'}
                          transition={MOTION.spring.stiff}
                          className="absolute inset-0 rounded-lg bg-cobalt/30"
                        />
                      ) : null}
                      <span className="relative z-10">{dim.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Verified dimension measurement summary */}
              <div className="rounded-lg border border-line-dark bg-white/[0.025] px-3.5 py-2.5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={activeDimension.name}
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: MOTION.easeExpo }}
                    className="text-xs leading-relaxed text-canvas/85"
                  >
                    <span className="font-mono text-[10px] tracking-[0.12em] text-cyan uppercase">
                      {activeDimension.name}:
                    </span>{' '}
                    {activeDimension.focus}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom verification badge */}
            <div className="mt-5 flex items-center justify-between border-t border-line-dark pt-4 font-mono text-[10px] tracking-[0.14em] text-muted-light uppercase">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                <span>Evidence-backed findings</span>
              </span>
              <span>MIT Open Source</span>
            </div>
          </div>
        </div>

        {/* RIGHT — Editorial Typography & Actions */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-line-dark pb-4">
              <span className="font-display text-6xl font-semibold tracking-[-0.04em] text-white/18 transition-colors duration-500 group-hover:text-cyan/30 sm:text-7xl">
                {project.index}
              </span>
              <div className="text-right font-mono text-[11px] tracking-[0.16em] uppercase">
                <p className="text-cyan">{project.category}</p>
                <p className="mt-1 text-muted-light">
                  {project.status} · {project.year}
                </p>
              </div>
            </div>

            <h3 className="font-display text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
              <Link
                href={`/projects/${project.slug}`}
                data-cursor="VIEW"
                className="inline-flex items-center gap-2 transition-colors hover:text-cyan"
              >
                <span>{project.name}</span>
                <ArrowUpRight className="h-7 w-7 text-cyan transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </h3>

            <p className="text-sm leading-relaxed text-muted-light sm:text-base">
              {project.fullDescription}
            </p>

            <ul className="space-y-2 border-t border-line-dark pt-5">
              {project.highlights.slice(0, 4).map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-canvas/90 sm:text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2 pt-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-line-dark bg-white/[0.05] px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-canvas uppercase transition-colors duration-200 hover:border-cyan/45 hover:bg-white/[0.1]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line-dark pt-6">
            <Link
              href={`/projects/${project.slug}`}
              data-cursor="OPEN"
              className="btn-sheen group/btn inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase shadow-lg shadow-cobalt/25 transition-all duration-300 hover:bg-cyan hover:text-navy active:scale-[0.97]"
            >
              <span>Read Case Study</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </Link>

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line-dark-strong bg-white/[0.04] px-5 py-3 font-mono text-[11px] tracking-[0.12em] text-white uppercase transition-all duration-200 hover:border-cyan hover:bg-white/[0.08] hover:text-cyan active:scale-[0.97]"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>Explore GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
