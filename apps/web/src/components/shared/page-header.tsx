import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  /** Small eyebrow label rendered above the title in italic serif (e.g. section name) */
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

/**
 * Section header used at the top of every page. Renders title in the Geist
 * display face at heavy weight with tight tracking — single-family enterprise
 * typography. Optional `eyebrow` is a small uppercase tracker for hierarchy.
 */
export function PageHeader({ title, eyebrow, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn('mb-7 flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && (
          <p className="ep-eyebrow mb-2 text-text-3">{eyebrow}</p>
        )}
        <h1 className="ep-display text-[26px] font-semibold leading-[1.1] text-text sm:text-[30px] md:text-[34px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-prose text-sm text-text-3">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
