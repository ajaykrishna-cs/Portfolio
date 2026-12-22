'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { siteConfig } from '@/data/site-config';
import { MOTION } from '@/lib/motion';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { Magnetic } from '@/components/motion/Magnetic';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { ScrambleLabel } from '@/components/motion/ScrambleLabel';
import { FlowRibbon } from '@/components/hero/FlowRibbon';
import type { HeroSceneState } from '@/components/hero/three/LiquidRibbonScene';

const HeroRibbonCanvas = dynamic(
  () =>
    import('@/components/hero/three/HeroRibbonCanvas').then(
      (mod) => mod.HeroRibbonCanvas
    ),
  { ssr: false }
);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyColRef = useRef<HTMLDivElement>(null);
  const focusColRef = useRef<HTMLDivElement>(null);
  const cursorLightRef = useRef<HTMLDivElement>(null);
  const { allowCursorEffects, reducedMotion: prefersReduced, isLowPower } = usePerformanceTier();
  const [inView, setInView] = useState(true);
  const [useFallback, setUseFallback] = useState(false);

  const sceneStateRef = useRef<HeroSceneState>({
    pointerX: 0,
    pointerY: 0,
    scroll: 0,
    impulseTime: -10,
  });

  const handleFallback = useCallback(() => {
    setUseFallback(true);
  }, []);

  // Suspend WebGL rendering whenever Hero leaves the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setInView(entries[0].isIntersecting);
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Wire pointer parallax, ambient spotlight, click ripple impulse, and layered scroll depth
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          sceneStateRef.current.scroll = self.progress;
        },
      });

      if (!prefersReduced) {
        if (copyColRef.current) {
          gsap.to(copyColRef.current, {
            y: -34,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.35,
            },
          });
        }
        if (focusColRef.current) {
          gsap.to(focusColRef.current, {
            y: -62,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.45,
            },
          });
        }
      }
    }, sectionRef);

    const light = cursorLightRef.current;
    const xLight =
      light && allowCursorEffects && !isLowPower
        ? gsap.quickTo(light, 'x', { duration: 0.75, ease: 'power3.out' })
        : null;
    const yLight =
      light && allowCursorEffects && !isLowPower
        ? gsap.quickTo(light, 'y', { duration: 0.75, ease: 'power3.out' })
        : null;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      sceneStateRef.current.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      sceneStateRef.current.pointerY = -(event.clientY / window.innerHeight) * 2 + 1;

      if (xLight && yLight) {
        const rect = el.getBoundingClientRect();
        xLight(event.clientX - rect.left);
        yLight(event.clientY - rect.top);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('a, button')) return;
      sceneStateRef.current.impulseTime = performance.now() / 1000;
    };

    const onPointerLeave = () => {
      sceneStateRef.current.pointerX = 0;
      sceneStateRef.current.pointerY = 0;
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerdown', onPointerDown, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointerleave', onPointerLeave);
      ctx.revert();
    };
  }, [allowCursorEffects, isLowPower, prefersReduced]);

  const line1Words = siteConfig.heroHeadlineLines[0].split(' ');
  let charCounter = 0;

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Hero introduction"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-canvas px-6 pt-28 pb-10 sm:px-10 lg:px-14 lg:pt-32 lg:pb-12"
    >
      {/* Fine architectural grid + subtle ambient cobalt/cyan lighting */}
      <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0 z-0" />

      {/* Cursor-reactive soft cobalt-cyan studio ambient spotlight */}
      {allowCursorEffects && !isLowPower ? (
        <div
          ref={cursorLightRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(36,85,244,0.11) 0%, rgba(24,182,232,0.06) 38%, transparent 70%)',
          }}
        />
      ) : null}

      <div
        aria-hidden="true"
        className="animate-aura-slow pointer-events-none absolute -top-24 right-[-10%] z-0 h-[560px] w-[560px] rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(36,85,244,0.16) 0%, rgba(24,182,232,0.09) 42%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-120px] left-[-8%] z-0 h-[420px] w-[420px] rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(109,94,249,0.11) 0%, transparent 68%)',
        }}
      />

      {/* Dimensional 3D liquid-cobalt ribbon & sculptural lens (with automatic SVG fallback) */}
      {useFallback ? (
        <FlowRibbon containerRef={sectionRef} />
      ) : (
        <HeroRibbonCanvas
          sceneState={sceneStateRef}
          inView={inView}
          onFallback={handleFallback}
        />
      )}

      {/* Subtle left-side readability veil so oversized type stays razor-sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-canvas/88 via-canvas/45 to-transparent max-md:from-canvas/92 max-md:via-canvas/68 max-md:to-canvas/28"
      />

      {/* Top calibrated coordinate strip with animated hairline & light trail */}
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION.duration.base, ease: MOTION.easeExpo }}
          className="flex w-full items-center justify-between pb-4"
        >
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cobalt opacity-55" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cobalt" />
            </span>
            <p className="font-mono text-[11px] font-medium tracking-[0.2em] text-navy uppercase">
              <ScrambleLabel text={siteConfig.displayName} replayOnHover />
            </p>
          </div>

          <p className="rounded-full border border-line-light bg-canvas/85 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.16em] text-navy/75 uppercase backdrop-blur-sm">
            <ScrambleLabel text={siteConfig.location} />
          </p>
        </motion.div>

        {/* Choreographed top architectural rule + cobalt light glint */}
        <div className="relative h-px w-full overflow-hidden bg-line-light" aria-hidden="true">
          <motion.div
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.05, delay: 0.1, ease: MOTION.easeExpo }}
            className="h-full w-full origin-left bg-gradient-to-r from-cobalt/45 via-cyan/35 to-transparent"
          />
        </div>
      </div>

      {/* Main editorial composition */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-end gap-12 py-14 lg:grid-cols-12 lg:py-8">
        <div ref={copyColRef} className="space-y-8 will-change-transform lg:col-span-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: MOTION.duration.base, delay: 0.08, ease: MOTION.easeExpo }}
            className="inline-flex items-center gap-2.5 rounded-full border border-cobalt/25 bg-surface/92 px-3.5 py-1.5 shadow-sm shadow-cobalt/10 backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cobalt" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-cobalt uppercase">
              {siteConfig.identity}
            </span>
          </motion.div>

          {/* Character-choreographed oversized editorial headline */}
          <h1
            aria-label={siteConfig.heroHeadlineLines.join(' ')}
            className="font-display text-[clamp(3.25rem,8.8vw,7.25rem)] leading-[0.92] font-semibold tracking-[-0.045em] text-navy"
          >
            {/* Line 1: Character-by-character masked wave reveal */}
            <span className="block pb-1.5" aria-hidden="true">
              {line1Words.map((word, wIdx) => (
                <span
                  key={word}
                  className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-1 last:mr-0"
                >
                  {Array.from(word).map((ch, cIdx) => {
                    const idx = charCounter++;
                    return (
                      <motion.span
                        key={`${word}-${cIdx}`}
                        className="inline-block will-change-transform"
                        initial={prefersReduced ? false : { y: '112%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        transition={{
                          duration: 0.82,
                          delay: 0.14 + idx * 0.022 + wIdx * 0.03,
                          ease: MOTION.easeExpo,
                        }}
                      >
                        {ch}
                      </motion.span>
                    );
                  })}
                </span>
              ))}
            </span>

            {/* Line 2: "that" character wave + living cobalt-cyan gradient "matter." with light trail */}
            <span className="block pb-1.5" aria-hidden="true">
              <span className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-1">
                {Array.from('that').map((ch, cIdx) => (
                  <motion.span
                    key={`that-${cIdx}`}
                    className="inline-block text-navy will-change-transform"
                    initial={prefersReduced ? false : { y: '112%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.82,
                      delay: 0.42 + cIdx * 0.024,
                      ease: MOTION.easeExpo,
                    }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>

              <span className="relative inline-block overflow-hidden align-bottom pb-2">
                <motion.span
                  className="gradient-flow-text inline-block bg-gradient-to-r from-navy via-cobalt via-50% to-cyan bg-clip-text text-transparent will-change-transform"
                  initial={prefersReduced ? false : { y: '112%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.92,
                    delay: 0.52,
                    ease: MOTION.easeExpo,
                  }}
                >
                  matter.
                </motion.span>

                {/* Signature cobalt-cyan light underline drawing across "matter." */}
                <motion.span
                  initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.85, delay: 0.86, ease: MOTION.easeExpo }}
                  className="absolute right-1 bottom-0.5 left-0 h-[3px] origin-left rounded-full bg-gradient-to-r from-cobalt via-cyan to-violet/70"
                />
              </span>
            </span>
          </h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION.duration.base, delay: 0.62, ease: MOTION.easeExpo }}
            className="max-w-xl text-base leading-relaxed text-navy/75 sm:text-lg"
          >
            {siteConfig.heroSubline}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION.duration.base, delay: 0.72, ease: MOTION.easeExpo }}
            className="flex flex-wrap items-center gap-4 pt-1"
          >
            <Magnetic>
              <Link
                href="/#projects"
                data-cursor="VIEW"
                className="btn-sheen group relative inline-flex items-center gap-3 rounded-full bg-cobalt px-7 py-3.5 text-xs font-semibold tracking-[0.1em] text-white uppercase shadow-lg shadow-cobalt/25 transition-all duration-300 hover:bg-navy hover:shadow-xl hover:shadow-cobalt/30 active:scale-[0.97]"
              >
                <span className="relative z-10">Explore Work</span>
                <span className="relative z-10 inline-flex h-4 w-4 items-center justify-center overflow-hidden">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-5" />
                  <ArrowRight className="absolute h-4 w-4 -translate-x-5 transition-transform duration-300 ease-out group-hover:translate-x-0" />
                </span>
              </Link>
            </Magnetic>

            <Magnetic strength={0.2}>
              <Link
                href="/#contact"
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-line-light-strong bg-surface/92 px-7 py-3.5 text-xs font-semibold tracking-[0.1em] text-navy uppercase backdrop-blur-sm transition-all duration-300 hover:border-cobalt hover:bg-white hover:text-cobalt hover:shadow-md hover:shadow-cobalt/10 active:scale-[0.97]"
              >
                <span>Get in Touch</span>
              </Link>
            </Magnetic>
          </motion.div>
        </div>

        {/* Right contextual studio specification block with cursor spotlight */}
        <motion.div
          ref={focusColRef}
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.78, ease: MOTION.easeExpo }}
          className="will-change-transform lg:col-span-4"
        >
          <SpotlightCard
            theme="light"
            className="rounded-2xl border border-line-light bg-surface/88 p-6 shadow-lg shadow-navy/[0.05] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cobalt/30 hover:shadow-xl hover:shadow-cobalt/[0.08]"
          >
            <div className="flex items-center justify-between border-b border-line-light pb-3">
              <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                Focus
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-cobalt uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan" aria-hidden="true" />
                <span>Active</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-navy">
              Building practical web utilities, design intelligence systems, and interactive
              software interfaces.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Software Engineering', 'Web Systems', 'Applied AI'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-transparent bg-surface-soft px-3 py-1 font-mono text-[10px] tracking-[0.08em] text-navy uppercase transition-colors duration-200 hover:border-cobalt/25 hover:bg-canvas-ice hover:text-cobalt"
                >
                  {tag}
                </span>
              ))}
            </div>
          </SpotlightCard>
        </motion.div>
      </div>

      {/* Bottom connected scroll anchor */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: MOTION.duration.base, delay: 0.9, ease: MOTION.easeExpo }}
        className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-line-light pt-5"
      >
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase sm:text-[11px]">
          {siteConfig.statusLine}
        </p>

        <div className="flex items-center gap-6">
          <p className="hidden font-mono text-[10px] tracking-[0.18em] text-muted uppercase md:block">
            Move · Click · Scroll
          </p>
          <a
            href="#statement"
            className="group inline-flex items-center gap-2.5 font-mono text-[11px] font-medium tracking-[0.16em] text-navy uppercase transition-colors hover:text-cobalt"
          >
            <span className="link-underline">Scroll</span>
            <span className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-line-light-strong bg-surface transition-all duration-300 group-hover:border-cobalt group-hover:bg-cobalt group-hover:text-white group-active:scale-95">
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
