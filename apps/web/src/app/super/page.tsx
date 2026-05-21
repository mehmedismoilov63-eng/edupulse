'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  TrendingUp,
  AlertTriangle,
  Bell,
  Plus,
  Search,
  MoreHorizontal,
  Activity,
  CreditCard,
  ServerCrash,
  ChevronRight,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { StatCard } from '@/components/shared/stat-card';
import { BrandMark } from '@/components/shared/brand-mark';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/ui/avatar';
import { CreateCenterModal } from '@/components/modals/create-center-modal';
import { centersApi, healthApi, dashboardApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { cn } from '@/lib/utils';
import { MobileHeaderControls } from '@/components/layout/mobile-header-controls';
import type { Center } from '@edupulse/shared';

// ─── Role guard: only SUPERADMIN can view this page ───────────────────────────
// AppShell redirects to /login if not authenticated. Nav guards prevent non-SA
// users from reaching /super. An extra runtime check is added below.

// ─── Status display helpers ───────────────────────────────────────────────────

type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

function centerStatusTone(status: string): StatusTone {
  switch (status) {
    case 'ACTIVE':    return 'success';
    case 'TRIAL':     return 'info';
    case 'SUSPENDED': return 'warning';
    case 'BLOCKED':
    case 'ARCHIVED':  return 'danger';
    default:          return 'neutral';
  }
}

function centerStatusLabel(status: string): string {
  switch (status) {
    case 'ACTIVE':    return 'Faol';
    case 'TRIAL':     return 'Sinov';
    case 'SUSPENDED': return "To'xtatildi";
    case 'BLOCKED':   return 'Bloklangan';
    case 'ARCHIVED':  return "O'chirilgan";
    default:          return status;
  }
}

function planLabel(plan: string): string {
  switch (plan) {
    case 'STARTER':      return 'Start';
    case 'PROFESSIONAL': return 'Pro';
    case 'ENTERPRISE':   return 'Ent';
    default:             return plan;
  }
}

function planTone(plan: string): StatusTone {
  switch (plan) {
    case 'ENTERPRISE':   return 'success';
    case 'PROFESSIONAL': return 'info';
    default:             return 'neutral';
  }
}

function planMrrEstimate(plan: string, status: string): number {
  if (status === 'TRIAL' || status === 'SUSPENDED') return 0;
  if (plan === 'ENTERPRISE')   return 1500;
  if (plan === 'PROFESSIONAL') return 499;
  return 199;
}

// ─── Alert list ───────────────────────────────────────────────────────────────

interface AlertItem {
  kind: string;
  message: string;
  severity: 'info' | 'warning' | 'danger';
}

const ALERT_TONE: Record<AlertItem['severity'], { bg: string; iconClass: string }> = {
  danger:  { bg: 'bg-destructive-soft', iconClass: 'text-destructive' },
  warning: { bg: 'bg-warning-soft',     iconClass: 'text-warning' },
  info:    { bg: 'bg-info-soft',         iconClass: 'text-info' },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function SuperadminDashboard() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [openCreate, setOpenCreate] = useState(false);
  const [search, setSearch] = useState('');

  // ── Queries (must run unconditionally — rules-of-hooks) ───────────────────

  const isSuperadmin = !user || user.role === 'SUPERADMIN';

  const { data: centers = [], isLoading: centersLoading } = useQuery({
    queryKey: ['centers'],
    queryFn: () => centersApi.list() as Promise<Center[]>,
    enabled: isSuperadmin,
  });

  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: () => healthApi.check(),
    refetchInterval: 60_000,
    enabled: isSuperadmin,
  });

  const { data: dashToday } = useQuery({
    queryKey: ['dashboard', 'today'],
    queryFn: () => dashboardApi.today(),
    refetchInterval: 30_000,
    enabled: isSuperadmin,
  });

  const { data: alerts = [] } = useQuery<AlertItem[]>({
    queryKey: ['dashboard', 'alerts'],
    queryFn: () => dashboardApi.alerts() as Promise<AlertItem[]>,
    refetchInterval: 60_000,
    enabled: isSuperadmin,
  });

  // ── Role guard (after hooks — rules-of-hooks compliant) ──────────────────
  if (user && user.role !== 'SUPERADMIN') {
    return (
      <AppShell>
        <div className="flex h-full flex-col items-center justify-center gap-3 p-12 text-center">
          <AlertTriangle className="size-12 text-warning" />
          <p className="text-lg font-semibold">Ruxsat yo'q</p>
          <p className="text-sm text-text-3">Bu sahifa faqat SUPERADMIN uchun.</p>
        </div>
      </AppShell>
    );
  }

  // ── Derived stats ──────────────────────────────────────────────────────────

  const displayCenters = centers;
  const activeCenters  = displayCenters.filter((c) => c.status === 'ACTIVE').length;
  const trialCenters   = displayCenters.filter((c) => c.status === 'TRIAL').length;
  const suspendedCenters = displayCenters.filter((c) => c.status === 'SUSPENDED' || c.status === 'BLOCKED').length;

  const totalStudents = displayCenters.reduce(
    (a, c) => a + (c.studentsCount ?? (c as Center & { _count?: { students: number } })._count?.students ?? 0),
    0,
  );

  // ── Filtered centers ───────────────────────────────────────────────────────

  const filtered = displayCenters.filter((c) =>
    search.trim() === '' ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.toLowerCase().includes(search.toLowerCase()),
  );

  const uptime = health?.status === 'ok' ? 'OK' : health?.status ?? '...';
  const greeting = user ? `${user.firstName} ${user.lastName}` : '';

  // ── Mobile stat tiles (derived) ──────────────────────────────────────────
  const mobileCenterRows = centers.slice(0, 6);

  const mobileUserCount = totalStudents > 999
    ? `${(totalStudents / 1000).toFixed(1)}K`
    : totalStudents.toString();

  const mobileCenterCount = displayCenters.length.toString();

  const totalMrr = displayCenters.reduce((sum, c) => sum + planMrrEstimate(c.plan, c.status), 0);
  const mobileMrr = totalMrr >= 1000
    ? `$${(totalMrr / 1000).toFixed(1)}K`
    : `$${totalMrr}`;

  const suspendedForAlert = centers.filter(
    (c) => c.status === 'SUSPENDED' || c.status === 'BLOCKED',
  );

  return (
    <AppShell>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MOBILE LAYOUT — only visible below md breakpoint                  */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div className="md:hidden min-h-screen bg-bg">

        {/* ── Mobile Header (dark gradient block) — full-bleed, no outer padding ── */}
        <div
          className="relative w-full overflow-hidden pb-5 text-white"
          style={{ background: '#0a0e0c' }}
        >
          {/* Radial green accent glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 120% 80% at 50% 0%, rgba(154,240,196,0.12) 0%, transparent 60%)',
            }}
          />

          {/* Top row: brand + title + bell */}
          <div className="relative flex items-center justify-between px-4 pt-6">
            <div className="flex items-center gap-2.5">
              {/* BrandMark — pulse SVG glyph in frosted square */}
              <BrandMark size={36} tone="light" />
              <div>
                <div className="text-[11px] uppercase tracking-[0.06em] text-white/50">
                  SUPERADMIN
                </div>
                <div className="text-[14px] font-semibold leading-tight">Platform Console</div>
              </div>
            </div>
            {/* Mobile header controls — lang, theme, bell */}
            <MobileHeaderControls tone="light" hasNotifications={alerts.length > 0} />
          </div>

          {/* MRR block */}
          <div className="relative px-4 pt-5">
            <div className="text-[12px] uppercase tracking-wider text-white/55">
              Oylik daromad (MRR)
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              {centersLoading ? (
                <div className="h-10 w-32 animate-pulse rounded-lg bg-white/10" />
              ) : (
                <span className="font-mono text-[40px] font-semibold leading-none tracking-[-0.03em] text-white">
                  {mobileMrr}
                </span>
              )}
            </div>

            {/* 3 inline stat tiles */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                {
                  label: 'Markazlar',
                  value: centersLoading ? null : mobileCenterCount,
                  delta: trialCenters > 0 ? `+${trialCenters} sinov` : null,
                },
                {
                  label: 'Foydalanuvchi',
                  value: centersLoading ? null : mobileUserCount,
                  delta: dashToday?.todayTransactions != null ? `+${dashToday.todayTransactions}` : null,
                },
                {
                  label: 'Uptime',
                  value: uptime,
                  delta: health?.service ?? null,
                },
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-[10px] border border-white/[0.08] bg-white/[0.05] px-3 py-2.5"
                >
                  <div className="text-[10px] uppercase tracking-wider text-white/50">{s.label}</div>
                  {s.value == null ? (
                    <div className="mt-[3px] h-[17px] w-12 animate-pulse rounded bg-white/10" />
                  ) : (
                    <div className="mt-[3px] font-mono text-[17px] font-semibold leading-none text-white">{s.value}</div>
                  )}
                  {s.delta != null && (
                    <div className="mt-0.5 font-mono text-[10px] text-accent-bright">{s.delta}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Mobile Body ── */}
        <div className="px-4 pb-24 pt-4">

          {/* Alert card — only shown when real suspended/blocked centers exist */}
          {suspendedForAlert.length > 0 && (
            <button
              type="button"
              className="mb-3.5 flex w-full items-center gap-3 rounded-xl border border-warning/30 bg-warning-soft p-3.5 text-left"
              aria-label="To'lov muddati o'tgan markazlar"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-destructive-soft">
                <Bell className="size-4 text-destructive" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] font-semibold text-text">
                  {suspendedForAlert.length} ta markaz to'lov muddati o'tgan
                </div>
                <div className="mt-0.5 truncate text-[11px] text-text-3">
                  {suspendedForAlert.map((c) => c.name).join(' · ')} — bloklash xavfi
                </div>
              </div>
              <ChevronRight className="size-4 shrink-0 text-text-3" />
            </button>
          )}

          {/* Centers section header */}
          <div className="mb-2.5 flex items-center justify-between px-1">
            <h2 className="text-base font-semibold text-text">Markazlar</h2>
            <button
              type="button"
              onClick={() => setOpenCreate(true)}
              className="min-h-[36px] px-1 text-xs font-medium text-primary"
            >
              + Yangi qo'shish
            </button>
          </div>

          {/* Centers list */}
          <div className="flex flex-col gap-2">
            {centersLoading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-surface-2" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 animate-pulse rounded bg-surface-2" />
                    <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
                  </div>
                </div>
              ))
            ) : mobileCenterRows.length === 0 ? (
              /* Empty state — no mock data */
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface py-10 text-center">
                <Building2 className="size-10 text-text-3/40" />
                <p className="text-sm font-medium text-text-3">Markazlar yo'q</p>
                <button
                  type="button"
                  onClick={() => setOpenCreate(true)}
                  className="mt-1 flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
                >
                  <Plus className="size-3.5" />
                  Yangi markaz qo'shing
                </button>
              </div>
            ) : (
              mobileCenterRows.map((center) => {
                const statusToneVal = centerStatusTone(center.status);
                const students = center.studentsCount
                  ?? (center as Center & { _count?: { students: number } })._count?.students
                  ?? 0;
                const maxVal = (center as Center & { maxStudents?: number | null }).maxStudents;
                const maxDisplay = maxVal != null ? maxVal.toString() : 'Cheksiz';
                const mrr = planMrrEstimate(center.plan, center.status);

                // Badge variant mapping
                const badgeVariant = (
                  statusToneVal === 'danger' ? 'danger' :
                  statusToneVal === 'warning' ? 'warning' :
                  statusToneVal === 'success' ? 'success' :
                  statusToneVal === 'info' ? 'info' : 'neutral'
                ) as 'success' | 'info' | 'warning' | 'danger' | 'neutral';

                return (
                  <button
                    key={center.id}
                    type="button"
                    className="flex min-h-[60px] w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left"
                  >
                    {/* Initial circle */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-ink font-bold text-sm text-accent-bright">
                      {center.name[0]}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13.5px] font-semibold text-text">
                          {center.name}
                        </span>
                        <Badge variant={badgeVariant} size="sm">
                          ● {centerStatusLabel(center.status)}
                        </Badge>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-text-3 tabular-nums">
                        <span>{students}/{maxDisplay}</span>
                        <span>·</span>
                        <span>{planLabel(center.plan)}</span>
                        {mrr > 0 && (
                          <>
                            <span>·</span>
                            <span>${mrr}/oy</span>
                          </>
                        )}
                      </div>
                    </div>

                    <ChevronRight className="size-4 shrink-0 text-text-3" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* DESKTOP LAYOUT — preserved exactly, visible at md+ only           */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block">
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-6">

        {/* ── Hero section ── */}
        <div
          className="mb-4 rounded-xl p-6 text-white"
          style={{
            background: 'linear-gradient(135deg, #0a0e0c 0%, #0d2a20 60%, #0a3d2b 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Radial glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 120% 80% at 50% 0%, rgba(154,240,196,0.10) 0%, transparent 65%)',
            }}
          />

          <div className="relative">
            {/* Label */}
            <p className="ep-eyebrow mb-3 text-accent-bright">
              Superadmin · Platform Console
            </p>

            {/* Greeting */}
            <h1 className="ep-display mb-5 font-semibold leading-[1.02] text-[32px] sm:text-[40px]">
              Xush kelibsiz, {greeting}.
            </h1>

            {/* MRR row */}
            <div className="mb-5 flex flex-wrap items-baseline gap-4">
              <span className="font-mono text-[28px] sm:text-[44px] font-semibold leading-none tracking-tight">
                {mobileMrr}
              </span>
              {trialCenters > 0 && (
                <Badge variant="success" size="lg" className="font-mono">
                  +{trialCenters} trial
                </Badge>
              )}
              <span className="text-sm text-white/50">Oylik daromad (MRR)</span>
            </div>

            {/* 3 inline stat cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: 'Markazlar',        value: displayCenters.length.toString(), delta: `+${trialCenters} sinov` },
                { label: 'Foydalanuvchilar', value: totalStudents > 999 ? `${(totalStudents / 1000).toFixed(1)}K` : totalStudents.toString(), delta: `+${dashToday?.todayTransactions ?? 0} bugun` },
                { label: 'Uptime',           value: uptime,                             delta: health?.service ?? 'API' },
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5"
                >
                  <div className="text-[10px] text-white/50">{s.label}</div>
                  <div className="mt-1 font-mono text-[17px] font-semibold leading-none">{s.value}</div>
                  <div className="mt-1 font-mono text-[10px] text-emerald-300">{s.delta}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 4 StatCards ── */}
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Aktiv markazlar"
            value={activeCenters}
            icon={Building2}
            iconColor="emerald"
            delta={`${suspendedCenters} to'xtatilgan`}
            deltaDir={suspendedCenters > 0 ? 'down' : 'up'}
            hint={`${displayCenters.length} jami markaz`}
          />
          <StatCard
            label="Yangi ro'yxat (oy)"
            value={trialCenters}
            icon={TrendingUp}
            iconColor="blue"
            hint="Sinov rejimidagi markazlar"
          />
          <StatCard
            label="Texnik so'rov"
            value={health?.status === 'ok' ? '0' : '1'}
            icon={ServerCrash}
            iconColor={health?.status === 'ok' ? 'emerald' : 'red'}
            hint={health?.version ? `v${health.version}` : 'API barqaror'}
          />
          <StatCard
            label="To'lovni kechiktirgan"
            value={suspendedCenters}
            icon={CreditCard}
            iconColor={suspendedCenters > 0 ? 'orange' : 'emerald'}
            delta={suspendedCenters > 0 ? 'Bloklash xavfi' : 'Hammasi to\'lov qilgan'}
            deltaDir={suspendedCenters > 0 ? 'down' : 'up'}
            hint="To'xtatilgan + bloklangan"
          />
        </div>

        {/* ── 2-col: chart + alerts ── */}
        <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">

          {/* Revenue chart — backend hisobotidan keladi */}
          <Card className="flex min-h-[260px] flex-col items-center justify-center gap-2 p-5 text-center">
            <div className="text-[15px] font-semibold">Tushum aylanmasi</div>
            <div className="text-xs text-text-3">MRR analitikasi backend hisobotidan keladi</div>
          </Card>

          {/* Alerts */}
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <Bell className="size-4 text-text-3" />
              <div className="text-[15px] font-semibold">Diqqat</div>
              {alerts.length > 0 && (
                <Badge variant="danger" size="sm">{alerts.length}</Badge>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {alerts.map((alert, i) => {
                const tone = ALERT_TONE[alert.severity];
                return (
                  <div
                    key={i}
                    className={cn('flex items-start gap-3 rounded-lg p-3', tone.bg)}
                  >
                    <div className={cn('mt-0.5 shrink-0', tone.iconClass)}>
                      {alert.severity === 'danger' ? (
                        <AlertTriangle className="size-4" />
                      ) : alert.severity === 'warning' ? (
                        <AlertTriangle className="size-4" />
                      ) : (
                        <Activity className="size-4" />
                      )}
                    </div>
                    <p className="text-[12.5px] leading-snug text-text-2">{alert.message}</p>
                  </div>
                );
              })}
              {alerts.length === 0 && (
                <div className="py-6 text-center text-sm text-text-3">
                  <Activity className="mx-auto mb-2 size-8 opacity-40" />
                  Hozircha xabarlar yo'q
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* ── Centers table ── */}
        <Card className="overflow-hidden p-0">
          {/* Header */}
          <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
            <div className="flex-1 min-w-0">
              <div className="font-semibold">Markazlar</div>
              <div className="text-xs text-text-3">{displayCenters.length} ta markaz · Multi-tenant</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-3" />
                <Input
                  className="h-8 w-full min-w-[140px] max-w-[208px] pl-8 text-xs"
                  placeholder="Markaz qidirish..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button size="sm" onClick={() => setOpenCreate(true)}>
                <Plus className="size-3.5" />
                Yangi markaz
              </Button>
            </div>
          </div>

          {/* Table — overflow wrapper handles horizontal scroll on tablet */}
          {centersLoading ? (
            <div className="divide-y">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3">
                  <Skeleton className="size-8 rounded-lg" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="ml-auto h-4 w-16" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Building2 className="mx-auto size-12 text-text-3/40" />
              <p className="mt-3 text-sm text-text-3">
                {search ? 'Markaz topilmadi' : 'Hozircha markazlar yo\'q'}
              </p>
              {!search && (
                <Button className="mt-4" onClick={() => setOpenCreate(true)}>
                  <Plus className="size-3.5" /> Birinchi markazni yarating
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-[11px] uppercase tracking-wide text-text-3">
                  <tr>
                    <th className="px-5 py-2.5 text-left font-semibold">#</th>
                    <th className="px-5 py-2.5 text-left font-semibold">Nomi</th>
                    <th className="px-5 py-2.5 text-left font-semibold">Tarif</th>
                    <th className="px-5 py-2.5 text-right font-semibold">O'quvchilar</th>
                    <th className="px-5 py-2.5 text-right font-semibold">MRR</th>
                    <th className="px-5 py-2.5 text-left font-semibold">Holat</th>
                    <th className="px-5 py-2.5 text-right font-semibold" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((center, idx) => {
                    const statusTone = centerStatusTone(center.status);
                    const mrr = planMrrEstimate(center.plan, center.status);
                    const students = center.studentsCount
                      ?? (center as Center & { _count?: { students: number } })._count?.students
                      ?? 0;

                    return (
                      <tr
                        key={center.id}
                        className="cursor-pointer transition-colors hover:bg-surface-2/60 focus-visible:bg-surface-2/60 focus-visible:outline-none"
                        tabIndex={0}
                        role="link"
                        onClick={() => router.push(`/super/tenants/${center.id}`)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); router.push(`/super/tenants/${center.id}`); } }}
                      >
                        {/* # */}
                        <td className="px-5 py-3 font-mono text-[12px] text-text-3">
                          {idx + 1}
                        </td>

                        {/* Avatar + Name */}
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={center.name}
                              src={center.logo}
                              size="sm"
                              className="shrink-0 rounded-lg"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-[13px] font-semibold">{center.name}</div>
                              <div className="font-mono text-[11px] text-text-3">{center.slug}</div>
                            </div>
                          </div>
                        </td>

                        {/* Plan */}
                        <td className="px-5 py-3">
                          <Badge variant={planTone(center.plan) as 'success' | 'info' | 'neutral'} size="sm">
                            {planLabel(center.plan)}
                          </Badge>
                        </td>

                        {/* Students */}
                        <td className="px-5 py-3 text-right font-mono text-[13px]">
                          {students.toLocaleString('uz-UZ')}
                        </td>

                        {/* MRR */}
                        <td className="px-5 py-3 text-right font-mono text-[13px]">
                          {mrr > 0 ? (
                            <span className="text-success">${mrr}</span>
                          ) : (
                            <span className="text-text-3">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-3">
                          <Badge variant={statusTone as 'success' | 'info' | 'warning' | 'danger' | 'neutral'} size="sm">
                            ● {centerStatusLabel(center.status)}
                          </Badge>
                        </td>

                        {/* Actions kebab — explicit navigate (row click already handles) */}
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); router.push(`/super/tenants/${center.id}`); }}
                            className="rounded p-1 text-text-3 hover:bg-surface-3 hover:text-text"
                            aria-label="Markaz tafsiloti"
                          >
                            <MoreHorizontal className="size-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <CreateCenterModal open={openCreate} onClose={() => setOpenCreate(false)} />
      </div>
      </div>{/* end hidden md:block */}

    </AppShell>
  );
}
