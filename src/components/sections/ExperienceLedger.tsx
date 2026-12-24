import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { EXPERIENCE } from '@/data/experience';
import { profile } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function ExperienceLedger() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="border-t border-[var(--border-subtle)] py-16 md:py-24"
    >
      <div className="container-relay">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-[calc(var(--topbar-height)+2rem)] lg:col-span-4 lg:self-start">
            <Reveal>
              <p className="mb-2 font-mono text-[13px] text-[var(--signal-amber)]">
                Track record
              </p>
              <h2
                id="experience-heading"
                className="text-[clamp(1.75rem,3.2vw,2.375rem)] font-medium tracking-[-0.02em] leading-[1.12] text-[var(--ink-primary)]"
              >
                Experience
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                Building AnserTech as Founder &amp; CTO alongside focused engineering internships in security telemetry and fullstack product delivery.
              </p>

              <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
                <p className="text-[13px] text-[var(--ink-muted)]">Education</p>
                <p className="mt-2 text-[15px] font-medium text-[var(--ink-primary)]">
                  {profile.education.degree}
                </p>
                <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                  {profile.education.institution}
                </p>
                <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
                  {profile.education.location}
                </p>
              </div>
            </Reveal>
          </div>

          <div className="min-w-0 border-l border-[var(--border-subtle)] pl-6 md:pl-8 lg:col-span-8">
            <ol className="space-y-12">
              {EXPERIENCE.map((item, index) => (
                <li key={item.id} className="relative min-w-0">
                  <Reveal delay={index * 0.05}>
                    <span
                      aria-hidden="true"
                      className="absolute top-2 -left-[25px] h-px w-4 bg-[var(--border-strong)] md:-left-[33px] md:w-5"
                    />

                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="font-mono text-[13px] text-[var(--ink-muted)]">
                        {item.period}
                      </p>
                      <p className="text-[13px] text-[var(--ink-muted)]">
                        {item.domain}
                      </p>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-[21px] font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                        {item.role}
                      </h3>
                      <span className="text-[15px] text-[var(--ink-muted)]">/</span>
                      {item.companyUrl ? (
                        <a
                          href={item.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[16px] text-[var(--signal-amber)] transition-opacity duration-200 hover:opacity-80"
                        >
                          {item.company}
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[16px] text-[var(--ink-secondary)]">
                          {item.company}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                      {item.summary}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                      {item.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex gap-3 text-[14px] leading-[1.6] text-[var(--ink-secondary)]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-px w-2.5 shrink-0 bg-[var(--signal-amber)]"
                          />
                          <span className="min-w-0">{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    {item.projectRef && (
                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <span className="text-[13px] text-[var(--ink-muted)]">
                          Project:
                        </span>
                        <span className="font-mono text-[13px] text-[var(--ink-primary)]">
                          {item.projectRef.label}
                        </span>

                        {item.confidential ? (
                          <StatusBadge
                            tone="confidential"
                            label={
                              item.projectRef.confidentialLabel ?? 'Confidential'
                            }
                          />
                        ) : (
                          item.projectRef.slug && (
                            <Link
                              href={`/projects/${item.projectRef.slug}`}
                              className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[13px] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--ink-primary)]"
                            >
                              View monograph
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            </Link>
                          )
                        )}
                      </div>
                    )}
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
