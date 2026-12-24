'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Mail } from 'lucide-react';
import { profile } from '@/data/profile';
import { Reveal } from '@/components/ui/Reveal';

export interface ConnectSectionProps {
  hasResume: boolean;
  resumePath: string;
}

export function ConnectSection({ hasResume, resumePath }: ConnectSectionProps) {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="connect"
      aria-labelledby="connect-heading"
      className="border-t border-[var(--border-subtle)] py-16 md:py-24"
    >
      <div className="container-relay">
        <Reveal>
          <p className="mb-2 font-mono text-[13px] text-[var(--signal-amber)]">
            Direct channel
          </p>
          <h2
            id="connect-heading"
            className="max-w-[18ch] text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.025em] leading-[1.08] text-[var(--ink-primary)]"
          >
            Start a conversation
          </h2>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
            Open to engineering roles, founding collaborations, and technical conversations around AI agents, backend systems, and security tooling.
          </p>

          <p className="mt-8 font-mono text-[clamp(1.125rem,2.4vw,1.5rem)] text-[var(--ink-primary)] break-all">
            {profile.email}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 bg-[var(--signal-amber)] px-5 py-2.5 text-[14px] font-medium text-[var(--signal-amber-ink)] transition-opacity duration-200 hover:opacity-90"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              Email Pranay
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-live="polite"
              className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border-strong)] px-4 py-2.5 text-[14px] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--signal-amber)]"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--status-shipped)]"
                    aria-hidden="true"
                  />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>

            {hasResume && (
              <a
                href={resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--border-strong)] px-4 py-2.5 text-[14px] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--ink-primary)]"
              >
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                Download Resume
              </a>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="mt-14 border-t border-[var(--border-subtle)] pt-8">
            <p className="mb-4 text-[13px] text-[var(--ink-muted)]">
              Verified public profiles
            </p>
            <ul className="flex flex-wrap gap-x-8 gap-y-4">
              {profile.socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-[14px] text-[var(--ink-primary)] transition-colors duration-200 hover:text-[var(--signal-amber)]"
                  >
                    <span>{social.label}</span>{' '}
                    <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                      ({social.handle})
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--signal-amber)]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
