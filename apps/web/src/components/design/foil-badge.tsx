/**
 * FoilBadge — gold-foil badge for achievements, premium states, certifications.
 *
 * Two variants:
 *  - "filled": gold gradient background with ink text (use for emphasis)
 *  - "outline": vellum interior with foil border (use for inline labels)
 *
 *   <FoilBadge>Sertifikat berildi</FoilBadge>
 *   <FoilBadge variant="outline" icon={Award}>Imtiyozli</FoilBadge>
 */

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface FoilBadgeProps {
  children: ReactNode;
  variant?: 'filled' | 'outline';
  icon?: LucideIcon;
  className?: string;
}

export function FoilBadge({ children, variant = 'filled', icon: Icon, className }: FoilBadgeProps) {
  if (variant === 'outline') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium',
          'ep-vellum',
          className,
        )}
        style={{ borderColor: 'var(--foil-300-hex)', color: 'var(--foil-600-hex)' }}
      >
        {Icon && <Icon className="size-3 shrink-0" />}
        <span className="relative z-10 tracking-[0.04em] uppercase">{children}</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold',
        'ep-foil-surface relative',
        className,
      )}
      style={{ color: 'var(--ink-900-hex)' }}
    >
      {Icon && <Icon className="size-3 shrink-0" strokeWidth={2.5} />}
      <span className="relative tracking-[0.04em] uppercase">{children}</span>
    </span>
  );
}
