/*
 * Editorial section divider — ornamental rule with center mark.
 *
 * Three variants:
 *   "diamond"  ◇   default — geometric, modern, restrained
 *   "leaf"     ❋   organic, used near nature/growth metaphors (gamification)
 *   "dot"      •   minimal, when ornament should fade into rhythm
 *
 * Renders a 1px gradient rule that fades to transparent at the edges with the
 * mark vertically centered. Inherits color from parent; pass `tone="light"` for
 * white-on-dark contexts (inside ep-hero-gradient surfaces).
 *
 * The rule uses CSS gradient masks rather than two flanking <hr/> elements so
 * the visual weight is asymmetric and tapers naturally. The mark is a custom
 * SVG so it scales crisply at any size and stays color-controllable.
 */

import type { CSSProperties, ReactElement } from 'react';

type OrnamentMark = 'diamond' | 'leaf' | 'dot';

interface OrnamentProps {
  mark?: OrnamentMark;
  tone?: 'default' | 'light';
  className?: string;
  /** Override the gap between rule and mark (default: 14px) */
  gap?: number;
}

const Marks: Record<OrnamentMark, ReactElement> = {
  diamond: (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
      <path d="M5 0L10 5L5 10L0 5Z" opacity="0.9" />
      <circle cx="5" cy="5" r="1.4" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  leaf: (
    <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M2 5C2 5 4 1 7 1C10 1 12 5 12 5C12 5 10 9 7 9C4 9 2 5 2 5Z" opacity="0.9" />
      <path d="M2 5L12 5" opacity="0.5" />
    </svg>
  ),
  dot: (
    <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor" aria-hidden="true">
      <circle cx="3" cy="3" r="2" />
    </svg>
  ),
};

export function Ornament({
  mark = 'diamond',
  tone = 'default',
  className = '',
  gap = 14,
}: OrnamentProps) {
  const ruleColor = tone === 'light' ? 'rgba(255,255,255,0.22)' : 'hsl(var(--border-strong))';
  const markColor = tone === 'light' ? 'rgba(255,255,255,0.55)' : 'hsl(var(--text-3))';

  const ruleStyle: CSSProperties = {
    flex: 1,
    height: 1,
    background: `linear-gradient(90deg, transparent 0%, ${ruleColor} 30%, ${ruleColor} 70%, transparent 100%)`,
  };

  return (
    <div
      className={`flex items-center ${className}`}
      style={{ gap, color: markColor }}
      role="presentation"
      aria-hidden="true"
    >
      <span style={ruleStyle} />
      <span className="flex items-center justify-center" style={{ color: markColor }}>
        {Marks[mark]}
      </span>
      <span style={ruleStyle} />
    </div>
  );
}
