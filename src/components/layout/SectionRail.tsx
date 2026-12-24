'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const RAIL_STOPS = [
  { id: 'signal', index: '00', label: 'Signal', shortLabel: 'Signal', href: '/#signal' },
  { id: 'systems', index: '01', label: 'Systems', shortLabel: 'Work', href: '/#systems' },
  { id: 'experience', index: '02', label: 'Experience', shortLabel: 'Exp', href: '/#experience' },
  { id: 'stack', index: '03', label: 'Stack', shortLabel: 'Stack', href: '/#stack' },
  { id: 'connect', index: '04', label: 'Connect', shortLabel: 'End', href: '/#connect' },
] as const;

type SectionId = (typeof RAIL_STOPS)[number]['id'];

export function SectionRail() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [activeSection, setActiveSection] = useState<SectionId>('signal');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!isHome) return;

    const sectionElements = RAIL_STOPS.map((stop) =>
      document.getElementById(stop.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const visibleSet = new Set<SectionId>();

    const updateActive = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 64;
      if (nearBottom) {
        setActiveSection('connect');
        return;
      }

      const orderedVisible = RAIL_STOPS.find((stop) =>
        visibleSet.has(stop.id)
      );
      if (orderedVisible) {
        setActiveSection(orderedVisible.id);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          if (entry.isIntersecting) {
            visibleSet.add(id);
          } else {
            visibleSet.delete(id);
          }
        }
        updateActive();
      },
      {
        rootMargin: '-20% 0px -45% 0px',
        threshold: [0, 0.2],
      }
    );

    for (const el of sectionElements) {
      observer.observe(el);
    }

    const handleScroll = () => {
      if (window.scrollY < 48) {
        setActiveSection('signal');
        return;
      }
      updateActive();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isHome]);

  return (
    <nav
      aria-label="Page sections"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)]"
    >
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: 'left center' }}
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[var(--signal-amber)]"
      />

      <div className="container-relay flex h-[var(--rail-height)] items-stretch justify-between gap-2">
        {!isHome && (
          <Link
            href="/"
            aria-label="Back to home"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 pr-3 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:text-[var(--signal-amber)] sm:border-r sm:border-[var(--border-subtle)] sm:pr-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Home</span>
          </Link>
        )}

        <ul className="flex flex-1 items-stretch justify-between sm:justify-start sm:gap-2">
          {RAIL_STOPS.map((stop) => {
            const isActive = isHome && activeSection === stop.id;
            return (
              <li key={stop.id} className="flex flex-1 sm:flex-none">
                <Link
                  href={stop.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'relative flex min-h-[44px] w-full items-center justify-center gap-1.5 px-1.5 text-xs transition-colors duration-150 sm:w-auto sm:justify-start sm:px-3',
                    isActive
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]'
                  )}
                >
                  <span
                    className={cn(
                      'hidden font-mono text-[11px] tabular-nums transition-colors duration-150 sm:inline',
                      isActive
                        ? 'text-[var(--signal-amber)]'
                        : 'text-[var(--ink-muted)]'
                    )}
                  >
                    {stop.index}
                  </span>
                  <span className="hidden font-medium sm:inline">
                    {stop.label}
                  </span>
                  <span className="font-medium sm:hidden">
                    {stop.shortLabel}
                  </span>

                  {isActive && (
                    <motion.span
                      layoutId="rail-active-underline"
                      aria-hidden="true"
                      transition={{
                        duration: 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--signal-amber)]"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
