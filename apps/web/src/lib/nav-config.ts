import type { Role } from '@edupulse/shared';
import {
  LayoutDashboard, Users, Layers, UserCircle, Calendar, CheckCircle2,
  CheckSquare, Trophy, ShoppingBag, CreditCard, FileBarChart, Settings,
  Coins, Star, FileUser, Heart, Building2, HeartHandshake,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Sidebar item hover'da paydo bo'ladigan tezkor "+" amal */
export type QuickActionModal =
  | 'student' | 'teacher' | 'parent' | 'group' | 'task' | 'center';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  /** Hover/focus'da "+" tugma ko'rinadi. Bosish darrov modal ochadi. */
  quickAction?: {
    label: string;
    modal: QuickActionModal;
  };
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

/**
 * Soddalashtirilgan IA (Information Architecture)
 * Eski prototip 12+ menyu/sidebar → 4-5 ta yuqori darajadagi guruh
 * "Qo'rqitmaslik" tamoyili: faqat eng muhim 5-6 ta narsa ko'rinadi
 */
export const NAV_CONFIG: Record<Role, NavSection[]> = {
  CENTER_ADMIN: [
    {
      items: [
        { id: 'dashboard', label: 'Bosh sahifa', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Odamlar',
      items: [
        { id: 'students', label: "O'quvchilar", href: '/students', icon: Users,
          quickAction: { label: "Yangi o'quvchi", modal: 'student' } },
        { id: 'teachers', label: "O'qituvchilar", href: '/teachers', icon: UserCircle,
          quickAction: { label: "Yangi o'qituvchi", modal: 'teacher' } },
        { id: 'parents', label: 'Ota-onalar', href: '/parents', icon: HeartHandshake,
          quickAction: { label: 'Yangi ota-ona', modal: 'parent' } },
        { id: 'groups', label: 'Guruhlar', href: '/groups', icon: Layers,
          quickAction: { label: 'Yangi guruh', modal: 'group' } },
      ],
    },
    {
      label: 'Kunlik ish',
      items: [
        { id: 'schedule', label: 'Dars jadvali', href: '/schedule', icon: Calendar },
        { id: 'attendance', label: 'Davomat', href: '/attendance', icon: CheckCircle2 },
        { id: 'tasks', label: 'Vazifalar', href: '/tasks', icon: CheckSquare,
          quickAction: { label: 'Yangi vazifa', modal: 'task' } },
      ],
    },
    {
      label: 'Motivatsiya',
      items: [
        { id: 'gamification', label: 'Gamification', href: '/gamification', icon: Trophy },
        { id: 'store', label: "Do'kon", href: '/store', icon: ShoppingBag },
      ],
    },
    {
      label: 'Hisobot',
      items: [
        { id: 'reports', label: 'Hisobotlar', href: '/reports', icon: FileBarChart },
        { id: 'settings', label: 'Sozlamalar', href: '/settings', icon: Settings },
      ],
    },
  ],
  TEACHER: [
    {
      items: [
        { id: 'dashboard', label: 'Bugun', href: '/teacher', icon: LayoutDashboard },
        { id: 'my-groups', label: 'Guruhlarim', href: '/teacher/groups', icon: Layers },
        { id: 'coin-give', label: 'Coin berish', href: '/teacher/coins', icon: Coins },
        { id: 'attendance', label: 'Davomat', href: '/teacher/attendance', icon: CheckCircle2 },
        { id: 'tasks', label: 'Vazifalar', href: '/teacher/tasks', icon: CheckSquare },
        { id: 'leaderboard', label: 'Reyting', href: '/teacher/leaderboard', icon: Star },
      ],
    },
  ],
  STUDENT: [
    {
      items: [
        { id: 'dashboard', label: 'Bosh sahifa', href: '/me', icon: LayoutDashboard },
        { id: 'tasks', label: 'Vazifalarim', href: '/me/tasks', icon: CheckSquare },
        { id: 'achievements', label: 'Yutuqlarim', href: '/me/achievements', icon: Trophy },
        { id: 'leaderboard', label: 'Reyting', href: '/me/leaderboard', icon: Star },
        { id: 'store', label: "Do'kon", href: '/me/store', icon: ShoppingBag },
        { id: 'portfolio', label: 'Portfoliyom', href: '/me/portfolio', icon: FileUser },
      ],
    },
  ],
  PARENT: [
    {
      items: [
        { id: 'dashboard', label: 'Farzandim', href: '/parent', icon: Heart },
        { id: 'history', label: 'Tarix', href: '/parent/history', icon: Coins },
        { id: 'attendance', label: 'Davomat', href: '/parent/attendance', icon: Calendar },
        { id: 'tasks', label: 'Vazifalar', href: '/parent/tasks', icon: CheckSquare },
      ],
    },
  ],
  SUPERADMIN: [
    {
      items: [
        { id: 'dashboard', label: 'Platforma', href: '/super', icon: LayoutDashboard },
        { id: 'tenants', label: 'Markazlar', href: '/super/tenants', icon: Building2,
          quickAction: { label: 'Yangi markaz', modal: 'center' } },
        { id: 'billing', label: 'Hisob-kitob', href: '/super/billing', icon: CreditCard },
        { id: 'settings', label: 'Sozlamalar', href: '/super/settings', icon: Settings },
      ],
    },
  ],
};

/**
 * Mobile primary tabs — the 4 nav items shown in the bottom Dock for each
 * role. A 5th "Yana" (More) slot opens a bottom sheet that lists ALL remaining
 * items grouped by section.
 *
 * These IDs reference `NAV_CONFIG` items. Selection criteria:
 *   • Most frequent navigation targets for that role's daily workflow
 *   • Cover the primary verbs (view / coin / attendance / payment)
 *   • Together with "Yana" the dock surfaces every page no more than 1 tap away
 */
export const MOBILE_PRIMARY: Record<Role, string[]> = {
  CENTER_ADMIN: ['dashboard', 'students', 'attendance', 'groups'],
  TEACHER:      ['dashboard', 'coin-give', 'attendance', 'tasks'],
  STUDENT:      ['dashboard', 'tasks', 'achievements', 'store'],
  PARENT:       ['dashboard', 'history', 'attendance', 'tasks'],
  SUPERADMIN:   ['dashboard', 'tenants', 'billing', 'settings'],
};

export const ROLE_LABELS: Record<Role, string> = {
  SUPERADMIN: 'Superadmin',
  CENTER_ADMIN: 'Markaz admin',
  TEACHER: "O'qituvchi",
  STUDENT: "O'quvchi",
  PARENT: 'Ota-ona',
};

export const ROLE_HOME: Record<Role, string> = {
  SUPERADMIN: '/super',
  CENTER_ADMIN: '/dashboard',
  TEACHER: '/teacher',
  STUDENT: '/me',
  PARENT: '/parent',
};
