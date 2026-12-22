'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ScrambleLabel } from '@/components/motion/ScrambleLabel';
import { SplitHeading } from '@/components/motion/SplitHeading';

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  headingId?: string;
  as?: 'h1' | 'h2';
  theme?: 'light' | 'dark';
  description?: string;
  className?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  headingId,
  as: HeadingTag = 'h2',
  theme = 'light',
  description,
  className,
}: SectionHeaderProps) {
  const isDark = theme === 'dark';
  const prefersReduced = useReducedMotion();

  return (
    <div className={cn('space-y-4', className)}>
      <div
        className={cn(
          'flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] uppercase',
          isDark ? 'text-muted-light' : 'text-muted'
        )}
      >
        <span className={isDark ? 'text-cyan' : 'text-cobalt'}>{index}</span>
        <motion.span
          initial={prefersReduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: MOTION.easeExpo }}
          className={cn(
            'inline-block h-px w-8 origin-left',
            isDark ? 'bg-gradient-to-r from-cyan to-line-dark-strong' : 'bg-gradient-to-r from-cobalt to-line-light-strong'
          )}
          aria-hidden="true"
        />
        <ScrambleLabel text={eyebrow} />
      </div>

      <SplitHeading
        as={HeadingTag}
        id={headingId}
        type="words"
        trigger={HeadingTag === 'h1' ? 'mount' : 'scroll'}
        className={cn(
          'font-display text-3xl font-medium tracking-[-0.035em] sm:text-4xl lg:text-5xl',
          isDark ? 'text-canvas' : 'text-navy'
        )}
      >
        {title}
      </SplitHeading>

      {description ? (
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.12, ease: MOTION.easeExpo }}
          className={cn(
            'max-w-2xl text-sm leading-relaxed sm:text-base',
            isDark ? 'text-muted-light' : 'text-muted'
          )}
        >
          {description}
        </motion.p>
      ) : null}
    </div>
  );
}
