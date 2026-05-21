import { type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  description: string;
  features: string[];
  module: string;
}

export function ComingSoon({ icon: Icon, title, description, features, module }: ComingSoonProps) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-lg border border-border bg-surface p-12 text-center">
        {/* Icon */}
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-xl bg-primary-tint text-primary">
          <Icon className="size-7" />
        </div>

        {/* Module badge */}
        <Badge variant="primary" className="mb-3">
          {module} moduli
        </Badge>

        {/* Title */}
        <h2 className="mb-2 text-[22px] font-semibold tracking-tight">{title}</h2>

        {/* Description */}
        <p className="mx-auto mb-8 max-w-lg text-sm text-text-3">{description}</p>

        {/* Features list */}
        <div className="mx-auto max-w-lg text-left">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-3">
            Imkoniyatlar (TZ asosida)
          </div>
          <ul className="grid gap-2 md:grid-cols-2">
            {features.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Status note */}
        <div className="mx-auto mt-8 max-w-lg rounded-lg border border-dashed border-border bg-surface-2 p-4 text-sm text-text-3">
          <strong className="text-text">📋 Holat:</strong> Backend API tayyor, UI prototipdan ko'chirilmoqda.
          Mavjud dizayn referencei:{' '}
          <code className="rounded bg-surface px-1.5 py-0.5 text-xs">legacy-prototype/</code>
        </div>
      </div>
    </div>
  );
}
