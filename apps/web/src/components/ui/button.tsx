'use client';
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium tracking-tight ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // "default" kept as alias for primary so no callers break
        default:
          'bg-primary text-primary-foreground hover:bg-primary-hover',
        primary:
          'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary:
          'bg-surface text-text border border-border-strong hover:bg-surface-2',
        ghost:
          'bg-transparent text-text-2 hover:bg-surface-3',
        dark:
          'bg-primary-ink text-white hover:bg-primary-ink/90',
        danger:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        soft:
          'bg-primary-soft text-primary hover:bg-primary-soft/80',
        coin:
          'bg-coin text-coin-foreground hover:bg-coin/90 font-semibold',
        link:
          'text-primary underline-offset-4 hover:underline',
        outline:
          'bg-surface text-text border border-border-strong hover:bg-surface-2',
        // Legacy shadcn names kept for back-compat
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      },
      size: {
        default: 'h-9 px-3.5',
        sm: 'h-7 rounded-sm px-2.5 text-xs',
        lg: 'h-11 px-4.5 text-base',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
