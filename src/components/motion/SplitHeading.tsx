'use client';

import { useEffect, useRef } from 'react';
import { ensureGsap, SplitText } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface SplitHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'p';
  id?: string;
  className?: string;
  children: string;
  /** Granularity of the masked reveal */
  type?: 'lines' | 'words' | 'chars';
  /** Play when scrolled into view, or immediately on mount */
  trigger?: 'scroll' | 'mount';
  delay?: number;
}

/**
 * Masked typographic reveal powered by GSAP SplitText.
 * Text slides up from behind per-line masks; re-splits automatically on
 * resize / font load. Renders plain, fully readable text when reduced
 * motion is preferred or JavaScript is unavailable.
 */
export function SplitHeading({
  as = 'h2',
  id,
  className,
  children,
  type = 'lines',
  trigger = 'scroll',
  delay = 0,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      SplitText.create(el, {
        type: type === 'chars' ? 'lines,words,chars' : type === 'words' ? 'lines,words' : 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          const targets =
            type === 'chars' ? self.chars : type === 'words' ? self.words : self.lines;
          return gsap.from(targets, {
            yPercent: 115,
            rotate: type === 'lines' ? 2.5 : 0,
            duration: type === 'chars' ? 0.95 : 1.15,
            ease: 'expo.out',
            stagger: type === 'chars' ? 0.016 : type === 'words' ? 0.045 : 0.1,
            delay,
            scrollTrigger:
              trigger === 'scroll'
                ? { trigger: el, start: 'top 88%', once: true }
                : undefined,
          });
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reduced, type, trigger, delay]);

  if (as === 'h1') {
    return (
      <h1 ref={ref as React.RefObject<HTMLHeadingElement>} id={id} className={className}>
        {children}
      </h1>
    );
  }
  if (as === 'h3') {
    return (
      <h3 ref={ref as React.RefObject<HTMLHeadingElement>} id={id} className={className}>
        {children}
      </h3>
    );
  }
  if (as === 'p') {
    return (
      <p ref={ref as React.RefObject<HTMLParagraphElement>} id={id} className={className}>
        {children}
      </p>
    );
  }
  return (
    <h2 ref={ref as React.RefObject<HTMLHeadingElement>} id={id} className={className}>
      {children}
    </h2>
  );
}
