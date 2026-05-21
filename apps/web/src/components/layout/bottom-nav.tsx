'use client';

/*
 * Mobile bottom navigation — floating Dock with 4 role-specific primary tabs
 * plus a 5th "Yana" slot that opens a sheet exposing every remaining NAV_CONFIG
 * item (Gamification, Do'kon, Hisobotlar, Sozlamalar, etc.).
 *
 * Hidden at md+ (desktop uses the Sidebar).
 *
 * The primary set per role is defined in `nav-config.ts` MOBILE_PRIMARY so the
 * sidebar and dock agree on which items live where.
 */

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MoreHorizontal } from 'lucide-react';
import { useAuth } from '@/lib/auth-store';
import { NAV_CONFIG, MOBILE_PRIMARY } from '@/lib/nav-config';
import { Dock, type DockItem } from '@/components/ui/dock';
import { MobileMoreSheet } from './mobile-more-sheet';

export function BottomNav() {
  const user = useAuth((s) => s.user);
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!user) return null;

  const allItems = NAV_CONFIG[user.role].flatMap((s) => s.items);
  const primaryIds = MOBILE_PRIMARY[user.role];
  const overflow = allItems.filter((i) => !primaryIds.includes(i.id));

  // Reorder by MOBILE_PRIMARY order. If an entry referenced in MOBILE_PRIMARY
  // doesn't exist in NAV_CONFIG (e.g. a typo), it's silently dropped.
  const primary = primaryIds
    .map((id) => allItems.find((i) => i.id === id))
    .filter((i): i is NonNullable<typeof i> => i != null);

  // Eng aniq mos keluvchi href (eng uzun prefix). /me bilan /me/tasks bir vaqtda
  // faol bo'lib qolishini oldini oladi.
  const allHrefs = allItems.map((i) => i.href);
  const matchedHref = allHrefs
    .filter((h) => pathname === h || pathname.startsWith(h + '/'))
    .sort((a, b) => b.length - a.length)[0];

  const dockItems: DockItem[] = primary.map((item) => ({
    id: item.id,
    icon: item.icon,
    label: item.label.split(' ')[0] ?? item.label,
    href: item.href,
    active: item.href === matchedHref,
    badge: item.badge,
  }));

  // Add "Yana" slot only when there are overflow items. Some roles
  // (Superadmin, Parent) have ≤ 4 items and don't need it.
  if (overflow.length > 0) {
    // Mark "Yana" active if the current route belongs to an overflow item — so
    // the user sees a visual hint when they're inside a non-primary section.
    const inOverflow = overflow.some((i) => i.href === matchedHref);
    dockItems.push({
      id: '__more',
      icon: MoreHorizontal,
      label: 'Yana',
      onClick: () => setMoreOpen(true),
      active: inOverflow,
      badge: overflow.length > 9 ? '9+' : undefined,
    });
  }

  return (
    <>
      <div
        className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 md:hidden"
        style={{
          background:
            'linear-gradient(to top, hsl(var(--background)) 40%, hsl(var(--background) / 0.7) 75%, transparent 100%)',
        }}
      >
        <Dock items={dockItems} />
      </div>

      <MobileMoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}
