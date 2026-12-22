'use client';

import { useRef } from 'react';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { cn } from '@/lib/utils';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  theme?: 'light' | 'dark';
  as?: 'div' | 'article' | 'li';
}

/**
 * GPU-lightweight cursor-reactive lighting card.
 * Updates CSS variables `--mx` and `--my` via RAF-throttled pointer tracking
 * to render a soft ambient interior glow and luminous border highlight
 * without React re-renders. Automatically inert on touch / reduced-motion.
 */
export function SpotlightCard({
  children,
  className,
  theme = 'light',
  as: Tag = 'div',
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const { allowCursorEffects, isLowPower } = usePerformanceTier();

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!allowCursorEffects || isLowPower || event.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;

    const clientX = event.clientX;
    const clientY = event.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${clientX - rect.left}px`);
      el.style.setProperty('--my', `${clientY - rect.top}px`);
    });
  };

  const isDark = theme === 'dark';

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={cardRef as any}
      onPointerMove={handlePointerMove}
      className={cn('group/spot relative overflow-hidden', className)}
    >
      {allowCursorEffects && !isLowPower ? (
        <>
          {/* Interior soft ambient light reflection */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
            style={{
              background: isDark
                ? 'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(24, 182, 232, 0.13), rgba(36, 85, 244, 0.06) 45%, transparent 72%)'
                : 'radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(36, 85, 244, 0.075), rgba(24, 182, 232, 0.035) 45%, transparent 72%)',
            }}
          />
          {/* Crisp perimeter border illumination */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
            style={{
              padding: '1px',
              background: isDark
                ? 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(24, 182, 232, 0.65), rgba(36, 85, 244, 0.25) 50%, transparent 80%)'
                : 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(36, 85, 244, 0.45), rgba(24, 182, 232, 0.18) 50%, transparent 80%)',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
          />
        </>
      ) : null}

      <div className="relative z-10 h-full">{children}</div>
    </Tag>
  );
}
