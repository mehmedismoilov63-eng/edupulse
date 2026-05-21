'use client';

/*
 * MobileMoreSheet — bottom-drawer that surfaces every NAV_CONFIG item the
 * Dock can't fit. Opened from the 5th Dock slot ("Yana").
 *
 * Behaviour:
 *   • Slides up from the bottom with a backdrop fade
 *   • Items grouped by section with original section labels
 *   • Active route is highlighted (same primary-soft pill as Sidebar)
 *   • Closes on backdrop click, route change, Escape, or item tap
 *   • Body scroll is locked while open
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useAuth } from '@/lib/auth-store';
import { NAV_CONFIG, MOBILE_PRIMARY, ROLE_LABELS } from '@/lib/nav-config';
import { UserAvatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function MobileMoreSheet({ open, onClose }: Props) {
  const pathname = usePathname();
  const user = useAuth((s) => s.user);

  /* Close on Escape and lock body scroll while open. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!user) return null;

  const primaryIds = new Set(MOBILE_PRIMARY[user.role]);

  /* Sections from NAV_CONFIG — but we drop items already in the Dock so the
     sheet only shows the OVERFLOW. If a section ends up empty after the
     filter, hide it. */
  const sections = NAV_CONFIG[user.role]
    .map((s) => ({
      label: s.label,
      items: s.items.filter((i) => !primaryIds.has(i.id)),
    }))
    .filter((s) => s.items.length > 0);

  // Eng aniq mos keluvchi href (eng uzun prefix) — barcha nav itemlar bo'yicha.
  const allHrefs = NAV_CONFIG[user.role].flatMap((s) => s.items.map((i) => i.href));
  const matchedHref = allHrefs
    .filter((h) => pathname === h || pathname.startsWith(h + '/'))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <motion.div
            onClick={onClose}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          />

          {/* Sheet */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Barcha menyular"
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-border bg-surface shadow-lg ep-list-scrollbar"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', mass: 0.4, stiffness: 260, damping: 28 }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3">
              <div className="h-1.5 w-12 rounded-full bg-border-strong" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3 pt-4">
              <div className="flex items-center gap-2.5">
                <UserAvatar
                  name={`${user.firstName} ${user.lastName}`}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-text">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="truncate text-[11px] text-text-3">
                    {ROLE_LABELS[user.role]}{user.centerName ? ` · ${user.centerName}` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="grid h-8 w-8 place-items-center rounded-md text-text-3 hover:bg-surface-2 hover:text-text-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Body — grouped nav */}
            <div className="px-3 pb-8">
              {sections.map((section, sIdx) => (
                <div key={sIdx} className={cn(sIdx > 0 && 'mt-2')}>
                  {section.label && (
                    <div className="px-3 pb-1.5 pt-3.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">
                      {section.label}
                    </div>
                  )}
                  <ul className="space-y-0.5">
                    {section.items.map((item) => {
                      const active = item.href === matchedHref;
                      const Icon = item.icon;
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            prefetch
                            onClick={onClose}
                            className={cn(
                              'flex items-center gap-3 rounded-md px-3 py-3 text-[14px] font-medium transition-colors',
                              active
                                ? 'bg-primary-soft text-primary'
                                : 'text-text-2 hover:bg-surface-2 hover:text-text',
                            )}
                          >
                            <Icon
                              className={cn(
                                'size-5 shrink-0',
                                active ? 'stroke-[2]' : 'stroke-[1.6]',
                              )}
                            />
                            <span className="flex-1 truncate">{item.label}</span>
                            {item.badge != null && (
                              <span
                                className={cn(
                                  'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                                  active ? 'bg-white/80 text-primary' : 'bg-surface-3 text-text-2',
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {/* Bottom safe-area pad */}
            <div style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
