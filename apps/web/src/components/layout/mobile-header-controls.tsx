'use client';

/*
 * Mobile header controls — the trio of icon buttons that lives in the
 * top-right of every mobile hero on the role landing pages.
 *
 * Mirrors the desktop Topbar's right-side cluster (bell, theme toggle,
 * language switcher) since the Topbar itself is hidden below md.
 *
 * `tone` matches the surrounding hero — "light" tints buttons frosty white
 * for dark heroes (Superadmin, Admin, Teacher, Student) and "dark" uses
 * neutral text colors for light heroes (Parent).
 */

import { Bell, Moon, Sun, ChevronDown } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useI18n } from '@/lib/i18n-store';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface Props {
  tone?: 'light' | 'dark';
  /** Optional dot indicator on the bell (e.g. unread notifications) */
  hasNotifications?: boolean;
  /** Hide the language switcher (useful if hero already shows the lang) */
  hideLang?: boolean;
}

export function MobileHeaderControls({ tone = 'light', hasNotifications = false, hideLang = false }: Props) {
  const { theme, setTheme } = useTheme();
  const lang = useI18n((s) => s.lang);
  const setLang = useI18n((s) => s.setLang);

  const buttonBase =
    tone === 'light'
      ? 'h-9 w-9 rounded-md bg-white/10 hover:bg-white/15 text-white border border-white/10'
      : 'h-9 w-9 rounded-md bg-surface-2 hover:bg-surface-3 text-text-2 border border-border';

  const langPillBase =
    tone === 'light'
      ? 'h-9 px-2.5 rounded-md bg-white/10 hover:bg-white/15 text-white border border-white/10 text-[11px] font-semibold tracking-wide'
      : 'h-9 px-2.5 rounded-md bg-surface-2 hover:bg-surface-3 text-text-2 border border-border text-[11px] font-semibold tracking-wide';

  const isDark = theme === 'dark';
  const langLabel: Record<string, string> = { uz: 'UZ', ru: 'RU', en: 'EN' };

  return (
    <div className="flex items-center gap-1.5">
      {!hideLang && (
        <DropdownMenu>
          <DropdownMenuTrigger
            className={`inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${langPillBase}`}
            aria-label="Tilni o'zgartirish"
          >
            {langLabel[lang] ?? lang.toUpperCase()}
            <ChevronDown className="size-3 opacity-70" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[160px]">
            <DropdownMenuLabel>Til</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={lang === 'uz'} onCheckedChange={() => setLang('uz')}>
              O'zbekcha
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={lang === 'ru'} onCheckedChange={() => setLang('ru')}>
              Русский
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={lang === 'en'} onCheckedChange={() => setLang('en')}>
              English
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <button
        type="button"
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        aria-label={isDark ? "Yorug' rejim" : "Qorong'i rejim"}
        className={`inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${buttonBase}`}
      >
        {isDark ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
      </button>

      <button
        type="button"
        aria-label="Bildirishnomalar"
        className={`relative inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${buttonBase}`}
      >
        <Bell className="size-4" aria-hidden="true" />
        {hasNotifications && (
          <span
            className={
              tone === 'light'
                ? 'absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-destructive ring-2 ring-[#0a0e0c]'
                : 'absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-destructive ring-2 ring-surface'
            }
          />
        )}
      </button>
    </div>
  );
}
