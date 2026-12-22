'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { cn } from '@/lib/utils';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle magnetic pull wrapper using GSAP quickTo.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export function Magnetic({ children, className, strength = 0.28 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { allowCursorEffects } = usePerformanceTier();

  useEffect(() => {
    const el = ref.current;
    if (!el || !allowCursorEffects) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    const onMove = (event: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      xTo(relX * strength);
      yTo(relY * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [allowCursorEffects, strength]);

  return (
    <div ref={ref} className={cn('inline-block', className)}>
      {children}
    </div>
  );
}
