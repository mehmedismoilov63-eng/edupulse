/**
 * LevelMedal — refined LevelShield variant with foil shimmer + Roman numeral.
 *
 * Bigger statement than the existing LevelShield. Use when level is the page's
 * primary subject (student profile, level-up moment, achievements page).
 * For inline rank chips use LevelBadge.
 *
 * Adds:
 *  - Foil shimmer over the frame
 *  - Roman numeral inside the diamond
 *  - Optional "minted on" caption
 *
 *   <LevelMedal level={3} name="Gold" size={220} mintedDate="2026-04-12" />
 */

import { cn } from '@/lib/utils';
import { useId, type CSSProperties } from 'react';
import { DEFAULT_LEVELS } from '@edupulse/shared';

interface LevelMedalProps {
  /** 1..5 — keyed into DEFAULT_LEVELS */
  level: number;
  /** Override level name. Defaults to DEFAULT_LEVELS[level-1].name */
  name?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Subtitle line under the label, e.g. "Minted 12 Apr 2026" */
  mintedDate?: string;
  locked?: boolean;
}

const ROMAN: Record<number, string> = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };

export function LevelMedal({
  level,
  name,
  size = 180,
  className,
  style,
  mintedDate,
  locked = false,
}: LevelMedalProps) {
  const def = DEFAULT_LEVELS[Math.max(0, Math.min(4, level - 1))];
  const lvl = def ? def : DEFAULT_LEVELS[0]!;
  const label = name ?? lvl.name;
  const uid = useId().replace(/:/g, '');

  const c = locked
    ? { body: '#2a2a2a', frame: '#6b6b6b', accent: '#1a1a1a', diamond: '#9ca3af' }
    : { body: lvl.bodyColor, frame: lvl.frameColor, accent: lvl.accentColor, diamond: '#ffffff' };

  const numFontSize = Math.max(14, size * 0.16);

  return (
    <div
      className={cn('inline-flex flex-col items-center gap-3 select-none', className)}
      style={style}
    >
      <div className="relative" style={{ width: size, height: size * 1.33 }}>
        <svg width={size} height={size * 1.33} viewBox="0 0 200 266" aria-hidden="true">
          <defs>
            <radialGradient id={`body-${uid}`} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor={c.body} stopOpacity="0.85" />
              <stop offset="100%" stopColor={c.body} stopOpacity="1" />
            </radialGradient>
            <linearGradient id={`frame-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={c.frame} stopOpacity="1" />
              <stop offset="100%" stopColor={c.frame} stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id={`shimmer-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.55)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <clipPath id={`frame-clip-${uid}`}>
              <path d="M 30 28 L 60 28 L 60 224 L 45 240 L 30 224 Z M 140 28 L 170 28 L 170 224 L 155 240 L 140 224 Z M 30 224 L 60 200 L 100 235 L 140 200 L 170 224 L 100 266 Z" />
            </clipPath>
          </defs>

          {/* Top bar */}
          <rect x="20" y="6" width="160" height="14" rx="2" fill="#cfd0d2" stroke="#9b9c9e" strokeWidth="1.5" />
          <rect x="22" y="14" width="156" height="6" fill="#1a1a1a" />

          {/* Cord knots */}
          <rect x="38" y="20" width="22" height="22" fill={c.accent} />
          <rect x="140" y="20" width="22" height="22" fill={c.accent} />

          {/* Side gold stripes */}
          <path d="M 30 28 L 60 28 L 60 224 L 45 240 L 30 224 Z" fill={`url(#frame-${uid})`} />
          <path d="M 140 28 L 170 28 L 170 224 L 155 240 L 140 224 Z" fill={`url(#frame-${uid})`} />

          {/* Body shield */}
          <path d="M 60 28 L 140 28 L 140 200 L 100 235 L 60 200 Z" fill={`url(#body-${uid})`} />

          {/* Inner bottom V accent */}
          <path d="M 75 198 L 125 198 L 117 213 L 100 225 L 83 213 Z" fill={c.accent} opacity="0.85" />

          {/* White diamond gem */}
          <path
            d="M 100 90 L 124 120 L 100 150 L 76 120 Z"
            fill={c.diamond}
            stroke="rgba(0,0,0,0.08)"
            strokeWidth="1"
          />
          <path d="M 100 90 L 110 105 L 100 120 L 90 105 Z" fill="#ffffff" opacity="0.55" />

          {/* Roman numeral inside diamond */}
          {!locked && (
            <text
              x="100"
              y="128"
              textAnchor="middle"
              fill={c.accent}
              fontFamily="Inter, -apple-system, system-ui, sans-serif"
              fontWeight="800"
              fontSize="28"
              fontStyle="normal"
              style={{ letterSpacing: '0.05em' }}
            >
              {ROMAN[level] ?? level}
            </text>
          )}

          {/* Bottom V foundation */}
          <path d="M 30 224 L 60 200 L 100 235 L 140 200 L 170 224 L 100 266 Z" fill={`url(#frame-${uid})`} />

          {/* Animated shimmer pass over gold frame */}
          {!locked && (
            <rect
              x="0" y="0" width="40" height="266"
              fill={`url(#shimmer-${uid})`}
              clipPath={`url(#frame-clip-${uid})`}
              style={{
                animation: 'medal-sweep 4.5s ease-in-out infinite',
                mixBlendMode: 'overlay',
              }}
            />
          )}
        </svg>

        <style>{`
          @keyframes medal-sweep {
            0%, 100% { transform: translateX(-20px); opacity: 0; }
            40%      { opacity: 1; }
            60%      { opacity: 1; }
            100%     { transform: translateX(220px); opacity: 0; }
          }
        `}</style>
      </div>

      {/* Label band */}
      <div className="text-center">
        <div
          className="ep-roman uppercase"
          style={{
            fontSize: numFontSize,
            color: locked ? '#9ca3af' : c.frame,
            letterSpacing: '0.08em',
          }}
        >
          {label}
        </div>
        {mintedDate && (
          <div className="ep-caption mt-1">{mintedDate}</div>
        )}
      </div>
    </div>
  );
}
