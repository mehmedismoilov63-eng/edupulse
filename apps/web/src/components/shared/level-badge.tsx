import type { CSSProperties } from 'react';

/** Level definition matching Remix prototype LEVELS constant */
export interface Level {
  name: string;
  /** Foreground / text color (hex) */
  color: string;
  /** Background tint color (hex) */
  bg: string;
  /** Minimum total coins to reach this level */
  min: number;
}

/* Non-empty tuple typing — guarantees LEVELS[0] is always Level (not Level | undefined) */
export const LEVELS: readonly [Level, ...Level[]] = [
  { name: 'Bronze',   color: '#b87333', bg: '#f6e8d6', min: 0 },
  { name: 'Silver',   color: '#7d8a99', bg: '#eaedf1', min: 100 },
  { name: 'Gold',     color: '#c89018', bg: '#fbf2dc', min: 300 },
  { name: 'Platinum', color: '#5b8a8a', bg: '#e3eded', min: 600 },
  { name: 'Diamond',  color: '#2c8aa8', bg: '#dfeff5', min: 1200 },
];

/** Return the Level object for a given coin total */
export function levelFor(total: number): Level {
  let result: Level = LEVELS[0];
  for (const lvl of LEVELS) {
    if (total >= lvl.min) result = lvl;
  }
  return result;
}

/** Return the next Level above the given coin total, or null if already Legend */
export function nextLevel(total: number): Level | null {
  const current = levelFor(total);
  const idx = LEVELS.indexOf(current);
  return LEVELS[idx + 1] ?? null;
}

// ── Component ────────────────────────────────────────────────────────────────

type LevelBadgeSize = 'sm' | 'md' | 'lg';

interface LevelBadgeProps {
  /** Pass the result of levelFor(total) */
  level: Level;
  size?: LevelBadgeSize;
}

const SIZE_MAP: Record<LevelBadgeSize, { fontSize: number; padding: string; dot: number }> = {
  sm: { fontSize: 11, padding: '2px 7px',  dot: 7 },
  md: { fontSize: 12, padding: '4px 9px',  dot: 8 },
  lg: { fontSize: 13, padding: '5px 11px', dot: 10 },
};

export function LevelBadge({ level, size = 'md' }: LevelBadgeProps) {
  const s = SIZE_MAP[size];

  const badgeStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: s.padding,
    fontSize: s.fontSize,
    fontWeight: 600,
    borderRadius: 999,
    background: level.bg,
    color: level.color,
    lineHeight: 1,
    letterSpacing: '0.01em',
    whiteSpace: 'nowrap',
  };

  const dotStyle: CSSProperties = {
    width: s.dot,
    height: s.dot,
    background: level.color,
    borderRadius: '50%',
    flexShrink: 0,
  };

  return (
    <span style={badgeStyle}>
      <span style={dotStyle} />
      {level.name}
    </span>
  );
}
