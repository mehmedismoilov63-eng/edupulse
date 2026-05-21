import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        // New tone-based names (matching Pill in ui.jsx)
        neutral:   'bg-surface-3 text-text-2',
        primary:   'bg-primary-soft text-primary',
        success:   'bg-success-soft text-success',
        warning:   'bg-warning-soft text-warning',
        danger:    'bg-destructive-soft text-destructive',
        gold:      'bg-gold-soft text-gold',
        info:      'bg-info-soft text-info',
        outline:   'border border-border-strong text-text-2 bg-transparent',
        dark:      'bg-primary-ink text-white',
        // Legacy shadcn names kept for back-compat
        default:   'bg-surface-3 text-text-2',
        destructive: 'bg-destructive-soft text-destructive',
        coin:      'bg-coin-soft text-coin-foreground',
      },
      size: {
        sm: 'text-[11px] px-1.5 py-0.5',
        md: 'text-xs px-2.5 py-1',
        lg: 'text-[13px] px-3 py-1.5',
      },
    },
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { Badge, badgeVariants };
