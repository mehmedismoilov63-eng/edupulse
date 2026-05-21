'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Settings, Sun, Moon, LogOut, MoreHorizontal, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-store';
import { NAV_CONFIG, ROLE_LABELS } from '@/lib/nav-config';
import { useModals } from '@/lib/modal-store';
import { UserAvatar } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const { theme, setTheme } = useTheme();

  if (!user) return null;

  const sections = NAV_CONFIG[user.role];
  const isDark = theme === 'dark';

  // Active item = eng aniq mos keluvchi href (eng uzun prefix). Bu STUDENT'ning
  // /me bilan /me/tasks bir vaqtda yashil bo'lib qolishini oldini oladi.
  const allHrefs = sections.flatMap((s) => s.items.map((i) => i.href));
  const matchedHref = allHrefs
    .filter((h) => pathname === h || pathname.startsWith(h + '/'))
    .sort((a, b) => b.length - a.length)[0];

  const onLogout = async () => {
    await logout();
    toast.success('Chiqildi');
    router.push('/login');
  };

  return (
    <aside className="hidden h-screen w-[248px] shrink-0 flex-col border-r border-border bg-surface md:flex">
      {/* Brand lockup */}
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary-ink font-bold text-[12px] text-accent-bright">
          EP
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-text">EduPulse</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {sections.map((section, idx) => (
          <div key={idx}>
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
                  <li key={item.id} className="group/item relative">
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-primary-soft text-primary'
                          : 'text-text-2 hover:bg-surface-2 hover:text-text',
                      )}
                    >
                      <Icon className="size-[17px] shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge != null && !item.quickAction && (
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
                            active
                              ? 'bg-white/80 text-primary'
                              : 'bg-surface-3 text-text-2',
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                      {item.quickAction && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            useModals.getState().open(item.quickAction!.modal);
                          }}
                          title={item.quickAction.label}
                          aria-label={item.quickAction.label}
                          className={cn(
                            'grid size-5 shrink-0 place-items-center rounded transition-all',
                            'opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                            active
                              ? 'text-primary hover:bg-white/70'
                              : 'text-text-3 hover:bg-surface-3 hover:text-primary',
                          )}
                        >
                          <Plus className="size-3.5" strokeWidth={2.5} />
                        </button>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer user pill */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-surface-2">
          <UserAvatar
            name={`${user.firstName} ${user.lastName}`}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-text">
              {user.firstName} {user.lastName}
            </div>
            <div className="text-[11px] text-text-3">{ROLE_LABELS[user.role]}</div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-text-3 transition-colors hover:bg-surface-3 hover:text-text-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Akkaunt menyusi"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" sideOffset={6} className="w-56">
              <DropdownMenuLabel>
                <div className="truncate text-xs font-normal text-text-3">
                  {user.phone ?? user.email ?? ''}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => router.push('/settings')}>
                <Settings className="size-4" />
                Sozlamalar
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTheme(isDark ? 'light' : 'dark')}>
                {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                {isDark ? 'Yorug\' rejim' : 'Tungi rejim'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={onLogout}
                className="text-destructive focus:bg-destructive-soft focus:text-destructive"
              >
                <LogOut className="size-4" />
                Chiqish
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </aside>
  );
}
