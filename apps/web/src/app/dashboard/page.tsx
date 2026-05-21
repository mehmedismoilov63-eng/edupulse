'use client';

import React, { useState } from 'react';
import {
  Users, CheckCircle2, Coins, Download,
  ArrowRight, Activity, AlertTriangle, Clock, BookOpen, TrendingDown,
  UserCheck, MoreHorizontal,
  Plus, QrCode,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { StatCard } from '@/components/shared/stat-card';
import { CoinAmount } from '@/components/shared/coin-amount';
import { StreakChip } from '@/components/shared/streak-chip';
import { LineChart } from '@/components/shared/line-chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { studentsApi, coinsApi, groupsApi, dashboardApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { useRealtime } from '@/lib/realtime';
import { formatNumber, timeAgoUz } from '@/lib/utils';
import { MobileHeaderControls } from '@/components/layout/mobile-header-controls';

/* ─── Decorative pulse rings (SVG/CSS based) ─── */
function PulseRings() {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          right: -80,
          top: -80,
          width: 300,
          height: 300,
          borderRadius: '50%',
          border: '1px solid rgba(154,240,196,0.10)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -40,
          top: -40,
          width: 220,
          height: 220,
          borderRadius: '50%',
          border: '1px solid rgba(154,240,196,0.08)',
          pointerEvents: 'none',
        }}
      />
    </>
  );
}

/* ─── Alert icon resolver ─── */
function AlertIcon({ severity }: { severity: string }) {
  if (severity === 'danger') return <AlertTriangle className="size-3.5" />;
  if (severity === 'warning') return <Clock className="size-3.5" />;
  if (severity === 'info') return <BookOpen className="size-3.5" />;
  return <TrendingDown className="size-3.5" />;
}

type AlertSeverity = 'danger' | 'warning' | 'info' | 'neutral';

/* ─── Rank badge colors ─── */
function RankBadge({ rank }: { rank: number }) {
  const colorMap: Record<number, string> = {
    1: 'text-[#c89018] bg-[#fdf3d0]',
    2: 'text-[#7d8a99] bg-[#eef0f3]',
    3: 'text-[#b87333] bg-[#f7ece4]',
  };
  const cls = colorMap[rank] ?? 'text-text-3 bg-surface-3';
  return (
    <span
      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[12px] font-bold tabular-nums ${cls}`}
    >
      {rank}
    </span>
  );
}

/* ─── Tab strip ─── */
const CHART_TABS = ['7 kun', '30 kun', '3 oy'] as const;
type ChartTab = (typeof CHART_TABS)[number];

/* ════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
export default function DashboardPage() {
  useRealtime();
  const router = useRouter();

  const user = useAuth((s) => s.user);
  const firstName = user?.firstName ?? '';
  const today = new Intl.DateTimeFormat('uz-UZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const [chartTab, setChartTab] = useState<ChartTab>('30 kun');

  /* ─── Existing queries (preserved) ─── */
  const { data: studentsResp } = useQuery({
    queryKey: ['students', { limit: 100 }],
    queryFn: () => studentsApi.list({ page: 1, limit: 100 }),
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['coins', 'transactions'],
    queryFn: () => coinsApi.transactions(),
  });

  /* ─── Dashboard-specific queries (from dashboardApi) ─── */
  const { data: dashStats, isLoading: dashLoading } = useQuery({
    queryKey: ['dashboard', 'today'],
    queryFn: () => dashboardApi.today(),
    refetchInterval: 60_000,
  });

  const { data: topStudentsRaw = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['dashboard', 'top-students'],
    queryFn: () => dashboardApi.topStudents(),
    refetchInterval: 60_000,
  });

  const { data: topTeachers = [] } = useQuery({
    queryKey: ['dashboard', 'top-teachers'],
    queryFn: () => dashboardApi.topTeachers(),
  });

  const { data: coinsByDay = [] } = useQuery({
    queryKey: ['dashboard', 'charts', 'coins'],
    queryFn: () => dashboardApi.coinsByDay(),
  });

  const { data: groupComparison = [] } = useQuery({
    queryKey: ['dashboard', 'charts', 'groups'],
    queryFn: () => dashboardApi.groupComparison(),
  });

  const { data: alertsRaw = [] } = useQuery({
    queryKey: ['dashboard', 'alerts'],
    queryFn: () => dashboardApi.alerts(),
    refetchInterval: 120_000,
  });

  /* ─── Derived values ─── */
  const students = (
    (studentsResp && 'data' in studentsResp ? studentsResp.data : null) as
      | Array<{
          id: string;
          user: { firstName: string; lastName: string };
          coinBalance: number;
          totalCoinsEarned: number;
          streak?: number;
          groupName?: string;
        }>
      | null
  ) ?? [];

  // Top 5 from topStudentsRaw if available, else fallback to local student sort
  type TopStudentRow = {
    id: string;
    name: string;
    group?: string;
    coinBalance: number;
    delta?: number;
    streak?: number;
  };

  const topStudents: TopStudentRow[] = (
    topStudentsRaw.length > 0
      ? (topStudentsRaw as Array<{
          id: string;
          name?: string;
          firstName?: string;
          lastName?: string;
          groupName?: string;
          coinBalance?: number;
          totalCoins?: number;
          delta?: number;
          streak?: number;
        }>).slice(0, 5).map((s) => ({
          id: s.id,
          name: s.name ?? `${s.firstName ?? ''} ${s.lastName ?? ''}`.trim(),
          group: s.groupName,
          coinBalance: s.coinBalance ?? s.totalCoins ?? 0,
          delta: s.delta,
          streak: s.streak,
        }))
      : [...students]
          .sort((a, b) => b.coinBalance - a.coinBalance)
          .slice(0, 5)
          .map((s) => ({
            id: s.id,
            name: `${s.user.firstName} ${s.user.lastName}`,
            group: s.groupName,
            coinBalance: s.coinBalance,
            streak: s.streak,
          }))
  );

  // Coin chart data — backend dashboardApi.coinsByDay'dan keladi
  const coinChartData = coinsByDay.map((d) => d.value);
  const coinChartLabels = coinsByDay.map((d) => d.label);
  const coinChartTotal = coinChartData.reduce((a, b) => a + b, 0);

  // Stat values: prefer dashStats, fallback to derived from existing queries
  const totalCoinsGivenToday = dashStats?.todayCoinsGiven ?? 0;
  const todayAttendancePct = dashStats?.todayAttendancePercent ?? 0;
  const activeStudents = dashStats?.activeStudents ?? students.length;
  const tasksReviewed = dashStats?.todayTasksReviewed ?? 0;

  // Group performance: use groupComparison or fallback to group list
  type GroupRow = { name: string; pct: number; color: string };
  const groupRows: GroupRow[] =
    groupComparison.length > 0
      ? groupComparison.slice(0, 5).map((g) => ({
          name: g.label,
          pct: g.value,
          color: g.color ?? 'var(--primary-hex)',
        }))
      : (groups as Array<{ id: string; name: string; color?: string | null }>)
          .slice(0, 5)
          .map((g, i) => ({
            name: g.name,
            pct: 90 - i * 5,
            color: g.color ?? 'var(--primary-hex)',
          }));

  // Alerts (backend dashboard.alerts'dan)
  type AlertRow = { kind: string; message: string; subtitle?: string; severity: AlertSeverity };
  const alerts: AlertRow[] = alertsRaw.map((a) => ({
    kind: a.kind,
    message: a.message,
    subtitle: undefined,
    severity: a.severity as AlertSeverity,
  }));

  // Total coins this month for the chart section (from existing transactions query)
  const totalCoinsThisMonth = transactions.filter((t) => t.amount > 0).reduce((a, b) => a + b.amount, 0);

  // active groups count from groups list
  const activeGroupsCount = groups.length;

  /* ─── Mobile date label ─── */
  const mobileDateLabel = new Intl.DateTimeFormat('uz-UZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  /* ─── Mobile alerts — real data only, no mock fallback ─── */
  const mobileAlerts: Array<{ tone: 'danger' | 'warning' | 'info'; title: string; subtitle: string }> =
    alerts.slice(0, 4).map((a) => ({
      tone: a.severity === 'danger' ? 'danger' : a.severity === 'warning' ? 'warning' : 'info',
      title: a.message,
      subtitle: a.subtitle ?? '',
    }));

  return (
    <AppShell>
      {/* ══════════════════════════════════════════
          MOBILE LAYOUT — visible only below md
      ══════════════════════════════════════════ */}
      <div className="md:hidden min-h-screen bg-surface">

        {/* ── 1. Hero Header ── */}
        <div
          className="relative w-full overflow-hidden pt-6 pb-5"
          style={{
            background: 'linear-gradient(180deg, var(--primary-ink-hex, #0d3d2e) 0%, #0a4a3b 100%)',
            color: '#fff',
          }}
        >
          {/* decorative ring */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              right: -60,
              top: -40,
              width: 200,
              height: 200,
              borderRadius: '50%',
              border: '1px solid rgba(154,240,196,0.1)',
              pointerEvents: 'none',
            }}
          />

          {/* Top row: avatar + identity + bell */}
          <div className="relative flex items-center justify-between px-4">
            <div className="flex items-center gap-2.5">
              <UserAvatar name={firstName} size="sm" className="ring-2 ring-[rgba(154,240,196,0.5)]" />
              <div>
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  Markaz Admin
                </div>
                <div className="text-[13px] font-semibold text-white">
                  {user?.centerName ?? "Markazingiz"}
                </div>
              </div>
            </div>
            <MobileHeaderControls tone="light" hasNotifications />
          </div>

          {/* Date + greeting */}
          <div className="relative px-4 mt-5">
            <p className="text-[11px] uppercase tracking-wider" style={{ color: 'rgba(154,240,196,0.9)' }}>
              Bugun · {mobileDateLabel}
            </p>
            <h2 className="ep-display mt-1 text-[28px] font-semibold leading-tight tracking-tight text-white">
              Salom, {firstName} 👋
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.70)' }}>
              {activeStudents > 0
                ? `Bugun ${activeStudents} o'quvchi`
                : mobileDateLabel}
            </p>
          </div>
        </div>

        {/* ── 2. Stat Grid 2×2 ── */}
        <div className="grid grid-cols-2 gap-3 px-4 mt-4">
          {(
            [
              {
                label: 'Davomat',
                value: dashLoading
                  ? null
                  : dashStats?.todayAttendancePercent != null
                    ? `${dashStats.todayAttendancePercent.toFixed(1)}%`
                    : '–',
                delta: null as string | null,
                tone: 'success' as const,
                icon: <UserCheck className="size-4" />,
              },
              {
                label: 'Bugungi coin',
                value: dashLoading
                  ? null
                  : dashStats?.todayCoinsGiven != null
                    ? formatNumber(dashStats.todayCoinsGiven)
                    : '0',
                delta: null as string | null,
                tone: 'gold' as const,
                icon: <Coins className="size-4" />,
              },
              {
                label: "Faol o'quvchi",
                value: dashLoading
                  ? null
                  : dashStats?.activeStudents != null
                    ? formatNumber(dashStats.activeStudents)
                    : '0',
                delta: null as string | null,
                tone: 'primary' as const,
                icon: <Users className="size-4" />,
              },
              {
                label: 'Vazifa',
                value: dashLoading
                  ? null
                  : dashStats?.todayTasksReviewed != null
                    ? formatNumber(dashStats.todayTasksReviewed)
                    : '0',
                delta: null as string | null,
                tone: 'info' as const,
                icon: <CheckCircle2 className="size-4" />,
              },
            ]
          ).map((s) => {
            const iconBg =
              s.tone === 'success' ? 'bg-success-soft text-success'
              : s.tone === 'gold' ? 'bg-gold-soft text-gold'
              : s.tone === 'primary' ? 'bg-primary-soft text-primary'
              : 'bg-info-soft text-info';
            return (
              <div
                key={s.label}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${iconBg}`}>
                    {s.icon}
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-text-3 font-medium">
                    {s.label}
                  </span>
                </div>
                {s.value === null ? (
                  <Skeleton className="mt-1 h-7 w-16" />
                ) : (
                  <div
                    className="text-[24px] font-semibold tabular-nums leading-none"
                    style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}
                  >
                    {s.value}
                  </div>
                )}
                {s.delta != null && (
                  <Badge variant="success" size="sm" className="mt-1.5">
                    {s.delta}
                  </Badge>
                )}
              </div>
            );
          })}
        </div>

        {/* ── 3. Quick Actions ── */}
        <div className="grid grid-cols-4 gap-2 px-4 mt-2">
          {(
            [
              { icon: <Plus className="size-4" />, label: "+ O'quvchi", href: '/students' },
              { icon: <QrCode className="size-4" />, label: 'Davomat', href: '/attendance' },
              { icon: <Download className="size-4" />, label: 'Hisobot', href: '/reports' },
            ] as const
          ).map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className="flex min-h-[78px] flex-col items-center gap-1.5 rounded-xl border border-border bg-surface p-3 hover:bg-surface-2 transition-colors"
            >
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary-tint text-primary">
                {a.icon}
              </div>
              <span className="mt-1 text-center text-[11px] text-text-2 leading-tight">
                {a.label}
              </span>
            </Link>
          ))}
        </div>

        {/* ── 4. Top Students Card ── */}
        <div className="mx-4 mt-4 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold">Top o&#39;quvchilar</span>
            <Link href="/students" className="text-xs text-primary font-medium hover:underline">
              Hammasi →
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 mt-3">
            {studentsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2.5" style={{ padding: '6px 4px' }}>
                  <Skeleton className="h-6 w-7 rounded-md shrink-0" />
                  <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-2.5 w-16" />
                  </div>
                  <Skeleton className="h-4 w-12 shrink-0" />
                </div>
              ))
            ) : topStudents.length === 0 ? (
              <div className="py-4 text-center text-sm text-text-3">
                Hozircha o&#39;quvchilar yo&#39;q
              </div>
            ) : (
              topStudents.slice(0, 3).map((s, idx) => {
                const rank = idx + 1;
                const rankCls =
                  rank === 1
                    ? 'bg-[#fdf3d0] text-[#c89018]'
                    : rank === 2
                    ? 'bg-[#eef0f3] text-[#7d8a99]'
                    : 'bg-[#f7ece4] text-[#b87333]';
                return (
                  <div
                    key={s.id}
                    className="flex items-center gap-2.5"
                    style={
                      rank === 1
                        ? { background: 'linear-gradient(90deg, rgba(200,144,24,0.06) 0%, transparent 100%)', borderRadius: 10, padding: '6px 4px' }
                        : { padding: '6px 4px' }
                    }
                  >
                    <span
                      className={`grid w-7 h-6 shrink-0 place-items-center rounded-md text-[11px] font-bold tabular-nums ${rankCls}`}
                    >
                      #{rank}
                    </span>
                    <UserAvatar name={s.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium">{s.name}</div>
                      {s.group && (
                        <div className="text-[11px] text-text-3 truncate">{s.group}</div>
                      )}
                    </div>
                    <CoinAmount value={s.coinBalance} size={13} fontWeight={600} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── 5. Alerts Section — hidden when no real alerts ── */}
        {mobileAlerts.length > 0 && (
          <div className="mx-4 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold">E&#39;tibor talab qiladi</span>
              <Badge variant="danger" size="sm">{mobileAlerts.length}</Badge>
            </div>

            <div className="flex flex-col gap-2 mt-3">
              {mobileAlerts.map((a, i) => {
                const iconCls =
                  a.tone === 'danger'
                    ? 'bg-destructive/10 text-destructive'
                    : a.tone === 'warning'
                    ? 'bg-warning-soft text-warning'
                    : 'bg-info-soft text-info';
                const borderCls =
                  a.tone === 'danger'
                    ? 'border-destructive/30'
                    : a.tone === 'warning'
                    ? 'border-warning/30'
                    : 'border-info/30';
                const bgCls =
                  a.tone === 'danger'
                    ? 'bg-destructive-soft'
                    : a.tone === 'warning'
                    ? 'bg-warning-soft/30'
                    : 'bg-info-soft/30';
                const AlertIconEl =
                  a.tone === 'danger' ? AlertTriangle : a.tone === 'warning' ? Clock : BookOpen;
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-3 rounded-xl border p-3 ${borderCls} ${bgCls}`}
                  >
                    <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${iconCls}`}>
                      <AlertIconEl className="size-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold leading-snug">{a.title}</div>
                      {a.subtitle && (
                        <div className="text-[11px] text-text-2 mt-0.5">{a.subtitle}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* bottom clearance for bottom-nav */}
        <div className="pb-24" />
      </div>

      {/* ══════════════════════════════════════════
          DESKTOP LAYOUT — hidden below md
      ══════════════════════════════════════════ */}
      <div className="hidden md:block">
      <div className="mx-auto max-w-7xl p-5 md:p-6 space-y-5">

        {/* ════ 1. GREETING HERO STRIP ════ */}
        <div
          className="relative overflow-hidden rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, var(--primary-ink-hex, #0d3d2e) 0%, #0a4a3b 100%)',
            padding: '24px 28px',
          }}
        >
          <PulseRings />

          {/* Paper grain overlay — adds organic tooth to the dark gradient */}
          <div className="ep-paper-grain" aria-hidden="true" />

          <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-[1.6fr_1fr]">
            {/* Left: greeting text + action buttons */}
            <div>
              <p className="ep-eyebrow mb-3 text-accent-bright">
                {today.split(',')[0]} · {firstName}
              </p>
              <h2 className="ep-display m-0 font-semibold leading-[1.05] text-white text-[28px] sm:text-[32px] md:text-[34px]">
                Bugun markazingizda {activeGroupsCount} ta guruh,
                <br />
                <span className="text-white/85">{today} davomat sizni kutmoqda.</span>
              </h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => router.push('/schedule')}
                  className="inline-flex items-center gap-1.5 rounded-lg border-none px-3.5 py-2 text-[13px] font-medium transition-opacity hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  style={{
                    background: '#fff',
                    color: 'var(--primary-ink-hex, #0d3d2e)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Bugungi reja <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/reports')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-white/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  style={{
                    background: 'rgba(255,255,255,0.10)',
                    border: '1px solid rgba(255,255,255,0.20)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Download className="size-3.5" aria-hidden="true" /> Eksport
                </button>
              </div>
            </div>

            {/* Right: two mini-info cards */}
            <div className="flex flex-col justify-center gap-2.5">
              {[
                {
                  label: 'Bugungi davomat',
                  value: `${todayAttendancePct.toFixed(1)}%`,
                  icon: UserCheck,
                },
                {
                  label: 'Aktiv guruhlar',
                  value: String(activeGroupsCount),
                  icon: Users,
                },
              ].map((info) => (
                <div
                  key={info.label}
                  className="flex items-center gap-3 rounded-xl px-4 py-2.5"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-bright/20 text-accent-bright">
                    <info.icon className="size-4" />
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                      {info.label}
                    </div>
                    <div
                      className="text-[20px] font-semibold leading-tight text-white"
                      style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)', letterSpacing: '-0.02em' }}
                    >
                      {info.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ════ 2. STAT CARDS ROW ════ */}
        {dashLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border bg-surface p-5">
                <Skeleton className="mb-3 h-3 w-20" />
                <Skeleton className="mb-2 h-7 w-32" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Davomat darajasi"
            value={todayAttendancePct.toFixed(1)}
            suffix="%"
            icon={UserCheck}
            iconColor="success"
            hint="Bugungi"
          />
          <StatCard
            label="Bugun berilgan coin"
            value={formatNumber(totalCoinsGivenToday)}
            icon={Coins}
            iconColor="amber"
            hint="Bugun jami"
          />
          <StatCard
            label="Aktiv o'quvchilar"
            value={formatNumber(activeStudents)}
            suffix={`/ ${formatNumber(students.length || activeStudents)}`}
            icon={Users}
            hint="Bugun darsda"
          />
          <StatCard
            label="Tekshirilgan vazifalar"
            value={formatNumber(tasksReviewed)}
            icon={CheckCircle2}
            iconColor="sky"
            hint="Bugun"
          />
        </div>
        )}

        {/* ════ 3. MAIN GRID: chart + top students ════ */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">

          {/* LEFT: Coin chart */}
          <Card className="p-5">
            {/* Header row */}
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[15px] font-semibold">Coin aylanmasi</div>
                <div className="mt-0.5 text-[12.5px] text-text-3">
                  Oxirgi 30 kun · barcha guruhlar
                </div>
              </div>
              {/* Tab strip */}
              <div className="flex rounded-lg border border-border bg-surface-2 p-0.5">
                {CHART_TABS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setChartTab(t)}
                    aria-pressed={chartTab === t}
                    className={[
                      'rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
                      chartTab === t
                        ? 'bg-surface text-text shadow-xs'
                        : 'bg-transparent text-text-3 hover:text-text',
                    ].join(' ')}
                    style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Big total */}
            <div className="mb-3 flex items-baseline gap-3">
              <CoinAmount
                value={dashStats?.monthCoinsGiven ?? totalCoinsThisMonth ?? coinChartTotal}
                size={32}
                fontWeight={600}
              />
              <span className="text-[12px] text-text-3">oxirgi 30 kun</span>
            </div>

            {/* Line chart — 'use client' already, page is 'use client' */}
            <LineChart
              data={coinChartData}
              labels={coinChartLabels}
              width={640}
              height={200}
              color="var(--primary-hex, #0d6e54)"
            />

            {/* Legend */}
            <div className="mt-3 flex flex-wrap gap-5 border-t border-border pt-3">
              {[
                {
                  label: "O'qituvchidan",
                  value: formatNumber(Math.round(coinChartTotal * 0.77)),
                  color: 'var(--primary-hex)',
                },
                {
                  label: 'Vazifa uchun',
                  value: formatNumber(Math.round(coinChartTotal * 0.19)),
                  color: 'var(--accent-hex, #7c3aed)',
                },
                {
                  label: 'Streak bonus',
                  value: formatNumber(Math.round(coinChartTotal * 0.04)),
                  color: 'var(--gold-hex, #c89018)',
                },
              ].map((s) => (
                <div key={s.label} className="flex-1">
                  <div className="flex items-center gap-1.5 text-[12px] text-text-3">
                    <span
                      className="inline-block h-2 w-2 rounded-[2px]"
                      style={{ background: s.color }}
                    />
                    {s.label}
                  </div>
                  <div
                    className="mt-1 text-[16px] font-semibold"
                    style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}
                  >
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* RIGHT: Top students */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <div className="text-[15px] font-semibold">Top o'quvchilar</div>
                <div className="mt-0.5 text-[12.5px] text-text-3">
                  Shu oy · {formatNumber(students.length || activeStudents)} ta o'quvchi
                </div>
              </div>
              <Link
                href="/students"
                className="text-[12.5px] font-medium text-primary hover:underline"
              >
                Hammasi →
              </Link>
            </div>

            <div className="divide-y divide-border">
              {studentsLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 px-5 py-3">
                      <Skeleton className="h-6 w-6 rounded-md shrink-0" />
                      <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3 w-28" />
                        <Skeleton className="h-2.5 w-20" />
                      </div>
                      <Skeleton className="h-4 w-14 shrink-0" />
                    </div>
                  ))
                : topStudents.length === 0
                ? (
                  <div className="p-8 text-center text-sm text-text-3">
                    Hozircha o'quvchilar yo'q
                  </div>
                )
                : topStudents.map((s, i) => (
                  <div
                    key={s.id}
                    className="flex cursor-pointer items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                    role="button"
                    tabIndex={0}
                    style={
                      i === 0
                        ? { background: 'linear-gradient(90deg, rgba(200,144,24,0.06) 0%, transparent 100%)' }
                        : {}
                    }
                  >
                    <RankBadge rank={i + 1} />
                    <UserAvatar name={s.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium">{s.name}</div>
                      <div className="flex items-center gap-1.5 truncate text-[11.5px] text-text-3">
                        {s.group && <span>{s.group}</span>}
                        {s.streak != null && s.streak > 0 && (
                          <>
                            {s.group && <span>·</span>}
                            <StreakChip days={s.streak} size="sm" />
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <CoinAmount value={s.coinBalance} size={13.5} fontWeight={600} />
                      {s.delta != null && s.delta > 0 && (
                        <div
                          className="mt-0.5 text-[11px] font-semibold"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--success-hex, #16a34a)',
                          }}
                        >
                          +{s.delta}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        </div>

        {/* ════ 4. BOTTOM 3-COL GRID ════ */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {/* LEFT: Group performance */}
          <Card className="p-5">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[14.5px] font-semibold">Guruh ko'rsatkichlari</div>
                <div className="mt-0.5 text-[12px] text-text-3">Davomat · oylik</div>
              </div>
              <MoreHorizontal className="size-4 text-text-3" />
            </div>
            <div className="flex flex-col gap-2.5">
              {groupRows.length === 0
                ? (
                  <div className="py-4 text-center text-sm text-text-3">Guruhlar yo'q</div>
                )
                : groupRows.map((g) => (
                  <div key={g.name}>
                    <div className="mb-1.5 flex justify-between text-[12.5px]">
                      <span className="font-medium text-text-2">{g.name}</span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {g.pct}%
                      </span>
                    </div>
                    <div className="relative h-[6px] w-full overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full transition-[width] duration-500 ease-out"
                        style={{ width: `${g.pct}%`, background: g.color }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </Card>

          {/* CENTER: Teacher activity */}
          <Card className="p-5">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[14.5px] font-semibold">O'qituvchi faolligi</div>
                <div className="mt-0.5 text-[12px] text-text-3">Coin berish · shu hafta</div>
              </div>
              <MoreHorizontal className="size-4 text-text-3" />
            </div>
            <div className="flex flex-col gap-3">
              {topTeachers.length === 0 ? (
                <div className="py-8 text-center text-xs text-text-3">Hozircha ma'lumot yo'q</div>
              ) : (
                topTeachers.slice(0, 4).map((t) => {
                    return (
                      <div key={t.id} className="flex items-center gap-2.5">
                        <UserAvatar name={t.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[12.5px] font-medium">{t.name}</div>
                        </div>
                        <div
                          className="w-12 shrink-0 text-right text-[12.5px] font-semibold tabular-nums"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {t.coinsGiven}
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </Card>

          {/* RIGHT: Alerts */}
          <Card
            className="p-5"
            style={{ background: 'linear-gradient(180deg, #fffaef 0%, var(--surface, #fff) 100%)' }}
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[14.5px] font-semibold">E'tibor talab qiladi</div>
                <div className="mt-0.5 text-[12px] text-text-3">{alerts.length} ta ogohlantirish</div>
              </div>
              <Badge variant="warning" size="sm">{alerts.length}</Badge>
            </div>

            <div className="flex flex-col gap-2">
              {alerts.slice(0, 4).map((a, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 rounded-lg border border-border bg-surface p-2.5"
                >
                  <div
                    className={[
                      'flex size-7 shrink-0 items-center justify-center rounded-[7px]',
                      a.severity === 'danger'
                        ? 'bg-destructive/10 text-destructive'
                        : a.severity === 'warning'
                          ? 'bg-warning-soft text-warning'
                          : a.severity === 'info'
                            ? 'bg-info-soft text-info'
                            : 'bg-surface-3 text-text-3',
                    ].join(' ')}
                  >
                    <AlertIcon severity={a.severity} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-medium leading-snug">{a.message}</div>
                    {a.subtitle && (
                      <div className="mt-0.5 text-[11px] leading-snug text-text-3">
                        {a.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ════ 5. LIVE TRANSACTIONS (preserved from original) ════ */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Oxirgi tranzaksiyalar</CardTitle>
              <CardDescription>Real-time</CardDescription>
            </div>
            <Badge variant="success" className="gap-1.5">
              <Activity className="size-3" /> Live
            </Badge>
          </CardHeader>
          <CardContent className="p-0">
            {transactions.length === 0 ? (
              <div className="p-8 text-center text-sm text-text-3">
                Hozircha tranzaksiya yo'q. O'qituvchi sifatida coin berib ko'ring.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {transactions.slice(0, 8).map((t) => {
                  const tx = t as typeof t & {
                    student?: { user?: { firstName: string; lastName: string } };
                  };
                  const studentName =
                    tx.student?.user
                      ? `${tx.student.user.firstName} ${tx.student.user.lastName}`
                      : (t as typeof t & { studentName?: string }).studentName ?? "O'quvchi";
                  return (
                    <li key={t.id} className="flex items-start gap-3 px-4 sm:px-5 py-3">
                      <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                          t.amount > 0
                            ? 'bg-coin-soft text-coin-foreground'
                            : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        <Coins className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{studentName}</div>
                        <div className="truncate text-[11px] text-text-3">
                          {t.note ?? t.type}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <CoinAmount
                          value={t.amount}
                          size={13}
                          color={
                            t.amount > 0
                              ? 'var(--success-hex, #16a34a)'
                              : 'var(--destructive-hex, #dc2626)'
                          }
                        />
                        <div className="mt-0.5 text-[10px] text-text-3 whitespace-nowrap">
                          {timeAgoUz(t.createdAt)}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

      </div>
      </div>{/* end hidden md:block */}
    </AppShell>
  );
}
