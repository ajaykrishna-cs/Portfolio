'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '@/data/site-config';
import { cn } from '@/lib/utils';
import { MOTION } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Navbar() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [homeSection, setHomeSection] = useState<string>('home');
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === '/';
  const activeSection = isHome
    ? homeSection
    : pathname.startsWith('/projects')
      ? 'projects'
      : pathname.startsWith('/about')
        ? 'about'
        : '';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const sectionIds = siteConfig.nav
      .map((item) => item.sectionId)
      .filter((id): id is string => Boolean(id));

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length === 0) return;
        visible.sort(
          (a, b) =>
            Math.abs(a.boundingClientRect.top - 120) -
            Math.abs(b.boundingClientRect.top - 120)
        );
        if (visible[0]?.target.id) {
          setHomeSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0, 0.05, 0.15, 0.35],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <motion.header
        initial={prefersReduced ? false : { y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: MOTION.easeExpo }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
          mobileOpen
            ? 'border-b border-line-dark bg-navy'
            : scrolled
              ? 'border-b border-line-light bg-canvas/88 shadow-sm shadow-navy/[0.03] backdrop-blur-md'
              : 'border-b border-transparent bg-canvas/60 backdrop-blur-[2px]'
        )}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-14"
        >
          {/* Brand mark */}
          <Link
            href="/"
            className={cn(
              'group flex items-center gap-3 transition-opacity hover:opacity-90',
              mobileOpen ? 'text-canvas' : 'text-navy'
            )}
            aria-label="Ajay Krishna — Home"
          >
            <span
              aria-hidden="true"
              className={cn(
                'relative flex h-7 w-7 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-105 group-active:scale-95',
                mobileOpen ? 'bg-navy-elevated text-canvas ring-1 ring-line-dark-strong' : 'bg-navy text-canvas'
              )}
            >
              <span className="h-2 w-2 rounded-full bg-cobalt transition-all duration-300 group-hover:scale-125 group-hover:bg-cyan" />
            </span>
            <span className="font-display text-xs font-semibold tracking-[0.2em] uppercase">
              {siteConfig.displayName}
            </span>
          </Link>

          {/* Desktop links with magnetic hover halo + spring active pill */}
          <ul
            onMouseLeave={() => setHoveredNav(null)}
            className="hidden items-center gap-1 rounded-full border border-line-light bg-surface/88 px-2 py-1.5 shadow-sm shadow-navy/[0.03] backdrop-blur-md md:flex"
          >
            {siteConfig.nav.map((item) => {
              const isActive = item.sectionId
                ? activeSection === item.sectionId
                : pathname === item.href;
              const isHovered = hoveredNav === item.label && !isActive;

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    onMouseEnter={() => setHoveredNav(item.label)}
                    className={cn(
                      'relative block rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors duration-200',
                      isActive ? 'text-white' : 'text-muted hover:text-navy'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {isHovered ? (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'nav-pill-hover'}
                        transition={MOTION.spring.soft}
                        className="absolute inset-0 rounded-full bg-surface-soft/80"
                      />
                    ) : null}
                    {isActive ? (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'nav-pill-active'}
                        transition={MOTION.spring.stiff}
                        className="absolute inset-0 rounded-full bg-cobalt shadow-sm shadow-cobalt/25"
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right action */}
          <div className="hidden items-center gap-4 md:flex">
            <a
              href={siteConfig.githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-navy uppercase transition-colors hover:text-cobalt"
            >
              <span className="link-underline">GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={cn(
              'inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 active:scale-95 md:hidden',
              mobileOpen
                ? 'border-line-dark-strong bg-navy-elevated text-canvas hover:border-cyan hover:text-cyan'
                : 'border-line-light-strong bg-surface text-navy hover:border-cobalt hover:text-cobalt'
            )}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </motion.header>

      {/* Mobile full-height overlay drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-navy px-6 pt-28 pb-12 text-canvas md:hidden"
          >
            <ul className="space-y-1">
              {siteConfig.nav.map((item, idx) => (
                <li key={item.label} className="overflow-hidden border-b border-line-dark">
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.045 * idx, duration: 0.42, ease: MOTION.easeExpo }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-baseline justify-between py-4 font-display text-3xl font-medium tracking-[-0.02em] text-canvas transition-colors hover:text-cyan"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-muted-light">0{idx + 1}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-line-dark pt-6">
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted-light uppercase">
                {siteConfig.identity}
              </p>
              <a
                href={siteConfig.githubProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.12em] text-cyan uppercase hover:text-white"
              >
                <span>github.com/ajaykrishna-cs</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
