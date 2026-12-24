import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Terminal } from 'lucide-react';
import type { ProjectMonograph } from '@/data/projects';
import { StatusBadge } from '@/components/ui/StatusBadge';

export interface MonographHeaderProps {
  project: ProjectMonograph;
}

interface ActionLink {
  label: string;
  href: string;
}

export function MonographHeader({ project }: MonographHeaderProps) {
  const actionLinks: ActionLink[] = [];

  if (project.liveUrl) {
    actionLinks.push({ label: 'Live site', href: project.liveUrl });
  }
  if (project.repoUrl) {
    actionLinks.push({ label: 'GitHub repository', href: project.repoUrl });
  }
  if (project.packageInfo?.url) {
    actionLinks.push({ label: 'PyPI package', href: project.packageInfo.url });
  }

  const hasMetaRow =
    Boolean(project.organization) ||
    Boolean(project.eventRef) ||
    Boolean(project.recognition) ||
    actionLinks.length > 0;

  return (
    <header className="flex flex-col gap-7">
      <div>
        <Link
          href="/"
          className="group inline-flex min-h-[36px] items-center gap-2 font-mono text-[12px] text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--signal-amber)]"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to interactive tour</span>
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[12px] text-[var(--ink-muted)]">
          <span className="font-medium text-[var(--signal-amber)]">
            {project.index}
          </span>
          <span aria-hidden="true" className="text-[var(--border-strong)]">
            /
          </span>
          <span className="text-[var(--ink-secondary)]">
            {project.categoryLabel}
          </span>
          <span aria-hidden="true" className="text-[var(--border-strong)]">
            /
          </span>
          <StatusBadge tone={project.status} label={project.statusLabel} />
        </div>

        <h1 className="text-[clamp(2.25rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)] [overflow-wrap:break-word]">
          {project.title}
        </h1>

        <p className="max-w-[62ch] text-[18px] leading-[1.55] text-[var(--ink-secondary)]">
          {project.tagline}
        </p>
      </div>

      {hasMetaRow && (
        <div className="flex flex-col gap-5 border-y border-[var(--border-subtle)] py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <dl className="flex flex-wrap gap-x-8 gap-y-4">
            {project.organization && (
              <div className="flex flex-col gap-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Organization
                </dt>
                <dd className="text-[14px] text-[var(--ink-primary)]">
                  {project.organization}
                </dd>
              </div>
            )}
            {project.eventRef && (
              <div className="flex flex-col gap-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Event
                </dt>
                <dd className="text-[14px] text-[var(--ink-primary)]">
                  {project.eventRef}
                </dd>
              </div>
            )}
            {project.recognition && (
              <div className="flex flex-col gap-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Recognition
                </dt>
                <dd className="text-[14px] text-[var(--ink-primary)]">
                  {project.recognition}
                </dd>
              </div>
            )}
          </dl>

          {actionLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              {actionLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] px-3.5 text-[13px] font-medium text-[var(--ink-primary)] transition-[color,border-color,background-color] duration-150 hover:border-[var(--signal-amber-border)] hover:bg-[var(--signal-amber-bg)] hover:text-[var(--signal-amber)]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-colors duration-150 group-hover:text-[var(--signal-amber)]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {project.packageInfo && (
        <div className="flex flex-col justify-between gap-2 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5 font-mono text-[13px] text-[var(--ink-primary)]">
            <Terminal
              className="h-3.5 w-3.5 shrink-0 text-[var(--signal-amber)]"
              aria-hidden="true"
            />
            <code className="overflow-x-auto whitespace-nowrap">
              {project.packageInfo.command}
            </code>
          </div>
          <span className="shrink-0 font-mono text-[11px] text-[var(--ink-muted)]">
            {project.packageInfo.label}
          </span>
        </div>
      )}
    </header>
  );
}
