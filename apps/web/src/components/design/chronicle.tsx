/**
 * Chronicle — editorial timeline entry styled like a medieval annal.
 *
 * For: student transaction history, parent activity feed, audit log entries.
 * Replaces the generic "list of cards" pattern with a narrative ledger feel.
 *
 *   <Chronicle.Container>
 *     <Chronicle.Entry
 *       date="12 Apr"
 *       title="Birinchi Gold level"
 *       icon={<Hallmark>III</Hallmark>}
 *     >
 *       Aziz 300 coin chegarasini bosib o'tdi. ...
 *     </Chronicle.Entry>
 *     <Chronicle.Entry ...>
 *   </Chronicle.Container>
 */

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

function ChronicleContainer({ children, className }: ContainerProps) {
  return (
    <ol
      className={cn(
        'relative space-y-6 border-l border-dashed pl-7',
        className,
      )}
      style={{ borderColor: 'var(--vellum-rule-hex)' }}
    >
      {children}
    </ol>
  );
}

interface EntryProps {
  /** Short date string e.g. "12 Apr" */
  date: string;
  title: ReactNode;
  /** Optional icon — Hallmark/LucideIcon recommended */
  icon?: ReactNode;
  /** Tone affects the marker color */
  tone?: 'gold' | 'ink' | 'success' | 'danger';
  children?: ReactNode;
  className?: string;
}

const TONE_BG: Record<NonNullable<EntryProps['tone']>, string> = {
  gold:    'var(--foil-400-hex)',
  ink:     'var(--ink-100-hex)',
  success: 'hsl(var(--success))',
  danger:  'hsl(var(--destructive))',
};

function ChronicleEntry({
  date, title, icon, tone = 'gold', children, className,
}: EntryProps) {
  return (
    <li className={cn('relative', className)}>
      {/* Marker */}
      <span
        className="absolute -left-[34px] grid size-3.5 -translate-x-1/2 place-items-center rounded-full border-2"
        style={{ background: TONE_BG[tone], borderColor: 'var(--vellum-hex)' }}
        aria-hidden="true"
      />
      <header className="mb-1 flex items-baseline gap-3">
        <span
          className="ep-eyebrow"
          style={{ color: 'var(--foil-500-hex)', minWidth: 56 }}
        >
          {date}
        </span>
        <h3 className="ep-serif text-[15px] font-semibold leading-snug text-text">
          {title}
        </h3>
        {icon && <span className="ml-auto">{icon}</span>}
      </header>
      {children && (
        <div className="ep-serif text-[13.5px] leading-[1.55] text-text-2">
          {children}
        </div>
      )}
    </li>
  );
}

export const Chronicle = {
  Container: ChronicleContainer,
  Entry: ChronicleEntry,
};
