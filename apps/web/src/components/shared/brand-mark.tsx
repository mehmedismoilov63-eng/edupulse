/*
 * EduPulse brand mark — pulse / wave glyph in a dark rounded square.
 *
 * Replaces the "EP" text lockup with the actual brand glyph from the Remix
 * prototype. Two visual variants:
 *
 *   tone="dark"  — dark square with bright-green pulse stroke (used on light bg)
 *   tone="light" — frosted square with white-on-green pulse stroke (used inside
 *                  ep-hero-gradient dark heroes where the surrounding is already
 *                  primary-ink)
 *
 * Sized via the `size` prop in px. The pulse path occupies ~62% of the box
 * (matching the Remix Logo component).
 */

interface BrandMarkProps {
  size?: number;
  tone?: 'dark' | 'light';
  className?: string;
}

export function BrandMark({ size = 36, tone = 'dark', className = '' }: BrandMarkProps) {
  const boxBg = tone === 'light' ? 'rgba(255,255,255,0.12)' : 'hsl(var(--primary-ink))';
  const stroke = tone === 'light' ? 'hsl(var(--accent-bright))' : 'hsl(var(--accent-bright))';
  const innerSize = size * 0.62;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
        background: boxBg,
        borderRadius: Math.max(6, size * 0.22),
        backdropFilter: tone === 'light' ? 'blur(8px)' : undefined,
      }}
      aria-hidden="true"
    >
      <svg
        width={innerSize}
        height={innerSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12h4l2.5-7 5 14L17 12h4" />
      </svg>
    </span>
  );
}
