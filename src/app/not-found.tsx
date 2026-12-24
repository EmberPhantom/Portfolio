import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="container-relay flex min-h-[calc(100dvh-var(--topbar-height)-var(--rail-height)-120px)] flex-col items-start justify-center py-24">
      <p className="font-mono text-xs tracking-wider text-[var(--signal-amber)]">
        404 / Signal lost
      </p>
      <h1 className="mt-4 max-w-lg text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
        This route does not resolve.
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-[var(--ink-secondary)]">
        The page you requested may have moved or no longer exists. Return to the
        index to explore shipped systems and engineering notes.
      </p>
      <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[var(--signal-amber)] px-5 py-2.5 text-sm font-medium text-[var(--signal-amber-ink)] transition-opacity duration-200 hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return home
        </Link>
      </div>
    </section>
  );
}
