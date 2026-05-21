'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  CreditCard, TrendingUp, AlertTriangle, Users, ChevronRight, Search,
  CheckCircle2, FlaskConical, PauseCircle, Building2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { PLAN_LIMITS } from '@edupulse/shared';
import { centersApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import type { Center } from '@edupulse/shared';

type PlanKey = keyof typeof PLAN_LIMITS;
const PLAN_KEYS: PlanKey[] = ['STARTER', 'PROFESSIONAL', 'ENTERPRISE'];

const PLAN_LABEL: Record<PlanKey, string> = {
  STARTER: 'Starter',
  PROFESSIONAL: 'Professional',
  ENTERPRISE: 'Enterprise',
};

const PLAN_COLOR: Record<PlanKey, string> = {
  STARTER: '#94a3b8',
  PROFESSIONAL: '#0d6e54',
  ENTERPRISE: '#c89018',
};

function statusTone(status: string): 'success' | 'info' | 'warning' | 'danger' | 'neutral' {
  switch (status) {
    case 'ACTIVE':    return 'success';
    case 'TRIAL':     return 'info';
    case 'SUSPENDED': return 'warning';
    case 'BLOCKED':
    case 'ARCHIVED':  return 'danger';
    default:          return 'neutral';
  }
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE:    'Faol',
  TRIAL:     'Sinov',
  SUSPENDED: "To'xtatildi",
  BLOCKED:   'Bloklangan',
  ARCHIVED:  "O'chirilgan",
};

/** Markaz status'iga qarab oylik tushum: faqat ACTIVE haq to'laydi. */
function monthlyAmount(c: Pick<Center, 'plan' | 'status'>): number {
  if (c.status !== 'ACTIVE') return 0;
  const plan = PLAN_LIMITS[c.plan as PlanKey];
  return plan?.monthlyPriceUzs ?? 0;
}

function fmtUzs(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toString();
}

function fmtUzsFull(n: number): string {
  return `${n.toLocaleString('uz-UZ')} so'm`;
}

export default function SuperBillingPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const isSuperadmin = !user || user.role === 'SUPERADMIN';

  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<PlanKey | 'ALL'>('ALL');

  const { data: centers = [], isLoading } = useQuery({
    queryKey: ['centers'],
    queryFn: () => centersApi.list(),
    enabled: isSuperadmin,
  });

  // ─── Compute metrics ────────────────────────────────────────────────
  const metrics = useMemo(() => {
    const totalMrr   = centers.reduce((s, c) => s + monthlyAmount(c), 0);
    const arpu       = centers.filter((c) => c.status === 'ACTIVE').length > 0
      ? Math.round(totalMrr / centers.filter((c) => c.status === 'ACTIVE').length)
      : 0;
    const activeCnt  = centers.filter((c) => c.status === 'ACTIVE').length;
    const trialCnt   = centers.filter((c) => c.status === 'TRIAL').length;
    const churnCnt   = centers.filter((c) => c.status === 'SUSPENDED' || c.status === 'BLOCKED' || c.status === 'ARCHIVED').length;

    const byPlan = PLAN_KEYS.map((key) => {
      const list = centers.filter((c) => c.plan === key && c.status === 'ACTIVE');
      const sum  = list.reduce((s, c) => s + monthlyAmount(c), 0);
      return { key, count: list.length, sum };
    });
    const planTotal = byPlan.reduce((s, p) => s + p.sum, 0) || 1;

    return { totalMrr, arpu, activeCnt, trialCnt, churnCnt, byPlan, planTotal };
  }, [centers]);

  // ─── Filter table ───────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return centers.filter((c) => {
      if (planFilter !== 'ALL' && c.plan !== planFilter) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q);
    });
  }, [centers, search, planFilter]);

  // ─── RBAC guard ─────────────────────────────────────────────────────
  if (user && user.role !== 'SUPERADMIN') {
    return (
      <AppShell>
        <div className="flex h-full flex-col items-center justify-center gap-3 p-12 text-center">
          <AlertTriangle className="size-12 text-warning" />
          <p className="text-lg font-semibold">Ruxsat yo&apos;q</p>
          <p className="text-sm text-text-3">Bu sahifa faqat SUPERADMIN uchun.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Hisob-kitob"
          description={`${centers.length} ta markaz · platforma daromadi va obunalar`}
        />

        {/* ── 4 stat cards ── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Oylik MRR"
            value={fmtUzs(metrics.totalMrr)}
            suffix=" so'm"
            icon={CreditCard}
            iconColor="emerald"
            hint={`ARPU: ${fmtUzs(metrics.arpu)} so'm`}
          />
          <StatCard
            label="Faol obuna"
            value={metrics.activeCnt}
            icon={CheckCircle2}
            iconColor="emerald"
            hint="To'lov qilayotgan"
          />
          <StatCard
            label="Sinov muddati"
            value={metrics.trialCnt}
            icon={FlaskConical}
            iconColor="amber"
            hint="14 kunlik bepul"
          />
          <StatCard
            label="Bekor / Bloklangan"
            value={metrics.churnCnt}
            icon={PauseCircle}
            iconColor="red"
            deltaTone="danger"
            hint="Diqqat talab etadi"
          />
        </div>

        {/* ── Plan breakdown ── */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Tarif rejasi bo&apos;yicha taqsimot</h2>
              <p className="text-xs text-text-3">Faqat faol obunalar</p>
            </div>
            <Badge variant="primary" size="sm">{metrics.activeCnt} faol</Badge>
          </div>
          {metrics.activeCnt === 0 ? (
            <div className="py-8 text-center text-sm text-text-3">
              Hozircha faol obuna yo&apos;q
            </div>
          ) : (
            <div className="space-y-4">
              {metrics.byPlan.map((p) => {
                const plan = PLAN_LIMITS[p.key];
                const sharePct = Math.round((p.sum / metrics.planTotal) * 100);
                return (
                  <div key={p.key}>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="inline-block size-3 shrink-0 rounded-sm" style={{ background: PLAN_COLOR[p.key] }} />
                        <span className="font-medium">{PLAN_LABEL[p.key]}</span>
                        <span className="text-xs text-text-3">
                          ({plan.monthlyPriceUzs === Number.MAX_SAFE_INTEGER ? 'kelishuv' : `${fmtUzs(plan.monthlyPriceUzs)} so'm/oy`})
                        </span>
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        <span className="text-text-3">{p.count} markaz</span>
                        <span className="font-semibold">{fmtUzs(p.sum)} so&apos;m</span>
                        <span className="w-10 text-right text-xs text-text-3">{sharePct}%</span>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${sharePct}%`, background: PLAN_COLOR[p.key] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* ── Filter bar ── */}
        <Card className="flex flex-wrap items-center gap-3 p-3">
          <div className="relative w-full max-w-xs flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Markaz nomi yoki slug..."
              className="pl-9"
            />
          </div>
          <div className="flex shrink-0 flex-wrap gap-1 rounded-lg border border-border bg-surface-2 p-1">
            <button
              type="button"
              onClick={() => setPlanFilter('ALL')}
              className={
                planFilter === 'ALL'
                  ? 'rounded-md bg-surface px-3 py-1.5 text-xs font-semibold text-text shadow-xs'
                  : 'rounded-md px-3 py-1.5 text-xs font-medium text-text-3 hover:text-text'
              }
            >
              Hammasi
            </button>
            {PLAN_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setPlanFilter(k)}
                className={
                  planFilter === k
                    ? 'rounded-md bg-surface px-3 py-1.5 text-xs font-semibold text-text shadow-xs'
                    : 'rounded-md px-3 py-1.5 text-xs font-medium text-text-3 hover:text-text'
                }
              >
                {PLAN_LABEL[k]}
              </button>
            ))}
          </div>
        </Card>

        {/* ── Centers billing table ── */}
        <Card className="overflow-hidden p-0">
          {isLoading ? (
            <div className="space-y-2 p-5">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-16 text-center">
              <Building2 className="size-12 text-text-3" />
              <p className="text-sm font-medium text-text-2">
                {search || planFilter !== 'ALL' ? 'Hech narsa topilmadi' : "Hozircha markazlar yo'q"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-[11px] uppercase tracking-wider text-text-3">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Markaz</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Slug</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Tarif</th>
                    <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">O&apos;quvchilar / max</th>
                    <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">Oylik to&apos;lov</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Holat</th>
                    <th className="w-10 px-2 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((c) => {
                    const plan = PLAN_LIMITS[c.plan as PlanKey];
                    const maxStudents = plan?.maxStudents === Number.MAX_SAFE_INTEGER
                      ? '∞' : plan?.maxStudents.toString() ?? '—';
                    const amount = monthlyAmount(c);
                    const studentsCount =
                      c.studentsCount ??
                      (c as Center & { _count?: { students: number } })._count?.students ??
                      0;
                    return (
                      <tr
                        key={c.id}
                        className="group cursor-pointer transition-colors hover:bg-surface-2/60 focus-visible:bg-surface-2/60 focus-visible:outline-none"
                        tabIndex={0}
                        role="link"
                        onClick={() => router.push(`/super/tenants/${c.id}`)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); router.push(`/super/tenants/${c.id}`); } }}
                      >
                        <td className="whitespace-nowrap px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="grid size-9 shrink-0 place-items-center rounded-md text-xs font-bold text-white"
                              style={{ background: PLAN_COLOR[c.plan as PlanKey] }}
                            >
                              {c.name.slice(0, 2).toUpperCase()}
                            </span>
                            <span className="truncate text-[13px] font-semibold">{c.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[12px] text-text-3">{c.slug}</td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <Badge variant="info" size="sm">{PLAN_LABEL[c.plan as PlanKey]}</Badge>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1 font-mono text-[12px]">
                            <Users className="size-3 text-text-3" />
                            <span>{studentsCount.toLocaleString('uz-UZ')}</span>
                            <span className="text-text-3">/</span>
                            <span className="text-text-3">{maxStudents}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px]">
                          {amount > 0 ? (
                            <span className="text-success">{fmtUzsFull(amount)}</span>
                          ) : (
                            <span className="text-text-3">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <Badge variant={statusTone(c.status)} size="sm">
                            ● {STATUS_LABEL[c.status] ?? c.status}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right">
                          <ChevronRight className="size-4 text-text-3 opacity-40 transition-opacity group-hover:opacity-100" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* Total footer row */}
                {filtered.length > 0 && (
                  <tfoot className="border-t-2 border-border bg-surface-2/40">
                    <tr>
                      <td className="whitespace-nowrap px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-3" colSpan={4}>
                        Jami ({filtered.length} markaz)
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] font-bold text-success">
                        {fmtUzsFull(filtered.reduce((s, c) => s + monthlyAmount(c), 0))}
                      </td>
                      <td className="px-5 py-3" colSpan={2}>
                        <TrendingUp className="size-3.5 text-success" />
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
