import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  PROJECTS,
  getAdjacentProjects,
  getProjectBySlug,
} from '@/data/projects';
import { profile } from '@/data/profile';
import { ArchitectureSvg } from '@/components/project/ArchitectureSvg';
import { MonographHeader } from '@/components/project/MonographHeader';
import { MonographNav } from '@/components/project/MonographNav';
import { Reveal } from '@/components/ui/Reveal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { BadgeTone, ProjectModule } from '@/data/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

function getModuleStatusLabel(status: ProjectModule['status']): string {
  switch (status) {
    case 'active-build':
      return 'Active Build';
    case 'shipped-foundation':
      return 'Shipped Foundation';
    case 'prototype':
      return 'Prototype';
    case 'planned':
      return 'Planned';
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'System Not Found' };

  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} | ${profile.name}`,
      description: project.tagline,
      url: `/projects/${project.slug}`,
      type: 'article',
    },
  };
}

export default async function ProjectMonographPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const { prev, next } = getAdjacentProjects(project.slug);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="container-relay flex h-14 items-center justify-between font-mono text-[12px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive portfolio
          </Link>
          <span className="text-[var(--ink-muted)]">
            {project.index} / {project.title}
          </span>
        </div>
      </header>

      <article className="container-relay pt-10 pb-20">
        <MonographHeader project={project} />

        <Reveal className="mt-10 md:mt-14">
          <figure>
            <div className="overflow-x-auto">
              <ArchitectureSvg slug={project.slug} className="min-w-[640px]" />
            </div>
            <figcaption className="mt-3 font-mono text-[12px] text-[var(--ink-muted)]">
              System flow / high-level architecture
            </figcaption>
          </figure>
        </Reveal>

        <Reveal className="mt-12 border-t border-[var(--border-subtle)] pt-10 md:mt-16 md:pt-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-12">
            <div className="min-w-0 md:col-span-5">
              <h2 className="font-mono text-[12px] text-[var(--ink-muted)]">
                Problem
              </h2>
              <p className="mt-4 max-w-[62ch] text-[16px] leading-[1.68] text-[var(--ink-secondary)]">
                {project.problem}
              </p>
            </div>
            <div className="min-w-0 md:col-span-7">
              <h2 className="font-mono text-[12px] text-[var(--ink-muted)]">
                What I built
              </h2>
              <ul className="mt-4 space-y-3 text-[16px] leading-[1.62] text-[var(--ink-primary)]">
                {project.built.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[0.72em] h-[1px] w-3 shrink-0 bg-[var(--signal-amber)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-12 border-t border-[var(--border-subtle)] pt-10 md:mt-16 md:pt-12">
          <h2 className="font-mono text-[12px] text-[var(--ink-muted)]">
            How it works
          </h2>
          <ol className="mt-6 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {project.howItWorks.map((step, index) => (
              <li
                key={step}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6"
              >
                <span className="font-mono text-[13px] tabular-nums text-[var(--signal-amber)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="max-w-[66ch] text-[16px] leading-[1.62] text-[var(--ink-secondary)]">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </Reveal>

        {project.modules && project.modules.length > 0 && (
          <Reveal className="mt-12 border-t border-[var(--border-subtle)] pt-10 md:mt-16 md:pt-12">
            <h2 className="font-mono text-[12px] text-[var(--ink-muted)]">
              Modules &amp; direction
            </h2>
            <div className="mt-6 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {project.modules.map((mod) => (
                <div
                  key={mod.name}
                  className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <div className="min-w-0 font-mono text-[14px] font-medium text-[var(--ink-primary)] md:col-span-3">
                    {mod.name}
                  </div>
                  <div className="min-w-0 md:col-span-3">
                    <StatusBadge
                      tone={mod.status as BadgeTone}
                      label={getModuleStatusLabel(mod.status)}
                    />
                  </div>
                  <p className="min-w-0 text-[15px] leading-[1.6] text-[var(--ink-secondary)] md:col-span-6">
                    {mod.summary}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal className="mt-12 border-t border-[var(--border-subtle)] pt-10 md:mt-16 md:pt-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
            <div className="min-w-0 md:col-span-6">
              <h2 className="font-mono text-[12px] text-[var(--ink-muted)]">
                Technology stack
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[12px] leading-none text-[var(--ink-secondary)]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 md:col-span-6">
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 md:p-6">
                <h2 className="font-mono text-[12px] text-[var(--ink-muted)]">
                  Scope &amp; status note
                </h2>
                <p className="mt-3 text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
                  {project.scopeNote}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <MonographNav prev={prev} next={next} />
      </article>
    </div>
  );
}
