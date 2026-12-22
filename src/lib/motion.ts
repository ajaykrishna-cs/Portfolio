export const MOTION = {
  /** Primary studio exponential deceleration curve */
  easeExpo: [0.16, 1, 0.3, 1] as const,
  /** Smooth editorial transition curve */
  easeSmooth: [0.22, 1, 0.36, 1] as const,
  /** Crisp micro-interaction curve */
  easeSnappy: [0.2, 0, 0, 1] as const,
  /** GSAP equivalent */
  gsapEase: 'power3.out',
  /** Standard reveal durations */
  duration: {
    fast: 0.35,
    base: 0.65,
    slow: 0.9,
  },
  /** Spring presets for Framer Motion */
  spring: {
    stiff: { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.8 },
    soft: { type: 'spring' as const, stiffness: 210, damping: 26, mass: 0.9 },
  },
};
