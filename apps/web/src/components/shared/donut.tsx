'use client';

import type { ReactNode } from 'react';

interface DonutSegment {
  value: number;
  color: string;
}

interface DonutProps {
  data: DonutSegment[];
  size?: number;
  thickness?: number;
  /** Optional ReactNode rendered in the center via foreignObject */
  center?: ReactNode;
}

export function Donut({ data, size = 140, thickness = 22, center }: DonutProps) {
  if (!data || data.length === 0) return null;

  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return null;

  const r = size / 2 - thickness / 2;
  const cx = size / 2;
  const cy = size / 2;
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  let offsetDeg = -90;
  const segments = data.map((d) => {
    const angle = (d.value / total) * 360;
    const start = offsetDeg;
    const end = offsetDeg + angle;
    offsetDeg = end;

    const x1 = cx + r * Math.cos(toRad(start));
    const y1 = cy + r * Math.sin(toRad(start));
    const x2 = cx + r * Math.cos(toRad(end));
    const y2 = cy + r * Math.sin(toRad(end));
    const largeArc = angle > 180 ? 1 : 0;

    return { d: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`, color: d.color };
  });

  return (
    <svg width={size} height={size} aria-hidden="true">
      {segments.map((seg, i) => (
        <path
          key={i}
          d={seg.d}
          fill="none"
          stroke={seg.color}
          strokeWidth={thickness}
          strokeLinecap="butt"
        />
      ))}
      {center && (
        <foreignObject x="0" y="0" width={size} height={size}>
          <div
            style={{
              width: size,
              height: size,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {center}
          </div>
        </foreignObject>
      )}
    </svg>
  );
}
