'use client';
import { useQuery } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users, CheckSquare, Flame, Award,
  Clock, Sparkles, ShoppingBag, Loader2, ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Metric, Chronicle, LevelMedal, Hallmark } from '@/components/design';
import { DEFAULT_LEVELS } from '@edupulse/shared';
import { portfolioApi, coinsApi, gamificationApi, tasksApi, apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { timeAgoUz } from '@/lib/utils';

interface BadgeItem {
  id: string;
  name: string;
  icon: string;
  description?: string | null;
  isEarned?: boolean;
}
interface ChallengeItem {
  id: string;
  name: string;
  description?: string | null;
  progress?: number;
  coinReward: number;
  daysLeft?: number;
  endDate?: string;
}
interface CoinTx {
  id: string;
  amount: number;
  type: string;
  note: string | null;
  balanceAfter: number;
  createdAt: string;
  actorName?: string;
}
interface ApiTask {
  id: string;
  title: string;
  description: string | null;
  coinReward: number;
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'OVERDUE';
  deadline: string | null;
}

const TX_TYPE_LABEL: Record<string, string> = {
  MANUAL_GIVE: "O'qituvchidan",
  TASK_REWARD: 'Vazifa mukofoti',
  STREAK_BONUS: 'Streak bonusi',
  CHALLENGE_REWARD: 'Challenge sovrini',
  STORE_PURCHASE: "Do'kondan xarid",
  ADMIN_ADJUSTMENT: "Admin tuzatishi",
};

export default function StudentDashboard() {
  const user = useAuth((s) => s.user);
  const qc = useQueryClient();

  const { data: portfolio, isLoading: profileLoading } = useQuery({
    queryKey: ['portfolio', 'me'],
    queryFn: () => portfolioApi.me(),
    enabled: !!user,
  });

  const { data: transactions = [], isLoading: txLoading } = useQuery({
    queryKey: ['coins', 'my'],
    queryFn: () => coinsApi.myTransactions() as Promise<CoinTx[]>,
    enabled: !!user,
  });

  const { data: badges = [] } = useQuery({
    queryKey: ['gamification', 'badges'],
    queryFn: () => gamificationApi.badges() as Promise<BadgeItem[]>,
    enabled: !!user,
  });

  const { data: challenges = [] } = useQuery({
    queryKey: ['gamification', 'challenges'],
    queryFn: () => gamificationApi.challenges() as Promise<ChallengeItem[]>,
    enabled: !!user,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks', 'my'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ApiTask[] }>('/tasks/my');
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });

  const submitTask = useMutation({
    mutationFn: (taskId: string) => tasksApi.submit(taskId),
    onSuccess: () => {
      toast.success("Vazifa o'qituvchiga topshirildi");
      void qc.invalidateQueries({ queryKey: ['tasks', 'my'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const fullName = portfolio?.student.fullName ?? (user ? `${user.firstName} ${user.lastName}` : '');
  const firstName = fullName.split(' ')[0] ?? '';
  const lastName = fullName.split(' ').slice(1).join(' ');
  const centerName = portfolio?.student.centerName ?? '';
  const balance = portfolio?.stats.coinBalance ?? 0;
  const totalEarned = portfolio?.stats.totalCoinsEarned ?? 0;
  const streak = portfolio?.stats.currentStreak ?? 0;
  const longestStreak = portfolio?.stats.longestStreak ?? 0;
  const attendanceRate = portfolio?.stats.attendanceRate ?? 0;
  const tasksApproved = portfolio?.stats.tasksApproved ?? 0;
  const rank = portfolio?.stats.rank ?? 0;

  const currentLevelName = portfolio?.level.current.name ?? 'Bronze';
  const shieldLevel = DEFAULT_LEVELS.find((l) => l.name === currentLevelName) ?? DEFAULT_LEVELS[0];
  const currentLevelIdx = DEFAULT_LEVELS.findIndex((l) => l.name === currentLevelName);
  const nextLevel = currentLevelIdx >= 0 && currentLevelIdx < DEFAULT_LEVELS.length - 1
    ? DEFAULT_LEVELS[currentLevelIdx + 1]
    : null;
  const levelPct = nextLevel
    ? Math.min(100, Math.round(((totalEarned - shieldLevel.minCoins) / (nextLevel.minCoins - shieldLevel.minCoins)) * 100))
    : 100;
  const remaining = nextLevel ? nextLevel.minCoins - totalEarned : 0;

  const earnedBadges = badges.filter((b) => b.isEarned);
  const activeTasks = tasks.filter((t) => t.status === 'PENDING');
  const activeChallenges = challenges.slice(0, 2);

  function txTone(type: string): 'gold' | 'success' | 'danger' | 'ink' {
    switch (type) {
      case 'TASK_REWARD':
      case 'CHALLENGE_REWARD': return 'gold';
      case 'STREAK_BONUS':     return 'success';
      case 'STORE_PURCHASE':   return 'ink';
      case 'ADMIN_ADJUSTMENT': return 'danger';
      case 'MANUAL_GIVE':      return 'gold';
      default:                 return 'ink';
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">

        {/* ═════ HERO ═════ */}
        <section className="relative overflow-hidden rounded-xl ep-hero-gradient text-white">
          {/* Decorative pulse rings */}
          <span className="pointer-events-none absolute -right-16 -top-16 h-[260px] w-[260px] rounded-full border border-white/8" />
          <span className="pointer-events-none absolute -right-4 top-8 h-[180px] w-[180px] rounded-full border border-white/6" />
          <span className="pointer-events-none absolute right-6 -bottom-20 h-[160px] w-[160px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(154,240,196,0.18) 0%, transparent 70%)' }} />

          <div className="relative p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              {/* LEFT — identity + balance */}
              <div className="min-w-0 flex-1">
                <div className="ep-eyebrow text-accent-bright text-[10px]">
                  {centerName || 'EduPulse'}
                </div>
                {profileLoading ? (
                  <Skeleton className="mt-1.5 h-7 w-48 bg-white/20" />
                ) : (
                  <h2 className="mt-1 truncate text-[22px] sm:text-[26px] font-semibold leading-tight">
                    {firstName} <span className="font-light italic opacity-90">{lastName}</span>
                  </h2>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold backdrop-blur">
                    {currentLevelName}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold backdrop-blur">
                    🔥 {streak} kun
                  </span>
                  {rank > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold backdrop-blur">
                      #{rank}
                    </span>
                  )}
                </div>

                {/* Balance — inline below name */}
                <div className="mt-3 flex items-baseline gap-2">
                  {profileLoading ? (
                    <Skeleton className="h-9 w-24 bg-white/20" />
                  ) : (
                    <>
                      <span className="font-mono text-[32px] sm:text-[36px] font-semibold leading-none tabular-nums">
                        {balance}
                      </span>
                      <span className="text-xs text-white/70">coin</span>
                    </>
                  )}
                  <span className="ml-2 text-[11px] text-white/55">
                    jami: <span className="font-mono tabular-nums">{totalEarned.toLocaleString().replace(/,/g, ' ')}</span>
                  </span>
                </div>
              </div>

              {/* RIGHT — shield (responsive) */}
              <div className="hidden sm:block shrink-0">
                <LevelMedal level={shieldLevel.level} size={80} />
              </div>
            </div>

            {/* Level progress — bottom row */}
            {nextLevel && (
              <div className="mt-4">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/65">
                  <span className="font-mono tabular-nums">{totalEarned} coin</span>
                  <span className="font-semibold">→ {nextLevel.name} · {remaining} qoldi</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${levelPct}%`,
                      background: 'linear-gradient(90deg, #9af0c4 0%, #fff 100%)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

        </section>

        {/* ═════ KPI METRICS ═════ */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card className="p-5">
            <Metric
              label="Davomat (30 kun)"
              value={attendanceRate}
              unit="%"
              icon={Users}
              caption="Oxirgi 30 kun"
            />
          </Card>
          <Card className="p-5">
            <Metric
              label="Vazifalar"
              value={tasksApproved}
              icon={CheckSquare}
              caption={`${activeTasks.length} ta faol`}
            />
          </Card>
          <Card className="p-5">
            <Metric
              label="Streak"
              value={streak}
              unit="kun"
              icon={Flame}
              caption={streak === longestStreak ? '⚡ joriy rekord!' : `Eng uzun: ${longestStreak}`}
            />
          </Card>
          <Card className="p-5">
            <Metric
              label="Yutuqlar"
              value={`${earnedBadges.length}/${badges.length}`}
              icon={Award}
              caption={badges.length > 0 ? `${Math.round((earnedBadges.length / badges.length) * 100)}% to'liq` : "Yutuq yo'q"}
              emphasis="foil"
            />
          </Card>
        </div>

        {/* ═════ COIN CHRONICLE + ACTIVE TASKS ═════ */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">

          {/* Coin tarixi — Chronicle */}
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="ep-eyebrow text-text-3">Tarix</div>
                <div className="text-[15px] font-semibold">Coin harakati</div>
              </div>
              <Link href="/me/transactions" className="text-xs font-medium text-primary hover:underline">
                Hammasi →
              </Link>
            </div>

            {txLoading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-md" />
                    <Skeleton className="h-3 flex-1" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <Hallmark size={42}>○</Hallmark>
                <div className="text-sm text-text-3">Hozircha tranzaksiya yo&apos;q</div>
                <div className="text-[11px] text-text-3/70">
                  Birinchi coin'ingiz bu yerda paydo bo&apos;ladi
                </div>
              </div>
            ) : (
              <Chronicle.Container>
                {transactions.slice(0, 6).map((t) => {
                  const label = t.note ?? TX_TYPE_LABEL[t.type] ?? t.type;
                  const dateLabel = new Date(t.createdAt).toLocaleDateString('uz-UZ', {
                    day: 'numeric',
                    month: 'short',
                  });
                  return (
                    <Chronicle.Entry
                      key={t.id}
                      date={dateLabel}
                      title={
                        <span className="flex items-center justify-between gap-2 w-full">
                          <span className="truncate">{label}</span>
                          <span
                            className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                              t.amount > 0 ? 'text-success' : 'text-destructive'
                            }`}
                          >
                            {t.amount > 0 ? '+' : '−'}{Math.abs(t.amount)}
                          </span>
                        </span>
                      }
                      tone={txTone(t.type)}
                    >
                      <span className="text-[11.5px] text-text-3">
                        {t.actorName ? `${t.actorName} · ` : ''}
                        {timeAgoUz(t.createdAt)}
                        {' · balans: '}
                        <span className="font-mono tabular-nums">{t.balanceAfter}</span>
                      </span>
                    </Chronicle.Entry>
                  );
                })}
              </Chronicle.Container>
            )}
          </Card>

          {/* Active tasks + challenges */}
          <div className="space-y-5">
            <Card className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="ep-eyebrow text-text-3">Faol</div>
                  <div className="text-[15px] font-semibold">Vazifalar</div>
                </div>
                {activeTasks.length > 0 && (
                  <Badge variant="warning" size="sm">{activeTasks.length} ta</Badge>
                )}
              </div>

              {activeTasks.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                  <CheckSquare className="size-8 text-text-3/40" />
                  <div className="text-sm text-text-3">Faol vazifa yo&apos;q</div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeTasks.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-border bg-surface-2/40 p-3 transition-colors hover:bg-surface-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-semibold truncate">{t.title}</div>
                          {t.deadline && (
                            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-text-3">
                              <Clock className="size-2.5" />
                              <span className="font-mono">
                                {new Date(t.deadline).toLocaleDateString('uz-UZ')}
                              </span>
                            </div>
                          )}
                        </div>
                        <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold">
                          +{t.coinReward}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="coin"
                        className="mt-2 h-7 w-full text-[11.5px]"
                        disabled={submitTask.isPending && submitTask.variables === t.id}
                        onClick={() => submitTask.mutate(t.id)}
                      >
                        {submitTask.isPending && submitTask.variables === t.id ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Sparkles className="size-3" />
                        )}
                        Bajardim
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {tasks.length > 3 && (
                <Link
                  href="/me/tasks"
                  className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Barcha vazifalar <ArrowRight className="size-3" />
                </Link>
              )}
            </Card>

            {/* Active challenges */}
            {activeChallenges.length > 0 && (
              <Card className="p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="ep-eyebrow text-text-3">Musobaqa</div>
                    <div className="text-[15px] font-semibold">Challenge</div>
                  </div>
                </div>
                <div className="space-y-3">
                  {activeChallenges.map((ch) => {
                    const end = ch.endDate ? new Date(ch.endDate) : null;
                    const daysLeft = end
                      ? Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86400000))
                      : (ch.daysLeft ?? 0);
                    return (
                      <div key={ch.id} className="rounded-lg bg-gold-soft border border-foil-300/40 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold truncate">{ch.name}</div>
                            <div className="mt-0.5 text-[11px] text-text-2">
                              {daysLeft} kun qoldi · +{ch.coinReward} coin
                            </div>
                          </div>
                        </div>
                        <Progress
                          value={ch.progress ?? 0}
                          tone="gold"
                          className="mt-2 h-1.5"
                        />
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* ═════ BADGES ═════ */}
        {badges.length > 0 && (
          <Card className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <div className="ep-eyebrow text-text-3">To&apos;plam</div>
                <div className="text-[15px] font-semibold">
                  Yutuqlarim
                  <span className="ml-2 text-text-3 text-sm font-normal">
                    {earnedBadges.length} / {badges.length}
                  </span>
                </div>
              </div>
              <Link href="/me/achievements" className="text-xs font-medium text-primary hover:underline">
                Hammasi →
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
              {badges.slice(0, 8).map((b) => (
                <div
                  key={b.id}
                  title={b.name}
                  className={`relative flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition-all hover:scale-[1.03] ${
                    b.isEarned
                      ? 'border-success/30 bg-success/[0.04]'
                      : 'border-border bg-surface-2/30 opacity-65'
                  }`}
                >
                  {b.isEarned && (
                    <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-success text-[8px] text-white">
                      ✓
                    </span>
                  )}
                  <span className="text-3xl leading-none">{b.icon}</span>
                  <span className="text-[10px] font-medium leading-tight line-clamp-2">{b.name}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* ═════ STORE PREVIEW ═════ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/me/store"
            className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/30 hover:shadow-sm"
          >
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold">
              <ShoppingBag className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold">Do&apos;kon</div>
              <div className="mt-0.5 text-[11.5px] text-text-3">
                Coinlaringizni mahsulotlarga almashtiring
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-text-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/me/leaderboard"
            className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/30 hover:shadow-sm"
          >
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
              <Award className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold">Reyting</div>
              <div className="mt-0.5 text-[11.5px] text-text-3">
                {rank > 0 ? `Markaz reytingida #${rank}-o'rindasiz` : 'Markaz reytingidagi joyingiz'}
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-text-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
