import type { CSSProperties } from 'react';

interface CoinAmountProps {
  value: number | string;
  /** Icon + font size in px (default 14) */
  size?: number;
  prefix?: string;
  suffix?: string;
  /** Text color CSS value — defaults to var(--text-hex) */
  color?: string;
  fontWeight?: number;
}

/** Format a number with non-breaking spaces as thousands separators: 1 234 */
function formatValue(v: number | string): string {
  if (typeof v === 'number') {
    return v
      .toLocaleString('en-US')
      .replace(/,/g, ' '); // replace commas with NBSP
  }
  return String(v);
}

export function CoinAmount({
  value,
  size = 14,
  prefix = '',
  suffix,
  color,
  fontWeight = 500,
}: CoinAmountProps) {
  const iconSize = size + 2;

  const wrapStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: Math.round(size * 0.28),
    fontFamily: 'var(--font-mono, ui-monospace, monospace)',
    fontVariantNumeric: 'tabular-nums',
    fontSize: size,
    fontWeight,
    color: color ?? 'var(--text-hex, #0e1f1a)',
    letterSpacing: '-0.01em',
  };

  return (
    <span style={wrapStyle}>
      {/* SVG coin token: outer glow ring + solid circle + "E" mark */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <circle cx="12" cy="12" r="10" fill="var(--gold-hex, #c89018)" opacity="0.18" />
        <circle cx="12" cy="12" r="7"  fill="var(--gold-hex, #c89018)" />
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
      {prefix}
      {formatValue(value)}
      {suffix}
    </span>
  );
}
