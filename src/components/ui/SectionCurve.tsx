'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface SectionCurveProps {
  /** Color of the section ABOVE the bridge */
  topColor: string;
  /** Color of the section BELOW the bridge */
  bottomColor: string;
  /** Direction of the sweep */
  variant?: 'arch-up' | 'wave-right' | 'wave-left';
  /** Optional glowing cobalt rim along the curve seam */
  showGlowLine?: boolean;
}

/**
 * Architectural curved transition bridge between light (#F5F6FA) and
 * luminous sapphire-cobalt (#122044) sections — eliminates harsh flat cuts
 * and responds subtly to scroll progress for a continuous fluid feel.
 */
export function SectionCurve({
  topColor,
  bottomColor,
  variant = 'arch-up',
  showGlowLine = true,
}: SectionCurveProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const prefersReduced = useReducedMotion();

  const paths = {
    'arch-up': {
      fill: 'M 0 110 C 360 10, 1080 10, 1440 110 L 1440 140 L 0 140 Z',
      line: 'M 0 110 C 360 10, 1080 10, 1440 110',
    },
    'wave-right': {
      fill: 'M 0 42 C 420 130, 980 0, 1440 88 L 1440 140 L 0 140 Z',
      line: 'M 0 42 C 420 130, 980 0, 1440 88',
    },
    'wave-left': {
      fill: 'M 0 88 C 460 0, 1020 130, 1440 42 L 1440 140 L 0 140 Z',
      line: 'M 0 88 C 460 0, 1020 130, 1440 42',
    },
  }[variant];

  useEffect(() => {
    if (prefersReduced || !wrapRef.current || !svgRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        svgRef.current,
        { scaleY: 1.28, transformOrigin: 'bottom center' },
        {
          scaleY: 0.78,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative -my-px w-full overflow-hidden leading-none"
      style={{ backgroundColor: topColor }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="block h-16 w-full sm:h-24 lg:h-28"
      >
        {showGlowLine ? (
          <defs>
            <linearGradient id={`seamGlow-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2455F4" stopOpacity="0" />
              <stop offset="35%" stopColor="#2455F4" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#18B6E8" stopOpacity="0.85" />
              <stop offset="78%" stopColor="#6D5EF9" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#6D5EF9" stopOpacity="0" />
            </linearGradient>
          </defs>
        ) : null}

        <path d={paths.fill} fill={bottomColor} />

        {showGlowLine ? (
          <path
            d={paths.line}
            fill="none"
            stroke={`url(#seamGlow-${variant})`}
            strokeWidth="2.5"
          />
        ) : null}
      </svg>
    </div>
  );
}
