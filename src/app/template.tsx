'use client';

import { motion } from 'framer-motion';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Global Next.js App Router page transition wrapper.
 * Fast, non-blocking top cobalt light sweep + crisp vertical entrance so
 * route transitions feel seamless without obscuring navigation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Swift electric-cobalt curtain lifting below navbar */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.56, ease: MOTION.easeExpo }}
        className="pointer-events-none fixed inset-0 z-[45] origin-top"
        style={{
          background:
            'linear-gradient(180deg, #122044 0%, #1C3BA8 52%, #2455F4 88%, #18B6E8 100%)',
        }}
      />

      {/* Top cobalt accent progress sweep */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{
          scaleX: { duration: 0.55, ease: MOTION.easeExpo },
          opacity: { duration: 0.3, delay: 0.38 },
        }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[86] h-[2.5px] origin-left bg-gradient-to-r from-cobalt via-cyan to-violet"
      />

      {/* Page content entrance */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1, ease: MOTION.easeExpo }}
      >
        {children}
      </motion.div>
    </div>
  );
}
