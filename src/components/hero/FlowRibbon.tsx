'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

interface FlowRibbonProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

/**
 * Signature electric-blue flowing ribbon (#2455F4 -> #18B6E8 -> #6D5EF9).
 * Anchors the hero composition: sweeps from the top-left calibration edge,
 * curves deliberately behind the headline and through the focal node, and
 * exits downward toward the scroll cue into the next section.
 */
export function FlowRibbon({ containerRef }: FlowRibbonProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const auraPathRef = useRef<SVGPathElement>(null);
  const mainPathRef = useRef<SVGPathElement>(null);
  const filamentPathRef = useRef<SVGPathElement>(null);
  const nodeGroupRef = useRef<SVGGElement>(null);
  const { allowCursorEffects, reducedMotion, isLowPower } = usePerformanceTier();

  useEffect(() => {
    const mainPath = mainPathRef.current;
    const auraPath = auraPathRef.current;
    const filamentPath = filamentPathRef.current;
    const svg = svgRef.current;
    if (!mainPath || !auraPath || !filamentPath || !svg) return;

    const mainLen = mainPath.getTotalLength();
    const filLen = filamentPath.getTotalLength();

    if (reducedMotion) {
      gsap.set([mainPath, auraPath], { strokeDasharray: 'none', strokeDashoffset: 0 });
      gsap.set(filamentPath, { strokeDasharray: 'none', strokeDashoffset: 0 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. Choreographed entrance draw
      gsap.set([mainPath, auraPath], {
        strokeDasharray: mainLen,
        strokeDashoffset: mainLen,
      });
      gsap.set(filamentPath, {
        strokeDasharray: filLen,
        strokeDashoffset: filLen,
      });

      gsap.to([mainPath, auraPath], {
        strokeDashoffset: 0,
        duration: 1.45,
        ease: 'power3.out',
        delay: 0.12,
      });

      gsap.to(filamentPath, {
        strokeDashoffset: 0,
        duration: 1.65,
        ease: 'power3.out',
        delay: 0.22,
      });

      // 2. Scroll-driven progression as user leaves Hero
      if (containerRef.current) {
        gsap.to(svg, {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }
    }, svgRef);

    // 3. Subtle pointer-responsive parallax depth (desktop + capable devices)
    if (!allowCursorEffects || isLowPower || !containerRef.current) {
      return () => ctx.revert();
    }

    const host = containerRef.current;
    const xAura = gsap.quickTo(auraPath, 'x', { duration: 0.9, ease: 'power3.out' });
    const yAura = gsap.quickTo(auraPath, 'y', { duration: 0.9, ease: 'power3.out' });
    const xMain = gsap.quickTo(mainPath, 'x', { duration: 0.65, ease: 'power3.out' });
    const yMain = gsap.quickTo(mainPath, 'y', { duration: 0.65, ease: 'power3.out' });
    const xFil = gsap.quickTo(filamentPath, 'x', { duration: 0.5, ease: 'power3.out' });
    const yFil = gsap.quickTo(filamentPath, 'y', { duration: 0.5, ease: 'power3.out' });
    const xNode = nodeGroupRef.current
      ? gsap.quickTo(nodeGroupRef.current, 'x', { duration: 0.55, ease: 'power3.out' })
      : null;
    const yNode = nodeGroupRef.current
      ? gsap.quickTo(nodeGroupRef.current, 'y', { duration: 0.55, ease: 'power3.out' })
      : null;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      xAura(nx * 14);
      yAura(ny * 10);
      xMain(nx * 22);
      yMain(ny * 14);
      xFil(nx * 30);
      yFil(ny * 18);
      xNode?.(nx * 24);
      yNode?.(ny * 15);
    };

    const handleLeave = () => {
      xAura(0);
      yAura(0);
      xMain(0);
      yMain(0);
      xFil(0);
      yFil(0);
      xNode?.(0);
      yNode?.(0);
    };

    host.addEventListener('pointermove', handleMove, { passive: true });
    host.addEventListener('pointerleave', handleLeave, { passive: true });

    return () => {
      host.removeEventListener('pointermove', handleMove);
      host.removeEventListener('pointerleave', handleLeave);
      ctx.revert();
    };
  }, [allowCursorEffects, containerRef, isLowPower, reducedMotion]);

  const primaryCurve =
    'M -60 220 C 190 120, 340 420, 620 330 C 860 250, 930 95, 1145 185 C 1320 260, 1210 560, 930 610 C 710 650, 680 785, 720 930';

  const secondaryCurve =
    'M -40 242 C 210 142, 355 438, 635 344 C 875 264, 945 112, 1152 198 C 1315 266, 1205 574, 936 622 C 724 660, 690 792, 720 930';

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="ribbonMainGrad" x1="0%" y1="15%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#2455F4" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#18B6E8" stopOpacity="0.95" />
          <stop offset="78%" stopColor="#2455F4" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#6D5EF9" stopOpacity="0.88" />
        </linearGradient>

        <linearGradient id="ribbonAuraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2455F4" stopOpacity="0.14" />
          <stop offset="50%" stopColor="#18B6E8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6D5EF9" stopOpacity="0.12" />
        </linearGradient>

        <linearGradient id="ribbonFilamentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#18B6E8" stopOpacity="0.7" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#2455F4" stopOpacity="0.6" />
        </linearGradient>
      </defs>

      {/* Layer 1: Wide soft ambient cobalt glow ribbon */}
      <path
        ref={auraPathRef}
        d={primaryCurve}
        fill="none"
        stroke="url(#ribbonAuraGrad)"
        strokeWidth="36"
        strokeLinecap="round"
      />

      {/* Layer 2: Crisp primary electric-cobalt flowing ribbon */}
      <path
        ref={mainPathRef}
        d={primaryCurve}
        fill="none"
        stroke="url(#ribbonMainGrad)"
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* Layer 3: Precision cyan/white highlight filament */}
      <path
        ref={filamentPathRef}
        d={secondaryCurve}
        fill="none"
        stroke="url(#ribbonFilamentGrad)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Calibrated focal anchor node on the right curve */}
      <g ref={nodeGroupRef} transform="translate(1145, 185)">
        <circle r="18" fill="#FFFFFF" fillOpacity="0.86" stroke="#2455F4" strokeOpacity="0.35" strokeWidth="1.5" />
        <circle r="6" fill="#2455F4" />
      </g>
    </svg>
  );
}
