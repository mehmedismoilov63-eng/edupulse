'use client';
import { useState } from 'react';
import {
  Building2, Plus, Search, Filter, MoreHorizontal, AlertTriangle, Users,
  CheckCircle2, FlaskConical, PauseCircle, ChevronRight,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/ui/avatar';
import { CreateCenterModal } from '@/components/modals/create-center-modal';
import { centersApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import type { Center } from '@edupulse/shared';

// ─── Helpers ──────────────────────────────────────────────────────────────────

type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';
type PlanTone   = 'success' | 'info' | 'neutral';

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
    case 'STARTER':      return 'Starter';
    case 'PROFESSIONAL': return 'Pro';
    case 'ENTERPRISE':   return 'Enterprise';
    default:             return plan;
  }
}

function planTone(plan: string): PlanTone {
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

function planStudentLimit(plan: string): string {
  if (plan === 'ENTERPRISE')   return 'Cheksiz';
  if (plan === 'PROFESSIONAL') return '500';
  return '100';
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function TenantsPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [openCreate, setOpenCreate] = useState(false);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const isSuperadmin = !user || user.role === 'SUPERADMIN';

  const { data: centers = [], isLoading } = useQuery({
    queryKey: ['centers'],
    queryFn: () => centersApi.list() as Promise<Center[]>,
    enabled: isSuperadmin,
  });

  // RBAC guard (after hooks — rules-of-hooks compliant)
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

  const displayCenters = centers;

  const filtered = displayCenters.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.slug.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const STATUS_TABS = [
    { key: 'all',       label: 'Hammasi',        count: displayCenters.length },
    { key: 'ACTIVE',    label: 'Faol',            count: displayCenters.filter((c) => c.status === 'ACTIVE').length },
    { key: 'TRIAL',     label: 'Sinov',           count: displayCenters.filter((c) => c.status === 'TRIAL').length },
    { key: 'SUSPENDED', label: "To'xtatilgan",    count: displayCenters.filter((c) => c.status === 'SUSPENDED').length },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Markazlar"
          description={`${displayCenters.length} ta markaz · Multi-tenant platforma`}
          actions={
            <Button size="sm" onClick={() => setOpenCreate(true)}>
              <Plus className="size-3.5" /> Yangi markaz
            </Button>
          }
        />

        {/* 4 stat cards */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Jami markazlar"
            value={displayCenters.length}
            icon={Building2}
            iconColor="blue"
            hint="Barcha tizimda"
          />
          <StatCard
            label="Faol"
            value={displayCenters.filter((c) => c.status === 'ACTIVE').length}
            icon={CheckCircle2}
            iconColor="emerald"
            hint="To'lov qilayotgan"
          />
          <StatCard
            label="Sinovda"
            value={displayCenters.filter((c) => c.status === 'TRIAL').length}
            icon={FlaskConical}
            iconColor="amber"
            hint="14 kunlik sinov"
          />
          <StatCard
            label="To'xtatilgan"
            value={displayCenters.filter((c) => c.status === 'SUSPENDED').length}
            icon={PauseCircle}
            iconColor="red"
            hint="Diqqat talab etadi"
          />
        </div>

        {/* Filter bar */}
        <div className="mb-4 flex flex-wrap items-center gap-2 overflow-x-auto">
          {/* Status tabs */}
          <div className="flex shrink-0 gap-1 rounded-lg border border-border bg-surface-2 p-1">
            {STATUS_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setStatusFilter(t.key)}
                className={
                  statusFilter === t.key
                    ? 'rounded-md bg-surface px-3 py-1.5 text-xs font-semibold text-text shadow-xs'
                    : 'rounded-md px-3 py-1.5 text-xs font-medium text-text-3 hover:text-text'
                }
              >
                {t.label}
                {t.count > 0 && (
                  <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${statusFilter === t.key ? 'bg-surface-3' : 'bg-surface-3/60'}`}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-3" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Markaz nomi yoki slug..."
              className="h-8 pl-8 text-xs"
            />
          </div>

          <Button variant="outline" size="sm">
            <Filter className="size-3.5" /> Filtr
          </Button>
        </div>

        {/* Table */}
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="divide-y">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3">
                  <Skeleton className="size-8 rounded-lg" />
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="ml-auto h-4 w-16" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Building2 className="mx-auto size-12 text-text-3/40" />
              <p className="mt-3 text-sm text-text-3">
                {search || statusFilter !== 'all' ? 'Markaz topilmadi' : "Hozircha markazlar yo'q"}
              </p>
              {!search && statusFilter === 'all' && (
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
                    <th className="whitespace-nowrap px-5 py-2.5 text-left font-semibold w-10">#</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-left font-semibold">Markaz</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-left font-semibold">Slug</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-left font-semibold">Tarif</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-right font-semibold">O&apos;quvchilar / Maks</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-left font-semibold">Yaratilgan</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-right font-semibold">MRR</th>
                    <th className="whitespace-nowrap px-5 py-2.5 text-left font-semibold">Holat</th>
                    <th className="w-10 px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((center, idx) => {
                    const statusTone = centerStatusTone(center.status);
                    const mrr = planMrrEstimate(center.plan, center.status);
                    const maxStudents = planStudentLimit(center.plan);
                    const students = center.studentsCount
                      ?? (center as Center & { _count?: { students: number } })._count?.students
                      ?? 0;

                    return (
                      <tr
                        key={center.id}
                        className="group cursor-pointer transition-colors hover:bg-surface-2/60 focus-visible:bg-surface-2/60 focus-visible:outline-none"
                        tabIndex={0}
                        role="link"
                        onClick={() => router.push(`/super/tenants/${center.id}`)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); router.push(`/super/tenants/${center.id}`); } }}
                      >
                        {/* # */}
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[12px] text-text-3">{idx + 1}</td>

                        {/* Markaz + avatar */}
                        <td className="whitespace-nowrap px-5 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={center.name}
                              src={center.logo}
                              size="sm"
                              className="shrink-0 rounded-lg"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-[13px] font-semibold">{center.name}</div>
                              {center.email && (
                                <div className="truncate text-[11px] text-text-3">{center.email}</div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Slug */}
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[12px] text-text-3">{center.slug}</td>

                        {/* Plan */}
                        <td className="whitespace-nowrap px-5 py-3">
                          <Badge variant={planTone(center.plan)} size="sm">
                            {planLabel(center.plan)}
                          </Badge>
                        </td>

                        {/* Students / Max */}
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1 font-mono text-[12px]">
                            <Users className="size-3 text-text-3" />
                            <span className={students > 0 ? 'text-text' : 'text-text-3'}>
                              {students.toLocaleString('uz-UZ')}
                            </span>
                            <span className="text-text-3">/</span>
                            <span className="text-text-3">{maxStudents}</span>
                          </div>
                        </td>

                        {/* Created */}
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[12px] text-text-3">
                          2025
                        </td>

                        {/* MRR */}
                        <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px]">
                          {mrr > 0 ? (
                            <span className="text-success">${mrr}</span>
                          ) : (
                            <span className="text-text-3">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="whitespace-nowrap px-5 py-3">
                          <Badge variant={statusTone} size="sm">
                            ● {centerStatusLabel(center.status)}
                          </Badge>
                        </td>

                        {/* Actions */}
                        <td className="px-2 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              className="rounded p-1 text-text-3 hover:bg-surface-3 hover:text-text"
                              aria-label="Amallar"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="size-4" />
                            </button>
                            <ChevronRight className="size-4 text-text-3 opacity-40 transition-opacity group-hover:opacity-100" />
                          </div>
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
    </AppShell>
  );
}
