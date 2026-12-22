'use client';

import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface RevealTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function RevealText({
  children,
  className,
  delay = 0,
  yOffset = 20,
}: RevealTextProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: MOTION.duration.base,
        delay,
        ease: MOTION.easeExpo,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
