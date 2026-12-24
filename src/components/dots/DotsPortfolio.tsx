'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { CHAPTERS } from '@/data/chapters';
import { profile } from '@/data/profile';
import { getProjectBySlug, PROJECTS, type ProjectMonograph } from '@/data/projects';
import { DotStage } from './DotStage';
import { SplitText } from './SplitText';
import { CaseSheet } from './CaseSheet';
import styles from './dots.module.css';

interface DotsPortfolioProps {
  hasResume: boolean;
  resumePath: string;
}

const STOP_COUNT = CHAPTERS.length;
const TRACK_HEIGHT_VH = STOP_COUNT * 115;

export function DotsPortfolio({ hasResume, resumePath }: DotsPortfolioProps) {
  const [live, setLive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [caseState, setCaseState] = useState<{
    project: ProjectMonograph | null;
    tone: 'paper' | 'ink';
  }>({ project: null, tone: 'paper' });
  const [hoverPreview, setHoverPreview] = useState<ProjectMonograph | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const handleEmailCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // Fallback: open mailto silently if clipboard unavailable
      window.location.href = `mailto:${profile.email}`;
    }
    setCopiedToast(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setCopiedToast(false), 2200);
  }, []);

  const progressRef = useRef(0);
  const railProgressRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const isCaseOpenRef = useRef(false);

  isCaseOpenRef.current = Boolean(caseState.project);

  const handleReady = useCallback(() => {
    setLive(true);
  }, []);

  // Safety reveal if WebGL takes too long or is unavailable
  useEffect(() => {
    const t = window.setTimeout(() => setLive(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  // Initialize Lenis smooth scroll synced to WebGL morph progress & timeline rail
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: reduced ? 0.01 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduced,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const updateProgress = (scrollY: number) => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const frac = Math.max(0, Math.min(1, scrollY / maxScroll));
      const continuous = frac * (STOP_COUNT - 1);
      progressRef.current = continuous;

      if (railProgressRef.current) {
        railProgressRef.current.style.setProperty('--p', String(frac));
      }

      const nearest = Math.round(continuous);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
    };

    lenis.on('scroll', ({ scroll }) => updateProgress(scroll));
    updateProgress(window.scrollY);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis while slide-over case sheet is open
  useEffect(() => {
    if (caseState.project) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [caseState.project]);

  // Exact pixel-locked cursor ring + preview card follow pointer (zero lag drift)
  useEffect(() => {
    const ghost = ghostRef.current;
    const preview = previewRef.current;
    if (!ghost) return;

    let tx = -100;
    let ty = -100;
    let pressed = false;

    const place = (x: number, y: number) => {
      tx = x;
      ty = y;
      const scale = pressed ? 0.66 : 1;
      ghost.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%) scale(${scale})`;
      ghost.setAttribute('data-on', '');
      if (preview) {
        preview.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
    };

    const onMove = (e: PointerEvent) => {
      place(e.clientX, e.clientY);
    };
    const onDown = (e: PointerEvent) => {
      pressed = true;
      ghost.style.setProperty('--press', '1');
      place(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      pressed = false;
      ghost.style.setProperty('--press', '0');
      place(e.clientX, e.clientY);
    };
    const onCancel = () => {
      pressed = false;
      ghost.style.setProperty('--press', '0');
      ghost.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%) scale(1)`;
    };
    const onLeave = () => {
      pressed = false;
      ghost.style.setProperty('--press', '0');
      ghost.removeAttribute('data-on');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onCancel, { passive: true });
    window.addEventListener('blur', onCancel);
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onCancel);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const scrollToStop = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(STOP_COUNT - 1, index));
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetY = (clamped / (STOP_COUNT - 1)) * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.05 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  // Scrubber rail drag handlers
  const scrubFromClientX = useCallback((clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetY = frac * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { immediate: true });
    } else {
      window.scrollTo(0, targetY);
    }

    if (tipRef.current) {
      const idx = Math.round(frac * (STOP_COUNT - 1));
      tipRef.current.textContent = `${CHAPTERS[idx].stopYear} / ${CHAPTERS[idx].stopName}`;
      tipRef.current.style.left = `${frac * 100}%`;
      tipRef.current.style.opacity = '1';
    }
  }, []);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    scrubFromClientX(e.clientX);
  };
  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    if (tipRef.current) {
      const idx = Math.round(frac * (STOP_COUNT - 1));
      tipRef.current.textContent = `${CHAPTERS[idx].stopYear} / ${CHAPTERS[idx].stopName}`;
      tipRef.current.style.left = `${frac * 100}%`;
      tipRef.current.style.opacity = '1';
    }
    if (dragging) {
      scrubFromClientX(e.clientX);
    }
  };
  const handleTrackPointerUp = () => {
    setDragging(false);
    if (tipRef.current) tipRef.current.style.opacity = '0';
  };
  const handleTrackPointerLeave = () => {
    if (!dragging && tipRef.current) tipRef.current.style.opacity = '0';
  };

  // Keyboard arrow navigation between chapters when case sheet is closed
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isCaseOpenRef.current) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (activeIndex < STOP_COUNT - 1) {
          e.preventDefault();
          scrollToStop(activeIndex + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (activeIndex > 0) {
          e.preventDefault();
          scrollToStop(activeIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, scrollToStop]);

  const openCase = (slug: string, tone: 'paper' | 'ink' = 'paper') => {
    const project = getProjectBySlug(slug);
    if (!project) return;
    setHoverPreview(null);
    setCaseState({ project, tone });
  };

  const chapter = CHAPTERS[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === STOP_COUNT - 1;

  return (
    <div className={styles.dots} data-live={live ? '' : undefined}>
      {/* Fixed 3D WebGL Stage: Halftone Wipe + Perspective Room + Turntable + Controllable 3D Letters + Sculptures */}
      <DotStage
        progressRef={progressRef}
        activeIndex={activeIndex}
        onReady={handleReady}
        onEmailClick={handleEmailCopy}
      />

      {copiedToast && (
        <div className={styles.toast} role="status" aria-live="polite">
          Copied {profile.email}
        </div>
      )}

      {/* 8-dot rotating loader */}
      <div className={styles.loader} aria-hidden="true">
        <span />
      </div>

      {/* Hover preview card following pointer */}
      <div ref={previewRef} className={styles.preview} aria-hidden="true">
        <div
          className={styles.previewCard}
          data-on={hoverPreview && !caseState.project ? '' : undefined}
        >
          {hoverPreview && (
            <>
              <p className={styles.previewKicker}>
                {hoverPreview.index} / {hoverPreview.categoryLabel}
              </p>
              <p className={styles.previewTitle}>{hoverPreview.title}</p>
              <p className={styles.previewDesc}>{hoverPreview.tagline}</p>
            </>
          )}
        </div>
      </div>

      {/* Cursor ghost ring */}
      <div ref={ghostRef} className={styles.ghost} aria-hidden="true" />

      {/* Fixed HUD with mix-blend-mode: difference */}
      <div className={styles.hud} data-ready={live ? '' : undefined}>
        <header className={styles.top}>
          <button
            type="button"
            className={styles.home}
            onClick={() => scrollToStop(0)}
          >
            {profile.name}
          </button>
          <nav className={styles.contacts} aria-label="Primary profiles">
            <a
              href={`mailto:${profile.email}`}
              data-hide-sm=""
            >
              Email
            </a>
            <a
              href={profile.socials.find((s) => s.id === 'github')?.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href={profile.socials.find((s) => s.id === 'linkedin')?.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            {hasResume && (
              <a
                href={resumePath}
                target="_blank"
                rel="noopener noreferrer"
                data-hide-sm=""
              >
                Resume
              </a>
            )}
          </nav>
        </header>

        {/* Active chapter editorial panel flanking the 3D figure */}
        <main key={chapter.id} className={styles.panel}>
          {chapter.kind === 'intro' && (
            <div className={styles.left}>
              <h1 className={styles.sr}>
                {profile.name}: {chapter.lead}
              </h1>
              <p className={styles.lead}>{chapter.lead}</p>
              <p className={styles.note}>{chapter.note}</p>
              <div className={styles.begin}>
                <button
                  type="button"
                  className={styles.start}
                  onClick={() => scrollToStop(1)}
                >
                  Start at 2025 <span aria-hidden="true">↓</span>
                </button>
                <span className={styles.beginHint}>or scroll</span>
              </div>
            </div>
          )}

          {chapter.kind === 'chapter' && (
            <>
              <div className={styles.left}>
                <h2 className={styles.years}>
                  <SplitText text={chapter.years ?? chapter.stopYear} />
                </h2>
                <p className={styles.role}>{chapter.role}</p>
                {chapter.about && <p className={styles.about}>{chapter.about}</p>}
                {chapter.work && <p className={styles.work}>{chapter.work}</p>}
                {chapter.stack && (
                  <p className={styles.stackLine}>Stack: {chapter.stack}</p>
                )}
              </div>

              <div className={styles.right}>
                {chapter.did && chapter.did.length > 0 && (
                  <>
                    <p className={styles.label}>{chapter.didLabel ?? 'Work'}</p>
                    <ul className={styles.did}>
                      {chapter.did.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {chapter.projects && chapter.projects.length > 0 && (
                  <>
                    <p className={styles.label}>
                      {chapter.projectsLabel ?? 'Projects'}
                    </p>
                    <ul className={styles.projects}>
                      {chapter.projects.map((proj) => (
                        <li key={proj.title}>
                          {proj.slug ? (
                            <button
                              type="button"
                              className={styles.projectOpen}
                              onClick={() => openCase(proj.slug!, proj.tone ?? 'paper')}
                              onMouseEnter={() => {
                                const found = getProjectBySlug(proj.slug!);
                                if (found) setHoverPreview(found);
                              }}
                              onMouseLeave={() => setHoverPreview(null)}
                              onFocus={() => {
                                const found = getProjectBySlug(proj.slug!);
                                if (found) setHoverPreview(found);
                              }}
                              onBlur={() => setHoverPreview(null)}
                            >
                              {proj.title}
                              {proj.tag && (
                                <span className={styles.projectTag}>
                                  {proj.tag}
                                </span>
                              )}
                            </button>
                          ) : (
                            <span>
                              {proj.title}
                              {proj.tag && (
                                <span className={styles.projectTagConf}>
                                  {proj.tag}
                                </span>
                              )}
                            </span>
                          )}
                          {proj.note && (
                            <span className={styles.projectNote}>
                              {proj.note}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </>
          )}

          {chapter.kind === 'contact' && (
            <div className={styles.left}>
              <h2 className={styles.years}>
                <SplitText text={chapter.years ?? 'Contact'} />
              </h2>
              <p className={styles.thesis}>{chapter.lead}</p>
              <p className={styles.note}>{chapter.note}</p>
              <a className={styles.mail} href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <ul className={styles.contactLinks}>
                {profile.socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
                {hasResume && (
                  <li>
                    <a href={resumePath} target="_blank" rel="noopener noreferrer">
                      Resume
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </main>

        {/* Scroll cue shown on Intro stop */}
        {isFirst && (
          <div className={styles.cue} aria-hidden="true">
            <div className={styles.mouse} />
            <span className={styles.cueMouse}>Scroll to explore</span>
            <span className={styles.cueTouch}>Swipe to explore</span>
          </div>
        )}

        {/* Next chapter shortcut on middle stops; Back to start on Contact */}
        {!isFirst && !isLast && (
          <div className={styles.next}>
            <button
              type="button"
              className={styles.nextButton}
              onClick={() => scrollToStop(activeIndex + 1)}
            >
              Next: {CHAPTERS[activeIndex + 1].stopName} <span aria-hidden="true">↓</span>
            </button>
          </div>
        )}
        {isLast && (
          <div className={styles.next}>
            <button
              type="button"
              className={styles.nextButton}
              onClick={() => scrollToStop(0)}
            >
              Back to start <span aria-hidden="true">↑</span>
            </button>
          </div>
        )}

        {/* Bottom draggable timeline rail */}
        <nav className={styles.rail} aria-label="Career & project timeline">
          <div
            ref={(el) => {
              trackRef.current = el;
              railProgressRef.current = el;
            }}
            className={styles.track}
            data-drag={dragging ? '' : undefined}
            role="slider"
            tabIndex={0}
            aria-label="Scrub timeline"
            aria-valuemin={1}
            aria-valuemax={STOP_COUNT}
            aria-valuenow={activeIndex + 1}
            aria-valuetext={`${chapter.stopYear}: ${chapter.stopName}`}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerUp}
            onPointerCancel={handleTrackPointerUp}
            onPointerLeave={handleTrackPointerLeave}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') scrollToStop(activeIndex + 1);
              if (e.key === 'ArrowLeft') scrollToStop(activeIndex - 1);
              if (e.key === 'Home') scrollToStop(0);
              if (e.key === 'End') scrollToStop(STOP_COUNT - 1);
            }}
          >
            <div ref={tipRef} className={styles.tip} aria-hidden="true" />
            <div className={styles.knob} aria-hidden="true" />
          </div>

          <ol>
            {CHAPTERS.map((stop, idx) => (
              <li key={stop.id}>
                <button
                  type="button"
                  className={styles.stop}
                  data-on={idx === activeIndex ? '' : undefined}
                  aria-current={idx === activeIndex ? 'step' : undefined}
                  onClick={() => scrollToStop(idx)}
                >
                  <span className={styles.stopLabel}>
                    <span className={`${styles.stopYear} ${styles.stopYearFull}`}>{stop.stopYear}</span>
                    <span className={`${styles.stopYear} ${styles.stopYearShort}`}>{stop.stopShort}</span>
                    <span className={styles.stopName}>{stop.stopName}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Dual-polarity slide-over Case-Study Sheet */}
      <CaseSheet
        project={caseState.project}
        tone={caseState.tone}
        onClose={() => setCaseState((prev) => ({ ...prev, project: null }))}
        onSelectProject={(next, nextTone) =>
          setCaseState({ project: next, tone: nextTone })
        }
      />

      {/* Tall virtual scroll spacer driving Lenis + Three.js dot morphs */}
      <div
        className={styles.trackHeight}
        style={{ height: `${TRACK_HEIGHT_VH}vh` }}
        aria-hidden="true"
      />

      {/* Accessible semantic outline for SEO & screen readers */}
      <section className={styles.sr} aria-label="Portfolio text outline">
        <h1>{profile.name}</h1>
        <p>{profile.roleLine}</p>
        <p>{profile.shortBio}</p>
        {PROJECTS.map((p) => (
          <article key={p.slug}>
            <h2>{p.title}</h2>
            <p>{p.tagline}</p>
            <p>{p.problem}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
