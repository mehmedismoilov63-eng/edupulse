'use client';
import { useState, useMemo } from 'react';
import {
  Coins, Check, Loader2, Sparkles, Users, Search, X, Flame,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { LevelBadge, levelFor } from '@/components/shared/level-badge';
import { studentsApi, groupsApi, coinsApi } from '@/lib/api';
import { cn } from '@/lib/utils';

interface StudentRow {
  id: string;
  user: { firstName: string; lastName: string };
  coinBalance: number;
  totalCoinsEarned?: number;
  currentStreak?: number;
}

interface Group {
  id: string;
  name: string;
  color: string | null;
}

type FilterTab = 'all' | 'active';

const QUICK_TAGS = [
  'Faol ishtirok',
  "To'g'ri javob",
  'Vazifa bajardi',
  'Yordamchi',
  "Yangi g'oya",
];

const PRESET_AMOUNTS = [5, 10, 15, 20, 50];

export default function CoinGivePage() {
  const qc = useQueryClient();

  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [amount, setAmount] = useState(15);
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list() as Promise<Group[]>,
  });

  const activeGroup = (groups as Group[]).find((g) => g.id === selectedGroup) ?? null;

  const { data: studentsResp, isLoading: studentsLoading } = useQuery({
    queryKey: ['students', { groupId: selectedGroup, page: 1, limit: 100 }],
    queryFn: () =>
      studentsApi.list({ groupId: selectedGroup || undefined, page: 1, limit: 100 }),
  });

  const allStudents = (studentsResp?.data as StudentRow[] | undefined) ?? [];

  const visibleStudents = useMemo(() => {
    let list = allStudents;
    if (filter === 'active') list = list.filter((s) => (s.currentStreak ?? 0) > 0);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((s) =>
        `${s.user.firstName} ${s.user.lastName}`.toLowerCase().includes(q),
      );
    }
    return list;
  }, [allStudents, filter, search]);

  const giveCoins = useMutation({
    mutationFn: (payload: { studentIds: string[]; amount: number; note?: string }) =>
      coinsApi.give(payload),
    onSuccess: (data) => {
      toast.success(`${data.given} o'quvchiga +${amount} coin berildi`, {
        icon: <Coins className="size-4" />,
        description: `Jami: ${data.totalCoins} coin`,
      });
      setSelectedIds([]);
      setNote('');
      void qc.invalidateQueries({ queryKey: ['students'] });
      void qc.invalidateQueries({ queryKey: ['coins'] });
      void qc.invalidateQueries({ queryKey: ['gamification'] });
      void qc.invalidateQueries({ queryKey: ['portfolio'] });
    },
    onError: (e: unknown) => {
      toast.error(e instanceof Error ? e.message : 'Xato yuz berdi');
    },
  });

  const toggle = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const selectAll = () => {
    const visibleIds = visibleStudents.map((s) => s.id);
    const allVisibleSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const submit = () => {
    if (selectedIds.length === 0) return;
    giveCoins.mutate({ studentIds: selectedIds, amount, note: note || undefined });
  };

  const totalCoins = selectedIds.length * amount;
  const selectedStudents = allStudents.filter((s) => selectedIds.includes(s.id));
  const firstThreeNames = selectedStudents.slice(0, 3).map((s) => s.user.firstName);
  const overflowCount = selectedStudents.length - 3;
  const isAllVisibleSelected =
    visibleStudents.length > 0 &&
    visibleStudents.every((s) => selectedIds.includes(s.id));

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-6">
        {/* Header */}
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold leading-tight sm:text-[22px]">
              Coin berish
            </h1>
            <p className="mt-0.5 text-sm text-text-3">
              O&apos;quvchilarni tanlang, miqdor va izoh bilan rag&apos;batlantiring
            </p>
          </div>
          {selectedIds.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds([])}
              className="shrink-0"
            >
              <X className="size-3.5" />
              Tanlovni tozalash
            </Button>
          )}
        </header>

        {/* Group filter chips */}
        {(groups as Group[]).length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            <Button
              variant={selectedGroup === '' ? 'default' : 'outline'}
              size="sm"
              onClick={() => { setSelectedGroup(''); setSelectedIds([]); }}
            >
              <Users className="size-3.5" />
              Hammasi
              <span className="ml-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] tabular-nums">
                {(groups as Group[]).reduce((s) => s, 0) || ''}
              </span>
            </Button>
            {(groups as Group[]).map((g) => (
              <Button
                key={g.id}
                variant={selectedGroup === g.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setSelectedGroup(g.id); setSelectedIds([]); }}
              >
                {(g.name.split('·')[0] ?? g.name).trim()}
              </Button>
            ))}
          </div>
        )}

        {/* ════════════════════════════════════════════
            Main: students grid + sticky control panel
        ════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">

          {/* ─────────── LEFT: Students ─────────── */}
          <div className="flex flex-col gap-3">

            {/* Toolbar */}
            <Card className="p-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* Select all toggle */}
                <button
                  type="button"
                  onClick={selectAll}
                  disabled={visibleStudents.length === 0}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                    isAllVisibleSelected
                      ? 'border-primary bg-primary-tint text-primary'
                      : 'border-border bg-surface text-text-2 hover:bg-surface-2',
                    visibleStudents.length === 0 && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  <span className={cn(
                    'grid size-4 place-items-center rounded border-2 transition-colors',
                    isAllVisibleSelected
                      ? 'border-primary bg-primary text-white'
                      : 'border-text-3/30',
                  )}>
                    {isAllVisibleSelected && <Check className="size-2.5" strokeWidth={3.5} />}
                  </span>
                  {isAllVisibleSelected ? 'Hammasi tanlangan' : 'Hammasini tanlash'}
                </button>

                {/* Search */}
                <div className="relative min-w-0 flex-1 sm:max-w-[240px]">
                  <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-3" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="O'quvchini topish"
                    className="h-8 pl-8 text-xs"
                  />
                </div>

                {/* Filter tabs */}
                <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterTab)}>
                  <TabsList className="h-8">
                    <TabsTrigger value="all" className="h-6 px-3 text-xs">Hammasi</TabsTrigger>
                    <TabsTrigger value="active" className="h-6 px-3 text-xs">
                      <Flame className="size-3 mr-1" /> Streak
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* Selection summary */}
              {(selectedIds.length > 0 || allStudents.length > 0) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px] text-text-3">
                  <span>
                    {activeGroup
                      ? `${activeGroup.name} · ${allStudents.length} o'quvchi`
                      : `Jami ${allStudents.length} o'quvchi`}
                  </span>
                  {selectedIds.length > 0 && (
                    <Badge variant="success" size="sm" className="gap-1">
                      <Check className="size-2.5" /> {selectedIds.length} tanlangan
                    </Badge>
                  )}
                  {visibleStudents.length !== allStudents.length && (
                    <span>· {visibleStudents.length} ko&apos;rinmoqda</span>
                  )}
                </div>
              )}
            </Card>

            {/* Student grid */}
            {studentsLoading ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Card key={i} className="p-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-8 shrink-0 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-12" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : visibleStudents.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-12 text-center">
                <div className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                  <Users className="size-6" />
                </div>
                <div className="font-semibold">
                  {search
                    ? "Hech narsa topilmadi"
                    : selectedGroup
                      ? "Guruhda o'quvchilar yo'q"
                      : "O'quvchilar yo'q"}
                </div>
                <p className="max-w-sm text-sm text-text-3">
                  {search
                    ? "Boshqa kalit so'z bilan urinib ko'ring"
                    : selectedGroup
                      ? "Bu guruhga o'quvchi qo'shilmagan"
                      : "Markaz adminidan o'quvchi qo'shishni so'rang"}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
                {visibleStudents.map((s) => {
                  const name = `${s.user.firstName} ${s.user.lastName}`;
                  const selected = selectedIds.includes(s.id);
                  const level = levelFor(s.totalCoinsEarned ?? s.coinBalance);
                  const streak = s.currentStreak ?? 0;

                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggle(s.id)}
                      aria-pressed={selected}
                      aria-label={`${name}${selected ? ' — tanlangan' : ''}`}
                      className={cn(
                        'group relative flex flex-col gap-2 rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                        selected
                          ? 'border-primary bg-primary-tint shadow-sm'
                          : 'border-border bg-surface hover:border-primary/40 hover:bg-surface-2',
                      )}
                    >
                      {/* Checkbox */}
                      <span
                        className={cn(
                          'absolute right-2 top-2 grid size-4 place-items-center rounded border-2 transition-colors',
                          selected
                            ? 'border-primary bg-primary'
                            : 'border-text-3/30 bg-surface group-hover:border-primary/60',
                        )}
                      >
                        {selected && <Check className="size-2.5 text-white" strokeWidth={3.5} />}
                      </span>

                      <div className="flex items-center gap-2 pr-5">
                        <UserAvatar name={name} size="sm" className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[12.5px] font-semibold leading-tight">
                            {s.user.firstName}
                          </div>
                          <div className="mt-0.5 truncate text-[10.5px] text-text-3">
                            {s.user.lastName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1.5">
                        <LevelBadge level={level} size="sm" />
                        <div className="flex items-center gap-1.5 text-[10.5px] text-text-3">
                          {streak > 0 && (
                            <span className="inline-flex items-center gap-0.5 font-semibold text-warning">
                              <Flame className="size-2.5" />
                              {streak}
                            </span>
                          )}
                          <span className="font-mono tabular-nums">{s.coinBalance}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ─────────── RIGHT: Control panel ─────────── */}
          <aside className="flex flex-col gap-3 lg:sticky lg:top-4 lg:self-start">

            {/* Recipients hero */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-ink to-primary p-5 text-white">
              <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
              <span className="pointer-events-none absolute right-0 bottom-0 h-24 w-24 rounded-full opacity-30"
                style={{ background: 'radial-gradient(circle, rgba(154,240,196,0.4), transparent 70%)' }} />

              <div className="relative">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-accent-bright/85">
                  Kim olmoqda
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-[36px] font-bold leading-none tabular-nums">
                    {selectedIds.length}
                  </span>
                  <span className="text-sm opacity-75">o&apos;quvchi</span>
                </div>
                {selectedIds.length > 0 ? (
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="flex -space-x-2">
                      {selectedStudents.slice(0, 4).map((s) => (
                        <UserAvatar
                          key={s.id}
                          name={`${s.user.firstName} ${s.user.lastName}`}
                          size="sm"
                          className="ring-2 ring-primary-ink"
                        />
                      ))}
                    </div>
                    <span className="text-xs opacity-85">
                      {firstThreeNames.join(', ')}
                      {overflowCount > 0 && ` +${overflowCount}`}
                    </span>
                  </div>
                ) : (
                  <div className="mt-2 text-xs opacity-65">
                    Chap tarafdan o&apos;quvchilarni tanlang
                  </div>
                )}
              </div>
            </div>

            {/* Amount */}
            <Card>
              <CardContent className="p-4">
                <label className="mb-2 flex items-center justify-between text-xs font-medium text-text-3">
                  <span>Miqdor (har biriga)</span>
                  <span className="text-[10px]">1–100 oralig&apos;ida</span>
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 px-3 py-2.5">
                  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-soft text-gold">
                    <Coins className="size-4" />
                  </div>
                  <input
                    type="number"
                    value={amount}
                    min={1}
                    max={100}
                    onChange={(e) =>
                      setAmount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="flex-1 border-none bg-transparent font-mono text-[28px] font-bold tabular-nums outline-none"
                    style={{ width: 0 }}
                  />
                  <span className="shrink-0 text-[10px] text-text-3">coin</span>
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {PRESET_AMOUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setAmount(n)}
                      aria-pressed={amount === n}
                      className={cn(
                        'rounded-lg border py-1.5 text-[12px] font-semibold transition-colors',
                        amount === n
                          ? 'border-primary bg-primary text-white'
                          : 'border-border bg-surface-2 text-text-2 hover:border-primary/40',
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Note */}
            <Card>
              <CardContent className="p-4">
                <label className="mb-2 block text-xs font-medium text-text-3">
                  Izoh (ixtiyoriy)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nima uchun coin berasiz?..."
                  rows={2}
                  maxLength={200}
                  className="w-full resize-none rounded-lg border border-border bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setNote((prev) => (prev ? `${prev}, ${tag}` : tag))}
                      className="rounded-full border border-dashed border-primary/40 px-2.5 py-0.5 text-[10.5px] font-medium text-primary transition-colors hover:bg-primary-tint"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Summary + submit */}
            <Card className="border-primary/20 bg-primary-tint/30 p-4">
              <div className="mb-1 flex items-center justify-between text-[12.5px]">
                <span className="text-text-2">
                  {selectedIds.length} × {amount} coin
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-primary">
                  {totalCoins}
                </span>
              </div>
              <div className="mb-3 text-[11px] text-text-3">
                {selectedIds.length === 0
                  ? "O'quvchi tanlanmagan"
                  : note
                    ? `Izoh: "${note.slice(0, 50)}${note.length > 50 ? '…' : ''}"`
                    : 'Izoh kiritilmagan (bo\'sh)'}
              </div>
              <Button
                variant="default"
                size="lg"
                className="w-full"
                disabled={selectedIds.length === 0 || giveCoins.isPending}
                onClick={submit}
              >
                {giveCoins.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saqlanmoqda...
                  </>
                ) : selectedIds.length === 0 ? (
                  <>
                    <Users className="size-4" />
                    O&apos;quvchi tanlang
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    Coin berish · {totalCoins}
                  </>
                )}
              </Button>
            </Card>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
