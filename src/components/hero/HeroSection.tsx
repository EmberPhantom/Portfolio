'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { profile } from '@/data/profile';
import type { ProjectCategory } from '@/data/projects';
import { SignalTopology } from './SignalTopology';

export interface HeroSectionProps {
  onSelectCategory?: (category: ProjectCategory) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroSection({ onSelectCategory }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="signal"
      aria-labelledby="hero-heading"
      className="pt-[clamp(24px,4vh,48px)] pb-[clamp(28px,4vh,52px)] lg:min-h-[min(calc(100svh-var(--topbar-height)-var(--rail-height)),820px)] flex items-center"
    >
      <div className="container-relay w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left editorial column */}
          <div className="lg:col-span-7 min-w-0 flex flex-col gap-5">
            <p className="font-mono text-[13px] text-[var(--ink-secondary)]">
              {profile.roleLine.split(' / ').map((segment, index) => (
                <span key={segment}>
                  {index > 0 && <span aria-hidden="true"> / </span>}
                  <span className="whitespace-nowrap">{segment}</span>
                </span>
              ))}
            </p>

            <h1
              id="hero-heading"
              className="text-[clamp(2.35rem,4.3vw,3.85rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[var(--ink-primary)] [overflow-wrap:break-word] opacity-100"
            >
              {profile.headline}
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
              className="text-[16px] md:text-[17px] leading-[1.6] text-[var(--ink-secondary)] max-w-[52ch]"
            >
              {profile.heroSummary}
            </motion.p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#systems"
                className="bg-[var(--signal-amber)] text-[var(--signal-amber-ink)] font-medium text-[14px] px-5 py-2.5 rounded-[2px] inline-flex items-center gap-2 transition-opacity duration-200 hover:opacity-90"
              >
                View Selected Systems
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#experience"
                className="border border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--ink-secondary)] font-medium text-[14px] px-5 py-2.5 rounded-[2px] transition-colors duration-200"
              >
                Experience &amp; Story
              </a>
            </div>
          </div>

          {/* Right interactive signal topology */}
          <div className="lg:col-span-5 min-w-0">
            <SignalTopology onSelectCategory={onSelectCategory} />
          </div>
        </div>
      </div>
    </section>
  );
}
