'use client';
import { useEffect, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-store';
import { NAV_CONFIG } from '@/lib/nav-config';
import { tokenStore } from '@/lib/api';
import { useRealtime } from '@/lib/realtime';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { BottomNav } from './bottom-nav';
import { GlobalModals } from './global-modals';

interface AppShellProps {
  children: ReactNode;
  fallbackTitle?: string;
}

export function AppShell({ children, fallbackTitle = 'EduPulse' }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuth((s) => s.user);
  const refresh = useAuth((s) => s.refresh);

  useRealtime();

  useEffect(() => {
    // Token bor, lekin user yo'q → me() chaqirish
    if (!user && tokenStore.get()) {
      void refresh();
    } else if (!user && !tokenStore.get()) {
      router.replace('/login');
    }
  }, [user, refresh, router]);

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="size-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const allItems = NAV_CONFIG[user.role].flatMap((s) => s.items);
  const current = allItems.find(
    (i) => pathname === i.href || pathname.startsWith(i.href + '/'),
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen w-screen overflow-hidden">
        {/* Sidebar: hidden on mobile, visible md+ */}
        <Sidebar />

        {/* Main column: topbar + scrollable content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar title={current?.label ?? fallbackTitle} />
          <main className="flex-1 overflow-auto pb-20 md:pb-0">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile bottom tab bar */}
      <BottomNav />

      {/* Global create modals — any page/sidebar/dropdown can open via useModals.open() */}
      <GlobalModals />
    </div>
  );
}
