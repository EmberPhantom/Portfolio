import Link from 'next/link';
import { ArrowUpRight, FileText } from 'lucide-react';
import { profile } from '@/data/profile';
import { getPersonalAssets } from '@/lib/assets';

export function Footer() {
  const { hasResume, resumePath } = getPersonalAssets();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] pb-24 pt-12">
      <div className="container-relay flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="flex max-w-sm flex-col gap-2">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2 text-[15px] font-medium tracking-tight text-[var(--ink-primary)] transition-opacity duration-200 hover:opacity-85"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M2 11L6.5 5H10.5"
                  stroke="var(--signal-amber)"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                />
                <path
                  d="M5.5 11H9.5L14 5"
                  stroke="var(--ink-primary)"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                />
              </svg>
              <span>{profile.name}</span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              {profile.roleLine}
            </p>
            <p className="font-mono text-xs text-[var(--ink-muted)]">
              {profile.location}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:items-end">
            <ul
              aria-label="Social and external links"
              className="flex flex-wrap gap-x-5 gap-y-2 sm:justify-end"
            >
              {profile.socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center gap-1 text-sm text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
              {hasResume && (
                <li>
                  <a
                    href={resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center gap-1.5 text-sm text-[var(--signal-amber)] transition-opacity duration-150 hover:opacity-85"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume</span>
                  </a>
                </li>
              )}
            </ul>

            <a
              href={`mailto:${profile.email}`}
              className="w-fit font-mono text-xs text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--signal-amber)]"
            >
              {profile.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <p>© 2026 {profile.name}</p>
          <p className="font-mono">
            {profile.company.role} at{' '}
            <a
              href={profile.company.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
            >
              {profile.company.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
