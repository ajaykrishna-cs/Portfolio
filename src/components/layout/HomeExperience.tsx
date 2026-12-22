'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroSection } from '@/components/hero/HeroSection';
import { StatementSection } from '@/components/sections/StatementSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { TechnologySection } from '@/components/sections/TechnologySection';
import { ContactSection } from '@/components/sections/ContactSection';
import { Footer } from '@/components/layout/Footer';
import { SectionCurve } from '@/components/ui/SectionCurve';

export function HomeExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
        onUpdate: (self) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen w-full overflow-x-clip">
      {/* Subtle fixed electric-cobalt scroll-progress hairline */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-cobalt via-cyan to-violet"
        style={{ transform: 'scaleX(0)' }}
      />

      <main id="main-content">
        <HeroSection />
        <SectionCurve topColor="#F5F6FA" bottomColor="#122044" variant="arch-up" />
        <StatementSection />
        <SectionCurve topColor="#122044" bottomColor="#F5F6FA" variant="wave-right" />
        <ProjectsSection />
        <SectionCurve topColor="#F5F6FA" bottomColor="#122044" variant="wave-left" />
        <AboutSection />
        <SectionCurve topColor="#142552" bottomColor="#F5F6FA" variant="arch-up" />
        <ExperienceSection />
        <TechnologySection />
        <SectionCurve topColor="#FFFFFF" bottomColor="#122044" variant="wave-right" />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
