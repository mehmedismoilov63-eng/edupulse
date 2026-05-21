'use client';

/*
 * EduPulse Dock — mobile bottom navigation with macOS-style magnification.
 *
 * Adapted from the React Bits Dock pattern (motion library). Differences from
 * the upstream component:
 *
 *  • Forest-Scholar theme — no #120F17 default, uses bg-surface + token colors
 *  • Labels are ALWAYS visible (mobile UX — users need to recognize tabs at
 *    a glance, not on hover) instead of the upstream hover-tooltip pattern
 *  • Active item gets a distinct primary-soft background + primary text
 *  • Each item can be a Link (Next.js routing) instead of an onClick
 *  • Magnification still works on pointer:fine devices (laptop + trackpad,
 *    tablet with mouse) but stays neutral on touch — touch UX relies on the
 *    active state, not hover scaling
 */

import { motion, useMotionValue, useSpring, useTransform, type SpringOptions } from 'motion/react';
import { useRef, type ComponentType, type ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface DockItem {
  id: string;
  /** Lucide-style icon component (renders as `<Icon className="..." />`) */
  icon: ComponentType<{ className?: string }>;
  label: string;
  href?: string;
  onClick?: () => void;
  /** Mark the item as the currently selected route */
  active?: boolean;
  /** Optional small badge count or content rendered top-right of the icon */
  badge?: ReactNode;
}

interface DockProps {
  items: DockItem[];
  className?: string;
  /** Spring tuning for the magnification transition */
  spring?: SpringOptions;
  /** Maximum icon-cell size when an item is directly under the cursor */
  magnification?: number;
  /** Pointer-X falloff distance — items further than this get baseline size */
  distance?: number;
  /** Resting icon-cell size */
  baseItemSize?: number;
}

function DockItemView({
  item,
  mouseX,
  spring,
  distance,
  magnification,
  baseItemSize,
}: {
  item: DockItem;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  spring: SpringOptions;
  distance: number;
  magnification: number;
  baseItemSize: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const Icon = item.icon;

  const mouseDistance = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect() ?? { x: 0, width: baseItemSize };
    return val - rect.x - baseItemSize / 2;
  });

  const targetSize = useTransform(
    mouseDistance,
    [-distance, 0, distance],
    [baseItemSize, magnification, baseItemSize],
  );
  const size = useSpring(targetSize, spring);

  const content = (
    <motion.div
      ref={ref}
      style={{ width: size, height: size }}
      className={cn(
        'relative inline-flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl transition-colors',
        item.active
          ? 'bg-primary-soft text-primary'
          : 'bg-transparent text-text-3 hover:bg-surface-2 hover:text-text-2',
      )}
      aria-current={item.active ? 'page' : undefined}
      aria-label={item.label}
    >
      <div className="relative">
        <Icon
          className={cn(
            'h-[22px] w-[22px] shrink-0',
            item.active ? 'stroke-[2]' : 'stroke-[1.6]',
          )}
        />
        {item.badge && (
          <span className="absolute -right-1.5 -top-1 inline-flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold leading-none text-white ring-2 ring-surface">
            {item.badge}
          </span>
        )}
      </div>
      <span
        className={cn(
          'pointer-events-none select-none text-[10px] font-medium leading-none',
          item.active ? 'text-primary' : 'text-text-3',
        )}
      >
        {item.label}
      </span>
      {item.active && (
        <span
          className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary"
          aria-hidden="true"
        />
      )}
    </motion.div>
  );

  if (item.href) {
    return (
      <Link
        href={item.href}
        prefetch
        className="inline-flex shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-xl"
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={item.onClick}
      className="inline-flex shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-xl"
    >
      {content}
    </button>
  );
}

export function Dock({
  items,
  className = '',
  spring = { mass: 0.1, stiffness: 150, damping: 12 },
  magnification = 62,
  distance = 140,
  baseItemSize = 56,
}: DockProps) {
  const mouseX = useMotionValue<number>(Number.POSITIVE_INFINITY);

  return (
    <motion.div
      onMouseMove={({ pageX }) => mouseX.set(pageX)}
      onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
      role="navigation"
      aria-label="Mobil navigatsiya"
      className={cn(
        'pointer-events-auto inline-flex items-end justify-center gap-1 rounded-2xl border border-border bg-surface/95 px-1.5 py-1.5 backdrop-blur-md shadow-lg',
        className,
      )}
    >
      {items.map((item) => (
        <DockItemView
          key={item.id}
          item={item}
          mouseX={mouseX}
          spring={spring}
          distance={distance}
          magnification={magnification}
          baseItemSize={baseItemSize}
        />
      ))}
    </motion.div>
  );
}
