/**
 * Hallmark — circular foil emblem like a numismatic punch mark.
 *
 * Use for:
 *  - Avatar fallback for SUPERADMIN / brand identity
 *  - Achievement spot when LevelShield is too heavy
 *  - Section ornament between paragraphs
 *
 *   <Hallmark size={48}>EP</Hallmark>
 *   <Hallmark size={32}>✦</Hallmark>
 *   <Hallmark size={64} value={7} />     // Numeral inside
 */

import { cn } from '@/lib/utils';
import type { CSSProperties, ReactNode } from 'react';
import { Numeral } from './numeral';

interface HallmarkProps {
  children?: ReactNode;
  /** Render Roman numeral inside instead of children */
  value?: number;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export function Hallmark({ children, value, size = 40, className, style }: HallmarkProps) {
  const fontSize = Math.max(12, size * 0.42);
  return (
    <span
      className={cn('ep-hallmark relative shrink-0 select-none', className)}
      style={{ width: size, height: size, fontSize, ...style }}
      aria-hidden="true"
    >
      {value != null ? (
        <Numeral value={value} size="md" tone="ink" className="!text-[inherit] !leading-none" />
      ) : (
        <span className="ep-deboss leading-none">{children}</span>
      )}
    </span>
  );
}
