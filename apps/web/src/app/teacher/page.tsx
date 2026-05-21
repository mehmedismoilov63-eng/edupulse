'use client';
import { useState } from 'react';
import { Coins, CheckCircle2, CheckSquare, Layers, Clock, ArrowRight, CalendarDays, AlertTriangle, QrCode, Check } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatCard } from '@/components/shared/stat-card';
import { CoinPill } from '@/components/shared/coin-pill';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import { LevelBadge, levelFor } from '@/components/shared/level-badge';
import { StreakChip } from '@/components/shared/streak-chip';
import { useAuth } from '@/lib/auth-store';
import { groupsApi, studentsApi, tasksApi, dashboardApi, coinsApi, scheduleApi, type GroupListItem, type StudentListItem } from '@/lib/api';
import Link from 'next/link';
import { MobileHeaderControls } from '@/components/layout/mobile-header-controls';

interface RecentTx {
  id: string;
  studentName: string;
  note: string | null;
  amount: number;
  createdAt: string;
}

interface ScheduleEntry {
  id: string;
  startTime: string;
  endTime: string;
  room: string | null;
  group: { name: string };
}

function relativeTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 60_000;
  if (diff < 1) return 'hozir';
  if (diff < 60) return `${Math.floor(diff)} min`;
  if (diff < 24 * 60) return `${Math.floor(diff / 60)} soat`;
  return `${Math.floor(diff / (24 * 60))} kun`;
}

/* ── Quick actions ───────────────────────────────────────────────────────── */
const QUICK_ACTIONS = [
  {
    icon: Coins,
    label: 'Coin berish',
    desc: "O'quvchiga rag'bat",
    href: '/teacher/coins',
    coin: true,
  },
  {
    icon: CheckCircle2,
    label: 'Davomat',
    desc: 'Bugungi guruh',
    href: '/teacher/attendance',
    coin: false,
  },
  {
    icon: CheckSquare,
    label: 'Vazifa berish',
    desc: 'Yangi kiritish',
    href: '/teacher/tasks',
    coin: false,
  },
  {
    icon: Layers,
    label: 'Guruhlarim',
    desc: "Batafsil ko'rish",
    href: '/teacher/groups',
    coin: false,
  },
];


/* ── Page ────────────────────────────────────────────────────────────────── */
export default function TeacherDashboard() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const today = new Intl.DateTimeFormat('uz-UZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  // ── Data queries ──
  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
  });

  const { data: dashData } = useQuery({
    queryKey: ['dashboard', 'today'],
    queryFn: () => dashboardApi.today(),
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => tasksApi.list(),
  });

  // Real bugungi jadval — backend dan
  const { data: schedule = [] } = useQuery<ScheduleEntry[]>({
    queryKey: ['schedule', 'today'],
    queryFn: async () => {
      const all = await scheduleApi.list() as ScheduleEntry[];
      // Bugungi kun ISO weekday: Mon=1..Sun=0
      const todayDow = new Date().getDay();
      return all.filter((s) => (s as ScheduleEntry & { dayOfWeek: number }).dayOfWeek === todayDow);
    },
  });

  // Real oxirgi berilgan coinlar — barcha tranzaksiyalar so'nggi N tasi
  const { data: txList = [] } = useQuery<RecentTx[]>({
    queryKey: ['coins', 'transactions'],
    queryFn: async () => {
      const list = await coinsApi.transactions() as Array<{ id: string; studentName: string; note: string | null; amount: number; createdAt: string }>;
      return list.filter((t) => t.amount > 0).slice(0, 5).map((t) => ({
        id: t.id, studentName: t.studentName, note: t.note,
        amount: t.amount, createdAt: t.createdAt,
      }));
    },
  });

  // First group for mobile active-class card
  const firstGroup: GroupListItem | undefined = groups[0];

  // Students of the first group — query only when we have a groupId
  const { data: studentsResult, isLoading: studentsLoading } = useQuery({
    queryKey: ['students', { groupId: firstGroup?.id }],
    queryFn: () => studentsApi.list({ groupId: firstGroup!.id }),
    enabled: !!firstGroup?.id,
  });
  const groupStudents: StudentListItem[] = studentsResult?.data ?? [];

  const pendingTasks = (tasks as Array<{ status: string }>).filter(
    (t) => t.status === 'PENDING',
  ).length;

  const myGroupsCount = groups.length;
  const totalStudentsInMyGroups = groups.reduce((sum, g) => sum + (g.studentsCount ?? 0), 0);
  const todayCoin = dashData?.todayCoinsGiven ?? 0;
  const todayAttendancePct = dashData?.todayAttendancePercent ?? 0;

  // Bugungi darslar oralig'i (boshlanish — tugash)
  const firstLesson = schedule[0];
  const lastLesson = schedule[schedule.length - 1];
  const scheduleRangeLabel = firstLesson && lastLesson
    ? `${firstLesson.startTime} — ${lastLesson.endTime}`
    : "Bugun dars yo'q";
  const scheduleMetaLabel = firstLesson
    ? `${firstLesson.startTime} dan boshlanadi`
    : "Bugun darslar yo'q";

  // ── Mobile selection state (empty by default — no mock pre-selection) ──
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  function toggleStudent(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const COIN_PER_STUDENT = 15;
  const selectedCount = selectedIds.size;
  const selectedNames = groupStudents
    .filter((s) => selectedIds.has(s.id))
    .map((s) => s.user.firstName)
    .join(', ');

  return (
    <AppShell>
      {/* ═══════════════════════════════════════════════════════════════
          MOBILE LAYOUT  — visible below md breakpoint
      ═══════════════════════════════════════════════════════════════ */}
      <div className="md:hidden relative">

        {/* ── 1. Full-bleed hero (no horizontal padding on wrapper) ── */}
        <div
          className="relative overflow-hidden w-full pt-6 pb-5"
          style={{
            background: 'linear-gradient(180deg, hsl(var(--primary-ink)) 0%, #0d6e54 100%)',
          }}
        >
          {/* Decorative ring */}
          <div
            className="pointer-events-none absolute"
            style={{
              right: -60,
              top: -40,
              width: 220,
              height: 220,
              borderRadius: '50%',
              border: '1px solid rgba(154,240,196,0.10)',
            }}
          />

          {/* Top row: avatar + label/name + QR icon */}
          <div className="relative flex items-center justify-between px-4">
            <div className="flex items-center gap-2.5">
              <UserAvatar
                name={user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() : '?'}
                size="sm"
              />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/55">
                  O&apos;qituvchi
                </div>
                <div className="text-[13px] font-semibold text-white leading-tight">
                  {user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() : ''}
                </div>
              </div>
            </div>
            <MobileHeaderControls tone="light" />
          </div>

          {/* ── 2. Active class card ── */}
          {groupsLoading ? (
            /* Skeleton class card */
            <div
              className="relative z-10 mx-4 mt-4 overflow-hidden rounded-xl animate-pulse"
              style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(154,240,196,0.15)', minHeight: 96 }}
            />
          ) : firstGroup ? (
            <div
              className="relative z-10 mx-4 mt-4 overflow-hidden rounded-xl"
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(154,240,196,0.20)' }}
            >
              {/* Card header section */}
              <div className="p-4 pb-3">
                {/* Top row */}
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-md px-2 py-1 text-[11px] font-bold"
                    style={{
                      background: 'rgba(34,216,137,0.20)',
                      color: 'hsl(var(--accent-bright))',
                    }}
                  >
                    {firstGroup.name.slice(0, 4)}
                  </span>
                  <span className="flex-1 text-[13px] font-semibold text-white">
                    {firstGroup.name}
                  </span>
                  <span
                    className="flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold"
                    style={{ background: 'rgba(34,197,94,0.20)', color: '#a7f3d0' }}
                  >
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-400" />
                    Faol
                  </span>
                </div>
                {/* Sub-row: student count */}
                <div className="mt-1 text-[11px] text-white/55">
                  {firstGroup.studentsCount} ta o&apos;quvchi
                </div>
              </div>

              {/* Action buttons */}
              <div
                className="grid grid-cols-2 gap-2 p-3"
                style={{ borderTop: '1px solid rgba(255,255,255,0.10)' }}
              >
                <button
                  type="button"
                  onClick={() => router.push('/teacher/attendance')}
                  className="flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/20"
                  style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Davomat
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/teacher/coins')}
                  className="flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/20"
                  style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <Coins className="h-3.5 w-3.5" />
                  Coin berish
                </button>
              </div>
            </div>
          ) : (
            /* No groups */
            <div
              className="relative z-10 mx-4 mt-4 overflow-hidden rounded-xl px-4 py-5 text-center"
              style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(154,240,196,0.15)' }}
            >
              <p className="text-[13px] text-white/60">Hozircha guruh biriktirilmagan</p>
            </div>
          )}
        </div>

        {/* ── 3. Section header ── */}
        <div className="mt-5 flex items-center justify-between px-4">
          <span className="text-[13px] font-semibold">
            {firstGroup
              ? `Bugungi o’quvchilar · ${firstGroup.name}`
              : "Bugungi o’quvchilar"}
          </span>
          {selectedCount > 0 && (
            <span className="font-mono text-[11px] text-primary">
              {selectedCount} tanlangan
            </span>
          )}
        </div>

        {/* ── 4. Student list ── */}
        <div className="mt-3 flex flex-col gap-2 px-4 pb-32">
          {(groupsLoading || studentsLoading) ? (
            /* Skeleton rows */
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex min-h-[52px] w-full animate-pulse items-center gap-3 rounded-xl border p-3"
                style={{ background: 'hsl(var(--surface))', borderColor: 'hsl(var(--border))' }}
              >
                <div className="h-9 w-9 shrink-0 rounded-full bg-border" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-28 rounded bg-border" />
                  <div className="h-2.5 w-16 rounded bg-border" />
                </div>
              </div>
            ))
          ) : !firstGroup || groupStudents.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-text-3">
              Hozircha o&apos;quvchilar yo&apos;q
            </div>
          ) : (
            groupStudents.map((student) => {
              const isSelected = selectedIds.has(student.id);
              const level = levelFor(student.coinBalance);
              const fullName = `${student.user.firstName} ${student.user.lastName}`;
              return (
                <button
                  key={student.id}
                  onClick={() => toggleStudent(student.id)}
                  className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors"
                  style={{
                    background: isSelected ? 'hsl(var(--primary-tint))' : 'hsl(var(--surface))',
                    borderColor: isSelected ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                    borderWidth: '1.5px',
                  }}
                >
                  {/* Avatar 36px */}
                  <UserAvatar name={fullName} size="sm" className="h-9 w-9 shrink-0" />

                  {/* Middle: name + badges */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-foreground">{fullName}</div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <LevelBadge level={level} size="sm" />
                      <StreakChip days={student.currentStreak} size="sm" />
                    </div>
                  </div>

                  {/* Checkbox */}
                  <div
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors"
                    style={{
                      background: isSelected ? 'hsl(var(--primary))' : 'transparent',
                      border: isSelected
                        ? '1.5px solid hsl(var(--primary))'
                        : '1.5px solid hsl(var(--border-strong))',
                    }}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* ── 5. FAB (fixed, shows only when 1+ selected) ── */}
        {selectedCount > 0 && (
          <div className="fixed bottom-20 left-4 right-4 z-30">
            <div
              className="flex items-center justify-between rounded-xl p-3.5 shadow-lg"
              style={{ background: 'hsl(var(--primary))' }}
            >
              <div className="flex-1 min-w-0 mr-3">
                <div className="truncate text-[13px] font-medium text-white">
                  {selectedCount} o&apos;quvchiga +{COIN_PER_STUDENT} coin · Jami{' '}
                  {selectedCount * COIN_PER_STUDENT} coin
                </div>
                <div className="truncate text-[11px] text-white/70">{selectedNames}</div>
              </div>
              <Link
                href="/teacher/coins"
                className="flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-2 text-[12.5px] font-semibold"
                style={{ color: 'hsl(var(--primary))' }}
              >
                Berish <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          DESKTOP LAYOUT  — hidden on mobile, visible md+
      ═══════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block">
      <div className="mx-auto max-w-6xl p-4 sm:p-5 lg:p-8">

        {/* ── Hero greeting ── */}
        <div
          className="relative mb-6 overflow-hidden rounded-2xl p-6 text-white"
          style={{
            background:
              'linear-gradient(135deg, hsl(var(--primary-ink)) 0%, #0a4a3b 60%, #0d6e54 100%)',
          }}
        >
          {/* Decorative rings */}
          <div
            className="pointer-events-none absolute"
            style={{
              right: -60,
              top: -80,
              width: 300,
              height: 300,
              borderRadius: '50%',
              border: '1px solid rgba(154,240,196,0.12)',
            }}
          />
          <div
            className="pointer-events-none absolute"
            style={{
              right: 80,
              bottom: -100,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(154,240,196,0.14) 0%, transparent 70%)',
            }}
          />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="ep-eyebrow mb-2 text-accent-bright">
                O'qituvchi · {today}
              </p>
              <h1 className="ep-display font-semibold leading-[1.05] text-white text-xl sm:text-[28px] lg:text-[32px]">
                Xush kelibsiz, {user?.firstName ?? "Aziza"}.
              </h1>
              <p className="mt-2 text-sm text-white/70">
                Bugungi darslar va o'quvchilaringiz ro'yxati pastda.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <Link href="/teacher/attendance">
                  <CheckCircle2 className="size-4" /> Davomat
                </Link>
              </Button>
              <Button
                size="sm"
                className="bg-white text-primary hover:bg-white/90"
                asChild
              >
                <Link href="/teacher/coins">
                  <Coins className="size-4" /> Coin berish
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* ── 4 StatCards ── */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Mening guruhlarim"
            value={myGroupsCount}
            meta={totalStudentsInMyGroups > 0 ? `${totalStudentsInMyGroups} o'quvchi` : 'O\'quvchi yo\'q'}
            icon={Layers}
          />
          <StatCard
            label="Bugungi darslar"
            value={schedule.length}
            meta={scheduleMetaLabel}
            icon={Clock}
          />
          <StatCard
            label="Bu hafta coin"
            value={todayCoin}
            icon={Coins}
          />
          <StatCard
            label="Tekshirilmagan vazifalar"
            value={pendingTasks}
            meta="tekshirishni kutmoqda"
            icon={CheckSquare}
          />
        </div>

        {/* ── Main 2-col grid ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">

          {/* ── Today's schedule ── */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" />
                <CardTitle>Bugungi jadval</CardTitle>
              </div>
              <CardDescription>
                {schedule.length === 0 ? 'Bugun darslar yo\'q' : `${schedule.length} ta dars · ${scheduleRangeLabel}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {schedule.length === 0 ? (
                <div className="p-8 text-center text-sm text-text-3">
                  <Clock className="mx-auto mb-2 size-8 opacity-40" aria-hidden="true" />
                  Bugun jadval bo'yicha darslar yo'q
                </div>
              ) : (
                <ul className="divide-y">
                  {schedule.map((l) => (
                    <li key={l.id} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-surface-2">
                      <div className="h-10 w-1 shrink-0 self-stretch rounded-full bg-primary" aria-hidden="true" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold tabular-nums">{l.startTime} — {l.endTime}</span>
                          {l.room && <Badge variant="neutral" size="sm">{l.room}</Badge>}
                        </div>
                        <div className="mt-0.5 text-sm font-medium">{l.group.name}</div>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/teacher/attendance">Boshlash</Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* ── Diqqat (Alerts / Quick Actions) ── */}
          <div className="flex flex-col gap-4">
            {/* Quick actions */}
            <Card>
              <CardHeader>
                <CardTitle>Tezkor amallar</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2 p-4 pt-0">
                {QUICK_ACTIONS.map((q) => (
                  <Link
                    key={q.label}
                    href={q.href}
                    className={`flex items-center gap-3 rounded-xl border p-3 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98] ${
                      q.coin ? 'border-coin/30 bg-coin-soft' : 'bg-surface hover:bg-surface-2'
                    }`}
                  >
                    <div
                      className={`flex size-9 items-center justify-center rounded-lg ${
                        q.coin
                          ? 'bg-coin text-coin-foreground'
                          : 'bg-primary-tint text-primary'
                      }`}
                    >
                      <q.icon className="size-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{q.label}</div>
                      <div className="text-[11px] text-text-3">{q.desc}</div>
                    </div>
                    <ArrowRight className="size-4 text-text-3" />
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Attendance pct alert card */}
            {todayAttendancePct < 75 && (
              <Card className="border-warning/30 bg-warning-soft">
                <CardContent className="flex items-start gap-3 p-4">
                  <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" />
                  <div>
                    <div className="text-sm font-semibold text-warning">
                      Davomat past
                    </div>
                    <div className="mt-0.5 text-xs text-warning/80">
                      Bugungi davomat {todayAttendancePct.toFixed(0)}% — o'rtacha darajadan past
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* ── Recent coins given ── */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Oxirgi bergan coinlar</CardTitle>
            <CardDescription>{txList.length > 0 ? 'So\'nggi 5 ta' : 'Hozircha yo\'q'}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {txList.length === 0 ? (
              <div className="p-8 text-center text-sm text-text-3">
                <Coins className="mx-auto mb-2 size-8 opacity-40" aria-hidden="true" />
                Hali coin berilmagan
              </div>
            ) : (
              <div className="overflow-x-auto">
              <ul className="divide-y min-w-[400px]">
                {txList.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2">
                    <UserAvatar name={t.studentName} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{t.studentName}</div>
                      {t.note && <div className="text-[11px] text-text-3 truncate">{t.note}</div>}
                    </div>
                    <CoinPill amount={t.amount} signed />
                    <span className="ml-2 shrink-0 text-[11px] text-text-3 whitespace-nowrap">{relativeTime(t.createdAt)}</span>
                  </li>
                ))}
              </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      </div>{/* end hidden md:block */}
    </AppShell>
  );
}
