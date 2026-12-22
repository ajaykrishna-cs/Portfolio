'use client';

import { useEffect, useRef } from 'react';
import { ensureGsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface ClipRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Corner radius matching the wrapped element */
  radius?: string;
  start?: string;
}

/**
 * Cinematic aperture reveal: the wrapped content opens out of a rounded
 * clip-path inset while its contents settle from a slight zoom.
 * One-shot (clears its styles afterwards so shadows and hover tilt are untouched).
 */
export function ClipReveal({
  children,
  className,
  radius = '2rem',
  start = 'top 82%',
}: ClipRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || reduced) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      const isNarrow = window.innerWidth < 768;
      const inset = isNarrow ? '8% 4% 8% 4%' : '16% 12% 16% 12%';
      gsap
        .timeline({ scrollTrigger: { trigger: outer, start, once: true } })
        .fromTo(
          outer,
          { clipPath: `inset(${inset} round ${radius})` },
          {
            clipPath: `inset(0% 0% 0% 0% round ${radius})`,
            duration: 1.5,
            ease: 'expo.out',
            clearProps: 'clipPath',
          },
          0
        )
        .fromTo(
          inner,
          { scale: 1.12, filter: 'brightness(0.92)' },
          { scale: 1, filter: 'brightness(1)', duration: 1.7, ease: 'expo.out', clearProps: 'transform,filter' },
          0
        );
    }, outer);

    return () => ctx.revert();
  }, [reduced, radius, start]);

  return (
    <div ref={outerRef} className={cn('relative', className)}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
