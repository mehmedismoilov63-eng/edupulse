'use client';
import { useState } from 'react';
import { Users, TrendingUp, Award, AlertTriangle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Skeleton, SkeletonTable } from '@/components/ui/skeleton';
import { attendanceApi, groupsApi } from '@/lib/api';
import type { GroupListItem } from '@/lib/api';

// ── Types ─────────────────────────────────────────────────────────────────────
interface AttendanceSession {
  id: string;
  date: string;
  groupId: string;
  groupName: string;
  teacherName: string;
  present: number;
  late: number;
  absent: number;
  total: number;
  percent: number;
}

interface AttendanceRecord {
  id: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
}

// ── Derived helpers ────────────────────────────────────────────────────────────
function attendanceTone(pct: number): 'success' | 'warning' | 'danger' {
  if (pct >= 80) return 'success';
  if (pct >= 60) return 'warning';
  return 'danger';
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function dateRange(from?: string, to?: string): string[] {
  const fallback = isoDate(new Date());
  const start = from || fallback;
  const end = to || start;
  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate > endDate) {
    return [fallback];
  }

  const days: string[] = [];
  const cursor = new Date(startDate);
  while (cursor <= endDate && days.length < 31) {
    days.push(isoDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function AttendanceSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border border-border bg-surface p-5">
            <Skeleton className="mb-3 h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <Card className="p-0">
        <SkeletonTable rows={6} cols={7} />
      </Card>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AttendancePage() {
  const [dateFrom, setDateFrom]   = useState('');
  const [dateTo, setDateTo]       = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const queryClient = useQueryClient();

  // Groups for filter dropdown
  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list() as Promise<GroupListItem[]>,
  });

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['attendance', 'center', groupFilter, dateFrom, dateTo],
    queryFn: async () => {
      const targetGroups = groupFilter ? groups.filter((g) => g.id === groupFilter) : groups;
      const days = dateRange(dateFrom, dateTo);
      const rows = await Promise.all(
        targetGroups.flatMap((group) =>
          days.map(async (date) => {
            const records = await attendanceApi.byDate(group.id, date) as AttendanceRecord[];
            return { group, date, records };
          }),
        ),
      );

      return rows
        .filter(({ records }) => records.length > 0)
        .map<AttendanceSession>(({ group, date, records }) => {
          const present = records.filter((r) => r.status === 'PRESENT').length;
          const late = records.filter((r) => r.status === 'LATE').length;
          const absent = records.filter((r) => r.status === 'ABSENT').length;
          const total = records.length;
          const percent = total ? Math.round(((present + late * 0.5) / total) * 100) : 0;
          return {
            id: `${group.id}-${date}`,
            date,
            groupId: group.id,
            groupName: group.name,
            teacherName: group.teacherNames?.[0] ?? '-',
            present,
            late,
            absent,
            total,
            percent,
          };
        });
    },
    enabled: groups.length > 0,
  });

  // Mark attendance mutation (preserved)
  const markMutation = useMutation({
    mutationFn: attendanceApi.mark,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
  void markMutation; // referenced to keep tree-shaking from removing it

  // KPI values
  const todayPct    = sessions.length > 0 ? Math.round(sessions.reduce((s, r) => s + r.percent, 0) / sessions.length) : 0;
  const weekAvg     = sessions.length > 0 ? Math.round(sessions.slice(0, 5).reduce((s, r) => s + r.percent, 0) / Math.min(sessions.length, 5)) : 0;
  const bestGroup   = sessions.reduce<AttendanceSession | null>((b, r) => (!b || r.percent > b.percent ? r : b), null);
  const worstGroup  = sessions.reduce<AttendanceSession | null>((b, r) => (!b || r.percent < b.percent ? r : b), null);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Davomat"
          description={`${sessions.length} sessiya · Kunlik davomat va statistika`}
        />

        {/* ── Filter bar ── */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-9 min-w-0 w-full sm:w-auto rounded-md border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span className="hidden sm:inline text-sm text-text-3">—</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-9 min-w-0 w-full sm:w-auto rounded-md border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="h-9 min-w-0 w-full sm:w-auto rounded-md border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 min-w-0 w-full sm:w-auto rounded-md border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Barcha holat</option>
            <option value="present">Keldi</option>
            <option value="late">Kech</option>
            <option value="absent">Yo'q</option>
          </select>
        </div>

        {/* ── KPI row ── */}
        {isLoading ? (
          <AttendanceSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <StatCard
                label="Bugungi davomat"
                value={`${todayPct}%`}
                icon={Users}
                delta={`+${Math.max(0, todayPct - 80)}%`}
                deltaDir="up"
                hint="Bugungi sessiyalar bo'yicha"
              />
              <StatCard
                label="Bu hafta o'rtacha"
                value={`${weekAvg}%`}
                icon={TrendingUp}
                hint="Oxirgi 5 kun"
              />
              <StatCard
                label="Eng yaxshi guruh"
                value={bestGroup?.groupName ?? '—'}
                icon={Award}
                iconColor="amber"
                hint={bestGroup ? `${bestGroup.percent}% davomat` : undefined}
              />
              <StatCard
                label="Eng past guruh"
                value={worstGroup?.groupName ?? '—'}
                icon={AlertTriangle}
                iconColor="red"
                hint={worstGroup ? `${worstGroup.percent}% davomat` : undefined}
              />
            </div>

            {/* ── Table ── */}
            <Card className="overflow-hidden p-0">
              <CardHeader>
                <CardTitle>Davomat jurnali</CardTitle>
              </CardHeader>

              {sessions.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="Davomat ma'lumoti yo'q"
                  description="Guruh va sana tanlang yoki birinchi davomatni belgilang."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead>
                      <tr className="border-b border-border bg-surface-2 text-left">
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">#</th>
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">Sana</th>
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">Guruh</th>
                        <th className="hidden sm:table-cell px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">O'qituvchi</th>
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">Holat</th>
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">Davomat %</th>
                        <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-3">Amallar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions
                        .filter((s) =>
                          !statusFilter ||
                          (statusFilter === 'present' && s.percent >= 80) ||
                          (statusFilter === 'late'    && s.late > 0) ||
                          (statusFilter === 'absent'  && s.absent > 0),
                        )
                        .map((session, idx) => (
                          <tr
                            key={session.id}
                            className="border-b border-border last:border-0 hover:bg-surface-2"
                          >
                            <td className="px-4 py-3 tabular-nums text-text-3">{idx + 1}</td>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-text-2">
                              {session.date}
                            </td>
                            <td className="px-4 py-3 font-medium text-text">{session.groupName}</td>
                            <td className="hidden sm:table-cell px-4 py-3 text-text-2">{session.teacherName}</td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {session.present > 0 && (
                                  <Badge variant="success" size="sm">{session.present} keldi</Badge>
                                )}
                                {session.late > 0 && (
                                  <Badge variant="warning" size="sm">{session.late} kech</Badge>
                                )}
                                {session.absent > 0 && (
                                  <Badge variant="danger" size="sm">{session.absent} yo'q</Badge>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Progress
                                  value={session.percent}
                                  tone={attendanceTone(session.percent)}
                                  className="h-1.5 w-20"
                                />
                                <span className="min-w-[36px] text-right text-xs font-semibold tabular-nums text-text-2">
                                  {session.percent}%
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs"
                                onClick={() => toast.info('Davomat tafsiloti tez orada')}
                              >
                                Ko'rish
                              </Button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            {/* ── 30-day trend chart (backend hisobotidan) ── */}
            <Card className="flex min-h-[180px] flex-col items-center justify-center gap-2 p-5 text-center">
              <h3 className="text-base font-semibold text-text">30 kunlik davomat trendi</h3>
              <p className="text-xs text-text-3">Trend grafik backend hisobotidan keladi</p>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
