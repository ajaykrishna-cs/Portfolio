'use client';

import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { siteConfig } from '@/data/site-config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Footer() {
  const year = new Date().getFullYear();
  const prefersReduced = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="relative z-10 border-t border-line-dark bg-navy-deep text-canvas">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-12 sm:px-10 md:flex-row md:items-end md:justify-between lg:px-14">
        <div className="space-y-1.5">
          <p className="font-display text-sm font-semibold tracking-[0.22em] text-white uppercase">
            {siteConfig.displayName}
          </p>
          <p className="text-xs tracking-[0.06em] text-muted-light">
            {siteConfig.identity}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-6">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="link-underline font-mono text-[11px] tracking-[0.14em] text-muted-light uppercase transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/projects"
            className="link-underline font-mono text-[11px] tracking-[0.14em] text-muted-light uppercase transition-colors hover:text-white"
          >
            Archive
          </Link>
          <Link
            href="/about"
            className="link-underline font-mono text-[11px] tracking-[0.14em] text-muted-light uppercase transition-colors hover:text-white"
          >
            About Page
          </Link>
        </nav>

        <div className="flex items-center gap-5">
          <p className="font-mono text-[11px] tracking-[0.12em] text-muted-light">
            © {year} {siteConfig.name}
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-dark-strong bg-white/[0.04] text-muted-light transition-all duration-300 hover:border-cyan hover:bg-cyan hover:text-navy active:scale-95"
          >
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
