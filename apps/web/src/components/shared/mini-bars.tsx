'use client';

import React from 'react';

interface MiniBarsProps {
  data: number[];
  width?: number;
  height?: number;
  /** Bar fill color — hex or CSS var */
  color?: string;
  /** Gap between bars in px */
  gap?: number;
}

export function MiniBars({
  data,
  width = 140,
  height = 36,
  color = 'var(--primary-hex, #0d6e54)',
  gap = 2,
}: MiniBarsProps) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data, 1);
  const bw = (width - (data.length - 1) * gap) / data.length;

  return (
    <svg
      width={width}
      height={height}
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      {data.map((v, i) => {
        const barH = (v / max) * (height - 2);
        return (
          <rect
            key={i}
            x={i * (bw + gap)}
            y={height - barH}
            width={bw}
            height={barH}
            rx={1.5}
            fill={color}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
}
