import { cn } from '@/lib/utils';

interface CoinPillProps {
  amount: number;
  signed?: boolean;
  className?: string;
}

/** SVG coin token — yellow circle with "E" mark, matching Remix CoinAmount */
function CoinSvg({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" fill="var(--gold-hex)" opacity="0.25" />
      <circle cx="12" cy="12" r="7" fill="var(--gold-hex)" />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill="#fff"
        fontFamily="var(--font, sans-serif)"
      >
        E
      </text>
    </svg>
  );
}

/** Format a number using non-breaking thin spaces as thousands separator: 1 234 */
function formatAmount(n: number): string {
  return Math.abs(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function CoinPill({ amount, signed = false, className }: CoinPillProps) {
  const neg = amount < 0;
  const pos = amount > 0;
  const sign = signed && pos ? '+' : neg ? '−' : '';
  const display = `${sign}${formatAmount(amount)}`;

  return (
    <span
      className={cn(
        'mono inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        neg
          ? 'border-destructive/20 bg-destructive/10 text-destructive'
          : pos
            ? 'border-success/20 bg-success/10 text-success'
            : 'border-border bg-surface-2 text-text-3',
        className,
      )}
    >
      <CoinSvg size={12} />
      {display}
    </span>
  );
}
