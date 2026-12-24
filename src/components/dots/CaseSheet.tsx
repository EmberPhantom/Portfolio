'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, X } from 'lucide-react';
import { getAdjacentProjects, type ProjectMonograph } from '@/data/projects';
import { ArchitectureSvg } from '@/components/project/ArchitectureSvg';
import { SplitText } from './SplitText';
import styles from './dots.module.css';

interface CaseSheetProps {
  project: ProjectMonograph | null;
  tone: 'paper' | 'ink';
  onClose: () => void;
  onSelectProject: (next: ProjectMonograph, nextTone: 'paper' | 'ink') => void;
}

export function CaseSheet({
  project,
  tone,
  onClose,
  onSelectProject,
}: CaseSheetProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const adjacent = project ? getAdjacentProjects(project.slug) : null;
  const nextTone: 'paper' | 'ink' = tone === 'paper' ? 'ink' : 'paper';

  return (
    <div
      className={styles.case}
      data-tone={tone}
      data-open={project ? '' : undefined}
      role="dialog"
      aria-modal={Boolean(project)}
      aria-hidden={!project}
      aria-label={project ? `${project.title} case study` : 'Case study'}
    >
      <button
        type="button"
        className={styles.caseShade}
        aria-label="Close case study"
        tabIndex={project ? 0 : -1}
        onClick={onClose}
      />

      <div className={styles.caseSheet}>
        {project && (
          <>
            <div className={styles.caseBar}>
              <span>
                {project.index} / {project.categoryLabel}
              </span>
              <div className={styles.caseBarActions}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1"
                >
                  Standalone page
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1"
                >
                  Close
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div ref={scrollRef} className={styles.caseScroll} data-lenis-prevent="">
              <h2 key={project.slug} className={styles.caseTitle}>
                <SplitText text={project.title} />
              </h2>

              <div className={styles.caseStage}>
                <ArchitectureSvg slug={project.slug} className="min-w-[580px]" />
              </div>

              <dl className={styles.caseFacts}>
                <div>
                  <dt>Status</dt>
                  <dd>{project.statusLabel}</dd>
                </div>
                <div>
                  <dt>{project.organization ? 'Org' : 'Index'}</dt>
                  <dd>{project.organization ?? project.index}</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>{project.stack.join(', ')}</dd>
                </div>
              </dl>

              {project.packageInfo && (
                <div className={styles.caseCmd}>
                  <code>{project.packageInfo.command}</code>
                  <a
                    href={project.packageInfo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    {project.packageInfo.label}
                  </a>
                </div>
              )}

              <div className={styles.caseStory}>
                <p>{project.tagline}</p>

                <h3>Problem</h3>
                <p>{project.problem}</p>

                <h3>What I built</h3>
                <ul className={styles.caseList}>
                  {project.built.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <h3>How it works</h3>
                <ol className={styles.caseSteps}>
                  {project.howItWorks.map((step, i) => (
                    <li key={step}>
                      <span className={styles.caseStepIdx}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                {project.modules && project.modules.length > 0 && (
                  <>
                    <h3>Modules &amp; direction</h3>
                    <ol className={styles.caseSteps}>
                      {project.modules.map((mod) => (
                        <li key={mod.name} style={{ gridTemplateColumns: '120px 1fr' }}>
                          <span className={styles.caseStepIdx}>{mod.name}</span>
                          <span>
                            {mod.summary}{' '}
                            <span style={{ opacity: 0.6, fontFamily: 'var(--font-mono)', fontSize: '11.5px' }}>
                              ({mod.status.replace('-', ' ')})
                            </span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  </>
                )}

                <div className={styles.caseNoteBox}>{project.scopeNote}</div>
              </div>

              <div className={styles.caseFoot}>
                <div className="flex flex-wrap gap-5">
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      Live site ↗
                    </a>
                  )}
                  {project.repoUrl && (
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                      GitHub repo ↗
                    </a>
                  )}
                  {project.recognition && (
                    <span style={{ fontWeight: 500, opacity: 0.72 }}>
                      {project.recognition}
                    </span>
                  )}
                </div>

                {adjacent && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(adjacent.next, nextTone)}
                  >
                    Next: {adjacent.next.title} →
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
