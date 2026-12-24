import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ProjectMonograph } from '@/data/projects';

export interface MonographNavProps {
  prev: ProjectMonograph;
  next: ProjectMonograph;
}

export function MonographNav({ prev, next }: MonographNavProps) {
  return (
    <nav
      aria-label="Adjacent project monographs"
      className="grid grid-cols-1 border-t border-[var(--border-subtle)] sm:grid-cols-2"
    >
      <Link
        href={`/projects/${prev.slug}`}
        className="group flex flex-col gap-2 border-b border-[var(--border-subtle)] py-7 pr-6 transition-colors duration-150 hover:bg-[var(--bg-surface)] sm:border-b-0 sm:border-r sm:pl-4"
      >
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] transition-colors duration-150 group-hover:text-[var(--signal-amber)]">
          <ArrowLeft
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Previous / {prev.index}</span>
        </span>
        <span className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink-primary)] transition-colors duration-150 group-hover:text-[var(--signal-amber)]">
          {prev.title}
        </span>
        <span className="line-clamp-1 text-[13px] text-[var(--ink-secondary)]">
          {prev.categoryLabel}
        </span>
      </Link>

      <Link
        href={`/projects/${next.slug}`}
        className="group flex flex-col items-start gap-2 py-7 transition-colors duration-150 hover:bg-[var(--bg-surface)] sm:items-end sm:pl-6 sm:pr-4 sm:text-right"
      >
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] transition-colors duration-150 group-hover:text-[var(--signal-amber)]">
          <span>Next / {next.index}</span>
          <ArrowRight
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
        <span className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink-primary)] transition-colors duration-150 group-hover:text-[var(--signal-amber)]">
          {next.title}
        </span>
        <span className="line-clamp-1 text-[13px] text-[var(--ink-secondary)]">
          {next.categoryLabel}
        </span>
      </Link>
    </nav>
  );
}
