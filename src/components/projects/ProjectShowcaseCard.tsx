'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { GitHubIcon } from '@/components/ui/SocialIcons';
import type { Project } from '@/types/portfolio';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

interface ProjectShowcaseCardProps {
  project: Project;
  reversed?: boolean;
}

export function ProjectShowcaseCard({ project, reversed = false }: ProjectShowcaseCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const plateFrameRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const { allowCursorEffects, reducedMotion, isLowPower } = usePerformanceTier();

  useEffect(() => {
    const card = cardRef.current;
    const media = mediaWrapRef.current;
    const plate = plateFrameRef.current;
    const glow = glowRef.current;
    if (!card || !media || !plate || !allowCursorEffects || isLowPower) return;

    gsap.set(plate, { transformPerspective: 1100, transformStyle: 'preserve-3d' });

    const xImg = gsap.quickTo(media, 'x', { duration: 0.55, ease: 'power3.out' });
    const yImg = gsap.quickTo(media, 'y', { duration: 0.55, ease: 'power3.out' });
    const rotY = gsap.quickTo(plate, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const rotX = gsap.quickTo(plate, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const xGlow = glow ? gsap.quickTo(glow, 'x', { duration: 0.4, ease: 'power3.out' }) : null;
    const yGlow = glow ? gsap.quickTo(glow, 'y', { duration: 0.4, ease: 'power3.out' }) : null;

    const onMove = (event: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      xImg(nx * -22);
      yImg(ny * -16);
      rotY(nx * 9);
      rotX(ny * -7);
      xGlow?.(event.clientX - rect.left);
      yGlow?.(event.clientY - rect.top);
    };

    const onLeave = () => {
      xImg(0);
      yImg(0);
      rotY(0);
      rotX(0);
    };

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    return () => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
      gsap.set(media, { x: 0, y: 0 });
      gsap.set(plate, { rotationX: 0, rotationY: 0 });
    };
  }, [allowCursorEffects, isLowPower]);

  return (
    <motion.article
      ref={cardRef}
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: MOTION.duration.base, ease: MOTION.easeExpo }}
      className="group relative grid grid-cols-1 gap-8 overflow-hidden rounded-3xl border border-line-light bg-surface p-5 shadow-sm shadow-navy/[0.04] transition-all duration-500 hover:border-cobalt/35 hover:shadow-xl hover:shadow-cobalt/[0.07] sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-10"
    >
      {/* Top cobalt light rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cobalt/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Subtle cursor-following radial sheen */}
      {allowCursorEffects && !isLowPower ? (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle, rgba(36,85,244,0.08) 0%, rgba(24,182,232,0.045) 45%, transparent 72%)',
          }}
        />
      ) : null}

      {/* Visual presentation plate with 3D perspective tilt, sheen & pointer parallax */}
      <div
        ref={plateFrameRef}
        className={cn(
          'relative will-change-transform lg:col-span-7',
          reversed ? 'lg:order-2' : 'lg:order-1'
        )}
      >
        <Link
          href={`/projects/${project.slug}`}
          data-cursor="VIEW"
          className="btn-sheen relative block overflow-hidden rounded-2xl border border-line-light bg-surface-soft shadow-md shadow-navy/[0.06] transition-shadow duration-500 group-hover:shadow-2xl group-hover:shadow-cobalt/[0.14]"
          aria-label={`View ${project.name} case study`}
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <div
              ref={mediaWrapRef}
              className="relative h-full w-full scale-[1.04] transition-transform duration-700 ease-out group-hover:scale-[1.085]"
            >
              <Image
                src={project.thumbnail}
                alt={project.thumbnailAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-top"
                priority={project.index === '01'}
              />
            </div>

            {/* Top category + year pills */}
            <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-white/25 bg-navy/80 px-3.5 py-1.5 backdrop-blur-md">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: project.accentColor }}
              />
              <span className="font-mono text-[10px] tracking-[0.16em] text-white uppercase">
                {project.category}
              </span>
            </div>

            <div className="absolute top-4 right-4 rounded-full border border-white/20 bg-navy/75 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-canvas uppercase backdrop-blur-md">
              {project.year}
            </div>

            {/* Bottom hover indicator bar */}
            <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-cobalt via-cyan to-violet transition-transform duration-500 ease-out group-hover:scale-x-100" />
          </div>
        </Link>
      </div>

      {/* Editorial details */}
      <div
        className={cn(
          'relative z-10 flex flex-col justify-between space-y-6 lg:col-span-5',
          reversed ? 'lg:order-1' : 'lg:order-2'
        )}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            <span className="font-semibold text-cobalt">PROJECT {project.index}</span>
            <span className="h-px w-6 bg-line-light-strong" aria-hidden="true" />
            <span>{project.status}</span>
          </div>

          <h3 className="font-display text-3xl font-semibold tracking-[-0.03em] text-navy sm:text-4xl">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-2 transition-colors duration-300 group-hover:text-cobalt"
            >
              <span>{project.name}</span>
              <ArrowUpRight className="h-6 w-6 translate-y-0.5 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </Link>
          </h3>

          <p className="text-sm leading-relaxed text-muted sm:text-base">
            {project.shortDescription}
          </p>

          {/* Verified highlights */}
          <ul className="space-y-2 border-t border-line-light pt-5">
            {project.highlights.slice(0, 4).map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-navy/85 sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          {/* Verified stack */}
          <div className="flex flex-wrap gap-2 pt-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-line-light bg-canvas px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-navy uppercase transition-colors group-hover:border-cobalt/25 hover:bg-canvas-ice hover:text-cobalt"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-line-light pt-6">
          <Link
            href={`/projects/${project.slug}`}
            className="btn-sheen group/btn inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase transition-all duration-300 hover:bg-cobalt active:scale-[0.97]"
          >
            <span>Case Study</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </Link>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line-light-strong bg-surface px-4 py-2.5 font-mono text-[11px] tracking-[0.12em] text-navy uppercase transition-all duration-200 hover:border-cobalt hover:text-cobalt active:scale-[0.97]"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>

          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.12em] text-cobalt uppercase transition-colors hover:text-navy"
            >
              <span>Live</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
