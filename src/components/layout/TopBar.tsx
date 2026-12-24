'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Systems', href: '/#systems' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Stack', href: '/#stack' },
] as const;

export function TopBar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-200',
        scrolled || menuOpen
          ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md'
          : 'border-transparent bg-[var(--bg-canvas)]/80 backdrop-blur-sm'
      )}
    >
      <div className="container-relay flex h-[var(--topbar-height)] items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-[15px] font-medium tracking-tight text-[var(--ink-primary)] transition-opacity duration-200 hover:opacity-85"
          aria-label="Pranay Chandra, Home"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M2 11L6.5 5H10.5"
              stroke="var(--signal-amber)"
              strokeWidth="1.75"
              strokeLinecap="square"
            />
            <path
              d="M5.5 11H9.5L14 5"
              stroke="var(--ink-primary)"
              strokeWidth="1.75"
              strokeLinecap="square"
            />
          </svg>
          <span>Pranay Chandra</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 sm:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-normal text-[var(--ink-secondary)] transition-colors duration-200 hover:text-[var(--ink-primary)]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#connect"
            className="inline-flex min-h-[34px] items-center rounded-sm border border-[var(--border-strong)] px-3.5 text-sm font-medium text-[var(--ink-primary)] transition-[color,border-color,background-color] duration-200 hover:border-[var(--signal-amber-border)] hover:bg-[var(--signal-amber-bg)] hover:text-[var(--signal-amber)]"
          >
            Connect
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-primary-nav"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-sm text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--bg-elevated)] sm:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:hidden"
          >
            <ul className="container-relay flex flex-col py-2">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[48px] items-center border-b border-[var(--border-subtle)] text-[15px] text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/#connect"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[48px] items-center text-[15px] font-medium text-[var(--signal-amber)] transition-opacity duration-150 hover:opacity-85"
                >
                  Connect
                </Link>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
