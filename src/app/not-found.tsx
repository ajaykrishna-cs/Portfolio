import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-canvas text-navy">
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-start justify-center px-6 pt-32 pb-20 sm:px-10"
      >
        <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-cobalt uppercase">
          404 / Route Not Found
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-navy sm:text-6xl">
          This space is empty.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          The page you requested does not exist or has moved. Return to the main portfolio or
          browse the project archive.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-white uppercase transition-colors hover:bg-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back Home</span>
          </Link>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-line-light-strong bg-surface px-6 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-navy uppercase transition-colors hover:border-cobalt hover:text-cobalt"
          >
            <span>Projects Archive</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
