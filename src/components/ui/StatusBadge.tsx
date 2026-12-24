import type { CSSProperties } from 'react';
import { Lock } from 'lucide-react';
import type { BadgeTone } from '@/data/projects';
import { cn } from '@/lib/utils';

const TONE_STYLES: Record<BadgeTone, CSSProperties> = {
  'shipped-foundation': {
    color: 'var(--status-shipped)',
    backgroundColor: 'var(--status-shipped-bg)',
    borderColor: 'color-mix(in srgb, var(--status-shipped) 32%, transparent)',
  },
  'active-build': {
    color: 'var(--status-active)',
    backgroundColor: 'var(--status-active-bg)',
    borderColor: 'var(--signal-amber-border)',
  },
  prototype: {
    color: 'var(--status-prototype)',
    backgroundColor: 'var(--status-prototype-bg)',
    borderColor: 'color-mix(in srgb, var(--status-prototype) 32%, transparent)',
  },
  planned: {
    color: 'var(--ink-secondary)',
    backgroundColor: 'var(--bg-elevated)',
    borderColor: 'var(--border-subtle)',
  },
  confidential: {
    color: 'var(--status-confidential)',
    backgroundColor: 'var(--status-confidential-bg)',
    borderColor: 'color-mix(in srgb, var(--status-confidential) 35%, transparent)',
  },
};

export interface StatusBadgeProps {
  tone: BadgeTone;
  label: string;
  className?: string;
}

export function StatusBadge({ tone, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1 font-mono text-[11px] leading-none whitespace-nowrap',
        className,
      )}
      style={TONE_STYLES[tone]}
    >
      {tone === 'confidential' && (
        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {label}
    </span>
  );
}
