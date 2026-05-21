/**
 * LevelShield — vertikal banner-shield SVG, oltin chegara + ranglangan markaz +
 * markazda oq olmos (rhombus). Tasvir referensiga mos.
 *
 * Foydalanish:
 *   <LevelShield bodyColor="#5b3920" frameColor="#e8b15a" accentColor="#7a3c1e" size={180} />
 *
 * Yoki to'g'ridan-to'g'ri @edupulse/shared'dagi DEFAULT_LEVELS dan:
 *   <LevelShield {...DEFAULT_LEVELS[0]} size={140} />
 */

import { useId, type CSSProperties } from 'react';

export interface LevelShieldProps {
  bodyColor: string;     // Markaziy zona rangi (to'q jigarrang yoki shunga o'xshash)
  frameColor: string;    // Oltin chegara
  accentColor: string;   // Tugun va pastki ichki burchak rangi (qora-qizg'ish)
  size?: number;         // CSS px width (height auto-computed at 1.33 ratio)
  className?: string;
  style?: CSSProperties;
  locked?: boolean;      // Agar daraja olinmagan bo'lsa, monoxrom ko'rinish
  label?: string;        // Bottom label (e.g. "Bronze")
}

const ASPECT = 1.33; // height = width * 1.33

export function LevelShield({
  bodyColor,
  frameColor,
  accentColor,
  size = 160,
  className,
  style,
  locked = false,
  label,
}: LevelShieldProps) {
  const width = size;
  const height = size * ASPECT;

  // viewBox koordinata tizimi: 200x266 (1.33 ratio)
  // Hamma o'lchamlar shu koordinatada
  const vb = '0 0 200 266';

  // Locked rejimda hamma narsa kulrang gradient bo'ladi
  const c = locked
    ? { body: '#2a2a2a', frame: '#6b6b6b', accent: '#1a1a1a', diamond: '#9ca3af' }
    : { body: bodyColor, frame: frameColor, accent: accentColor, diamond: '#ffffff' };

  // Soya va shafof gradient'lar uchun stable unique ID
  const uid = useId().replace(/:/g, '');

  return (
    <div className={className} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 8, ...style }}>
      <svg width={width} height={height} viewBox={vb} aria-hidden="true">
        <defs>
          {/* Markaziy zona ichki radial soyalash (markaz yorqinroq) */}
          <radialGradient id={`body-${uid}`} cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor={c.body} stopOpacity="0.85" />
            <stop offset="100%" stopColor={c.body} stopOpacity="1" />
          </radialGradient>

          {/* Oltin chegara uchun gradient (yuqori-pastki rang farqi) */}
          <linearGradient id={`frame-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%"  stopColor={c.frame} stopOpacity="1" />
            <stop offset="100%" stopColor={c.frame} stopOpacity="0.85" />
          </linearGradient>

          {/* Oltin yon-stripe uchun ichki yoritish */}
          <linearGradient id={`stripe-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"  stopColor={c.frame} stopOpacity="0.6" />
            <stop offset="50%" stopColor={c.frame} stopOpacity="1" />
            <stop offset="100%" stopColor={c.frame} stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* ── 1. Top mounting bar (silver/gray rectangle outline) ────────── */}
        <rect x="20" y="6"  width="160" height="14" rx="2" fill="#cfd0d2" stroke="#9b9c9e" strokeWidth="1.5" />
        <rect x="22" y="14" width="156" height="6"            fill="#1a1a1a" />

        {/* ── 2. Dark cord knot blocks (left & right where banner attaches) ── */}
        <rect x="38"  y="20" width="22" height="22" fill={c.accent} />
        <rect x="140" y="20" width="22" height="22" fill={c.accent} />

        {/* ── 3. Side gold stripes (left & right vertical pillars) ────────── */}
        {/* Left stripe */}
        <path d="M 30 28 L 60 28 L 60 224 L 45 240 L 30 224 Z" fill={`url(#frame-${uid})`} />
        <rect x="36" y="38" width="18" height="180" fill={`url(#stripe-${uid})`} opacity="0.5" />
        {/* Right stripe */}
        <path d="M 140 28 L 170 28 L 170 224 L 155 240 L 140 224 Z" fill={`url(#frame-${uid})`} />
        <rect x="146" y="38" width="18" height="180" fill={`url(#stripe-${uid})`} opacity="0.5" />

        {/* ── 4. Main body shield (brown trapezoid with V-bottom point) ──── */}
        <path
          d="M 60 28 L 140 28 L 140 200 L 100 235 L 60 200 Z"
          fill={`url(#body-${uid})`}
        />

        {/* Body bottom V inner accent (the darker red/brown chevron) */}
        <path
          d="M 75 198 L 125 198 L 117 213 L 100 225 L 83 213 Z"
          fill={c.accent}
          opacity="0.85"
        />

        {/* ── 5. White diamond gem (centered emblem) ──────────────────── */}
        <path
          d="M 100 90 L 124 120 L 100 150 L 76 120 Z"
          fill={c.diamond}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth="1"
        />
        {/* Soft highlight on diamond top-left facet */}
        <path
          d="M 100 90 L 110 105 L 100 120 L 90 105 Z"
          fill="#ffffff"
          opacity="0.55"
        />

        {/* ── 6. Outer V-shape gold foundation at bottom ────────────────── */}
        <path
          d="M 30 224 L 60 200 L 100 235 L 140 200 L 170 224 L 100 266 Z"
          fill={`url(#frame-${uid})`}
        />
        {/* Inner shadow line on bottom V */}
        <path
          d="M 60 200 L 100 235 L 140 200"
          stroke={c.frame}
          strokeWidth="2"
          fill="none"
          opacity="0.5"
        />
      </svg>

      {label && (
        <div
          style={{
            fontSize: Math.max(12, size * 0.085),
            fontWeight: 700,
            letterSpacing: 0,
            textTransform: 'uppercase',
            color: locked ? '#9ca3af' : c.frame,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
}
