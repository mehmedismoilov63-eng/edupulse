'use client';

import React from 'react';

interface Padding {
  t: number;
  r: number;
  b: number;
  l: number;
}

interface LineChartProps {
  data: number[];
  labels?: string[];
  width?: number;
  height?: number;
  /** Stroke/fill color — hex or CSS var */
  color?: string;
  padding?: Partial<Padding>;
  /** Number of y-axis tick lines */
  yTicks?: number;
}

export function LineChart({
  data,
  labels,
  width = 600,
  height = 240,
  color = 'var(--primary-hex, #0d6e54)',
  padding: paddingProp,
  yTicks = 4,
}: LineChartProps) {
  const id = React.useId();
  const gradId = `lc-grad-${id}`;

  const pad: Padding = {
    t: paddingProp?.t ?? 20,
    r: paddingProp?.r ?? 16,
    b: paddingProp?.b ?? 28,
    l: paddingProp?.l ?? 36,
  };

  if (!data || data.length < 2) return null;

  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const rawMax = Math.max(...data);
  const max = Math.ceil(rawMax / 20) * 20 || 20;
  const min = 0;
  const range = max - min || 1;

  interface Pt { x: number; y: number; }
  const pts: Pt[] = data.map((v, i) => ({
    x: pad.l + (i / (data.length - 1)) * w,
    y: pad.t + h - ((v - min) / range) * h,
  }));

  const path = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');
  const lastX = pts.length > 0 ? pts[pts.length - 1]!.x : pad.l;
  const firstX = pts.length > 0 ? pts[0]!.x : pad.l;
  const areaPath = `${path} L${lastX},${pad.t + h} L${firstX},${pad.t + h} Z`;

  const yTickValues = Array.from(
    { length: yTicks + 1 },
    (_, i) => Math.round((max / yTicks) * i),
  );

  const dotStep = Math.ceil(pts.length / 8);
  const labelStep = labels ? Math.ceil(labels.length / 8) : 1;

  return (
    <svg
      width={width}
      height={height}
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Y-axis grid lines + labels */}
      {yTickValues.map((v, i) => {
        const y = pad.t + h - (i / yTicks) * h;
        return (
          <g key={i}>
            <line
              x1={pad.l}
              x2={pad.l + w}
              y1={y}
              y2={y}
              stroke="var(--border-hex, #e6ebe8)"
              strokeDasharray="2 4"
            />
            <text
              x={pad.l - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="10"
              fill="var(--text-3-hex, #7a8b83)"
              fontFamily="var(--font-mono, ui-monospace, monospace)"
            >
              {v}
            </text>
          </g>
        );
      })}

      {/* Area fill */}
      <path d={areaPath} fill={`url(#${gradId})`} />

      {/* Line */}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Dot markers — every Nth point */}
      {pts.map((p, i) =>
        i % dotStep === 0 ? (
          <circle key={i} cx={p.x} cy={p.y} r="2.5" fill={color} />
        ) : null,
      )}

      {/* X-axis labels */}
      {labels &&
        labels.map((l, i) => {
          if (i % labelStep !== 0) return null;
          const x = pad.l + (i / (labels.length - 1)) * w;
          return (
            <text
              key={i}
              x={x}
              y={height - 8}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--text-3-hex, #7a8b83)"
              fontFamily="var(--font, sans-serif)"
            >
              {l}
            </text>
          );
        })}
    </svg>
  );
}
