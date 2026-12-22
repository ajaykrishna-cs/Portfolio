'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getProjectCategories, projects } from '@/data/projects';
import { ProjectShowcaseCard } from '@/components/projects/ProjectShowcaseCard';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ProjectsArchiveClient() {
  const categories = ['All', ...getProjectCategories()];
  const [selected, setSelected] = useState<string>('All');
  const prefersReduced = useReducedMotion();

  const visibleProjects =
    selected === 'All'
      ? projects
      : projects.filter((project) => project.category === selected);

  return (
    <div className="space-y-10">
      {/* Filter tabs with animated active spring pill */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center gap-2 border-b border-line-light pb-6"
      >
        {categories.map((category) => {
          const isActive = selected === category;
          const count =
            category === 'All'
              ? projects.length
              : projects.filter((p) => p.category === category).length;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelected(category)}
              className={cn(
                'relative inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] uppercase transition-colors duration-200 active:scale-[0.97]',
                isActive
                  ? 'border-cobalt text-white'
                  : 'border-line-light-strong bg-surface text-muted hover:border-cobalt/50 hover:text-navy'
              )}
            >
              {isActive ? (
                <motion.span
                  layoutId={prefersReduced ? undefined : 'archive-filter-pill'}
                  transition={MOTION.spring.stiff}
                  className="absolute inset-0 rounded-full bg-cobalt shadow-sm shadow-cobalt/20"
                />
              ) : null}
              <span className="relative z-10">{category}</span>
              <span
                className={cn(
                  'relative z-10 text-[10px]',
                  isActive ? 'text-white/80' : 'text-muted'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Rendered directly from central project data source */}
      <motion.div layout={!prefersReduced} className="space-y-12">
        <AnimatePresence mode="popLayout">
          {visibleProjects.map((project, idx) => (
            <motion.div
              key={project.id}
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4, ease: MOTION.easeExpo }}
            >
              <ProjectShowcaseCard
                project={project}
                reversed={idx % 2 === 1}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
