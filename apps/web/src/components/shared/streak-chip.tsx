import { cn } from '@/lib/utils';

type StreakChipSize = 'sm' | 'md' | 'lg';

interface StreakChipProps {
  days: number;
  size?: StreakChipSize;
  className?: string;
}

const SIZE_MAP: Record<StreakChipSize, string> = {
  sm: 'text-[11px] px-1.5 py-0.5 gap-1',
  md: 'text-[12.5px] px-2 py-1 gap-1',
  lg: 'text-sm px-2.5 py-1 gap-1.5',
};

export function StreakChip({ days, size = 'md', className }: StreakChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-warning-soft text-warning font-semibold whitespace-nowrap font-mono tabular-nums',
        SIZE_MAP[size],
        className,
      )}
    >
      <span>🔥</span>
      {days}
    </span>
  );
}
