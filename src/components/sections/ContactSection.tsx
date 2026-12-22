'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '@/components/ui/SocialIcons';
import { siteConfig } from '@/data/site-config';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { RevealText } from '@/components/ui/RevealText';
import { Magnetic } from '@/components/motion/Magnetic';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { SplitHeading } from '@/components/motion/SplitHeading';
import { ScrambleLabel } from '@/components/motion/ScrambleLabel';
import { cn } from '@/lib/utils';

const iconMap = {
  github: GitHubIcon,
  email: Mail,
  linkedin: LinkedInIcon,
} as const;

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const curveRef = useRef<SVGPathElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedId(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 2200);
    } catch {
      // Ignore clipboard permission failure silently
    }
  };

  useEffect(() => {
    if (prefersReduced || !sectionRef.current || !curveRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const path = curveRef.current;
      if (!path) return;
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative overflow-hidden px-6 py-28 text-canvas sm:px-10 lg:px-14 lg:py-36"
      style={{
        background:
          'radial-gradient(circle at 75% 15%, rgba(36,85,244,0.38) 0%, transparent 48%), radial-gradient(circle at 15% 85%, rgba(24,182,232,0.18) 0%, transparent 46%), linear-gradient(180deg, #122044 0%, #0E1936 100%)',
      }}
    >
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="animate-aura-slow pointer-events-none absolute -top-24 right-[-6%] h-[460px] w-[460px] rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(36,85,244,0.42) 0%, rgba(24,182,232,0.12) 48%, transparent 72%)',
        }}
      />

      {/* Closing signature electric-cobalt curve drawn on scroll */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full opacity-45"
      >
        <defs>
          <linearGradient id="finaleRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2455F4" stopOpacity="0" />
            <stop offset="45%" stopColor="#18B6E8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#6D5EF9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          ref={curveRef}
          d="M 0 280 C 360 120, 720 340, 1080 170 C 1260 85, 1370 150, 1440 120"
          fill="none"
          stroke="url(#finaleRibbon)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl">
        <SpotlightCard
          theme="dark"
          className="rounded-3xl border border-line-dark bg-navy-elevated/75 p-8 shadow-2xl shadow-black/25 backdrop-blur-md sm:p-12 lg:p-16"
        >
          {/* Top subtle cyan light rim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent"
          />

          <div className="max-w-3xl space-y-6">
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-muted-light uppercase">
              <span className="text-cyan">06</span>
              <motion.span
                initial={prefersReduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.7, ease: MOTION.easeExpo }}
                className="inline-block h-px w-8 origin-left bg-gradient-to-r from-cyan to-line-dark-strong"
                aria-hidden="true"
              />
              <ScrambleLabel text="Contact" />
            </div>

            <SplitHeading
              as="h2"
              id="contact-heading"
              type="words"
              className="font-display text-[clamp(2.25rem,5.6vw,4.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-white"
            >
              {siteConfig.contactHeadline}
            </SplitHeading>

            <RevealText delay={0.1}>
              <p className="max-w-xl text-sm leading-relaxed text-muted-light sm:text-base">
                {siteConfig.contactSubline}
              </p>
            </RevealText>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
            {siteConfig.socials.map((social, idx) => {
              const Icon = iconMap[social.id];
              const isExternal = social.href.startsWith('http');
              const isCopied = copiedId === social.id;

              return (
                <motion.div
                  key={social.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: MOTION.duration.base,
                    delay: 0.1 + idx * 0.07,
                    ease: MOTION.easeExpo,
                  }}
                >
                  <Magnetic className="h-full w-full" strength={0.14}>
                    {social.copyValue ? (
                      <div
                        className={cn(
                          'btn-sheen group relative flex h-full w-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300',
                          social.isPlaceholder
                            ? 'border-dashed border-line-dark-strong bg-navy/60 hover:-translate-y-1 hover:border-cyan/60'
                            : 'border-line-dark bg-navy/85 hover:-translate-y-1 hover:border-cyan/60 hover:bg-cobalt/20 hover:shadow-lg hover:shadow-cobalt/20'
                        )}
                      >
                        {/* Primary click target opens Gmail Compose directly */}
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="GMAIL"
                          aria-label={`Compose email to ${social.value} in Gmail`}
                          className="absolute inset-0 z-10 rounded-2xl"
                        />

                        <div className="relative flex items-center justify-between">
                          <span className="pointer-events-none flex h-9 w-9 items-center justify-center rounded-xl border border-line-dark bg-white/[0.04] transition-colors duration-300 group-hover:border-cyan/45 group-hover:bg-cyan/15">
                            <Icon className="h-4 w-4 text-cyan transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                          </span>

                          {/* Side option: Copy Email button + Gmail indicator */}
                          <div className="relative z-20 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(social.id, social.copyValue!)}
                              aria-label={`Copy ${social.value} to clipboard`}
                              data-cursor="COPY"
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase transition-all duration-200 active:scale-95',
                                isCopied
                                  ? 'border-cyan bg-cyan text-navy shadow-sm shadow-cyan/30'
                                  : 'border-line-dark-strong bg-white/[0.06] text-muted-light hover:border-cyan hover:bg-cyan/15 hover:text-white'
                              )}
                            >
                              <AnimatePresence mode="wait" initial={false}>
                                {isCopied ? (
                                  <motion.span
                                    key="copied"
                                    initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={prefersReduced ? undefined : { opacity: 0 }}
                                    transition={{ duration: 0.16 }}
                                    className="inline-flex items-center gap-1 font-semibold"
                                  >
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    <span>Copied</span>
                                  </motion.span>
                                ) : (
                                  <motion.span
                                    key="copy"
                                    initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={prefersReduced ? undefined : { opacity: 0 }}
                                    transition={{ duration: 0.16 }}
                                    className="inline-flex items-center gap-1"
                                  >
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                    <span>Copy</span>
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </button>

                            <ArrowUpRight
                              aria-hidden="true"
                              className="pointer-events-none h-4 w-4 text-muted-light transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                            />
                          </div>
                        </div>

                        <div className="pointer-events-none relative mt-8 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] tracking-[0.18em] text-white uppercase">
                              {social.label}
                            </span>
                            <span className="rounded border border-cyan/30 bg-cyan/10 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-cyan uppercase">
                              Gmail
                            </span>
                          </div>
                          <p className="truncate text-sm text-muted-light transition-colors group-hover:text-white">
                            {social.value}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <a
                        href={social.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        data-cursor="OPEN"
                        className={cn(
                          'btn-sheen group flex h-full w-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300 active:scale-[0.98]',
                          social.isPlaceholder
                            ? 'border-dashed border-line-dark-strong bg-navy/60 hover:-translate-y-1 hover:border-cyan/60'
                            : 'border-line-dark bg-navy/85 hover:-translate-y-1 hover:border-cyan/60 hover:bg-cobalt/20 hover:shadow-lg hover:shadow-cobalt/20'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line-dark bg-white/[0.04] transition-colors duration-300 group-hover:border-cyan/45 group-hover:bg-cyan/15">
                            <Icon className="h-4 w-4 text-cyan transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-muted-light transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                        </div>

                        <div className="mt-8 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] tracking-[0.18em] text-white uppercase">
                              {social.label}
                            </span>
                            {social.isPlaceholder ? (
                              <span className="rounded border border-line-dark px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-muted-light uppercase">
                                Placeholder
                              </span>
                            ) : null}
                          </div>
                          <p className="truncate text-sm text-muted-light transition-colors group-hover:text-white">
                            {social.value}
                          </p>
                        </div>
                      </a>
                    )}
                  </Magnetic>
                </motion.div>
              );
            })}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
