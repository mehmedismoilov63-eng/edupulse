/**
 * Metric — large editorial number for KPI cards and stat surfaces.
 *
 * Three layers of typography:
 *  1. Eyebrow label (small caps, tracking-wider)
 *  2. Big numeric (JetBrains Mono, lining tabular)
 *  3. Caption (Fraunces italic, optional delta indicator)
 *
 *   <Metric
 *     label="Joriy balans"
 *     value={1245}
 *     unit="coin"
 *     delta={+86}
 *     caption="bugun yig'ildi"
 *   />
 */

import { cn } from '@/lib/utils';
import { ArrowUp, ArrowDown, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface MetricProps {
  label: string;
  value: string | number | ReactNode;
  unit?: string;
  /** Positive/negative delta numeric */
  delta?: number;
  /** Caption shown below the number */
  caption?: ReactNode;
  /** Optional icon in eyebrow row */
  icon?: LucideIcon;
  /** Foil tint for top moments (balance, MRR) */
  emphasis?: 'default' | 'foil';
  /** Size variant — md is default, lg for hero KPIs */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const VALUE_SIZE = {
  sm: 'text-[24px]',
  md: 'text-[36px]',
  lg: 'text-[56px]',
};

export function Metric({
  label,
  value,
  unit,
  delta,
  caption,
  icon: Icon,
  emphasis = 'default',
  size = 'md',
  className,
}: MetricProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between">
        <span className="ep-eyebrow text-text-3">
          {label}
        </span>
        {Icon && <Icon className="size-4 text-text-3/60" />}
      </div>
      <div className="flex items-baseline gap-2">
        <span className={cn(
          'ep-metric',
          VALUE_SIZE[size],
          emphasis === 'foil' && 'ep-foil',
        )}>
          {value}
        </span>
        {unit && <span className="ep-caption" style={{ fontStyle: 'normal' }}>{unit}</span>}
      </div>
      {(delta != null || caption) && (
        <div className="flex items-center gap-2 text-[12px]">
          {delta != null && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 font-mono font-semibold',
                delta >= 0 ? 'text-success' : 'text-destructive',
              )}
            >
              {delta >= 0 ? <ArrowUp className="size-3" strokeWidth={2.5} /> : <ArrowDown className="size-3" strokeWidth={2.5} />}
              {delta > 0 ? '+' : ''}{delta}
            </span>
          )}
          {caption && <span className="ep-caption">{caption}</span>}
        </div>
      )}
    </div>
  );
}
