'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { cn } from '@/lib/utils';

/**
 * Precision studio cursor follower.
 *
 * Positioning is handled on outer wrapper nodes via GSAP (`xPercent/yPercent: -50`
 * + `gsap.quickTo` with ZERO CSS transform transitions) so the dot stays locked
 * directly to the pointer tip and the outer ring tracks smoothly with zero drift.
 * Visual morphing (size, fill, label) is isolated on inner child elements.
 */
export function CustomCursor() {
  const { allowCursorEffects, isLowPower } = usePerformanceTier();
  const dotWrapRef = useRef<HTMLDivElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);

  const pathname = usePathname();
  const [cursorMeta, setCursorMeta] = useState<{
    pathname: string;
    label: string | null;
    isInteractive: boolean;
  }>({ pathname, label: null, isInteractive: false });
  const [visible, setVisible] = useState(false);

  const label = cursorMeta.pathname === pathname ? cursorMeta.label : null;
  const isInteractive = cursorMeta.pathname === pathname ? cursorMeta.isInteractive : false;

  useEffect(() => {
    if (!allowCursorEffects || isLowPower) return;
    const dot = dotWrapRef.current;
    const ring = ringWrapRef.current;
    if (!dot || !ring) return;

    // Center both wrappers directly on their (x, y) coordinates via GSAP only
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });

    const xRing = gsap.quickTo(ring, 'x', { duration: 0.22, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.22, ease: 'power3.out' });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
        // Snap ring immediately on first entry so it doesn't fly in from offscreen
        gsap.set([dot, ring], { x: event.clientX, y: event.clientY });
      } else {
        // Lock precision dot directly to cursor coordinates — zero lag
        gsap.set(dot, { x: event.clientX, y: event.clientY });
        xRing(event.clientX);
        yRing(event.clientY);
      }

      const target = event.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>('[data-cursor]');
      if (cursorTarget) {
        setCursorMeta({
          pathname,
          label: cursorTarget.dataset.cursor || null,
          isInteractive: true,
        });
      } else if (target?.closest('a, button, [role="button"]')) {
        setCursorMeta({ pathname, label: null, isInteractive: true });
      } else {
        setCursorMeta({ pathname, label: null, isInteractive: false });
      }
    };

    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setCursorMeta({ pathname, label: null, isInteractive: false });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [allowCursorEffects, isLowPower, pathname]);

  if (!allowCursorEffects || isLowPower) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 z-[90] hidden transition-opacity duration-200 md:block',
        visible ? 'opacity-100' : 'opacity-0'
      )}
    >
      {/* Core precision dot — outer node is strictly GSAP-positioned */}
      <div
        ref={dotWrapRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <span
          className={cn(
            'block rounded-full bg-cobalt transition-[width,height,opacity] duration-150 ease-out',
            label
              ? 'h-0 w-0 opacity-0'
              : isInteractive
                ? 'h-2 w-2 opacity-95'
                : 'h-1.5 w-1.5 opacity-60'
          )}
        />
      </div>

      {/* Trailing outer ring / pill — outer node is strictly GSAP-positioned */}
      <div
        ref={ringWrapRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <span
          className={cn(
            'flex items-center justify-center rounded-full border transition-[width,height,padding,background-color,border-color,color,opacity] duration-200 ease-out',
            label
              ? 'h-8 min-w-[64px] border-cobalt bg-cobalt px-3 text-white opacity-100 shadow-lg shadow-cobalt/25'
              : isInteractive
                ? 'h-9 w-9 border-cobalt/65 bg-cobalt/10 opacity-100'
                : 'h-6 w-6 border-navy/18 bg-transparent opacity-65'
          )}
        >
          {label ? (
            <span className="font-mono text-[10px] font-medium tracking-[0.16em] uppercase">
              {label}
            </span>
          ) : null}
        </span>
      </div>
    </div>
  );
}
