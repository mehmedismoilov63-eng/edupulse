'use client';
import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, Building2, Users, BookOpen, Coins, Phone, Mail, MapPin,
  Calendar, Shield, ShoppingBag, AlertCircle, Trophy, Hash,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/ui/avatar';
import { CoinAmount } from '@/components/shared/coin-amount';
import { StatCard } from '@/components/shared/stat-card';
import { centersApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { EditCenterModal } from '@/components/modals/edit-center-modal';

const STATUS_LABEL: Record<string, string> = {
  ACTIVE:    'Faol',
  TRIAL:     'Sinov',
  SUSPENDED: "To'xtatildi",
  BLOCKED:   'Bloklangan',
  ARCHIVED:  "O'chirilgan",
};

const PLAN_LABEL: Record<string, string> = {
  STARTER:      'Starter',
  PROFESSIONAL: 'Professional',
  ENTERPRISE:   'Enterprise',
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

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return iso; }
}

function fmtDateTime(iso: string | null): string {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleString('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return iso; }
}

export default function CenterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [openEdit, setOpenEdit] = useState(false);
  const isSuperadmin = !user || user.role === 'SUPERADMIN';

  const { data: center, isLoading, isError } = useQuery({
    queryKey: ['centers', id],
    queryFn: () => centersApi.byId(id),
    enabled: isSuperadmin,
  });

  // RBAC guard
  if (user && user.role !== 'SUPERADMIN') {
    return (
      <AppShell>
        <div className="flex h-full flex-col items-center justify-center gap-3 p-12 text-center">
          <AlertCircle className="size-12 text-warning" />
          <p className="text-lg font-semibold">Ruxsat yo&apos;q</p>
          <p className="text-sm text-text-3">Bu sahifa faqat SUPERADMIN uchun.</p>
        </div>
      </AppShell>
    );
  }

  if (isLoading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-5 lg:p-7">
          <Skeleton className="h-8 w-64" />
          <div className="grid gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
          </div>
          <Skeleton className="h-64" />
        </div>
      </AppShell>
    );
  }

  if (isError || !center) {
    return (
      <AppShell>
        <div className="mx-auto max-w-md p-12 text-center">
          <AlertCircle className="mx-auto size-12 text-text-3" />
          <h1 className="mt-4 text-xl font-semibold">Markaz topilmadi</h1>
          <Button className="mt-4" onClick={() => router.push('/super/tenants')}>
            <ArrowLeft className="size-4" /> Markazlar ro&apos;yxati
          </Button>
        </div>
      </AppShell>
    );
  }

  const admin = center.users[0];
  const stats = center._count;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-5 lg:p-7">

        {/* Back nav */}
        <button
          type="button"
          onClick={() => router.push('/super/tenants')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-3 hover:text-text"
        >
          <ArrowLeft className="size-3.5" />
          Markazlar
        </button>

        {/* Hero card */}
        <Card className="overflow-hidden p-0">
          <div className="ep-hero-gradient relative p-6 sm:p-8 text-white">
            <div className="absolute inset-0 opacity-30" style={{ background: 'radial-gradient(circle at 80% 20%, rgba(154,240,196,0.3) 0%, transparent 50%)' }} />
            <div className="relative flex flex-wrap items-start gap-5">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                <Building2 className="size-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{center.name}</h1>
                  <Badge variant={statusTone(center.status)} size="md">● {STATUS_LABEL[center.status] ?? center.status}</Badge>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-white/75">
                  <span className="inline-flex items-center gap-1.5">
                    <Hash className="size-3.5" />
                    <span className="font-mono">{center.slug}</span>
                  </span>
                  <span className="opacity-50">·</span>
                  <Badge className="border-white/20 bg-white/15 text-xs">
                    {PLAN_LABEL[center.plan] ?? center.plan}
                  </Badge>
                  {center.trialEndsAt && (
                    <>
                      <span className="opacity-50">·</span>
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        Sinov tugashi: <span className="font-mono">{fmtDate(center.trialEndsAt)}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                  onClick={() => setOpenEdit(true)}
                >
                  Tahrirlash
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="O'quvchilar" value={stats.students.toLocaleString('uz-UZ')} icon={Users} iconColor="blue" />
          <StatCard label="O'qituvchilar" value={stats.teachers.toLocaleString('uz-UZ')} icon={BookOpen} iconColor="emerald" />
          <StatCard label="Guruhlar" value={stats.groups.toLocaleString('uz-UZ')} icon={Building2} iconColor="amber" />
          <StatCard
            label="Berilgan coin"
            value={<CoinAmount value={center._extras.totalCoinsGiven} size={24} fontWeight={600} />}
            icon={Coins}
            iconColor="gold"
            hint="Jami tarix bo'yicha"
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          {/* LEFT — Admin + contact info */}
          <div className="space-y-5">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold">Markaz administratori</h2>
                <Badge variant="primary" size="sm">CENTER_ADMIN</Badge>
              </div>
              {admin ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={`${admin.firstName} ${admin.lastName}`} src={admin.avatar} size="lg" />
                    <div>
                      <div className="text-base font-semibold">{admin.firstName} {admin.lastName}</div>
                      <div className="text-xs text-text-3">
                        Oxirgi login: {fmtDateTime(admin.lastLoginAt)}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
                    <InfoRow icon={Phone} label="Telefon" value={admin.phone ?? '—'} mono />
                    <InfoRow icon={Mail} label="Email" value={admin.email ?? '—'} mono />
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-sm text-text-3">Admin foydalanuvchi topilmadi</div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 text-base font-semibold">Markaz ma&apos;lumotlari</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoRow icon={Phone} label="Telefon" value={center.phone ?? '—'} mono />
                <InfoRow icon={Mail} label="Email" value={center.email ?? '—'} mono />
                <InfoRow icon={MapPin} label="Manzil" value={center.address ?? '—'} />
                <InfoRow icon={Calendar} label="Yaratilgan" value={fmtDate(center.createdAt)} />
              </div>
            </Card>

            {/* Top students */}
            <Card className="p-5">
              <h2 className="mb-4 text-base font-semibold">Eng faol o&apos;quvchilar</h2>
              {center._extras.topStudents.length === 0 ? (
                <div className="py-6 text-center text-sm text-text-3">Hozircha o&apos;quvchilar yo&apos;q</div>
              ) : (
                <div className="space-y-2">
                  {center._extras.topStudents.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2/40 p-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-surface text-xs font-bold tabular-nums">{i + 1}</span>
                      <UserAvatar name={s.fullName} src={s.avatar} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{s.fullName}</div>
                        <div className="text-[11px] text-text-3">Level {s.currentLevel}</div>
                      </div>
                      <CoinAmount value={s.totalCoinsEarned} size={13} fontWeight={600} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* RIGHT — Sozlamalar + groups */}
          <div className="space-y-5">
            <Card className="p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                <Shield className="size-4 text-text-3" />
                Sozlamalar
              </h2>
              <div className="space-y-3">
                <SettingRow icon={Coins} label="Coin nomi" value={center.coinName} />
                <SettingRow icon={Trophy} label="Bir berishda max" value={`${center.maxCoinPerGive} coin`} />
                <SettingRow icon={Calendar} label="Kunlik limit / o'qituvchi" value={`${center.dailyCoinLimit} coin`} />
                <SettingRow icon={ShoppingBag} label="Do'kon" value={center.storeEnabled ? 'Yoqilgan' : "O'chirilgan"} tone={center.storeEnabled ? 'success' : 'neutral'} />
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 text-base font-semibold">So&apos;nggi guruhlar</h2>
              {center._extras.recentGroups.length === 0 ? (
                <div className="py-6 text-center text-sm text-text-3">Guruhlar yo&apos;q</div>
              ) : (
                <div className="space-y-2">
                  {center._extras.recentGroups.map((g) => (
                    <div key={g.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2/40 p-3">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-md text-xs font-bold text-white"
                        style={{ background: g.color ?? 'var(--primary-ink)' }}
                      >
                        {g.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{g.name}</div>
                        <div className="text-[11px] text-text-3">{fmtDate(g.createdAt)}</div>
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs text-text-3">
                        <Users className="size-3" /> {g.studentsCount}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      <EditCenterModal open={openEdit} onClose={() => setOpenEdit(false)} center={center} />
    </AppShell>
  );
}

function InfoRow({ icon: Icon, label, value, mono = false }: { icon: React.ElementType; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-text-3" />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-text-3">{label}</div>
        <div className={`mt-0.5 truncate text-sm ${mono ? 'font-mono' : ''}`}>{value}</div>
      </div>
    </div>
  );
}

function SettingRow({
  icon: Icon, label, value, tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone?: 'success' | 'neutral';
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-sm text-text-2">
        <Icon className="size-3.5 text-text-3" />
        {label}
      </div>
      {tone ? (
        <Badge variant={tone === 'success' ? 'success' : 'neutral'} size="sm">{value}</Badge>
      ) : (
        <span className="text-sm font-medium">{value}</span>
      )}
    </div>
  );
}
