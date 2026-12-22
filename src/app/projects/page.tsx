import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ProjectsArchiveClient } from '@/components/projects/ProjectsArchiveClient';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Selected software projects, design intelligence tools, and web utilities built by Ajay Krishna.',
};

export default function ProjectsArchivePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas text-navy">
      <div aria-hidden="true" className="bg-grid-light pointer-events-none fixed inset-0 z-0 opacity-60" />

      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-7xl px-6 pt-32 pb-24 sm:px-10 lg:px-14"
      >
        <Link
          href="/"
          className="group mb-10 inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.16em] text-muted uppercase transition-colors hover:text-cobalt"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="link-underline">Back Home</span>
        </Link>

        <SectionHeader
          index="02"
          eyebrow="Project Archive"
          as="h1"
          theme="light"
          title="All Projects"
          description="Selected software tools, design intelligence systems, and web utilities built independently."
          className="mb-14 max-w-3xl"
        />

        <ProjectsArchiveClient />
      </main>

      <Footer />
    </div>
  );
}
