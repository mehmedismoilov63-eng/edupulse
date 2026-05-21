'use client';

import React from 'react';

interface Padding {
  t: number;
  r: number;
  b: number;
  l: number;
}

interface BarChartProps {
  data: number[];
  labels?: string[];
  width?: number;
  height?: number;
  /** Bar fill color — hex or CSS var */
  color?: string;
  padding?: Partial<Padding>;
  /** Number of y-axis tick lines */
  yTicks?: number;
}

export function BarChart({
  data,
  labels,
  width = 600,
  height = 240,
  color = 'var(--primary-hex, #0d6e54)',
  padding: paddingProp,
  yTicks = 4,
}: BarChartProps) {
  if (!data || data.length === 0) return null;

  const pad: Padding = {
    t: paddingProp?.t ?? 20,
    r: paddingProp?.r ?? 16,
    b: paddingProp?.b ?? 28,
    l: paddingProp?.l ?? 36,
  };

  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const rawMax = Math.max(...data);
  const max = Math.ceil(rawMax / 20) * 20 || 20;
  const barGap = 12;
  const bw = (w - (data.length - 1) * barGap) / data.length;

  const yTickValues = Array.from(
    { length: yTicks + 1 },
    (_, i) => Math.round((max / yTicks) * i),
  );

  return (
    <svg
      width={width}
      height={height}
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden="true"
    >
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

      {/* Bars + x labels */}
      {data.map((v, i) => {
        const x = pad.l + i * (bw + barGap);
        const barH = (v / max) * h;
        const y = pad.t + h - barH;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={bw}
              height={barH}
              rx="4"
              fill={color}
              opacity={0.9}
            />
            {labels?.[i] && (
              <text
                x={x + bw / 2}
                y={height - 8}
                textAnchor="middle"
                fontSize="10.5"
                fill="var(--text-3-hex, #7a8b83)"
                fontFamily="var(--font, sans-serif)"
              >
                {labels[i]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
