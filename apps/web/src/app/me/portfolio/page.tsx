'use client';
import { useState, useEffect } from 'react';
import { Link2, Download, Globe, Lock, Loader2, Pencil, Check, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { UserAvatar } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { LevelShield } from '@/components/shared/level-shield';
import { DEFAULT_LEVELS } from '@edupulse/shared';
import { portfolioApi, gamificationApi } from '@/lib/api';
import { cn } from '@/lib/utils';

interface BadgeItem { id: string; name: string; icon: string; description?: string | null; isEarned?: boolean }

export default function MyPortfolio() {
  const qc = useQueryClient();
  const [editingSlug, setEditingSlug] = useState(false);
  const [slugDraft, setSlugDraft] = useState('');

  const { data: portfolio, isLoading } = useQuery({
    queryKey: ['portfolio', 'me'],
    queryFn: () => portfolioApi.me(),
  });

  const { data: allBadges = [] } = useQuery({
    queryKey: ['gamification', 'badges'],
    queryFn: () => gamificationApi.badges() as Promise<BadgeItem[]>,
  });

  useEffect(() => {
    if (portfolio?.portfolio.slug && !slugDraft) {
      setSlugDraft(portfolio.portfolio.slug);
    }
  }, [portfolio?.portfolio.slug, slugDraft]);

  const update = useMutation({
    mutationFn: portfolioApi.updateMe,
    onSuccess: () => {
      toast.success('Saqlandi');
      void qc.invalidateQueries({ queryKey: ['portfolio', 'me'] });
      setEditingSlug(false);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  if (isLoading || !portfolio) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-5 lg:p-6">
          <PageHeader title="Mening portfoliyom" description="Yutuqlaringizni butun dunyo bilan ulashing" />
          <Skeleton className="h-56 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-lg" />)}
          </div>
        </div>
      </AppShell>
    );
  }

  const { student, level, stats, badges, portfolio: meta } = portfolio;
  const totalCoins = stats.totalCoinsEarned;
  const fullName = student.fullName;
  const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/portfolio/${meta.slug}`;
  const shieldLevel = DEFAULT_LEVELS.find((l) => l.name === level.current.name) ?? DEFAULT_LEVELS[0];

  // Center + groups, dublikatlarni olib tashlash. Markaz va guruh nomi bir xil bo'lsa,
  // faqat birini ko'rsatamiz.
  const subtitleParts = [student.centerName, ...student.groups].filter(
    (v, i, arr) => v && arr.indexOf(v) === i,
  );
  const subtitle = subtitleParts.join(' · ');

  const onCopyLink = () => {
    if (!meta.isPublic) {
      toast.warning("Portfolio yopiq", { description: "Avval ommaviy qiling" });
      return;
    }
    navigator.clipboard?.writeText(url);
    toast.success('Link nusxalandi');
  };

  const togglePublic = () => {
    update.mutate({ portfolioPublic: !meta.isPublic });
  };

  const saveSlug = () => {
    if (!slugDraft || slugDraft === meta.slug) {
      setEditingSlug(false);
      return;
    }
    update.mutate({ portfolioSlug: slugDraft });
  };

  const earnedSet = new Set(badges.map((b) => b.id));
  const mergedBadges: BadgeItem[] = allBadges.length > 0
    ? allBadges.map((b) => ({ ...b, isEarned: b.isEarned ?? earnedSet.has(b.id) }))
    : badges.map((b) => ({ ...b, isEarned: true }));
  const earnedBadges = mergedBadges.filter((b) => b.isEarned);

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-4 sm:p-5 lg:p-6">
        <PageHeader
          title="Mening portfoliyom"
          description="Yutuqlaringizni ulashing"
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={togglePublic}
                disabled={update.isPending}
              >
                {meta.isPublic ? <Globe className="size-3.5" /> : <Lock className="size-3.5" />}
                <span className="hidden sm:inline">{meta.isPublic ? 'Ommaviy' : 'Yopiq'}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={onCopyLink} disabled={!meta.isPublic}>
                <Link2 className="size-3.5" />
                <span className="hidden sm:inline">Link</span>
              </Button>
              <Button size="sm" onClick={() => window.print()}>
                <Download className="size-3.5" />
                <span className="hidden sm:inline">PDF</span>
              </Button>
            </>
          }
        />

        {/* ═════ HERO — compact, mobile-first ═════ */}
        <div className="ep-hero-gradient relative overflow-hidden rounded-xl p-4 text-white sm:p-6 lg:p-7">
          {/* Decoratsiya */}
          <span className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-white/8 sm:h-56 sm:w-56" />
          <span className="pointer-events-none absolute right-0 -bottom-16 h-32 w-32 rounded-full sm:h-40 sm:w-40"
            style={{ background: 'radial-gradient(circle, rgba(154,240,196,0.16) 0%, transparent 70%)' }} />

          {/* Identity row */}
          <div className="relative z-10 flex items-center gap-3 sm:gap-4">
            <div className="shrink-0 rounded-full p-[2px]" style={{ background: 'rgba(255,255,255,0.3)' }}>
              <UserAvatar name={fullName} size="lg" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[18px] font-semibold leading-tight sm:text-[22px] lg:text-[24px]">
                {fullName}
              </h2>
              <div className="mt-0.5 truncate text-[11px] opacity-75 sm:text-[12.5px]">
                {subtitle || '—'}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-semibold backdrop-blur sm:text-[11px]">
                  {level.current.name}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-semibold backdrop-blur sm:text-[11px]">
                  🔥 {stats.currentStreak}
                </span>
                {stats.rank > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-semibold backdrop-blur sm:text-[11px]">
                    🏆 #{stats.rank}
                  </span>
                )}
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
                <div className="font-mono text-[20px] font-bold leading-none tabular-nums sm:text-[24px]">
                  {totalCoins.toLocaleString()}
                </div>
              </div>
            </div>
            {level.current.minCoins < 2000 && (
              <div className="hidden text-right text-[11px] opacity-65 sm:block">
                Keyingi level uchun
                <div className="font-mono text-white">
                  {Math.max(0, (level.current.minCoins ?? 0) + 100 - totalCoins)}+ coin
                </div>
              </div>
            )}
          </div>

          {/* URL row */}
          <div className="relative z-10 mt-3 flex flex-wrap items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 backdrop-blur sm:gap-2 sm:px-3 sm:py-2">
            <Link2 className="size-3 shrink-0 opacity-60 sm:size-3.5" />
            <span className="hidden text-[11px] opacity-65 sm:inline">/portfolio/</span>
            {editingSlug ? (
              <>
                <Input
                  value={slugDraft}
                  onChange={(e) => setSlugDraft(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  className="h-7 min-w-0 flex-1 bg-white/10 text-[11px] text-white border-white/30 sm:flex-none sm:max-w-[220px]"
                  maxLength={64}
                />
                <button
                  type="button"
                  onClick={saveSlug}
                  disabled={update.isPending}
                  className="grid size-7 shrink-0 place-items-center rounded bg-success/30 hover:bg-success/50"
                  title="Saqlash"
                >
                  {update.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditingSlug(false); setSlugDraft(meta.slug); }}
                  className="grid size-7 shrink-0 place-items-center rounded bg-white/10 hover:bg-white/20"
                  title="Bekor"
                >
                  <X className="size-3.5" />
                </button>
              </>
            ) : (
              <>
                <span className="min-w-0 flex-1 truncate text-[11px] opacity-90 font-mono sm:text-xs">
                  {meta.slug}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingSlug(true)}
                  className="grid size-6 shrink-0 place-items-center rounded text-white/70 hover:bg-white/15 hover:text-white"
                  title="Tahrirlash"
                >
                  <Pencil className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={onCopyLink}
                  disabled={!meta.isPublic}
                  className="shrink-0 rounded bg-white/20 px-2 py-0.5 text-[10.5px] font-semibold transition-colors hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Nusxa
                </button>
              </>
            )}
          </div>
          {!meta.isPublic && (
            <div className="relative z-10 mt-2 flex items-center gap-1.5 text-[10.5px] opacity-65">
              <Lock className="size-2.5" /> Portfolio yopiq — ommaviy qilish uchun yuqori tugma
            </div>
          )}
        </div>

        {/* ═════ STATS ═════ */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 sm:mt-5">
          {[
            { label: 'Jami coin', value: totalCoins.toLocaleString(), colorClass: 'text-gold' },
            { label: 'Davomat', value: `${stats.attendanceRate}%`, colorClass: 'text-success' },
            { label: 'Vazifa', value: stats.tasksApproved.toString(), colorClass: '' },
            { label: 'Seriya', value: `${stats.currentStreak}`, suffix: 'kun', colorClass: 'text-warning' },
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

        {/* ═════ YUTUQLAR ═════ */}
        {mergedBadges.length > 0 && (
          <Card className="mt-4 p-4 sm:mt-5 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="text-[14px] font-semibold sm:text-base">Yutuqlar</div>
              <Badge variant="gold" size="sm" className="shrink-0">
                {earnedBadges.length} / {mergedBadges.length} nishon
              </Badge>
            </div>
            <div className="mb-4">
              <div className="mb-1 flex justify-between text-[10.5px] text-text-3 sm:text-xs">
                <span>{earnedBadges.length} olingan</span>
                <span>{mergedBadges.length - earnedBadges.length} qoldi</span>
              </div>
              <Progress
                value={(earnedBadges.length / mergedBadges.length) * 100}
                tone="gold"
                className="h-1"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
              {mergedBadges.map((b) => (
                <div
                  key={b.id}
                  title={b.name}
                  className={cn(
                    'relative flex flex-col items-center rounded-lg border bg-surface-2 p-2.5 text-center transition-shadow hover:shadow-sm sm:p-3',
                    b.isEarned ? 'border-success/30 bg-success/[0.04]' : 'border-border opacity-80',
                  )}
                >
                  {b.isEarned && (
                    <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-success text-[8px] text-white">
                      ✓
                    </span>
                  )}
                  <div className="text-2xl leading-none sm:text-3xl">{b.icon}</div>
                  <div className="mt-1.5 text-[10.5px] font-semibold leading-tight line-clamp-2 sm:text-xs">
                    {b.name}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
