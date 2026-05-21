import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: ReactNode;
  /** Existing prop: text after value (e.g. "kun") */
  meta?: string;
  /** Alias for meta kept for new Remix parity */
  hint?: string;
  delta?: string;
  /** Existing prop name */
  deltaDir?: 'up' | 'down';
  /** Remix alias — maps to deltaDir */
  deltaTone?: 'success' | 'danger' | 'neutral';
  icon?: LucideIcon;
  /** Override icon badge bg/text color. Pass a Tailwind color name base like "amber" to
   *  get bg-amber/10 text-amber-600, or leave blank for primary tint. */
  iconColor?: string;
  /** Short text suffix rendered after the value, smaller size */
  suffix?: string;
  /** Sparkline data array */
  sparkData?: number[];
  /** Sparkline stroke color (hex or CSS var) */
  sparkColor?: string;
  className?: string;
}

/** Tiny inline sparkline — no client boundary needed, pure SVG */
function InlineSparkline({
  data,
  color = 'var(--primary-hex)',
}: {
  data: number[];
  color?: string;
}) {
  if (!data || data.length < 2) return null;
  const w = 240;
  const h = 36;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - ((v - min) / range) * (h - 4) - 2,
  ] as [number, number]);
  const path = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const areaPath = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h} style={{ display: 'block' }} aria-hidden="true">
      <path d={areaPath} fill={color} opacity="0.12" />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  meta,
  hint,
  delta,
  deltaDir = 'up',
  deltaTone,
  icon: Icon,
  iconColor,
  suffix,
  sparkData,
  sparkColor,
  className,
}: StatCardProps) {
  // Resolve effective direction from either prop
  const effectiveDir: 'up' | 'down' =
    deltaTone === 'danger' ? 'down' : deltaTone === 'success' ? 'up' : deltaDir;

  // Hint text falls back to meta for backward compat
  const hintText = hint ?? meta;

  // Resolve sparkline color: explicit sparkColor > iconColor (as CSS var) > primary
  const resolvedSparkColor =
    sparkColor ?? (iconColor ? `var(--${iconColor}-hex, var(--primary-hex))` : 'var(--primary-hex)');

  return (
    <Card className={cn('p-5', className)}>
      {/* Top row: label + icon badge */}
      <div className="mb-3.5 flex items-start justify-between">
        <span className="text-[13px] font-medium text-text-3">{label}</span>
        {Icon && (
          <div
            className={cn(
              'grid h-8 w-8 shrink-0 place-items-center rounded-md',
              iconColor
                ? `bg-${iconColor}/10 text-${iconColor}-600`
                : 'bg-primary-tint text-primary',
            )}
          >
            <Icon className="size-4" />
          </div>
        )}
      </div>

      {/* Value row */}
      <div className="flex items-baseline gap-2">
        <span className="tnum text-[30px] font-semibold leading-none tracking-tightest text-text">
          {value}
        </span>
        {suffix && <span className="text-sm text-text-3">{suffix}</span>}
        {delta && (
          <span
            className={cn(
              'mono ml-auto inline-flex items-center gap-0.5 text-xs font-semibold',
              effectiveDir === 'up' ? 'text-success' : 'text-destructive',
            )}
          >
            {effectiveDir === 'up' ? (
              <ArrowUp className="size-3" strokeWidth={2.4} />
            ) : (
              <ArrowDown className="size-3" strokeWidth={2.4} />
            )}
            {delta}
          </span>
        )}
      </div>

      {/* Hint / meta */}
      {hintText && (
        <div className="mt-1.5 text-xs text-text-3">{hintText}</div>
      )}

      {/* Sparkline */}
      {sparkData && sparkData.length > 1 && (
        <div className="-mx-1 mt-2.5">
          <InlineSparkline data={sparkData} color={resolvedSparkColor} />
        </div>
      )}
    </Card>
  );
}
