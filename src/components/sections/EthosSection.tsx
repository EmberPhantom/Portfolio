import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { RECOGNITION } from '@/data/recognition';
import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/lib/utils';

export interface EthosSectionProps {
  hasProfilePhoto: boolean;
  profilePhotoPath: string;
}

const PRINCIPLES = [
  {
    index: '01',
    title: 'Systems over demos',
    body: 'A working prototype proves an idea; tenant boundaries, typed contracts, reproducible containers, and clear failure states turn it into something teams can run.',
  },
  {
    index: '02',
    title: 'Honest boundaries',
    body: 'Active builds, shipped foundations, prototypes, and planned modules are labelled for what they are. Confidential engineering stays strictly inside its scope.',
  },
  {
    index: '03',
    title: 'Close to the metal',
    body: 'Working across Docker sandboxes, network sinkholes, and ESP32 hardware keeps high-level AI and cloud architectures grounded in real execution constraints.',
  },
] as const;

export function EthosSection({
  hasProfilePhoto,
  profilePhotoPath,
}: EthosSectionProps) {
  return (
    <section
      id="ethos"
      aria-labelledby="ethos-heading"
      className="border-t border-[var(--border-subtle)] py-16 md:py-24"
    >
      <div className="container-relay">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {hasProfilePhoto && (
            <Reveal className="min-w-0 lg:col-span-4">
              <figure className="max-w-[340px] lg:max-w-none">
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <Image
                    src={profilePhotoPath}
                    alt="Portrait of Pranay Chandra"
                    fill
                    sizes="(max-width: 1024px) 340px, 32vw"
                    className="object-cover object-top grayscale-[18%] contrast-[1.03]"
                  />
                </div>
                <figcaption className="mt-3 font-mono text-[12px] text-[var(--ink-muted)]">
                  Pranay Chandra / Visakhapatnam, India
                </figcaption>
              </figure>
            </Reveal>
          )}

          <div
            className={cn(
              'min-w-0',
              hasProfilePhoto ? 'lg:col-span-8' : 'lg:col-span-12',
            )}
          >
            <Reveal delay={0.04}>
              <p className="mb-2 font-mono text-[13px] text-[var(--signal-amber)]">
                Engineering ethos
              </p>
              <h2
                id="ethos-heading"
                className="text-[clamp(1.75rem,3.2vw,2.375rem)] font-medium tracking-[-0.02em] leading-[1.12] text-[var(--ink-primary)]"
              >
                How the work is approached
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <ol className="mt-8 border-t border-[var(--border-subtle)]">
                {PRINCIPLES.map((principle) => (
                  <li
                    key={principle.index}
                    className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 border-b border-[var(--border-subtle)] py-6"
                  >
                    <span className="pt-0.5 font-mono text-[13px] text-[var(--signal-amber)]">
                      {principle.index}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                        {principle.title}
                      </h3>
                      <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                        {principle.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>

        {/* Recognition hairline strip */}
        <Reveal delay={0.1}>
          <div className="mt-14 border-t border-[var(--border-subtle)] pt-10">
            <p className="mb-6 text-[13px] text-[var(--ink-muted)]">
              Recognition
            </p>
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {RECOGNITION.map((item) => (
                <li
                  key={item.id}
                  className="flex min-w-0 flex-col border-l border-[var(--border-strong)] pl-5"
                >
                  <h3 className="text-[16px] font-medium leading-[1.35] text-[var(--ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-[12px] text-[var(--signal-amber)]">
                    {item.context}
                  </p>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                    {item.note}
                  </p>
                  {item.slug && (
                    <Link
                      href={`/projects/${item.slug}`}
                      className="mt-3 inline-flex w-fit items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[13px] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--signal-amber)] hover:text-[var(--ink-primary)]"
                    >
                      Read monograph
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
