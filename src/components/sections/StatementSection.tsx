'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { ScrambleLabel } from '@/components/motion/ScrambleLabel';

/**
 * Luminous sapphire-cobalt ethos band seamlessly bridged from the off-white
 * Hero via `SectionCurve`. Features scroll-scrubbed per-word lift, a traveling
 * cyan light node along the background filament arc, and subtle cursor glow.
 */
export function StatementSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLParagraphElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const nodeRef = useRef<SVGCircleElement>(null);
  const nodeHaloRef = useRef<SVGCircleElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const { allowCursorEffects, reducedMotion: prefersReduced, isLowPower } = usePerformanceTier();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (!prefersReduced) {
      gsap.registerPlugin(ScrollTrigger);
    }

    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'center center',
              scrub: 0.5,
            },
          }
        );
      }

      if (arcRef.current) {
        const path = arcRef.current;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

        ScrollTrigger.create({
          trigger: section,
          start: 'top 78%',
          end: 'bottom 32%',
          scrub: 0.65,
          onUpdate: (self) => {
            const p = self.progress;
            path.style.strokeDashoffset = `${len * (1 - p)}`;
            if (nodeRef.current && nodeHaloRef.current) {
              const pt = path.getPointAtLength(len * p);
              nodeRef.current.setAttribute('cx', `${pt.x}`);
              nodeRef.current.setAttribute('cy', `${pt.y}`);
              nodeHaloRef.current.setAttribute('cx', `${pt.x}`);
              nodeHaloRef.current.setAttribute('cy', `${pt.y}`);
            }
          },
        });
      }

      if (wordsRef.current) {
        const spans = wordsRef.current.querySelectorAll('span[data-word]');
        gsap.fromTo(
          spans,
          { opacity: 0.22, y: 12 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: wordsRef.current,
              start: 'top 82%',
              end: 'bottom 48%',
              scrub: 0.55,
            },
          }
        );
      }
    }, sectionRef);

    const glow = glowRef.current;
    const xGlow =
      glow && allowCursorEffects && !isLowPower
        ? gsap.quickTo(glow, 'x', { duration: 0.7, ease: 'power3.out' })
        : null;
    const yGlow =
      glow && allowCursorEffects && !isLowPower
        ? gsap.quickTo(glow, 'y', { duration: 0.7, ease: 'power3.out' })
        : null;

    const onMove = (event: PointerEvent) => {
      if (!xGlow || !yGlow || event.pointerType !== 'mouse') return;
      const rect = section.getBoundingClientRect();
      xGlow(event.clientX - rect.left);
      yGlow(event.clientY - rect.top);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      section.removeEventListener('pointermove', onMove);
      ctx.revert();
    };
  }, [allowCursorEffects, isLowPower, prefersReduced]);

  const words = [
    { text: 'Turning', accent: false },
    { text: 'complex', accent: false },
    { text: 'technical', accent: false },
    { text: 'ideas', accent: false },
    { text: 'into', accent: false },
    { text: 'software', accent: true },
    { text: 'that', accent: false },
    { text: 'feels', accent: false },
    { text: 'clear,', accent: true },
    { text: 'fast,', accent: true },
    { text: 'and', accent: false },
    { text: 'unmistakably', accent: false },
    { text: 'intentional.', accent: true },
  ];

  return (
    <section
      id="statement"
      ref={sectionRef}
      aria-label="Engineering ethos"
      className="group relative overflow-hidden px-6 py-28 text-canvas sm:px-10 lg:px-14 lg:py-36"
      style={{
        background:
          'radial-gradient(circle at 18% 20%, rgba(36,85,244,0.42) 0%, transparent 45%), radial-gradient(circle at 84% 78%, rgba(24,182,232,0.22) 0%, transparent 48%), linear-gradient(180deg, #122044 0%, #15285A 52%, #122044 100%)',
      }}
    >
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0 opacity-70" />

      {/* Cursor-reactive soft cyan-cobalt illumination */}
      {allowCursorEffects && !isLowPower ? (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle, rgba(24,182,232,0.16) 0%, rgba(36,85,244,0.08) 45%, transparent 72%)',
          }}
        />
      ) : null}

      {/* Sweeping electric-cobalt filament echoing the Hero 3D ribbon + traveling light node */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[320px] w-full -translate-y-1/2 opacity-55"
      >
        <defs>
          <linearGradient id="statementArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2455F4" stopOpacity="0" />
            <stop offset="35%" stopColor="#18B6E8" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#6D5EF9" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#2455F4" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          ref={arcRef}
          d="M -40 310 C 320 40, 680 390, 1080 120 C 1260 0, 1380 140, 1480 90"
          fill="none"
          stroke="url(#statementArcGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {!prefersReduced ? (
          <>
            <circle ref={nodeHaloRef} cx="-40" cy="310" r="14" fill="#18B6E8" fillOpacity="0.22" />
            <circle ref={nodeRef} cx="-40" cy="310" r="4" fill="#FFFFFF" />
          </>
        ) : null}
      </svg>

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
        {/* Vertical luminous stem */}
        <div className="mb-10 flex flex-col items-center">
          <div className="h-14 w-[2px] overflow-hidden rounded-full bg-white/15">
            <div
              ref={lineRef}
              className="h-full w-full origin-top bg-gradient-to-b from-cyan via-cobalt-bright to-violet"
            />
          </div>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-white/[0.06] px-3.5 py-1 font-mono text-[10px] tracking-[0.22em] text-cyan uppercase backdrop-blur-sm">
            <ScrambleLabel text="01 — Ethos" />
          </span>
        </div>

        <p
          ref={wordsRef}
          className="font-display text-[clamp(1.85rem,4.6vw,3.85rem)] leading-[1.13] font-medium tracking-[-0.03em] text-white"
        >
          {words.map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              data-word
              className={
                word.accent
                  ? 'gradient-flow-text mr-[0.26em] inline-block bg-gradient-to-r from-cyan via-[#A5C4FF] to-cyan bg-clip-text text-transparent will-change-transform'
                  : 'mr-[0.26em] inline-block will-change-transform'
              }
            >
              {word.text}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
