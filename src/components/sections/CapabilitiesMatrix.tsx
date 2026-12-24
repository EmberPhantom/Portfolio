import { SKILLS } from '@/data/skills';
import { Reveal } from '@/components/ui/Reveal';

export function CapabilitiesMatrix() {
  return (
    <section
      id="stack"
      aria-labelledby="capabilities-heading"
      className="border-t border-[var(--border-subtle)] py-16 md:py-24"
    >
      <div className="container-relay">
        <Reveal>
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="mb-2 font-mono text-[13px] text-[var(--signal-amber)]">
                Technical inventory
              </p>
              <h2
                id="capabilities-heading"
                className="text-[clamp(1.75rem,3.2vw,2.375rem)] font-medium tracking-[-0.02em] leading-[1.12] text-[var(--ink-primary)]"
              >
                Capabilities
              </h2>
            </div>
            <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Tools used in real projects, separated from areas currently being explored.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div
            aria-hidden="true"
            className="hidden grid-cols-12 gap-6 pb-3 text-[13px] text-[var(--ink-muted)] md:grid"
          >
            <div className="col-span-4">Area</div>
            <div className="col-span-5">Used in projects</div>
            <div className="col-span-3">Exploring</div>
          </div>

          <ul className="border-t border-[var(--border-subtle)]">
            {SKILLS.map((row) => (
              <li
                key={row.id}
                className="grid grid-cols-1 gap-3 border-b border-[var(--border-subtle)] py-5 md:grid-cols-12 md:gap-6"
              >
                <h3 className="min-w-0 text-[15px] font-medium text-[var(--ink-primary)] md:col-span-4">
                  {row.category}
                </h3>

                <div className="min-w-0 md:col-span-5">
                  <p className="mb-1 text-[12px] text-[var(--ink-muted)] md:hidden">
                    Used in projects
                  </p>
                  <p className="text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
                    {row.used.join(', ')}
                  </p>
                </div>

                <div className="min-w-0 md:col-span-3">
                  <p className="mb-1 text-[12px] text-[var(--ink-muted)] md:hidden">
                    Exploring
                  </p>
                  <p className="text-[14px] leading-[1.65] text-[var(--ink-muted)]">
                    {row.exploring.join(', ')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
