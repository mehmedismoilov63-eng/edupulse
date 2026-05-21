'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bell, Search, ChevronDown, ChevronRight, Moon, Sun,
  LogOut, User, Settings, Globe,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-store';
import { useI18n } from '@/lib/i18n-store';
import { ROLE_LABELS } from '@/lib/nav-config';
import { UserAvatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface TopbarProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: string[];
  actions?: React.ReactNode;
}

export function Topbar({ title, subtitle, breadcrumbs, actions }: TopbarProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const lang = useI18n((s) => s.lang);
  const setLang = useI18n((s) => s.setLang);

  const onLogout = async () => {
    await logout();
    toast.success('Sessiya tugatildi');
    router.push('/login');
  };

  const langLabel: Record<string, string> = { uz: 'UZ', ru: 'RU', en: 'EN' };

  return (
    <header className="hidden md:flex items-center gap-3 sm:gap-5 border-b border-border bg-surface px-4 sm:px-6 lg:px-7 py-3 sm:py-4">
      {/* Left: breadcrumbs + title block */}
      <div className="min-w-0 flex-1">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="mb-1 hidden items-center gap-1.5 md:flex">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && (
                  <ChevronRight className="size-3 shrink-0 text-text-3" />
                )}
                <span
                  className={cn(
                    'text-xs',
                    i === breadcrumbs.length - 1 ? 'text-text-2' : 'text-text-3',
                  )}
                >
                  {crumb}
                </span>
              </span>
            ))}
          </div>
        )}
        <h1 className="text-base sm:text-lg lg:text-[22px] font-semibold leading-tight tracking-tightest text-text">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-sm text-text-3">{subtitle}</p>
        )}
      </div>

      {/* Center: search field */}
      <div className="hidden w-[280px] items-center gap-2 rounded-md border border-border bg-surface-2 px-3 py-2 md:flex">
        <Search className="size-[15px] shrink-0 text-text-3" />
        <input
          placeholder="Qidirish..."
          className="flex-1 bg-transparent text-[13px] text-text outline-none placeholder:text-text-3"
          aria-label="Qidirish"
        />
        <kbd className="font-mono text-[11px] text-text-3">⌘K</kbd>
      </div>

      {/* Right cluster */}
      <div className="flex items-center gap-2">
        {actions}

        {/* Notification bell */}
        <button
          className="relative grid h-9 w-9 place-items-center rounded-md border border-border bg-surface text-text-2 transition-colors hover:bg-surface-2"
          aria-label="Bildirishnomalar"
        >
          <Bell className="size-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-destructive" />
        </button>

        {/* Theme toggle */}
        <button
          className="grid h-9 w-9 place-items-center rounded-md border border-border bg-surface text-text-2 transition-colors hover:bg-surface-2"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Mavzu almashtirish"
        >
          {theme === 'dark' ? (
            <Sun className="size-4" />
          ) : (
            <Moon className="size-4" />
          )}
        </button>

        {/* Language pill */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-2 text-[12px] font-semibold text-text-2 transition-colors hover:bg-surface-2">
              {langLabel[lang] ?? 'UZ'}
              <ChevronDown className="size-3 text-text-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuLabel>Til</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={lang === 'uz'}
              onCheckedChange={() => setLang('uz')}
            >
              🇺🇿 O&apos;zbekcha
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={lang === 'ru'}
              onCheckedChange={() => setLang('ru')}
            >
              🇷🇺 Русский
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={lang === 'en'}
              onCheckedChange={() => setLang('en')}
            >
              🇬🇧 English
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu / logout */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="hidden items-center gap-2 rounded-md border border-border bg-surface px-2 py-1.5 transition-colors hover:bg-surface-2 sm:flex">
              {user && (
                <UserAvatar name={`${user.firstName} ${user.lastName}`} size="sm" />
              )}
              <span className="text-xs font-medium text-text-2">
                {user ? ROLE_LABELS[user.role] : 'Mehmon'}
              </span>
              <ChevronDown className="size-3 text-text-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            {user && (
              <>
                <div className="flex items-center gap-2.5 px-2 py-2">
                  <UserAvatar name={`${user.firstName} ${user.lastName}`} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-text">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="truncate text-[11px] text-text-3">{user.email}</div>
                    <Badge variant="primary" className="mt-1">
                      {ROLE_LABELS[user.role]}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="size-3.5" /> Sozlamalar
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <User className="size-3.5" /> Profil
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Globe className="size-3.5" /> Yordam
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="size-3.5" /> Chiqish
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
