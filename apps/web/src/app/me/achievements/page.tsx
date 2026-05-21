'use client';
import { useState } from 'react';
import { Trophy, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_LEVELS } from '@edupulse/shared';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { LevelBadge, levelFor, nextLevel } from '@/components/shared/level-badge';
import { LevelShield } from '@/components/shared/level-shield';
import { StreakChip } from '@/components/shared/streak-chip';
import { gamificationApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { cn } from '@/lib/utils';

type BadgeTab = 'earned' | 'all' | 'locked';

interface BadgeItem {
  id: string;
  name: string;
  icon: string;
  description?: string | null;
  conditionType?: string;
  conditionValue?: number;
  isEarned?: boolean;
}
interface ChallengeItem { id: string; name: string; description: string | null; progress: number; coinReward: number; daysLeft: number }
interface ProfileResp {
  totalCoins?: number;
  coinBalance?: number;
  totalCoinsEarned?: number;
  currentStreak?: number;
  tasksApproved?: number;
}

function badgeProgress(
  b: BadgeItem,
  ctx: { totalCoins: number; streak: number; tasksApproved: number },
): { value: number; current: number; target: number; unit: string } | null {
  if (!b.conditionType || !b.conditionValue) return null;
  switch (b.conditionType) {
    case 'TOTAL_COINS':
      return { value: Math.min(100, (ctx.totalCoins / b.conditionValue) * 100), current: ctx.totalCoins, target: b.conditionValue, unit: 'coin' };
    case 'STREAK':
      return { value: Math.min(100, (ctx.streak / b.conditionValue) * 100), current: ctx.streak, target: b.conditionValue, unit: 'kun' };
    case 'TASKS_DONE':
      return { value: Math.min(100, (ctx.tasksApproved / b.conditionValue) * 100), current: ctx.tasksApproved, target: b.conditionValue, unit: 'vazifa' };
    default:
      return null; // PERFECT_MONTH, TOP_3_WEEK, etc. — derived elsewhere
  }
}

export default function MyAchievements() {
  const user = useAuth((s) => s.user);
  const [levelsOpen, setLevelsOpen] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['gamification', 'my'],
    queryFn: () => gamificationApi.myProfile() as Promise<ProfileResp>,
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

  const totalCoins = profile?.totalCoinsEarned ?? profile?.totalCoins ?? profile?.coinBalance ?? 0;
  const streak = profile?.currentStreak ?? 0;
  const tasksApproved = profile?.tasksApproved ?? 0;
  const level = levelFor(totalCoins);
  const next = nextLevel(totalCoins);
  const coinsToNext = next ? next.min - totalCoins : 0;
  const progress = next ? ((totalCoins - level.min) / (next.min - level.min)) * 100 : 100;

  // DEFAULT_LEVELS dan joriy darajaga mos shieldni topish
  const shieldLevel = DEFAULT_LEVELS.find((l) => l.name === level.name) ?? DEFAULT_LEVELS[0];

  const [tab, setTab] = useState<BadgeTab>('all');
  const earnedBadges = badges.filter((b) => b.isEarned);
  const lockedBadges = badges.filter((b) => !b.isEarned);
  const visibleBadges = tab === 'earned' ? earnedBadges : tab === 'locked' ? lockedBadges : badges;

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-7">
        <PageHeader title="Yutuqlarim" description="Levellar, badge'lar va challenge'lar" />

        {/* Level hero card — bosilganda barcha levellar dialog'i ochiladi */}
        <button
          type="button"
          onClick={() => setLevelsOpen(true)}
          className="ep-hero-gradient relative w-full overflow-hidden rounded-2xl p-8 text-left text-white transition-transform hover:scale-[1.005] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <div className="relative z-10 grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-widest opacity-70 mb-3">
                Joriy level
              </div>
              <div className="flex items-center gap-4">
                {/* Shield ikon — medal o'rniga */}
                <LevelShield
                  bodyColor={shieldLevel.bodyColor}
                  frameColor={shieldLevel.frameColor}
                  accentColor={shieldLevel.accentColor}
                  size={88}
                />
                <div>
                  <LevelBadge level={level} size="lg" />
                  <div className="mt-1 text-sm opacity-80 tabular-nums">
                    {totalCoins.toLocaleString()} coin
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-wider opacity-60">
                    Bosib barcha levellarni ko&apos;rish →
                  </div>
                </div>
              </div>
              {next && (
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs opacity-85">
                    <span className="font-mono tabular-nums">{totalCoins} / {next.min} coin</span>
                    <span className="font-semibold">
                      Keyingi: {next.name} — {coinsToNext} coin qoldi
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="progress-shimmer h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-2xl bg-white/15 px-6 py-5 text-center backdrop-blur border border-white/20">
              <div className="text-4xl">🔥</div>
              <div className="mt-1 text-3xl font-bold tabular-nums">{streak}</div>
              <div className="text-[10px] font-semibold uppercase tracking-widest opacity-80">kun seriya</div>
              <div className="mt-2">
                <StreakChip days={streak} size="sm" />
              </div>
            </div>
          </div>
        </button>

        {/* Active challenges */}
        {challenges.length > 0 && (
          <>
            <h2 className="mt-8 mb-3 text-base font-semibold">Faol challenge&apos;lar</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {challenges.map((ch) => (
                <Card key={ch.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning">
                      <Trophy className="size-4" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{ch.name}</div>
                      <div className="text-xs text-text-3">{ch.daysLeft} kun qoldi</div>
                    </div>
                    {ch.coinReward > 0 && (
                      <div className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">
                        🪙 +{ch.coinReward}
                      </div>
                    )}
                  </div>
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-[11px] text-text-3">
                      <span>Bajarildi: {ch.progress}%</span>
                    </div>
                    <Progress
                      className="h-2"
                      value={ch.progress}
                      indicatorClassName="bg-gradient-to-r from-coin to-accent"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Badge progress summary — ochiq, progress % bilan */}
        {badges.length > 0 && (
          <>
            <div className="mt-8 mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">
                Badge&apos;lar{' '}
                <span className="text-sm font-normal text-text-3">
                  ({earnedBadges.length} / {badges.length})
                </span>
              </h2>
              <div className="flex items-center gap-2 text-xs text-text-3">
                <Progress
                  value={(earnedBadges.length / badges.length) * 100}
                  tone="gold"
                  className="h-1.5 w-24"
                />
                <span>{earnedBadges.length} ta olingan</span>
              </div>
            </div>

            <Tabs value={tab} onValueChange={(v) => setTab(v as BadgeTab)}>
              <TabsList className="mb-4">
                <TabsTrigger value="all">Hammasi</TabsTrigger>
                <TabsTrigger value="earned">
                  Olingan
                  <Badge variant="success" size="sm" className="ml-1.5">{earnedBadges.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="locked">
                  Qolgan
                  <Badge variant="neutral" size="sm" className="ml-1.5">{lockedBadges.length}</Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value={tab}>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {visibleBadges.map((b) => {
                    const pg = badgeProgress(b, { totalCoins, streak, tasksApproved });
                    return (
                      <Card
                        key={b.id}
                        title={b.name}
                        className={cn(
                          'relative flex flex-col items-center gap-2 p-4 text-center transition-all duration-200 hover:shadow-sm hover:scale-[1.02]',
                          b.isEarned && 'border-success/30 bg-success/[0.03]',
                        )}
                      >
                        {b.isEarned && (
                          <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-success text-[10px] text-white">
                            ✓
                          </span>
                        )}
                        <div className="text-4xl leading-none">{b.icon}</div>
                        <div className="text-sm font-semibold leading-tight">{b.name}</div>
                        {b.description && (
                          <div className="text-[11px] text-text-3 leading-snug line-clamp-2">
                            {b.description}
                          </div>
                        )}
                        {/* Progress block */}
                        {b.isEarned ? (
                          <Badge variant="success" size="sm" className="mt-auto">Olingan</Badge>
                        ) : pg ? (
                          <div className="mt-auto w-full">
                            <div className="mb-1 flex items-center justify-between text-[10px] tabular-nums text-text-3">
                              <span>{pg.current} / {pg.target} {pg.unit}</span>
                              <span className="font-semibold text-text-2">{Math.round(pg.value)}%</span>
                            </div>
                            <Progress value={pg.value} tone="gold" className="h-1.5" />
                          </div>
                        ) : (
                          <div className="mt-auto inline-flex items-center gap-1 text-[10px] text-text-3">
                            <Lock className="size-2.5" /> Maxsus shart
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}

        {badges.length === 0 && challenges.length === 0 && (
          <Card className="mt-8 p-12 text-center text-sm text-text-3">
            Hozircha yutuqlar yo&apos;q. Dars davomida coin yig&apos;ing — birinchi badge sizniki bo&apos;ladi.
          </Card>
        )}
      </div>

      {/* Barcha levellar — Dialog */}
      <Dialog open={levelsOpen} onOpenChange={setLevelsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Barcha levellar</DialogTitle>
            <DialogDescription>
              Coin yig&apos;ib darajangizni oshirib boring. Joriy level: <b>{level.name}</b>
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            {DEFAULT_LEVELS.map((l) => {
              const reached = totalCoins >= l.minCoins;
              const isCurrent = l.name === level.name;
              return (
                <Card
                  key={l.level}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 text-center transition-all',
                    isCurrent && 'border-primary ring-2 ring-primary/30',
                    !reached && !isCurrent && 'opacity-65',
                  )}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-text-3">
                    Daraja {l.level}
                  </div>
                  <LevelShield
                    bodyColor={l.bodyColor}
                    frameColor={l.frameColor}
                    accentColor={l.accentColor}
                    size={100}
                    label={l.name}
                    locked={!reached}
                  />
                  <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                    🪙 {l.minCoins.toLocaleString()}+
                  </div>
                  <div className="text-[11px] text-text-3">{l.description}</div>
                  {isCurrent && <Badge variant="success" size="sm">Joriy</Badge>}
                </Card>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
