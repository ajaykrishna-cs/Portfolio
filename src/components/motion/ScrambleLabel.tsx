'use client';

import { useEffect, useRef } from 'react';
import { ensureGsap, SCRAMBLE_CHARS } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ScrambleLabelProps {
  text: string;
  className?: string;
  /** Re-decode on hover for interactive labels */
  replayOnHover?: boolean;
}

/**
 * Technical "decoding" label: glyphs scramble and resolve into the final text
 * the first time the label scrolls into view.
 */
export function ScrambleLabel({ text, className, replayOnHover = false }: ScrambleLabelProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.to(el, {
        duration: 1.1,
        ease: 'none',
        scrambleText: { text, chars: SCRAMBLE_CHARS, speed: 0.55, revealDelay: 0.15 },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      });
    }, el);

    const host = el.parentElement;
    const onEnter = () => {
      gsap.to(el, {
        duration: 0.6,
        ease: 'none',
        overwrite: true,
        scrambleText: { text, chars: SCRAMBLE_CHARS, speed: 0.8 },
      });
    };
    if (replayOnHover && host) host.addEventListener('mouseenter', onEnter);

    return () => {
      if (replayOnHover && host) host.removeEventListener('mouseenter', onEnter);
      ctx.revert();
    };
  }, [reduced, text, replayOnHover]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
