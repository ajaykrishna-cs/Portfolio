'use client';

import { useSyncExternalStore } from 'react';

const COARSE_QUERY = '(pointer: coarse)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeMedia(query: string, cb: () => void) {
  const mql = window.matchMedia(query);
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
}

export function usePerformanceTier() {
  const isTouch = useSyncExternalStore(
    (cb) => subscribeMedia(COARSE_QUERY, cb),
    () => window.matchMedia(COARSE_QUERY).matches,
    () => false
  );

  const reducedMotion = useSyncExternalStore(
    (cb) => subscribeMedia(REDUCED_QUERY, cb),
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false
  );

  const isLowPower = useSyncExternalStore(
    () => () => {},
    () => {
      const cores = navigator.hardwareConcurrency || 4;
      const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      return cores <= 4 || (typeof mem === 'number' && mem <= 4);
    },
    () => false
  );

  return {
    isTouch,
    reducedMotion,
    isLowPower,
    allowCursorEffects: !isTouch && !reducedMotion,
    allowHeavyBlur: !isLowPower && !reducedMotion,
  };
}
