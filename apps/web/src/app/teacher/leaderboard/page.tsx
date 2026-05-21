'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/ui/avatar';
import { CoinAmount } from '@/components/shared/coin-amount';
import { LevelBadge, levelFor } from '@/components/shared/level-badge';
import { StreakChip } from '@/components/shared/streak-chip';
import { Skeleton, SkeletonTable } from '@/components/ui/skeleton';
import { leaderboardApi, groupsApi } from '@/lib/api';
import type { LeaderboardEntry } from '@edupulse/shared';

/* ─── Types ────────────────────────────────────────── */
type Period = 'week' | 'month' | 'all';
type LeaderboardScope = 'all' | 'week' | 'month';

const PERIOD_MAP: Record<Period, LeaderboardScope> = {
  week:  'week',
  month: 'month',
  all:   'all',
};

const PODIUM_STYLES: Record<number, { heightClass: string; bg: string; ring: string; medal: string }> = {
  1: { heightClass: 'h-[220px] sm:h-[310px]', bg: 'linear-gradient(180deg, var(--gold-soft, #fbf2dc) 0%, var(--surface) 100%)', ring: '#c89018', medal: '🏆' },
  2: { heightClass: 'h-[190px] sm:h-[265px]', bg: 'linear-gradient(180deg, #f0f3f7 0%, var(--surface) 100%)',                  ring: '#94a3b8', medal: '🥈' },
  3: { heightClass: 'h-[175px] sm:h-[245px]', bg: 'linear-gradient(180deg, #fbeadc 0%, var(--surface) 100%)',                  ring: '#b87333', medal: '🥉' },
};

/* ─── Helpers ──────────────────────────────────────── */
function DeltaChip({ delta }: { delta?: number }) {
  if (delta === undefined || delta === 0) return <span className="font-mono text-[11px] text-text-3">—</span>;
  const up = delta > 0;
  return (
    <span className={`font-mono text-[11px] font-semibold ${up ? 'text-success' : 'text-destructive'}`}>
      {up ? `↑${delta}` : `↓${Math.abs(delta)}`}
    </span>
  );
}

/* ─── Podium card ──────────────────────────────────── */
function PodiumCard({ entry, place }: { entry: LeaderboardEntry; place: 1 | 2 | 3 }) {
  const styles = PODIUM_STYLES[place]!;
  const level = levelFor(entry.coins);

  return (
    <div
      className={`relative flex flex-col items-center justify-end gap-2 sm:gap-3 rounded-2xl border border-border p-3 sm:p-5 pt-8 sm:pt-10 text-center ${styles.heightClass}`}
      style={{ background: styles.bg }}
    >
      <span className="absolute -top-4 sm:-top-5 text-2xl sm:text-[32px] pointer-events-none">{styles.medal}</span>

      <div className="relative">
        <div className="rounded-full p-[2px]" style={{ background: styles.ring }}>
          <UserAvatar name={entry.fullName} src={entry.avatar} size={place === 1 ? 'lg' : 'md'} />
        </div>
        <span
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white border-2 border-white font-mono"
          style={{ background: styles.ring }}
        >
          {place}
        </span>
      </div>

      <div className="mt-1 sm:mt-2">
        <div className={`font-semibold leading-tight tracking-tight ${place === 1 ? 'text-[13px] sm:text-[15px]' : 'text-[11px] sm:text-[13px]'}`}>
          {entry.fullName}
        </div>
        <div className="hidden sm:block text-[11px] text-text-3 mt-0.5">{entry.levelName}</div>
      </div>

      <div className="hidden sm:flex flex-wrap items-center justify-center gap-1.5">
        <LevelBadge level={level} size="sm" />
        {entry.streak > 0 && <StreakChip days={entry.streak} size="sm" />}
      </div>

      <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-border bg-white px-2 sm:px-3 py-1 sm:py-1.5">
        <CoinAmount value={entry.coins} size={place === 1 ? 13 : 12} fontWeight={600} />
      </div>
    </div>
  );
}

/* ─── Main page ────────────────────────────────────── */
export default function TeacherLeaderboardPage() {
  const [period, setPeriod] = useState<Period>('month');

  const { data: myGroups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
  });
  const groupOptions = ['Barcha guruhlar', ...myGroups.map((g) => g.name)];
  const [activeGroup, setActiveGroup] = useState('Barcha guruhlar');

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['leaderboard', PERIOD_MAP[period]],
    queryFn: () => leaderboardApi.list(PERIOD_MAP[period]),
    refetchInterval: 30_000,
  });

  const sorted = [...entries].sort((a, b) => a.rank - b.rank);
  const top3 = sorted.slice(0, 3) as LeaderboardEntry[];
  const rest = sorted.slice(3);

  const podiumOrder: [LeaderboardEntry | undefined, LeaderboardEntry | undefined, LeaderboardEntry | undefined] = [
    top3.find((e) => e.rank === 2),
    top3.find((e) => e.rank === 1),
    top3.find((e) => e.rank === 3),
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-6 space-y-5">
        <PageHeader
          title="Reyting"
          description="Guruhlar bo'yicha o'quvchilar reytingi"
        />

        {/* Period tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <TabsList>
              <TabsTrigger value="week">Haftalik</TabsTrigger>
              <TabsTrigger value="month">Oylik</TabsTrigger>
              <TabsTrigger value="all">Hamma vaqt</TabsTrigger>
            </TabsList>
          </Tabs>
          <span className="text-[12px] text-text-3">Yangilangan: 2 daq oldin</span>
        </div>

        {/* Group filter */}
        <div className="flex flex-wrap items-center gap-2">
          {groupOptions.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setActiveGroup(g)}
              className="cursor-pointer border-none bg-transparent p-0"
            >
              <Badge
                variant={activeGroup === g ? 'dark' : 'outline'}
                size="lg"
                className="cursor-pointer select-none"
              >
                {g}
              </Badge>
            </button>
          ))}
        </div>

        {/* Podium */}
        {isLoading ? (
          <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end pt-6">
            {[190, 220, 175].map((h, i) => (
              <Skeleton key={i} style={{ height: h }} className="rounded-2xl" />
            ))}
          </div>
        ) : top3.length > 0 ? (
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-4 pt-6 mb-2">
            {[0, 1, 2].map((idx) => {
              const entry = podiumOrder[idx];
              const place = idx === 0 ? 2 : idx === 1 ? 1 : 3;
              if (!entry) {
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-center rounded-2xl border border-border p-5 text-text-3 text-sm ${PODIUM_STYLES[place]?.heightClass ?? 'h-[175px]'}`}
                    style={{ background: 'var(--surface-2)' }}
                  >
                    —
                  </div>
                );
              }
              return <PodiumCard key={entry.studentId} entry={entry} place={place as 1 | 2 | 3} />;
            })}
          </div>
        ) : null}

        {/* Ranking table */}
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
          <div
            className="grid min-w-[600px] items-center gap-3 px-5 py-3.5 border-b border-border"
            style={{ gridTemplateColumns: '40px 1fr 140px 90px 70px 80px' }}
          >
            {['#', "O'quvchi", 'Guruh', 'Sath', 'Streak', 'Coin'].map((h) => (
              <div key={h} className="text-[11px] font-semibold uppercase tracking-widest text-text-3 last:text-right">
                {h}
              </div>
            ))}
          </div>

          {isLoading ? (
            <SkeletonTable rows={6} cols={6} />
          ) : rest.length === 0 && top3.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-3">Hozircha ma&apos;lumot yo&apos;q</div>
          ) : rest.length === 0 ? (
            <div className="py-6 text-center text-sm text-text-3">Qo&apos;shimcha o&apos;quvchilar yo&apos;q</div>
          ) : (
            <ul>
              {rest.map((e) => {
                const level = levelFor(e.coins);
                return (
                  <li
                    key={e.studentId}
                    className="grid min-w-[600px] items-center gap-3 px-5 py-3 border-b border-border last:border-0 hover:bg-surface-2 transition-colors"
                    style={{ gridTemplateColumns: '40px 1fr 140px 90px 70px 80px' }}
                  >
                    <span className="text-[13px] font-semibold text-text-3 font-mono">{e.rank}</span>

                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar name={e.fullName} src={e.avatar} size="sm" />
                      <div className="min-w-0">
                        <span className="text-[13px] font-medium truncate block">{e.fullName}</span>
                        <div className="flex items-center gap-1 text-[11px] text-text-3">
                          <DeltaChip delta={e.delta} />
                          <span>o&apos;tgan haftaga</span>
                        </div>
                      </div>
                    </div>

                    <span className="text-[12.5px] text-text-2 truncate">{e.levelName}</span>
                    <span><LevelBadge level={level} size="sm" /></span>
                    <span className="text-right font-mono text-[12.5px] text-text-2">
                      {e.streak > 0 ? `🔥 ${e.streak}` : '—'}
                    </span>
                    <span className="text-right font-mono text-[13.5px] font-semibold">
                      {e.coins.toLocaleString().replace(/,/g, ' ')}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
