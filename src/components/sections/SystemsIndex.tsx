'use client';

import { useCallback, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
} from '@/data/projects';
import { Reveal } from '@/components/ui/Reveal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/lib/utils';

export type SystemsFilterCategory = 'all' | ProjectCategory;

export interface SystemsIndexProps {
  activeCategory?: SystemsFilterCategory;
  onCategoryChange?: (category: SystemsFilterCategory) => void;
}

export function SystemsIndex({
  activeCategory,
  onCategoryChange,
}: SystemsIndexProps) {
  const [internalCategory, setInternalCategory] =
    useState<SystemsFilterCategory>('all');

  const currentCategory = activeCategory ?? internalCategory;

  const selectCategory = useCallback(
    (category: SystemsFilterCategory) => {
      if (activeCategory === undefined) {
        setInternalCategory(category);
      }
      onCategoryChange?.(category);
    },
    [activeCategory, onCategoryChange],
  );

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const total = PROJECT_CATEGORIES.length;
    let nextIndex = -1;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex !== -1) {
      event.preventDefault();
      const nextTab = PROJECT_CATEGORIES[nextIndex];
      selectCategory(nextTab.id);
      const nextEl = document.getElementById(`systems-tab-${nextTab.id}`);
      nextEl?.focus();
    }
  };

  const filteredProjects =
    currentCategory === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === currentCategory);

  return (
    <section
      id="systems"
      aria-labelledby="systems-index-heading"
      className="border-t border-[var(--border-subtle)] py-16 md:py-24"
    >
      <div className="container-relay">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="mb-2 font-mono text-[13px] text-[var(--signal-amber)]">
                Directory
              </p>
              <h2
                id="systems-index-heading"
                className="text-[clamp(1.75rem,3.2vw,2.375rem)] font-medium tracking-[-0.02em] leading-[1.12] text-[var(--ink-primary)]"
              >
                Systems Index
              </h2>
            </div>
            <p className="font-mono text-[13px] text-[var(--ink-muted)] tabular-nums">
              {String(filteredProjects.length).padStart(2, '0')} /{' '}
              {String(PROJECTS.length).padStart(2, '0')} entries
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter systems by category"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--border-subtle)]"
          >
            {PROJECT_CATEGORIES.map((category, index) => {
              const isSelected = currentCategory === category.id;
              return (
                <button
                  key={category.id}
                  id={`systems-tab-${category.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="systems-directory-panel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectCategory(category.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={cn(
                    'relative min-h-[44px] cursor-pointer py-2.5 text-[14px] whitespace-nowrap transition-colors duration-200',
                    isSelected
                      ? 'font-medium text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]',
                  )}
                >
                  {category.label}
                  {isSelected && (
                    <motion.span
                      layoutId="systems-tab-indicator"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 36,
                        mass: 0.8,
                      }}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--signal-amber)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div
          id="systems-directory-panel"
          role="tabpanel"
          aria-labelledby={`systems-tab-${currentCategory}`}
        >
          <ul className="relative divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredProjects.map((project) => (
                <motion.li
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group relative grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-5 pr-2 pl-3 transition-colors duration-200 hover:bg-[var(--bg-surface)] focus-visible:bg-[var(--bg-surface)] md:grid-cols-[2.75rem_minmax(0,1fr)_11rem_10.5rem_1.5rem] md:items-center md:gap-x-6 md:pl-4"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 left-0 w-[2px] origin-center scale-y-0 bg-[var(--signal-amber)] transition-transform duration-200 group-hover:scale-y-100 group-focus-visible:scale-y-100"
                    />

                    <span className="pt-0.5 font-mono text-[13px] text-[var(--signal-amber)] md:pt-0">
                      {project.index}
                    </span>

                    <div className="min-w-0">
                      <span className="block text-[17px] font-medium tracking-[-0.01em] text-[var(--ink-primary)] transition-colors duration-200 group-hover:text-[var(--signal-amber)]">
                        {project.title}
                      </span>
                      <span className="mt-1 block text-[14px] leading-[1.5] text-[var(--ink-secondary)] md:truncate">
                        {project.tagline}
                      </span>
                    </div>

                    <span className="col-start-2 text-[13px] text-[var(--ink-muted)] md:col-start-auto">
                      {project.categoryLabel}
                    </span>

                    <div className="col-start-2 flex items-center md:col-start-auto md:justify-end">
                      <StatusBadge
                        tone={project.status}
                        label={project.statusLabel}
                      />
                    </div>

                    <ArrowUpRight
                      className="col-start-3 row-start-1 mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--signal-amber)] md:col-start-auto md:row-start-auto md:mt-0"
                      aria-hidden="true"
                    />
                  </Link>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </section>
  );
}
