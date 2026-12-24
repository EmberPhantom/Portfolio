import Link from 'next/link';
import { ArrowUpRight, Award, Terminal } from 'lucide-react';
import { getProjectBySlug, type ProjectModule } from '@/data/projects';
import { ArchitectureSvg } from '@/components/project/ArchitectureSvg';
import { Reveal } from '@/components/ui/Reveal';
import { StatusBadge } from '@/components/ui/StatusBadge';

const MODULE_STATUS_LABELS: Record<ProjectModule['status'], string> = {
  'active-build': 'Active Build',
  'shipped-foundation': 'Shipped Foundation',
  prototype: 'Prototype',
  planned: 'Planned',
};

export function FlagshipSpotlight() {
  const obi = getProjectBySlug('obi');
  const skillSentry = getProjectBySlug('skill-sentry');
  const cymatic = getProjectBySlug('cymatic');

  if (!obi || !skillSentry || !cymatic) {
    return null;
  }

  return (
    <section
      aria-labelledby="selected-systems-heading"
      className="border-t border-[var(--border-subtle)] py-16 md:py-24"
    >
      <div className="container-relay">
        <Reveal>
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="mb-2 font-mono text-[13px] text-[var(--signal-amber)]">
                Featured work
              </p>
              <h2
                id="selected-systems-heading"
                className="text-[clamp(1.75rem,3.2vw,2.375rem)] font-medium tracking-[-0.02em] leading-[1.12] text-[var(--ink-primary)]"
              >
                Selected Systems
              </h2>
            </div>
            <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Voice orchestration, sandboxed agent security, and AI-driven simulation.
            </p>
          </div>
        </Reveal>

        {/* Lead full-width editorial band: 01 OBI */}
        <Reveal delay={0.04}>
          <article className="grid grid-cols-1 items-start gap-8 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[13px] text-[var(--signal-amber)]">
                  {obi.index} / {obi.organization ?? obi.categoryLabel}
                </span>
                <StatusBadge tone={obi.status} label={obi.statusLabel} />
              </div>

              <h3 className="mt-4 text-[clamp(1.625rem,2.6vw,2rem)] font-medium tracking-[-0.02em] leading-[1.15] text-[var(--ink-primary)]">
                {obi.title}
              </h3>

              <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                {obi.tagline}
              </p>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ink-muted)]">
                {obi.summary}
              </p>

              {obi.modules && obi.modules.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-[13px] text-[var(--ink-muted)]">
                    Orchestration modules
                  </p>
                  <ul className="border-t border-[var(--border-subtle)]">
                    {obi.modules.map((mod) => (
                      <li
                        key={mod.name}
                        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-[var(--border-subtle)] py-2.5"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[13px] text-[var(--ink-primary)]">
                            {mod.name}
                          </span>
                        </div>
                        <StatusBadge
                          tone={mod.status}
                          label={MODULE_STATUS_LABELS[mod.status]}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={`/projects/${obi.slug}`}
                  className="inline-flex items-center gap-1.5 bg-[var(--signal-amber)] px-4 py-2 text-[14px] font-medium text-[var(--signal-amber-ink)] transition-opacity duration-200 hover:opacity-90"
                >
                  Read monograph
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                {obi.liveUrl && (
                  <a
                    href={obi.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[14px] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--ink-primary)]"
                  >
                    AnserTech
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7 lg:self-center">
              <div className="overflow-x-auto">
                <ArchitectureSvg slug="obi" compact className="min-w-[600px]" />
              </div>
              <p className="mt-3 font-mono text-[12px] text-[var(--ink-muted)]">
                Ingress / VoicePixel real-time stream / Agent Orchestrator / BookPixel &amp; downstream modules
              </p>
            </div>
          </article>
        </Reveal>

        {/* Secondary asymmetric split: 02 SkillSentry (7 cols) / 03 Cymatic (5 cols) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 02 SkillSentry */}
          <Reveal delay={0.08} className="min-w-0 lg:col-span-7">
            <article className="flex h-full flex-col gap-5 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[13px] text-[var(--signal-amber)]">
                  {skillSentry.index} / {skillSentry.categoryLabel}
                </span>
                <StatusBadge
                  tone={skillSentry.status}
                  label={skillSentry.statusLabel}
                />
              </div>

              <div className="min-w-0">
                <h3 className="text-[clamp(1.375rem,2.2vw,1.75rem)] font-medium tracking-[-0.02em] leading-[1.18] text-[var(--ink-primary)]">
                  {skillSentry.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                  {skillSentry.summary}
                </p>
              </div>

              {skillSentry.packageInfo && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-subtle)] py-3">
                  <div className="flex min-w-0 items-center gap-2 font-mono text-[13px] text-[var(--ink-primary)]">
                    <Terminal
                      className="h-3.5 w-3.5 shrink-0 text-[var(--signal-amber)]"
                      aria-hidden="true"
                    />
                    <code className="break-all">{skillSentry.packageInfo.command}</code>
                  </div>
                  <a
                    href={skillSentry.packageInfo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[12px] text-[var(--ink-muted)] transition-colors duration-200 hover:text-[var(--signal-amber)]"
                  >
                    {skillSentry.packageInfo.label}
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              )}

              {skillSentry.recognition && (
                <div className="flex items-start gap-2.5 border-l-2 border-[var(--signal-amber)] pl-3.5 text-[14px] text-[var(--ink-primary)]">
                  <Award
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signal-amber)]"
                    aria-hidden="true"
                  />
                  <span>{skillSentry.recognition}</span>
                </div>
              )}

              <div className="min-w-0 overflow-x-auto">
                <ArchitectureSvg slug="skill-sentry" compact className="min-w-[600px]" />
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                <Link
                  href={`/projects/${skillSentry.slug}`}
                  className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-4 py-2 text-[14px] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--signal-amber)]"
                >
                  Read monograph
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                {skillSentry.repoUrl && (
                  <a
                    href={skillSentry.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[14px] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--ink-primary)]"
                  >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          </Reveal>

          {/* 03 Cymatic */}
          <Reveal delay={0.12} className="min-w-0 lg:col-span-5">
            <article className="flex h-full flex-col gap-5 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[13px] text-[var(--signal-amber)]">
                  {cymatic.index} / {cymatic.categoryLabel}
                </span>
                <StatusBadge tone={cymatic.status} label={cymatic.statusLabel} />
              </div>

              <div className="min-w-0">
                <h3 className="text-[clamp(1.375rem,2.2vw,1.75rem)] font-medium tracking-[-0.02em] leading-[1.18] text-[var(--ink-primary)]">
                  {cymatic.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cymatic.summary}
                </p>
              </div>

              {cymatic.eventRef && (
                <div className="border-y border-[var(--border-subtle)] py-3 font-mono text-[12px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cymatic.eventRef}
                </div>
              )}

              <div className="min-w-0">
                <p className="mb-2.5 text-[13px] text-[var(--ink-muted)]">
                  Core stack
                </p>
                <ul className="flex flex-wrap gap-2">
                  {cymatic.stack.slice(0, 5).map((item) => (
                    <li
                      key={item}
                      className="border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[12px] text-[var(--ink-secondary)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-[14px] leading-[1.6] text-[var(--ink-muted)]">
                Built around a shared <code className="font-mono text-[13px] text-[var(--ink-secondary)]">simulation_spec</code> contract linking Next.js, FastAPI, Unity streaming, and an Android VR client.
              </p>

              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--border-subtle)] pt-5">
                <Link
                  href={`/projects/${cymatic.slug}`}
                  className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-4 py-2 text-[14px] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--signal-amber)]"
                >
                  Read monograph
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                {cymatic.repoUrl && (
                  <a
                    href={cymatic.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[14px] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--ink-primary)]"
                  >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
