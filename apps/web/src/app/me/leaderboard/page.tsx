'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/ui/avatar';
import { CoinAmount } from '@/components/shared/coin-amount';
import { LevelBadge, levelFor } from '@/components/shared/level-badge';
import { StreakChip } from '@/components/shared/streak-chip';
import { Skeleton, SkeletonTable } from '@/components/ui/skeleton';
import { leaderboardApi, groupsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import type { LeaderboardEntry } from '@edupulse/shared';
import { Trophy } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';

/* ─── Constants ─────────────────────────────────────────── */
type Period = 'week' | 'month' | 'all';
type LeaderboardScope = 'all' | 'week' | 'month';

const PERIOD_MAP: Record<Period, LeaderboardScope> = {
  week:  'week',
  month: 'month',
  all:   'all',
};

const ALL_GROUPS_LABEL = 'Barcha guruhlar';

const PODIUM_STYLES: Record<number, { height: string; bg: string; ring: string; medal: string }> = {
  1: { height: 'h-[330px]', bg: 'linear-gradient(180deg, var(--gold-soft, #fbf2dc) 0%, var(--surface) 100%)',  ring: '#c89018', medal: '🏆' },
  2: { height: 'h-[280px]', bg: 'linear-gradient(180deg, #f0f3f7 0%, var(--surface) 100%)',                   ring: '#94a3b8', medal: '🥈' },
  3: { height: 'h-[260px]', bg: 'linear-gradient(180deg, #fbeadc 0%, var(--surface) 100%)',                   ring: '#b87333', medal: '🥉' },
};

/* ─── Podium Card component ──────────────────────────────── */
interface PodiumCardProps {
  entry: LeaderboardEntry;
  place: 1 | 2 | 3;
}

function PodiumCard({ entry, place }: PodiumCardProps) {
  const styles = PODIUM_STYLES[place]!;
  const level = levelFor(entry.coins);

  return (
    <div
      className={`relative flex flex-col items-center justify-end gap-3 rounded-2xl border border-border p-5 pt-10 text-center ${styles.height}`}
      style={{ background: styles.bg }}
    >
      {/* Medal emoji floating above */}
      <span className="absolute -top-5 text-[34px] pointer-events-none">{styles.medal}</span>

      {/* Avatar with rank badge */}
      <div className="relative">
        <div
          className="rounded-full p-[2px]"
          style={{ background: styles.ring }}
        >
          <UserAvatar
            name={entry.fullName}
            src={entry.avatar}
            size={place === 1 ? 'xl' : 'lg'}
          />
        </div>
        <span
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white border-2 border-white font-mono"
          style={{ background: styles.ring }}
        >
          {place}
        </span>
      </div>

      {/* Name + group */}
      <div className="mt-2">
        <div className={`font-semibold leading-tight tracking-tight ${place === 1 ? 'text-[15px]' : 'text-[13px]'}`}>
          {entry.fullName}
        </div>
        <div className="text-[11px] text-text-3 mt-0.5">{entry.levelName}</div>
      </div>

      {/* Level + streak row */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <LevelBadge level={level} size="sm" />
        {entry.streak > 0 && <StreakChip days={entry.streak} size="sm" />}
      </div>

      {/* Coins chip */}
      <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5">
        <CoinAmount value={entry.coins} size={place === 1 ? 17 : 15} fontWeight={600} />
      </div>
    </div>
  );
}

/* ─── Delta indicator ────────────────────────────────────── */
function DeltaChip({ delta }: { delta?: number }) {
  if (delta === undefined || delta === 0) return <span className="text-text-3 font-mono text-[11px]">—</span>;
  const up = delta > 0;
  return (
    <span className={`font-mono text-[11px] font-semibold ${up ? 'text-success' : 'text-destructive'}`}>
      {up ? `↑${delta}` : `↓${Math.abs(delta)}`}
    </span>
  );
}

/* ─── Main page ──────────────────────────────────────────── */
export default function Leaderboard() {
  const user = useAuth((s) => s.user);
  const [period, setPeriod] = useState<Period>('month');
  const [activeGroup, setActiveGroup] = useState<string>(ALL_GROUPS_LABEL);

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['leaderboard', PERIOD_MAP[period]],
    queryFn: () => leaderboardApi.list(PERIOD_MAP[period]),
    refetchInterval: 30_000,
  });

  // O'quvchining real guruhlari (filter chip uchun)
  const { data: groupsList = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list().catch(() => []),
  });
  const filterChips = [ALL_GROUPS_LABEL, ...groupsList.map((g) => g.name)];

  /* Sort podium order: rank 2, rank 1, rank 3 for visual effect */
  const sorted = [...entries].sort((a, b) => a.rank - b.rank);
  const top3 = sorted.slice(0, 3) as LeaderboardEntry[];
  const rest = sorted.slice(3);

  const podiumOrder: [LeaderboardEntry | undefined, LeaderboardEntry | undefined, LeaderboardEntry | undefined] = [
    top3.find((e) => e.rank === 2),
    top3.find((e) => e.rank === 1),
    top3.find((e) => e.rank === 3),
  ];

  /* Current user rank */
  const userFullName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const myEntry = entries.find(
    (e) => e.fullName === userFullName || (user?.firstName && e.fullName.includes(user.firstName)),
  );
  const userRank = myEntry?.rank ?? null;
  const top5Gap = userRank && userRank > 5 ? (myEntry?.coins ?? 0) - (entries.find((e) => e.rank === 5)?.coins ?? 0) : null;

  return (
    <AppShell>
      <div className="p-5 md:p-7 space-y-5">

        {/* ══ Period tabs (inline, not in topbar slot) ═════════════════ */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={period}
            onValueChange={(v) => setPeriod(v as Period)}
          >
            <TabsList>
              <TabsTrigger value="week">Haftalik</TabsTrigger>
              <TabsTrigger value="month">Oylik</TabsTrigger>
              <TabsTrigger value="all">Hamma vaqt</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* ══ Group filter row ═════════════════════════════════════════ */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Guruh filtri">
          {filterChips.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setActiveGroup(g)}
              aria-pressed={activeGroup === g}
              className="cursor-pointer border-none bg-transparent p-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Badge
                variant={activeGroup === g ? 'dark' : 'outline'}
                size="lg"
                className="cursor-pointer select-none transition-colors"
              >
                {g}
              </Badge>
            </button>
          ))}
          <span className="ml-auto text-[12px] text-text-3">
            Yangilangan: 2 daq oldin
          </span>
        </div>

        {/* ══ Podium ══════════════════════════════════════════════════ */}
        {isLoading ? (
          <div className="grid grid-cols-3 gap-4 items-end pt-6">
            {[280, 330, 260].map((h, i) => (
              <Skeleton key={i} style={{ height: h }} className="rounded-2xl" />
            ))}
          </div>
        ) : top3.length > 0 ? (
          <div className="grid grid-cols-3 items-end gap-4 pt-6 mb-2">
            {[0, 1, 2].map((idx) => {
              const entry = podiumOrder[idx];
              const place = idx === 0 ? 2 : idx === 1 ? 1 : 3;
              if (!entry) {
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-center rounded-2xl border border-dashed border-border p-5 text-text-3 text-sm"
                    style={{ height: PODIUM_STYLES[place]?.height ?? '260px', background: 'var(--surface-2)' }}
                    aria-label={`${place}-o'rin bo'sh`}
                  >
                    {place}-o'rin
                  </div>
                );
              }
              return <PodiumCard key={entry.studentId} entry={entry} place={place as 1 | 2 | 3} />;
            })}
          </div>
        ) : !isLoading ? (
          <Card className="p-0">
            <EmptyState
              icon={Trophy}
              title="Reyting hali to'ldirilmagan"
              description="Coin topib reyting jadvaliga kiring!"
            />
          </Card>
        ) : null}

        {/* ══ Ranking table ════════════════════════════════════════════ */}
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto -mx-0">
          {/* Table header */}
          <div
            className="grid min-w-[600px] items-center gap-3 px-5 py-3.5 border-b border-border"
            style={{ gridTemplateColumns: '40px 1fr 140px 90px 70px 80px' }}
          >
            {['#', "O'quvchi", 'Guruh', 'Sath', 'Streak', 'Coin'].map((h) => (
              <div
                key={h}
                className="text-[11px] font-semibold uppercase tracking-widest text-text-3 last:text-right"
              >
                {h}
              </div>
            ))}
          </div>

          {/* Table body */}
          {isLoading ? (
            <SkeletonTable rows={7} cols={6} />
          ) : rest.length === 0 && top3.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-3">Hozircha ma'lumot yo'q</div>
          ) : rest.length === 0 ? (
            <div className="py-6 text-center text-sm text-text-3">Qo'shimcha o'quvchilar yo'q</div>
          ) : (
            <ul>
              {rest.map((e) => {
                const level = levelFor(e.coins);
                const isMe =
                  e.fullName === userFullName ||
                  (user?.firstName ? e.fullName.includes(user.firstName) : false);
                return (
                  <li
                    key={e.studentId}
                    className={`grid min-w-[600px] items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2 cursor-pointer border-b border-border last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${isMe ? 'bg-primary-soft/50' : ''}`}
                    style={{ gridTemplateColumns: '40px 1fr 140px 90px 70px 80px' }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${e.fullName} — ${e.rank}-o'rin, ${e.coins} coin`}
                  >
                    {/* Rank */}
                    <span className="text-[13px] font-semibold text-text-3 font-mono">{e.rank}</span>

                    {/* Student */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar name={e.fullName} src={e.avatar} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-medium truncate">{e.fullName}</span>
                          {isMe && <Badge variant="primary" size="sm">Siz</Badge>}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-text-3">
                          <DeltaChip delta={e.delta} />
                          <span>o'tgan haftaga</span>
                        </div>
                      </div>
                    </div>

                    {/* Group */}
                    <span className="text-[12.5px] text-text-2 truncate">{e.levelName}</span>

                    {/* Level */}
                    <span><LevelBadge level={level} size="sm" /></span>

                    {/* Streak */}
                    <span className="text-right font-mono text-[12.5px] text-text-2">
                      {e.streak > 0 ? `🔥 ${e.streak}` : '—'}
                    </span>

                    {/* Coins */}
                    <span className="text-right font-mono text-[13.5px] font-semibold tabular-nums">
                      {e.coins.toLocaleString().replace(/,/g, ' ')}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          </div>
        </Card>

        {/* ══ Sticky "You are here" banner ═════════════════════════════ */}
        {userRank !== null && (
          <div
            className="sticky bottom-20 md:bottom-4 z-20 flex items-center gap-4 rounded-xl p-5 text-white shadow-lg mt-2"
            style={{ background: 'linear-gradient(135deg, var(--primary-ink) 0%, var(--primary) 100%)' }}
          >
            {/* Rank badge */}
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold font-mono text-[15px]"
              style={{ background: 'rgba(255,255,255,0.15)' }}>
              #{userRank}
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-semibold">
                {userRank === 1
                  ? "Tabriklayman, sen 1-o'rindasan! 🏆"
                  : `Siz ${userRank}-o'rinda`}
              </div>
              <div className="mt-0.5 text-[12px] text-white/70 truncate">
                {top5Gap !== null && top5Gap < 0
                  ? `Top 5'gacha ${Math.abs(top5Gap)} coin qoldi`
                  : userRank <= 5
                  ? "Top 5 ichidasan — zo'r ketayapsan!"
                  : `Reytingni ko'tarish uchun ko'proq aktiv bo'l`}
              </div>
            </div>

            {/* Profile link */}
            <Button variant="secondary" size="sm" className="shrink-0 bg-white text-primary border-white hover:bg-white/90" asChild>
              <Link href="/me">Profilim →</Link>
            </Button>
          </div>
        )}

      </div>
    </AppShell>
  );
}
