'use client';
import { Sparkles, AlertCircle } from 'lucide-react';
import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import { CoinAmount } from '@/components/shared/coin-amount';
import { LevelBadge, levelFor } from '@/components/shared/level-badge';
import { LevelShield } from '@/components/shared/level-shield';
import { StreakChip } from '@/components/shared/streak-chip';
import { Progress } from '@/components/ui/progress';
import { DEFAULT_LEVELS } from '@edupulse/shared';
import { portfolioApi } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function PublicPortfolio({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const { data: portfolio, isLoading, isError } = useQuery({
    queryKey: ['portfolio', slug],
    queryFn: () => portfolioApi.bySlug(slug),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (isError || !portfolio) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-surface px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-lg">🎓</span>
            <span>EduPulse</span>
          </div>
        </header>
        <main className="mx-auto max-w-md px-6 py-20 text-center">
          <AlertCircle className="mx-auto size-12 text-text-3" />
          <h1 className="mt-4 text-xl font-semibold">Portfolio topilmadi</h1>
          <p className="mt-2 text-sm text-text-3">
            Bu link bilan portfolio mavjud emas yoki maxfiy holatga o&apos;tkazilgan.
          </p>
        </main>
      </div>
    );
  }

  const student = portfolio.student;
  const stats = portfolio.stats;
  const level = portfolio.level;
  const badges = portfolio.badges ?? [];
  const earnedBadges = badges.filter((b) => b.isEarned ?? true); // public — barchasi olingan

  // Server qaytaradigan maydonlar:
  //   stats.totalCoinsEarned, currentStreak, longestStreak, attendanceRate, tasksApproved
  const totalCoins = stats.totalCoinsEarned ?? 0;
  const attendanceRate = stats.attendanceRate ?? 0;
  const tasksApproved = stats.tasksApproved ?? 0;
  const currentStreak = stats.currentStreak ?? 0;
  const longestStreak = stats.longestStreak ?? 0;

  const levelBadgeData = levelFor(totalCoins);
  const shieldLevel = DEFAULT_LEVELS.find((l) => l.name === level.current.name) ?? DEFAULT_LEVELS[0];

  const subtitleParts = [student.centerName, ...student.groups].filter(
    (v, i, arr) => v && arr.indexOf(v) === i,
  );
  const subtitle = subtitleParts.join(' · ');

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-lg">🎓</span>
            <span>EduPulse</span>
          </div>
          <Badge variant="neutral" size="sm">Public Portfolio</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Hero card */}
        <div className="ep-hero-gradient relative overflow-hidden rounded-xl p-4 text-white sm:p-6 lg:p-8 mb-4 sm:mb-6">
          <span className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-white/8 sm:h-56 sm:w-56" />
          <span className="pointer-events-none absolute right-0 -bottom-16 h-32 w-32 rounded-full sm:h-40 sm:w-40"
            style={{ background: 'radial-gradient(circle, rgba(154,240,196,0.16) 0%, transparent 70%)' }} />

          {/* Identity row */}
          <div className="relative z-10 flex items-center gap-3 sm:gap-4">
            <div className="shrink-0 rounded-full p-[2px]" style={{ background: 'rgba(255,255,255,0.3)' }}>
              <UserAvatar name={student.fullName} size="lg" />
            </div>
            <div className="min-w-0 flex-1">
              <Badge className="mb-1.5 border-white/20 bg-white/15 text-[10px] text-white">
                Tasdiqlangan
              </Badge>
              <h1 className="truncate text-[20px] font-semibold leading-tight sm:text-[26px] lg:text-[30px]">
                {student.fullName}
              </h1>
              {subtitle && (
                <div className="mt-0.5 truncate text-[11px] opacity-75 sm:text-[13px]">
                  {subtitle}
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <LevelBadge level={levelBadgeData} size="sm" />
                <StreakChip days={currentStreak} size="sm" />
              </div>
            </div>
          </div>

          {/* Shield + balance row */}
          <div className="relative z-10 mt-4 flex items-center justify-between gap-3 rounded-lg bg-white/10 px-3 py-2.5 backdrop-blur sm:mt-5 sm:px-4 sm:py-3">
            <div className="flex items-center gap-2.5">
              <LevelShield
                bodyColor={shieldLevel.bodyColor}
                frameColor={shieldLevel.frameColor}
                accentColor={shieldLevel.accentColor}
                size={48}
              />
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider opacity-65">
                  Jami coin
                </div>
                <CoinAmount value={totalCoins} size={22} fontWeight={700} color="#fff" />
              </div>
            </div>
            <div className="hidden text-right text-[11px] opacity-65 sm:block">
              <div>Daraja</div>
              <div className="font-semibold text-white">{level.current.name}</div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 sm:mb-6">
          {[
            { label: 'Jami coin', value: totalCoins.toLocaleString(), colorClass: 'text-gold' },
            { label: 'Davomat', value: `${attendanceRate}%`, colorClass: 'text-success' },
            { label: 'Vazifa', value: tasksApproved.toString(), colorClass: '' },
            { label: 'Eng uzun seriya', value: `${longestStreak}`, suffix: 'kun', colorClass: 'text-warning' },
          ].map((s) => (
            <Card key={s.label} className="p-3 text-center sm:p-4">
              <div className="text-[9.5px] font-semibold uppercase tracking-wider text-text-3 sm:text-[10px]">
                {s.label}
              </div>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className={cn('text-[20px] font-semibold tabular-nums sm:text-2xl', s.colorClass || 'text-text')}>
                  {s.value}
                </span>
                {s.suffix && (
                  <span className="text-[10px] text-text-3">{s.suffix}</span>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Yutuqlar */}
        {badges.length > 0 && (
          <Card className="mb-4 p-4 sm:mb-6 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="text-[14px] font-semibold sm:text-base">Yutuqlar</div>
              <Badge variant="gold" size="sm" className="shrink-0">
                {earnedBadges.length} nishon
              </Badge>
            </div>

            <div className="mb-4">
              <Progress
                value={Math.min(100, (earnedBadges.length / Math.max(badges.length, 1)) * 100)}
                tone="gold"
                className="h-1"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
              {badges.map((b) => (
                <div
                  key={b.id}
                  title={b.name}
                  className="relative flex flex-col items-center rounded-lg border border-success/30 bg-success/[0.04] p-2.5 text-center sm:p-3"
                >
                  <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-success text-[8px] text-white">
                    ✓
                  </span>
                  <div className="text-2xl leading-none sm:text-3xl">{b.icon}</div>
                  <div className="mt-1.5 text-[10.5px] font-semibold leading-tight line-clamp-2 sm:text-xs">
                    {b.name}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-center gap-2 py-4 text-xs text-text-3">
          <Sparkles className="size-3.5 text-accent" />
          <span>EduPulse platformasida yaratilgan</span>
          <span className="hidden sm:inline">·</span>
          <a
            href="https://edupulse.uz"
            className="font-medium text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            edupulse.uz
          </a>
        </div>
      </main>
    </div>
  );
}
