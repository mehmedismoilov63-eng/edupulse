/**
 * Numeral — Roman numeral display for level markers, chapter openings, ranks.
 *
 * Distinctive serif rendering separates ordinal indicators from data noise.
 * Uses Fraunces at high optical-size for stamped/struck character.
 *
 *   <Numeral value={3} size="sm" />            // → "III"
 *   <Numeral value={1} size="lg" tone="foil" />// → big "I" with foil shimmer
 */

import { cn } from '@/lib/utils';

interface NumeralProps {
  /** Integer 1-3999 */
  value: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'ink' | 'foil' | 'silver' | 'bronze' | 'muted';
  className?: string;
}

function toRoman(n: number): string {
  if (n < 1 || n > 3999) return String(n);
  const map: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let result = '';
  let r = n;
  for (const [v, s] of map) {
    while (r >= v) { result += s; r -= v; }
  }
  return result;
}

const SIZE_MAP = {
  xs: 'text-[11px]',
  sm: 'text-sm',
  md: 'text-2xl',
  lg: 'text-5xl',
  xl: 'text-[96px] leading-none',
};

const TONE_MAP: Record<NonNullable<NumeralProps['tone']>, string> = {
  ink:    'text-text',
  foil:   'ep-foil',
  silver: 'text-text-2',
  bronze: '',
  muted:  'text-text-3',
};

export function Numeral({ value, size = 'md', tone = 'ink', className }: NumeralProps) {
  const styleOverride =
    tone === 'bronze' ? { color: 'var(--bronze-hex)' } : undefined;
  return (
    <span
      className={cn('ep-roman tabular-nums', SIZE_MAP[size], TONE_MAP[tone], className)}
      style={styleOverride}
      aria-label={`Level ${value}`}
    >
      {toRoman(value)}
    </span>
  );
}
