'use client';
import { useState, useMemo } from 'react';
import { Check, X, Clock, Loader2, CalendarDays, Users } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { UserAvatar } from '@/components/ui/avatar';
import { groupsApi, studentsApi, attendanceApi } from '@/lib/api';
import { cn } from '@/lib/utils';

type Status = 'PRESENT' | 'ABSENT' | 'LATE';

interface StudentRow {
  id: string;
  user: { firstName: string; lastName: string };
  coinBalance: number;
  currentStreak: number;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  status: Status | 'EXCUSED';
}

export default function AttendancePage() {
  const qc = useQueryClient();
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [marks, setMarks] = useState<Record<string, Status>>({});

  const today = new Date().toISOString().slice(0, 10);
  const todayLabel = new Intl.DateTimeFormat('uz-UZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () =>
      groupsApi.list() as Promise<Array<{ id: string; name: string; color: string | null }>>,
  });

  const { data: resp } = useQuery({
    queryKey: ['students', { groupId: selectedGroup }],
    queryFn: () =>
      studentsApi.list({ groupId: selectedGroup || undefined, limit: 100 }),
    enabled: !!selectedGroup,
  });

  // Bugungi mavjud davomat — kuniga 1 marta belgilash uchun
  const { data: existing = [] } = useQuery({
    queryKey: ['attendance', 'today', selectedGroup],
    queryFn: () =>
      attendanceApi.today(selectedGroup) as Promise<AttendanceRecord[]>,
    enabled: !!selectedGroup,
  });

  const students = (resp?.data as StudentRow[] | undefined) ?? [];

  const existingByStudent = useMemo(() => {
    const map: Record<string, AttendanceRecord> = {};
    existing.forEach((r) => { map[r.studentId] = r; });
    return map;
  }, [existing]);

  const save = useMutation({
    mutationFn: () =>
      attendanceApi.mark({
        groupId: selectedGroup,
        date: today,
        items: Object.entries(marks).map(([studentId, status]) => ({
          studentId,
          status,
        })),
      }),
    onSuccess: (data) => {
      toast.success(`${data.marked} ta o'quvchi davomati saqlandi`);
      setMarks({});
      void qc.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const setAll = (status: Status) => {
    const all: Record<string, Status> = {};
    students.forEach((s) => {
      if (!existingByStudent[s.id]) all[s.id] = status;
    });
    setMarks(all);
  };

  const mergedMarks = useMemo<Record<string, Status>>(() => {
    const merged: Record<string, Status> = {};
    Object.entries(existingByStudent).forEach(([sid, rec]) => {
      if (rec.status !== 'EXCUSED') merged[sid] = rec.status as Status;
    });
    Object.entries(marks).forEach(([sid, st]) => { merged[sid] = st; });
    return merged;
  }, [marks, existingByStudent]);

  const stats = {
    present: Object.values(mergedMarks).filter((s) => s === 'PRESENT').length,
    late: Object.values(mergedMarks).filter((s) => s === 'LATE').length,
    absent: Object.values(mergedMarks).filter((s) => s === 'ABSENT').length,
  };

  const totalStudents = students.length;
  const progressPct = totalStudents > 0 ? (stats.present / totalStudents) * 100 : 0;
  const pendingCount = Object.keys(marks).length;
  const allMarkedAlready = totalStudents > 0 && students.every((s) => existingByStudent[s.id]);

  if (!selectedGroup && (groups as Array<{ id: string; name: string }>).length > 0) {
    return (
      <AppShell>
        <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-6">
          <div className="mb-4">
            <h1 className="text-xl font-semibold">Davomat</h1>
            <p className="mt-0.5 text-sm text-text-3">
              Qo'lda belgilash · {todayLabel}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(groups as Array<{ id: string; name: string }>).map((g) => (
              <Button
                key={g.id}
                variant="outline"
                onClick={() => setSelectedGroup(g.id)}
              >
                {g.name}
              </Button>
            ))}
          </div>
          {(groups as Array<{ id: string; name: string }>).length === 0 && (
            <Card className="mt-6 p-8 text-center text-sm text-text-3">
              Sizga biriktirilgan guruh yo'q. Markaz administratoriga murojaat qiling.
            </Card>
          )}
        </div>
      </AppShell>
    );
  }

  const activeGroup = (groups as Array<{ id: string; name: string }>).find(
    (g) => g.id === selectedGroup,
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold">Davomat</h1>
            <p className="mt-0.5 text-sm text-text-3">
              Qo'lda belgilash · {todayLabel}
              {allMarkedAlready && (
                <span className="ml-2 inline-flex items-center gap-1 text-success">
                  <Check className="size-3" /> Bugun yakunlangan
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 items-start">
            <div className="flex flex-wrap gap-1.5">
              {(groups as Array<{ id: string; name: string }>).map((g) => (
                <Button
                  key={g.id}
                  variant={selectedGroup === g.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setSelectedGroup(g.id); setMarks({}); }}
                >
                  {(g.name.split('·')[0] ?? g.name).trim()}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAll('PRESENT')}
              disabled={!students.length || allMarkedAlready}
            >
              Hammasini "Keldi"
            </Button>
            <Button
              size="sm"
              onClick={() => save.mutate()}
              disabled={pendingCount === 0 || save.isPending}
            >
              {save.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Check className="size-3.5" />
              )}
              Saqlash ({pendingCount})
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-border px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-text-3" />
                <span className="text-[15px] font-semibold">{activeGroup?.name ?? 'Guruh'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-3">
                <Users className="size-3.5" />
                {totalStudents} o'quvchi
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-success/20 bg-success/[0.07] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-success">
                  <Check className="size-3" /> Keldi
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold tracking-tight">
                  {stats.present}
                </div>
              </div>
              <div className="rounded-xl border border-warning/20 bg-warning/[0.07] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-warning">
                  <Clock className="size-3" /> Kech
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold tracking-tight">
                  {stats.late}
                </div>
              </div>
              <div className="rounded-xl border border-destructive/20 bg-destructive/[0.07] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-destructive">
                  <X className="size-3" /> Kelmadi
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold tracking-tight">
                  {stats.absent}
                </div>
              </div>
            </div>

            <div className="mt-3">
              <Progress value={progressPct} tone="success" className="h-2" />
              <div className="mt-1.5 text-xs text-text-3">
                {stats.present}/{totalStudents} o'quvchi keldi ·{' '}
                {totalStudents > 0
                  ? ((stats.present / totalStudents) * 100).toFixed(1)
                  : 0}
                %
              </div>
            </div>
          </div>

          {students.length === 0 ? (
            <div className="p-8 text-center text-sm text-text-3">
              Guruhda o'quvchilar yo'q
            </div>
          ) : (
            <div className="p-2">
              {students.map((s) => {
                const name = `${s.user.firstName} ${s.user.lastName}`;
                const persisted = existingByStudent[s.id];
                const status = mergedMarks[s.id] ?? null;
                const locked = !!persisted;

                return (
                  <div
                    key={s.id}
                    className={cn(
                      'flex items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 transition-colors',
                      !locked && 'hover:bg-surface-2',
                      locked && 'bg-surface-2/30',
                    )}
                  >
                    <UserAvatar name={name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium">{name}</div>
                      <div className="font-mono text-[11.5px] text-text-3">
                        {s.coinBalance} coin · {s.currentStreak} kun streak
                      </div>
                    </div>

                    {locked ? (
                      <Badge
                        variant={
                          status === 'PRESENT' ? 'success'
                            : status === 'LATE' ? 'warning'
                            : status === 'ABSENT' ? 'danger'
                            : 'outline'
                        }
                        size="sm"
                      >
                        {status === 'PRESENT' ? <Check className="size-2.5" />
                          : status === 'LATE' ? <Clock className="size-2.5" />
                          : status === 'ABSENT' ? <X className="size-2.5" />
                          : null}
                        {status === 'PRESENT' ? 'Keldi'
                          : status === 'LATE' ? 'Kech'
                          : status === 'ABSENT' ? 'Kelmadi'
                          : 'Sababli'}
                      </Badge>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            { v: 'PRESENT' as Status, icon: Check, label: 'Keldi', cls: 'bg-success/10 text-success border-success/30' },
                            { v: 'LATE' as Status, icon: Clock, label: 'Kech', cls: 'bg-warning/10 text-warning border-warning/30' },
                            { v: 'ABSENT' as Status, icon: X, label: "Yo'q", cls: 'bg-destructive/10 text-destructive border-destructive/30' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() =>
                              setMarks((p) => ({ ...p, [s.id]: opt.v }))
                            }
                            className={cn(
                              'flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors',
                              marks[s.id] === opt.v
                                ? opt.cls
                                : 'border-border text-text-3 hover:bg-surface-2',
                            )}
                          >
                            <opt.icon className="size-3" />
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <p className="mt-3 text-center text-xs text-text-3">
          Davomat kuniga bir marta belgilanadi. Yozuvni keyin tahrirlash uchun markaz adminga murojaat qiling.
        </p>
      </div>
    </AppShell>
  );
}
