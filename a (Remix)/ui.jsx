/* EduPulse — Shared UI primitives + icons */
/* Exposes to window: Icon, Avatar, Sidebar, Topbar, StatCard, Card, Pill, ProgressBar,
   CoinAmount, LevelBadge, StreakChip, Button, Logo, Sparkline, BarChart, Donut, Calendar */

const C = {
  bg: 'var(--bg)', surface: 'var(--surface)', surface2: 'var(--surface-2)',
  border: 'var(--border)', borderStrong: 'var(--border-strong)',
  text: 'var(--text)', text2: 'var(--text-2)', text3: 'var(--text-3)',
  primary: 'var(--primary)', primaryHover: 'var(--primary-hover)',
  primarySoft: 'var(--primary-soft)', primaryTint: 'var(--primary-tint)',
  primaryInk: 'var(--primary-ink)',
  accent: 'var(--accent)', accentBright: 'var(--accent-bright)',
  success: 'var(--success)', warn: 'var(--warn)', danger: 'var(--danger)',
  gold: 'var(--gold)', goldSoft: 'var(--gold-soft)',
};

/* ───────── Icons (24x24 line) ───────── */
const Icon = ({ name, size = 18, color = 'currentColor', stroke = 1.6, style }) => {
  const paths = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    teacher: 'M22 10v6M2 10l10-5 10 5-10 5z M6 12v5c3 3 9 3 12 0v-5',
    group: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    coin: 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    chart: 'M3 3v18h18M7 16l4-4 3 3 5-6',
    bar: 'M12 20V10M18 20V4M6 20v-6',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.36.13.69.34.97.6.27.27.49.6.62.97H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
    calendar: 'M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18',
    check: 'M5 12l5 5L20 7',
    checkCircle: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
    x: 'M18 6L6 18M6 6l12 12',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    search: 'M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    arrowRight: 'M5 12h14M12 5l7 7-7 7',
    arrowUpRight: 'M7 17L17 7M7 7h10v10',
    arrowDown: 'M12 5v14M19 12l-7 7-7-7',
    arrowUp: 'M12 19V5M5 12l7-7 7 7',
    trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 7H3v2a3 3 0 0 0 3 3M17 7h4v2a3 3 0 0 1-3 3',
    flame: 'M8.5 14.5A2.5 2.5 0 0 0 11 17c1 0 1.5-.5 2-1.5.5 1 1 1.5 2 1.5a2.5 2.5 0 0 0 2.5-2.5c0-1.5-1-3.5-3-5-1 2-2 2-2-1 0-1.5-1-3-2-4 0 3-1 5-2 6-1 1-2 3-2 4z',
    qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2v2h-2zM18 14h3v3M14 18h3v3M19 19v2',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z',
    trash: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    shop: 'M3 9l1-5h16l1 5M3 9v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9M3 9h18M8 13h8',
    book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
    chat: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z',
    star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
    heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    chevronRight: 'M9 18l6-6-6-6',
    chevronDown: 'M6 9l6 6 6-6',
    chevronUp: 'M18 15l-6-6-6 6',
    moreH: 'M5 12h.01M12 12h.01M19 12h.01',
    filter: 'M22 3H2l8 9.46V19l4 2v-8.54L22 3z',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    sparkles: 'M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5zM18 17l.75 2.25L21 20l-2.25.75L18 23l-.75-2.25L15 20l2.25-.75z',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    bolt: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
    play: 'M5 3l14 9-14 9V3z',
    globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z',
    pulse: 'M22 12h-4l-3 9L9 3l-3 9H2',
    lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      style={style} aria-hidden="true">
      <path d={paths[name] || ''} />
    </svg>
  );
};

/* ───────── Logo ───────── */
const Logo = ({ size = 32, withText = true, inverted = false, tagline = false }) => {
  const dark = inverted ? '#fff' : C.primaryInk;
  const acc = inverted ? '#9af0c4' : C.primary;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.32 }}>
      <div style={{
        width: size, height: size,
        borderRadius: size * 0.28,
        background: inverted ? 'rgba(255,255,255,0.12)' : C.primaryInk,
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none"
          stroke={acc} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h4l2.5-7 5 14L17 12h4" />
        </svg>
      </div>
      {withText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{
            fontSize: size * 0.6, fontWeight: 600, letterSpacing: '-0.02em',
            color: inverted ? '#fff' : dark,
          }}>EduPulse</span>
          {tagline && (
            <span style={{
              fontSize: size * 0.28, color: inverted ? 'rgba(255,255,255,0.6)' : C.text3,
              marginTop: 4, letterSpacing: '0.02em',
            }}>O'quv markazi platformasi</span>
          )}
        </div>
      )}
    </div>
  );
};

/* ───────── Avatar ───────── */
const Avatar = ({ name = 'A B', size = 36, src, color, ring }) => {
  const initials = (name || '').split(' ').slice(0, 2).map(n => n[0] || '').join('').toUpperCase() || '?';
  // deterministic color from name
  const palette = ['#0d6e54', '#1d6f8b', '#7a3b8a', '#a35a1d', '#1e5a8a', '#3d7a3d', '#8a5a1d', '#6a3e8a'];
  const idx = (name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length;
  const bg = color || palette[idx];
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: src ? `url(${src}) center/cover` : bg,
      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, letterSpacing: '-0.02em',
      flexShrink: 0,
      boxShadow: ring ? `0 0 0 2px var(--surface), 0 0 0 ${ring === true ? 4 : ring}px ${typeof ring === 'string' ? ring : C.primary}` : 'none',
    }}>{!src && initials}</div>
  );
};

/* ───────── Pill / Badge ───────── */
const Pill = ({ children, tone = 'neutral', icon, size = 'md', style }) => {
  const tones = {
    neutral: { bg: '#f1f5f3', fg: C.text2, border: 'transparent' },
    primary: { bg: C.primarySoft, fg: C.primary, border: 'transparent' },
    success: { bg: 'var(--success-soft)', fg: C.success, border: 'transparent' },
    warn:    { bg: 'var(--warn-soft)', fg: C.warn, border: 'transparent' },
    danger:  { bg: 'var(--danger-soft)', fg: C.danger, border: 'transparent' },
    gold:    { bg: 'var(--gold-soft)', fg: C.gold, border: 'transparent' },
    info:    { bg: 'var(--info-soft)', fg: 'var(--info)', border: 'transparent' },
    outline: { bg: 'transparent', fg: C.text2, border: C.borderStrong },
    dark:    { bg: C.primaryInk, fg: '#fff', border: 'transparent' },
  };
  const t = tones[tone];
  const sizes = {
    sm: { pad: '2px 7px', fs: 11, gap: 4 },
    md: { pad: '4px 10px', fs: 12, gap: 5 },
    lg: { pad: '6px 12px', fs: 13, gap: 6 },
  };
  const s = sizes[size];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: s.gap,
      padding: s.pad, fontSize: s.fs, fontWeight: 500,
      borderRadius: 999,
      background: t.bg, color: t.fg, border: `1px solid ${t.border}`,
      lineHeight: 1, whiteSpace: 'nowrap',
      ...style,
    }}>
      {icon && <Icon name={icon} size={s.fs + 1} />}
      {children}
    </span>
  );
};

/* ───────── Button ───────── */
const Button = ({ children, variant = 'primary', size = 'md', icon, iconRight, full, style, ...rest }) => {
  const variants = {
    primary: { bg: C.primary, fg: '#fff', border: C.primary, hover: C.primaryHover },
    secondary: { bg: C.surface, fg: C.text, border: C.borderStrong, hover: C.surface2 },
    ghost: { bg: 'transparent', fg: C.text2, border: 'transparent', hover: C.surface3 },
    dark: { bg: C.primaryInk, fg: '#fff', border: C.primaryInk, hover: '#0a3a2e' },
    danger: { bg: C.danger, fg: '#fff', border: C.danger, hover: '#b03030' },
  };
  const v = variants[variant];
  const sizes = {
    sm: { pad: '6px 10px', fs: 12.5, h: 28, gap: 6 },
    md: { pad: '8px 14px', fs: 13.5, h: 36, gap: 8 },
    lg: { pad: '11px 18px', fs: 14.5, h: 44, gap: 9 },
  };
  const s = sizes[size];
  return (
    <button {...rest} style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: s.gap,
      padding: s.pad, height: s.h, fontSize: s.fs, fontWeight: 500,
      background: v.bg, color: v.fg, border: `1px solid ${v.border}`,
      borderRadius: 8, cursor: 'pointer',
      fontFamily: 'inherit', letterSpacing: '-0.01em',
      width: full ? '100%' : 'auto',
      transition: 'all .12s',
      ...style,
    }}>
      {icon && <Icon name={icon} size={s.fs + 2} />}
      {children}
      {iconRight && <Icon name={iconRight} size={s.fs + 2} />}
    </button>
  );
};

/* ───────── Card ───────── */
const Card = ({ children, padding = 20, style, hover, onClick }) => (
  <div onClick={onClick} style={{
    background: C.surface, border: `1px solid ${C.border}`,
    borderRadius: 14, padding,
    boxShadow: 'var(--shadow-xs)',
    cursor: onClick ? 'pointer' : 'default',
    ...style,
  }}>{children}</div>
);

/* ───────── ProgressBar ───────── */
const ProgressBar = ({ value, max = 100, color = C.primary, track = '#eaf0ec', height = 8, showLabel, style }) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div style={{ width: '100%', ...style }}>
      <div style={{ position: 'relative', height, background: track, borderRadius: 999, overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0, width: `${pct}%`,
          background: color, borderRadius: 999,
          transition: 'width .4s ease',
        }} />
      </div>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: C.text3 }}>
          <span>{value} / {max}</span>
          <span className="tnum">{Math.round(pct)}%</span>
        </div>
      )}
    </div>
  );
};

/* ───────── Coin amount display ───────── */
const CoinAmount = ({ value, size = 14, prefix = '', suffix, color, weight = 500 }) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', gap: size * 0.28,
    fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums',
    fontSize: size, fontWeight: weight, color: color || C.text,
    letterSpacing: '-0.01em',
  }}>
    <svg width={size + 2} height={size + 2} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10" fill={color || C.gold} opacity="0.18" />
      <circle cx="12" cy="12" r="7" fill={color || C.gold} />
      <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="var(--font)">E</text>
    </svg>
    {prefix}{typeof value === 'number' ? value.toLocaleString('en-US').replace(/,/g, ' ') : value}{suffix}
  </span>
);

/* ───────── LevelBadge ───────── */
const LEVELS = [
  { name: 'Bronze',   color: '#b87333', bg: '#f6e8d6', min: 0 },
  { name: 'Silver',   color: '#7d8a99', bg: '#eaedf1', min: 100 },
  { name: 'Gold',     color: '#c89018', bg: '#fbf2dc', min: 300 },
  { name: 'Platinum', color: '#5b8a8a', bg: '#e3eded', min: 600 },
  { name: 'Diamond',  color: '#2c8aa8', bg: '#dfeff5', min: 1000 },
  { name: 'Legend',   color: '#c4561d', bg: '#fbe6d8', min: 2000 },
];
const levelFor = total => {
  let l = LEVELS[0];
  for (const it of LEVELS) if (total >= it.min) l = it;
  return l;
};
const nextLevel = total => {
  const cur = levelFor(total);
  const idx = LEVELS.indexOf(cur);
  return LEVELS[idx + 1] || null;
};
const LevelBadge = ({ level, size = 'md' }) => {
  const sizes = { sm: { fs: 11, pad: '2px 7px', dot: 7 }, md: { fs: 12, pad: '4px 9px', dot: 8 }, lg: { fs: 13, pad: '5px 11px', dot: 10 } };
  const s = sizes[size];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: s.pad, fontSize: s.fs, fontWeight: 600,
      borderRadius: 999, background: level.bg, color: level.color,
      lineHeight: 1, letterSpacing: '0.01em',
    }}>
      <span style={{ width: s.dot, height: s.dot, background: level.color, borderRadius: '50%' }} />
      {level.name}
    </span>
  );
};

/* ───────── StreakChip ───────── */
const StreakChip = ({ days, size = 'md' }) => {
  const sizes = { sm: { fs: 11, pad: '2px 7px' }, md: { fs: 12.5, pad: '3px 8px' }, lg: { fs: 14, pad: '5px 11px' } };
  const s = sizes[size];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: s.pad, fontSize: s.fs, fontWeight: 600,
      borderRadius: 999, background: '#fff1e6', color: '#c4561d',
      lineHeight: 1, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums',
    }}>
      <span style={{ fontSize: s.fs + 1 }}>🔥</span>{days}
    </span>
  );
};

/* ───────── Sparkline ───────── */
const Sparkline = ({ data, width = 120, height = 36, color = C.primary, fill = true, strokeWidth = 1.6 }) => {
  if (!data || !data.length) return null;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * width,
    height - ((v - min) / range) * (height - 4) - 2,
  ]);
  const path = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const areaPath = `${path} L${width},${height} L0,${height} Z`;
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {fill && <path d={areaPath} fill={color} opacity="0.12" />}
      <path d={path} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/* ───────── Mini bar chart ───────── */
const MiniBars = ({ data, width = 140, height = 36, color = C.primary, gap = 2 }) => {
  const max = Math.max(...data, 1);
  const bw = (width - (data.length - 1) * gap) / data.length;
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {data.map((v, i) => {
        const h = (v / max) * (height - 2);
        return <rect key={i} x={i * (bw + gap)} y={height - h} width={bw} height={h} rx={1.5} fill={color} opacity={0.85} />;
      })}
    </svg>
  );
};

/* ───────── Line chart with axes ───────── */
const LineChart = ({ data, width = 600, height = 240, padding = { t: 20, r: 16, b: 28, l: 36 }, color = C.primary, labels, yTicks = 4 }) => {
  const w = width - padding.l - padding.r;
  const h = height - padding.t - padding.b;
  const max = Math.ceil(Math.max(...data) / 20) * 20 || 20;
  const min = 0;
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    padding.l + (i / (data.length - 1)) * w,
    padding.t + h - ((v - min) / range) * h,
  ]);
  const path = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const areaPath = `${path} L${pts[pts.length - 1][0]},${padding.t + h} L${pts[0][0]},${padding.t + h} Z`;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) => Math.round((max / yTicks) * i));
  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id="lc-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {yTickValues.map((v, i) => {
        const y = padding.t + h - (i / yTicks) * h;
        return (
          <g key={i}>
            <line x1={padding.l} x2={padding.l + w} y1={y} y2={y} stroke="#eef2f0" strokeDasharray="2 4" />
            <text x={padding.l - 8} y={y + 4} textAnchor="end" fontSize="10" fill={C.text3} fontFamily="var(--font-mono)">{v}</text>
          </g>
        );
      })}
      <path d={areaPath} fill="url(#lc-fade)" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        i % Math.ceil(pts.length / 8) === 0 && <circle key={i} cx={p[0]} cy={p[1]} r="2.5" fill={color} />
      ))}
      {labels && labels.map((l, i) => {
        if (i % Math.ceil(labels.length / 8) !== 0) return null;
        const x = padding.l + (i / (labels.length - 1)) * w;
        return <text key={i} x={x} y={height - 8} textAnchor="middle" fontSize="10.5" fill={C.text3} fontFamily="var(--font)">{l}</text>;
      })}
    </svg>
  );
};

/* ───────── BarChart with axes ───────── */
const BarChart = ({ data, labels, width = 600, height = 240, color = C.primary, padding = { t: 20, r: 16, b: 28, l: 36 } }) => {
  const w = width - padding.l - padding.r;
  const h = height - padding.t - padding.b;
  const max = Math.ceil(Math.max(...data) / 20) * 20 || 20;
  const gap = 12;
  const bw = (w - (data.length - 1) * gap) / data.length;
  const yTicks = 4;
  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: yTicks + 1 }, (_, i) => {
        const y = padding.t + h - (i / yTicks) * h;
        const v = Math.round((max / yTicks) * i);
        return (
          <g key={i}>
            <line x1={padding.l} x2={padding.l + w} y1={y} y2={y} stroke="#eef2f0" strokeDasharray="2 4" />
            <text x={padding.l - 8} y={y + 4} textAnchor="end" fontSize="10" fill={C.text3} fontFamily="var(--font-mono)">{v}</text>
          </g>
        );
      })}
      {data.map((v, i) => {
        const x = padding.l + i * (bw + gap);
        const bh = (v / max) * h;
        const y = padding.t + h - bh;
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw} height={bh} rx="4" fill={color} opacity={0.9} />
            <text x={x + bw / 2} y={height - 8} textAnchor="middle" fontSize="10.5" fill={C.text3}>{labels?.[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};

/* ───────── Donut ───────── */
const Donut = ({ data, size = 140, thickness = 22, center }) => {
  const total = data.reduce((a, d) => a + d.value, 0);
  const r = size / 2 - thickness / 2;
  const cx = size / 2, cy = size / 2;
  let offset = -90;
  return (
    <svg width={size} height={size}>
      {data.map((d, i) => {
        const angle = (d.value / total) * 360;
        const start = offset, end = offset + angle;
        offset = end;
        const rad = (a) => (a * Math.PI) / 180;
        const x1 = cx + r * Math.cos(rad(start)), y1 = cy + r * Math.sin(rad(start));
        const x2 = cx + r * Math.cos(rad(end)), y2 = cy + r * Math.sin(rad(end));
        const large = angle > 180 ? 1 : 0;
        return (
          <path key={i} d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
            fill="none" stroke={d.color} strokeWidth={thickness} strokeLinecap="butt" />
        );
      })}
      {center && (
        <foreignObject x="0" y="0" width={size} height={size}>
          <div style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {center}
          </div>
        </foreignObject>
      )}
    </svg>
  );
};

/* ───────── StatCard ───────── */
const StatCard = ({ label, value, delta, deltaTone = 'success', icon, iconColor, sparkData, sparkColor, suffix, hint }) => (
  <Card padding={20}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
      <div style={{ fontSize: 13, color: C.text3, fontWeight: 500 }}>{label}</div>
      {icon && (
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: iconColor ? `${iconColor}18` : C.primaryTint,
          color: iconColor || C.primary,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}><Icon name={icon} size={16} /></div>
      )}
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: hint ? 6 : 0 }}>
      <span style={{
        fontSize: 30, fontWeight: 600, letterSpacing: '-0.02em',
        fontFamily: 'var(--font)', fontVariantNumeric: 'tabular-nums', color: C.text,
      }}>{value}</span>
      {suffix && <span style={{ fontSize: 14, color: C.text3 }}>{suffix}</span>}
      {delta && (
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: deltaTone === 'success' ? C.success : deltaTone === 'danger' ? C.danger : C.text3,
          display: 'inline-flex', alignItems: 'center', gap: 2, marginLeft: 'auto',
          fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums',
        }}>
          <Icon name={deltaTone === 'success' ? 'arrowUp' : 'arrowDown'} size={11} stroke={2.4} />
          {delta}
        </span>
      )}
    </div>
    {hint && <div style={{ fontSize: 12, color: C.text3 }}>{hint}</div>}
    {sparkData && (
      <div style={{ marginTop: 10, marginLeft: -4, marginRight: -4 }}>
        <Sparkline data={sparkData} color={sparkColor || iconColor || C.primary} width={240} height={36} />
      </div>
    )}
  </Card>
);

/* ───────── Sidebar ───────── */
const Sidebar = ({ items, active, role = 'Markaz Admin', userName = 'Aziza K.', centerName = 'Golden Education', compact }) => (
  <aside style={{
    width: compact ? 72 : 248,
    background: C.surface, borderRight: `1px solid ${C.border}`,
    display: 'flex', flexDirection: 'column',
    flexShrink: 0,
  }}>
    <div style={{ padding: '18px 20px', borderBottom: `1px solid ${C.border}` }}>
      {compact ? <Logo size={28} withText={false} /> : <Logo size={26} />}
    </div>

    {!compact && (
      <div style={{ padding: '14px 16px 8px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', background: C.surface2, borderRadius: 10,
          border: `1px solid ${C.border}`,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: C.primaryInk, color: '#9af0c4',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700,
          }}>G</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis' }}>{centerName}</div>
            <div style={{ fontSize: 11, color: C.text3 }}>Professional · 247/500</div>
          </div>
          <Icon name="chevronDown" size={14} color={C.text3} />
        </div>
      </div>
    )}

    <nav style={{ flex: 1, padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {items.map((item, i) => {
        if (item.section) {
          return !compact && (
            <div key={i} style={{
              fontSize: 11, fontWeight: 600, color: C.text3,
              letterSpacing: '0.06em', textTransform: 'uppercase',
              padding: '14px 12px 6px',
            }}>{item.section}</div>
          );
        }
        const isActive = item.label === active;
        return (
          <a key={i} style={{
            display: 'flex', alignItems: 'center', gap: 11,
            padding: compact ? '10px' : '9px 12px',
            justifyContent: compact ? 'center' : 'flex-start',
            borderRadius: 8, cursor: 'pointer',
            fontSize: 13.5, fontWeight: 500,
            color: isActive ? C.primary : C.text2,
            background: isActive ? C.primarySoft : 'transparent',
            textDecoration: 'none',
          }}>
            <Icon name={item.icon} size={17} stroke={isActive ? 1.9 : 1.6} />
            {!compact && (
              <>
                <span>{item.label}</span>
                {item.badge && (
                  <span style={{
                    marginLeft: 'auto', fontSize: 11, fontWeight: 600,
                    background: isActive ? '#fff' : C.surface3,
                    color: isActive ? C.primary : C.text2,
                    padding: '2px 7px', borderRadius: 999,
                  }}>{item.badge}</span>
                )}
              </>
            )}
          </a>
        );
      })}
    </nav>

    {!compact && (
      <div style={{ padding: 12, borderTop: `1px solid ${C.border}` }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: 8, borderRadius: 10,
        }}>
          <Avatar name={userName} size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{userName}</div>
            <div style={{ fontSize: 11, color: C.text3 }}>{role}</div>
          </div>
          <Icon name="moreH" size={16} color={C.text3} />
        </div>
      </div>
    )}
  </aside>
);

/* ───────── Topbar ───────── */
const Topbar = ({ title, subtitle, breadcrumbs, actions, searchPlaceholder = 'Qidirish...' }) => (
  <header style={{
    padding: '18px 28px', borderBottom: `1px solid ${C.border}`,
    background: C.surface,
    display: 'flex', alignItems: 'center', gap: 20,
  }}>
    <div style={{ flex: 1, minWidth: 0 }}>
      {breadcrumbs && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, fontSize: 12, color: C.text3 }}>
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={i}>
              {i > 0 && <Icon name="chevronRight" size={11} />}
              <span style={{ color: i === breadcrumbs.length - 1 ? C.text2 : C.text3 }}>{b}</span>
            </React.Fragment>
          ))}
        </div>
      )}
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>{title}</h1>
      {subtitle && <p style={{ margin: '2px 0 0', fontSize: 13, color: C.text3 }}>{subtitle}</p>}
    </div>

    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      background: C.surface2, border: `1px solid ${C.border}`,
      borderRadius: 8, padding: '8px 12px', width: 280,
    }}>
      <Icon name="search" size={15} color={C.text3} />
      <input placeholder={searchPlaceholder} style={{
        border: 'none', background: 'transparent', outline: 'none',
        flex: 1, fontSize: 13, fontFamily: 'inherit', color: C.text,
      }} />
      <span style={{ fontSize: 11, color: C.text3, fontFamily: 'var(--font-mono)' }}>⌘K</span>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {actions}
      <button style={{
        width: 36, height: 36, borderRadius: 8,
        border: `1px solid ${C.border}`, background: C.surface,
        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        position: 'relative',
      }}>
        <Icon name="bell" size={16} color={C.text2} />
        <span style={{
          position: 'absolute', top: 7, right: 8, width: 7, height: 7,
          background: C.danger, borderRadius: '50%', border: '1.5px solid #fff',
        }} />
      </button>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '4px 10px 4px 4px', borderRadius: 8,
        border: `1px solid ${C.border}`, background: C.surface,
        cursor: 'pointer',
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: C.text2, marginLeft: 6 }}>UZ</span>
        <Icon name="chevronDown" size={12} color={C.text3} />
      </div>
    </div>
  </header>
);

Object.assign(window, {
  C, Icon, Logo, Avatar, Pill, Button, Card, ProgressBar,
  CoinAmount, LEVELS, levelFor, nextLevel, LevelBadge, StreakChip,
  Sparkline, MiniBars, LineChart, BarChart, Donut, StatCard,
  Sidebar, Topbar,
});
