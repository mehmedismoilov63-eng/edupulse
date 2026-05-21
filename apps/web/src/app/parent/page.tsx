'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  Eye,
  Coins,
  CheckCircle2,
  Flame,
  Trophy,
  CheckCheck,
  X,
  Clock,
  BookOpen,
  GraduationCap,
  ChevronDown,
  CalendarDays,
  CheckSquare,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { BrandMark } from '@/components/shared/brand-mark';
import { MobileHeaderControls } from '@/components/layout/mobile-header-controls';
import { StatCard } from '@/components/shared/stat-card';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CoinAmount } from '@/components/shared/coin-amount';
import { Pill } from '@/components/shared/pill';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { UserAvatar } from '@/components/ui/avatar';
import { LevelBadge, levelFor, nextLevel } from '@/components/shared/level-badge';
import { StreakChip } from '@/components/shared/streak-chip';
import apiClient from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { timeAgoUz, cn } from '@/lib/utils';
import type { CoinTransaction } from '@edupulse/shared';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChildSummary {
  studentId: string;
  fullName: string;
  coinBalance: number;
  totalCoinsEarned: number;
  currentStreak: number;
  longestStreak?: number;
  attendanceRate: number;
  rank?: number;
  totalStudents?: number;
  groupName?: string;
  centerName?: string;
}

interface AttendanceDayRecord {
  date: string; // 'YYYY-MM-DD'
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
}

interface PendingTask {
  id: string;
  title: string;
  subject?: string;
  coinReward: number;
  deadline?: string;
}

// ─── Calendar helpers ─────────────────────────────────────────────────────────

const DAYS_UZ = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sh', 'Ya'];
const WEEK_ABBR = ['D', 'S', 'C', 'P', 'J', 'S', 'Y'];

/** Returns 0-indexed ISO weekday offset (Mon=0) for the 1st of a given month */
function firstWeekdayOffset(year: number, month: number): number {
  const d = new Date(year, month - 1, 1).getDay(); // Sun=0..Sat=6
  return (d + 6) % 7; // Mon=0
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

type DayStatus = 'present' | 'late' | 'absent' | 'today' | 'future' | 'none';

interface CalendarCell {
  day: number;
  status: DayStatus;
}

function buildCalendar(
  year: number,
  month: number,
  today: number,
  records: AttendanceDayRecord[],
): Array<CalendarCell | null> {
  const offset = firstWeekdayOffset(year, month);
  const total = daysInMonth(year, month);
  const cells: Array<CalendarCell | null> = [];

  for (let i = 0; i < offset; i++) cells.push(null);

  const byDay: Record<number, AttendanceDayRecord['status']> = {};
  records.forEach((r) => {
    const d = new Date(r.date);
    if (d.getFullYear() === year && d.getMonth() + 1 === month) {
      byDay[d.getDate()] = r.status;
    }
  });

  for (let d = 1; d <= total; d++) {
    let status: DayStatus = 'none';
    if (d === today) {
      status = 'today';
    } else if (d > today) {
      status = 'future';
    } else {
      const rec = byDay[d];
      if (rec === 'PRESENT') status = 'present';
      else if (rec === 'LATE') status = 'late';
      else if (rec === 'ABSENT') status = 'absent';
      else status = 'future'; // no record = no class day
    }
    cells.push({ day: d, status });
  }

  // Pad to multiple of 7
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const DAY_STYLES: Record<DayStatus, { bg: string; text: string }> = {
  present: { bg: 'bg-success-soft', text: 'text-success' },
  late:    { bg: 'bg-warning-soft', text: 'text-warning' },
  absent:  { bg: 'bg-destructive-soft', text: 'text-destructive' },
  today:   { bg: 'bg-primary', text: 'text-white' },
  future:  { bg: 'bg-surface-2', text: 'text-text-3' },
  none:    { bg: 'bg-transparent', text: 'text-text-3' },
};

function DayIcon({ status }: { status: DayStatus }) {
  if (status === 'present') return <CheckCheck className="size-2.5" />;
  if (status === 'late') return <Clock className="size-2.5" />;
  if (status === 'absent') return <X className="size-2.5" />;
  return null;
}

interface WeekCell {
  dayAbbr: string;
  date: number;
  status: DayStatus;
}

/**
 * Returns 7 cells (Mon–Sun) for the ISO week that contains `today`.
 * Days before today get their attendance status; today = 'today'; future = 'future'.
 */
function buildWeekCells(
  year: number,
  month: number,
  today: number,
  records: AttendanceDayRecord[],
): WeekCell[] {
  const todayDate = new Date(year, month - 1, today);
  // ISO weekday: Mon=0 … Sun=6
  const iso = (todayDate.getDay() + 6) % 7;
  const monday = new Date(todayDate);
  monday.setDate(today - iso);

  const byDateStr: Record<string, AttendanceDayRecord['status']> = {};
  records.forEach((r) => { byDateStr[r.date] = r.status; });

  return WEEK_ABBR.map((abbr, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dayNum = d.getDate();
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const isPast = d < new Date(year, month - 1, today);
    const isToday = dayNum === today && d.getMonth() === month - 1 && d.getFullYear() === year;

    let status: DayStatus = 'future';
    if (isToday) {
      status = 'today';
    } else if (isPast) {
      const rec = byDateStr[dateStr];
      if (rec === 'PRESENT') status = 'present';
      else if (rec === 'LATE') status = 'late';
      else if (rec === 'ABSENT') status = 'absent';
      else status = 'future'; // no class that day
    }
    return { dayAbbr: abbr, date: dayNum, status };
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ParentDashboard() {
  const user = useAuth((s) => s.user);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const today = now.getDate();

  // ── Queries ──────────────────────────────────────────────────────────────

  const { data: children = [], isLoading: childrenLoading } = useQuery({
    queryKey: ['parent', 'children'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ChildSummary[] }>(
        '/parents/my-children',
      );
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });

  const child = children[0];

  const { data: attendance = [] } = useQuery<AttendanceDayRecord[]>({
    queryKey: ['parent', 'attendance', child?.studentId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: AttendanceDayRecord[] }>(
        `/attendance/student/${child!.studentId}/monthly`,
        { params: { year, month } },
      );
      return data.success ? data.data : [];
    },
    enabled: !!child?.studentId,
  });

  const { data: txs = [] } = useQuery({
    queryKey: ['parent', 'transactions', child?.studentId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: CoinTransaction[] }>(
        '/coins/my/transactions',
      );
      return data.success ? data.data : [];
    },
    enabled: !!user,
    refetchInterval: 30_000,
  });

  const { data: tasks = [] } = useQuery<PendingTask[]>({
    queryKey: ['parent', 'tasks', child?.studentId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: PendingTask[] }>(
        `/students/${child!.studentId}/tasks`,
        { params: { status: 'PENDING' } },
      );
      return data.success ? data.data : [];
    },
    enabled: !!child?.studentId,
  });

  // ── Real-time: listen for coin/attendance events ───────────────────────────

  const [lastUpdate, setLastUpdate] = useState<string>('hozir');

  useEffect(() => {
    const onCoin = () => setLastUpdate('hozir');
    const onAttendance = () => setLastUpdate('hozir');
    window.addEventListener('coin:received', onCoin);
    window.addEventListener('attendance:marked', onAttendance);
    return () => {
      window.removeEventListener('coin:received', onCoin);
      window.removeEventListener('attendance:marked', onAttendance);
    };
  }, []);

  // ── Calendar build ─────────────────────────────────────────────────────────

  const cells = buildCalendar(year, month, today, attendance);
  const presentCount = cells.filter((c) => c?.status === 'present').length;
  const lateCount = cells.filter((c) => c?.status === 'late').length;
  const absentCount = cells.filter((c) => c?.status === 'absent').length;

  // ── Activity feed from transactions ────────────────────────────────────────

  type ActivityItem = {
    icon: React.ReactNode;
    iconClass: string;
    what: string;
    who: string;
    time: string;
    amount: number | null;
  };

  const activities: ActivityItem[] = txs.slice(0, 5).map((t) => {
    const tx = t as CoinTransaction & {
      actor?: { firstName: string; lastName: string };
      note?: string;
    };
    return {
      icon: <Coins className="size-3.5" />,
      iconClass: 'bg-success/10 text-success',
      what: tx.note ?? 'Tranzaksiya',
      who: tx.actor ? `${tx.actor.firstName} ${tx.actor.lastName}` : 'Tizim',
      time: timeAgoUz(tx.createdAt),
      amount: tx.amount,
    };
  });

  const displayActivities = activities;

  // ── Task deadline pill variant ─────────────────────────────────────────────

  function deadlinePillVariant(deadline?: string): 'danger' | 'warning' | 'neutral' {
    if (!deadline) return 'neutral';
    const date = new Date(deadline);
    if (Number.isNaN(date.getTime())) return 'neutral';
    const todayIso = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const deadlineIso = date.toISOString().slice(0, 10);
    if (deadlineIso === todayIso) return 'danger';
    if (deadlineIso === tomorrow.toISOString().slice(0, 10)) return 'warning';
    return 'neutral';
  }

  function formatDeadline(deadline?: string): string {
    if (!deadline) return 'Muddatsiz';
    const date = new Date(deadline);
    if (Number.isNaN(date.getTime())) return deadline;
    return date.toLocaleDateString('uz-UZ');
  }

  const childName = child?.fullName ?? 'Farzandim';
  const monthLabel = now.toLocaleString('uz-UZ', { month: 'long', year: 'numeric' });

  // ── Mobile-specific derived data ───────────────────────────────────────────

  const coinBalance = child?.coinBalance ?? 0;
  const totalEarned = child?.totalCoinsEarned ?? 0;
  const currentLevel = levelFor(totalEarned);
  const upcoming = nextLevel(totalEarned);
  const progressValue = upcoming
    ? Math.min(100, Math.round((totalEarned / upcoming.min) * 100))
    : 100;
  const coinsToNext = upcoming ? upcoming.min - totalEarned : 0;

  const weekCells = buildWeekCells(year, month, today, attendance);

  // This-week attendance counts from weekCells
  const weekPresent = weekCells.filter((c) => c.status === 'present').length;
  const weekLate = weekCells.filter((c) => c.status === 'late').length;
  const weekTotal = weekCells.filter((c) => ['present', 'late', 'absent'].includes(c.status)).length;
  const weekRate = weekTotal > 0 ? Math.round(((weekPresent + weekLate) / weekTotal) * 100) : 0;

  // Pending tasks count (today deadline = urgent)
  const todayDeadlineCount = tasks.filter((t) => {
    if (!t.deadline) return false;
    return t.deadline.slice(0, 10) === new Date().toISOString().slice(0, 10);
  }).length;

  // Mobile activity feed (3 items, real only)
  const mobileActivities = activities.slice(0, 3);

  return (
    <AppShell>
      {/* ══════════════════════════════════════════════════════════════════════
          MOBILE LAYOUT  (hidden on md+)
          Full-bleed light header, 390-wide spec
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="md:hidden">

        {/* ── No child linked: full-page empty state ──────────────────────── */}
        {!childrenLoading && children.length === 0 && (
          <div className="flex flex-col items-center justify-center px-8 py-24 text-center">
            <GraduationCap className="mb-4 size-12 text-text-3 opacity-40" aria-hidden="true" />
            <p className="text-base font-semibold text-text">Farzand biriktirilmagan</p>
            <p className="mt-2 text-sm text-text-3">
              Profilingizga farzandingizni biriktiring yoki admin bilan bog&apos;laning.
            </p>
          </div>
        )}

        {/* ── Loading skeleton ─────────────────────────────────────────────── */}
        {childrenLoading && (
          <div>
            <div className="w-full bg-surface pt-6 pb-5 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-8 w-8 rounded-xl" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-9 w-9 rounded-xl" />
              </div>
              <Skeleton className="mt-4 h-14 w-full rounded-xl" />
              <Skeleton className="mt-4 h-4 w-20" />
              <Skeleton className="mt-1 h-11 w-36" />
              <div className="mt-2.5 flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
            <div className="mx-4 mt-4 grid grid-cols-2 gap-3">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
            <Skeleton className="mx-4 mt-4 h-24 rounded-xl" />
            <div className="mx-4 mt-4 grid grid-cols-7 gap-1">
              {[...Array(7)].map((_, i) => (
                <Skeleton key={i} className="h-[50px] rounded-md sm:h-14" />
              ))}
            </div>
            <div className="mx-4 mt-4 flex flex-col gap-2 pb-24">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          </div>
        )}

        {/* ── Main body: only when children loaded and at least one child ─── */}
        {!childrenLoading && children.length > 0 && (
          <>
        {/* ── 1. LIGHT HEADER (full-bleed) ────────────────────────────────── */}
        <div className="w-full bg-surface pt-6 pb-5 px-4">

          {/* Top row: BrandMark + EduPulse + bell */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrandMark size={32} tone="dark" />
              <span className="text-[13px] font-semibold text-text">EduPulse</span>
            </div>
            <MobileHeaderControls tone="dark" hasNotifications />
          </div>

          {/* Child selector card */}
          <button
            type="button"
            onClick={() => {
              if (children.length > 1) {
                toast.info('Farzand tanlash menyusi tez orada');
              } else {
                toast.info('Sizda 1 ta farzand bog\'langan', { description: 'Yangi farzand qo\'shish uchun markaz administratoriga murojaat qiling' });
              }
            }}
            className="mt-4 flex w-full items-center gap-3 rounded-xl border border-border bg-surface-2 p-3 text-left transition-colors hover:bg-surface-3 active:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Farzandni almashtirish"
          >
            <UserAvatar name={childName} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-medium uppercase tracking-wider text-text-3">
                Farzandim
              </div>
              <div className="truncate text-sm font-semibold text-text">
                {childName}
              </div>
            </div>
            <ChevronDown className="size-4 shrink-0 text-text-3" />
          </button>

          {/* Balance label */}
          <div className="mt-4 text-[10px] font-medium uppercase tracking-wider text-text-3">
            Joriy balans
          </div>

          {/* Big balance — real value, no mock delta */}
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="font-mono text-[36px] font-semibold tabular-nums leading-none text-text sm:text-[44px]">
              {coinBalance}
            </span>
          </div>

          {/* Badges row — only show if data exists */}
          <div className="mt-2.5 flex flex-wrap gap-2">
            <LevelBadge level={currentLevel} size="sm" />
            {(child?.currentStreak ?? 0) > 0 && (
              <StreakChip days={child!.currentStreak} size="sm" />
            )}
            {child?.rank != null && (
              <span className="inline-flex items-center rounded-full bg-info-soft px-2 py-0.5 text-[12px] font-semibold text-info">
                #{child.rank} · reyting
              </span>
            )}
          </div>
        </div>

        {/* ── 2. STATS GRID 2-col ──────────────────────────────────────────── */}
        <div className="mx-4 mt-4 grid grid-cols-2 gap-3">

          {/* Attendance this week */}
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-3.5 shrink-0 text-primary" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-3">
                Bu hafta
              </span>
            </div>
            <div className="mt-2 font-mono text-[22px] font-semibold tabular-nums text-text">
              {weekPresent + weekLate}
              <span className="text-[13px] font-normal text-text-3">
                /{Math.max(weekTotal, 5)} kun
              </span>
            </div>
            <div className="mt-1 text-[11px] text-text-3">
              {weekRate}% davomat
            </div>
          </div>

          {/* Pending tasks */}
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <div className="flex items-center gap-2">
              <CheckSquare className="size-3.5 shrink-0 text-warning" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-3">
                Vazifa
              </span>
            </div>
            <div className="mt-2 font-mono text-[22px] font-semibold tabular-nums text-text">
              {tasks.length > 0 ? (
                <>
                  {tasks.length}
                  <span className="text-[13px] font-normal text-text-3"> kutilmoqda</span>
                </>
              ) : (
                <span className="text-[22px]">—</span>
              )}
            </div>
            {tasks.length > 0 && (
              <div className="mt-1 text-[11px] text-warning">
                {todayDeadlineCount > 0
                  ? `${todayDeadlineCount} ta bugun deadline`
                  : 'Ertaga muddat'}
              </div>
            )}
          </div>
        </div>

        {/* ── 3. LEVEL PROGRESS CARD ───────────────────────────────────────── */}
        <div className="mx-4 mt-4 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-text">Keyingi level</span>
            {upcoming ? (
              <span className="inline-flex items-center rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold">
                Yana {coinsToNext} coin
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold">
                Maksimal level
              </span>
            )}
          </div>
          <div className="mt-1 text-[11px] text-text-3">
            {currentLevel.name}{upcoming ? ` → ${upcoming.name}` : ''}
          </div>
          <Progress
            value={progressValue}
            tone="primary"
            className="mt-3 h-2"
          />
          <div className="mt-2 flex justify-between font-mono text-[11px] text-text-3">
            <span>{totalEarned} / {upcoming?.min ?? '—'} coin</span>
            <span>{progressValue}%</span>
          </div>
        </div>

        {/* ── 4. WEEK ATTENDANCE ───────────────────────────────────────────── */}
        <div className="mx-4 mt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-text">Bu haftaning davomati</span>
            <Link
              href="/parent/attendance"
              className="text-[11.5px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded"
            >
              To&apos;liq →
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1">
            {weekCells.map((cell, i) => {
              const { bg, text } = DAY_STYLES[cell.status];
              const borderColor =
                cell.status === 'present' ? 'border-success/20'
                : cell.status === 'late' ? 'border-warning/20'
                : cell.status === 'today' ? 'border-primary'
                : 'border-border';
              return (
                <div
                  key={i}
                  className={cn(
                    'flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-md border p-1 text-center sm:min-h-[58px] sm:gap-1 sm:p-2',
                    bg,
                    text,
                    borderColor,
                  )}
                >
                  <span className="text-[9px] font-medium uppercase opacity-70 sm:text-[10px]">
                    {cell.dayAbbr}
                  </span>
                  <span className="font-mono text-[13px] font-semibold tabular-nums sm:text-[15px]">
                    {cell.date}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── 5. RECENT ACTIVITY ───────────────────────────────────────────── */}
        <div className="mx-4 mt-4 pb-24">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-text">Bugungi faollik</span>
            {mobileActivities.length > 0 && (
              <Link
                href="/parent/history"
                className="text-[11.5px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded"
              >
                Hammasi →
              </Link>
            )}
          </div>
          {mobileActivities.length === 0 ? (
            <div className="mt-3 flex flex-col items-center justify-center rounded-xl border border-border bg-surface py-8 text-center">
              <Coins className="mb-2 size-8 text-text-3 opacity-40" aria-hidden="true" />
              <p className="text-sm text-text-3">Hozircha faollik yo&apos;q</p>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {mobileActivities.map((act, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]',
                      act.iconClass,
                    )}
                    aria-hidden="true"
                  >
                    {act.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium leading-snug text-text">
                      {act.what}
                    </div>
                    <div className="text-[11px] text-text-3">
                      {act.who} · {act.time}
                    </div>
                  </div>
                  {act.amount != null && (
                    <span className="font-mono text-[13px] font-semibold text-success">
                      +{act.amount}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
          </>
        )}
      </div>
      {/* END MOBILE LAYOUT */}

      {/* ══════════════════════════════════════════════════════════════════════
          DESKTOP LAYOUT  (hidden below md)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block">
      <div className="mx-auto max-w-7xl p-4 sm:p-5 md:p-6">

        {/* ── Page header — editorial moment for the parent dashboard ── */}
        <div className="mb-6">
          <p className="ep-eyebrow mb-2 text-text-3">Farzandim · {monthLabel}</p>
          <h1 className="ep-display font-semibold leading-[1.02] text-text text-[26px] sm:text-[34px] lg:text-[40px]">
            {childName}
          </h1>
          {child?.groupName && (
            <p className="mt-2 text-sm text-text-3">
              {child.groupName} guruhi · davomat va yutuqlar real vaqtda yangilanadi.
            </p>
          )}
        </div>

        {/* ── Read-only banner ── */}
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-info/20 bg-info-soft px-4 py-3">
          <Eye className="size-4 shrink-0 text-info" />
          <span className="text-sm text-text-2">
            <strong className="text-text">Faqat ko'rish rejimi.</strong>{' '}
            Hozir <span className="font-semibold text-success">● darsda</span>
            {child?.groupName ? ` · ${child.groupName}` : ''}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <span className="size-1.5 animate-pulse rounded-full bg-success" />
              Live
            </span>
            <span className="text-xs text-text-3">Yangilangan: {lastUpdate}</span>
          </div>
        </div>

        {/* ── 4 StatCards ── */}
        {childrenLoading ? (
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="p-5">
                <Skeleton className="mb-3 h-4 w-24" />
                <Skeleton className="h-8 w-20" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Joriy balans"
              value={child?.coinBalance ?? 0}
              icon={Coins}
              iconColor="amber"
              hint={`Jami yig'gan: ${child?.totalCoinsEarned ?? 0}`}
            />
            <StatCard
              label="Oylik davomat"
              value={`${child?.attendanceRate ?? 0}`}
              suffix="%"
              icon={CheckCircle2}
              iconColor="emerald"
              delta={`${presentCount}/${presentCount + lateCount + absentCount} dars`}
              deltaDir="up"
              hint={`${lateCount} kech · ${absentCount} kelmadi`}
            />
            <StatCard
              label="Joriy streak"
              value={child?.currentStreak ?? 0}
              icon={Flame}
              iconColor="orange"
              delta={child?.currentStreak === child?.longestStreak ? 'rekord!' : `eng uzun: ${child?.longestStreak ?? 0}`}
              deltaDir="up"
              hint="Ketma-ket davomati"
            />
            <StatCard
              label="Markaz reytingi"
              value={child?.rank ? `#${child.rank}` : '#—'}
              icon={Trophy}
              iconColor="amber"
              delta={child?.totalStudents ? `${child.totalStudents} o'quvchidan` : ''}
              deltaDir="up"
              hint="Oylik reyting"
            />
          </div>
        )}

        {/* ── Main grid: calendar + activity ── */}
        <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">

          {/* Calendar */}
          <Card className="p-5">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[15px] font-semibold capitalize">{monthLabel} davomati</div>
                <div className="mt-0.5 text-xs text-text-3">
                  {presentCount} keldi · {lateCount} kech · {absentCount} kelmadi
                </div>
              </div>
              {/* Legend */}
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-success" /> Keldi
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-warning" /> Kech
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-destructive" /> Kelmadi
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-primary" /> Bugun
                </span>
              </div>
            </div>

            {/* Day labels */}
            <div className="mb-1.5 grid grid-cols-7 gap-1">
              {DAYS_UZ.map((d) => (
                <div key={d} className="py-1 text-center text-[11px] font-medium text-text-3">
                  {d}
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell, i) => {
                if (!cell) return <div key={i} />;
                const { bg, text } = DAY_STYLES[cell.status];
                return (
                  <div
                    key={i}
                    className={cn(
                      'flex aspect-square flex-col items-center justify-between rounded-md p-1.5 text-xs font-semibold',
                      bg,
                      text,
                      cell.status === 'today' && 'ring-1 ring-primary',
                    )}
                  >
                    <span className="font-mono">{cell.day}</span>
                    {cell.status === 'today' ? (
                      <span className="text-[9px] font-medium leading-none">Bugun</span>
                    ) : (
                      <span className="opacity-80">
                        <DayIcon status={cell.status} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Activity feed */}
          <Card className="overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <div className="text-[15px] font-semibold">So'nggi harakatlar</div>
                <div className="mt-0.5 text-xs text-text-3">Real-time faollik</div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                <span className="size-1.5 animate-pulse rounded-full bg-success" />
                Jonli
              </span>
            </div>
            <div className="divide-y divide-border">
              {displayActivities.map((act, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2">
                  <div className={cn('grid size-8 shrink-0 place-items-center rounded-lg', act.iconClass)} aria-hidden="true">
                    {act.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-medium leading-snug">{act.what}</div>
                    <div className="text-[11px] text-text-3">
                      {act.who} · {act.time}
                    </div>
                  </div>
                  {act.amount != null && (
                    <span className="font-mono text-[13px] font-semibold text-success">
                      +{act.amount}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Bottom row: tasks / payment / achievements ── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {/* Pending tasks */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-[14.5px] font-semibold">Bajarilmagan vazifalar</div>
              <Badge variant="warning" size="sm">{tasks.length}</Badge>
            </div>
            <div className="flex flex-col gap-2">
              {tasks.slice(0, 3).map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-border bg-surface-2 p-3"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <span className="flex-1 text-[12.5px] font-medium leading-snug">
                      {task.title}
                    </span>
                    <CoinAmount value={task.coinReward} size={12} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Pill variant={deadlinePillVariant(task.deadline)} size="sm">
                      <Clock className="size-2.5" />
                      {formatDeadline(task.deadline)}
                    </Pill>
                    <Link
                      href="/parent/tasks"
                      className="text-[11.5px] font-medium text-primary hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded"
                    >
                      Vazifaga →
                    </Link>
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="py-6 text-center text-sm text-text-3">
                  <BookOpen className="mx-auto mb-2 size-8 opacity-40" />
                  Hozircha vazifa yo'q
                </div>
              )}
            </div>
          </Card>

          {/* Achievements — backend gamification/badges'dan keladi */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-[14.5px] font-semibold">So'nggi yutuqlar</div>
              <a href="/me/portfolio" className="text-xs font-medium text-primary hover:underline">Portfolio →</a>
            </div>
            <div className="py-8 text-center text-sm text-text-3">
              Yutuqlar olinmagan
            </div>
          </Card>
        </div>
      </div>
      </div>
      {/* END DESKTOP LAYOUT */}
    </AppShell>
  );
}
