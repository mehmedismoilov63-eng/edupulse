'use client';
import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MessageSquare, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { cn } from '@/lib/utils';

type ApiStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'EXCUSED';
type CalendarStatus = ApiStatus | 'NONE';

interface ChildSummary {
  studentId: string;
  fullName: string;
  currentStreak: number;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: ApiStatus;
  note: string | null;
  group?: { id: string; name: string } | null;
}

interface CalendarCell {
  date: number;
  status: CalendarStatus;
}

const STATUS_STYLES: Record<CalendarStatus, string> = {
  PRESENT: 'border-success/25 bg-success-soft text-success hover:bg-success-soft/80',
  LATE: 'border-warning/25 bg-warning-soft text-warning hover:bg-warning-soft/80',
  ABSENT: 'border-destructive/25 bg-destructive-soft text-destructive hover:bg-destructive-soft/80',
  EXCUSED: 'border-info/25 bg-info-soft text-info hover:bg-info-soft/80',
  NONE: 'border-border bg-surface-2 text-text-3',
};

const STATUS_LABEL: Record<CalendarStatus, string> = {
  PRESENT: 'Keldi',
  LATE: 'Kech',
  ABSENT: 'Kelmadi',
  EXCUSED: 'Sababli',
  NONE: '-',
};

const MONTH_NAMES = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
const WEEK_DAYS = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];

function dateKey(date: string) {
  return date.slice(0, 10);
}

function dayFromIso(date: string) {
  return Number(dateKey(date).slice(8, 10));
}

function buildCalendar(year: number, month: number, records: AttendanceRecord[]): (CalendarCell | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const byDay = new Map(records.map((record) => [dayFromIso(record.date), record.status]));

  const cells: (CalendarCell | null)[] = Array(startOffset).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: day, status: byDay.get(day) ?? 'NONE' });
  }
  return cells;
}

function badgeVariant(status: ApiStatus): 'success' | 'warning' | 'danger' | 'info' {
  if (status === 'PRESENT') return 'success';
  if (status === 'LATE') return 'warning';
  if (status === 'ABSENT') return 'danger';
  return 'info';
}

export default function ParentAttendancePage() {
  const user = useAuth((s) => s.user);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedChildId, setSelectedChildId] = useState('');

  const { data: children = [], isLoading: childrenLoading } = useQuery({
    queryKey: ['parent', 'children'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ChildSummary[] }>('/parents/my-children');
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });

  const activeChild = useMemo(
    () => children.find((child) => child.studentId === selectedChildId) ?? children[0],
    [children, selectedChildId],
  );

  const { data: records = [], isLoading: recordsLoading } = useQuery({
    queryKey: ['parent', 'attendance', activeChild?.studentId, year, month],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: AttendanceRecord[] }>(
        `/attendance/student/${activeChild!.studentId}/monthly`,
        { params: { year, month: month + 1 } },
      );
      return data.success ? data.data : [];
    },
    enabled: !!activeChild?.studentId,
  });

  const cells = buildCalendar(year, month, records);
  const present = records.filter((record) => record.status === 'PRESENT').length;
  const late = records.filter((record) => record.status === 'LATE').length;
  const absent = records.filter((record) => record.status === 'ABSENT').length;
  const excused = records.filter((record) => record.status === 'EXCUSED').length;
  const total = records.length;
  const pct = total > 0 ? Math.round(((present + late * 0.5 + excused) / total) * 100) : 0;
  const newestFirst = [...records].sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)));

  const prevMonth = () => {
    if (month === 0) {
      setYear((value) => value - 1);
      setMonth(11);
      return;
    }
    setMonth((value) => value - 1);
  };

  const nextMonth = () => {
    if (month === 11) {
      setYear((value) => value + 1);
      setMonth(0);
      return;
    }
    setMonth((value) => value + 1);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Davomat"
          description={activeChild ? `${activeChild.fullName} uchun real davomat yozuvlari` : 'Farzandingizning darsga qatnashish tarixi'}
        />

        {children.length > 1 && (
          <div className="mb-5">
            <select
              value={activeChild?.studentId ?? ''}
              onChange={(event) => setSelectedChildId(event.target.value)}
              className="h-9 rounded-md border border-border bg-surface px-3 text-sm text-text outline-none transition-colors focus:ring-2 focus:ring-ring"
            >
              {children.map((child) => (
                <option key={child.studentId} value={child.studentId}>
                  {child.fullName}
                </option>
              ))}
            </select>
          </div>
        )}

        {childrenLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => <Skeleton key={item} className="h-28" />)}
          </div>
        ) : !activeChild ? (
          <Card className="p-12 text-center">
            <CalendarDays className="mx-auto mb-3 size-8 text-text-3" />
            <div className="text-sm font-semibold text-text">Farzand biriktirilmagan</div>
            <p className="mt-1 text-sm text-text-3">Markaz admini ota-ona profiliga o'quvchi biriktirgandan keyin davomat ko'rinadi.</p>
          </Card>
        ) : (
          <>
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard label="Oylik davomat" value={`${pct}%`} hint={`${present} keldi, ${late} kech`} deltaTone={pct >= 80 ? 'success' : total > 0 ? 'danger' : 'neutral'} />
              <StatCard label="Joriy seriya" value={activeChild.currentStreak} suffix="kun" hint="real profil qiymati" deltaTone="success" />
              <StatCard label="Kech yoki kelmagan" value={late + absent} hint={`${late} kech, ${absent} kelmadi`} deltaTone={absent > 2 ? 'danger' : 'neutral'} />
            </div>

            <Card className="mb-5 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="grid h-8 w-8 place-items-center rounded-md border border-border bg-surface-2 transition-colors hover:bg-surface-3"
                  aria-label="Oldingi oy"
                >
                  <ChevronLeft className="size-4 text-text-2" />
                </button>
                <span className="text-sm font-semibold">{MONTH_NAMES[month]} {year}</span>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="grid h-8 w-8 place-items-center rounded-md border border-border bg-surface-2 transition-colors hover:bg-surface-3"
                  aria-label="Keyingi oy"
                >
                  <ChevronRight className="size-4 text-text-2" />
                </button>
              </div>

              <div className="mb-2 grid grid-cols-7 gap-1">
                {WEEK_DAYS.map((day) => (
                  <div key={day} className="py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-text-3">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                {cells.map((cell, index) =>
                  cell === null ? (
                    <div key={index} />
                  ) : (
                    <div
                      key={index}
                      className={cn(
                        'flex h-8 items-center justify-center rounded-md border text-[11px] font-semibold transition-colors sm:h-9 sm:text-xs',
                        STATUS_STYLES[cell.status],
                      )}
                      title={STATUS_LABEL[cell.status]}
                    >
                      {cell.date}
                    </div>
                  ),
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-text-3">
                {(['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'] as ApiStatus[]).map((status) => (
                  <span key={status} className="flex items-center gap-1.5">
                    <span className={cn('inline-block h-3 w-3 rounded-full border', STATUS_STYLES[status])} />
                    {STATUS_LABEL[status]}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
                <span className="text-sm font-semibold">Batafsil ro'yxat</span>
                <span className="text-xs text-text-3">{recordsLoading ? 'Yuklanmoqda' : `${records.length} ta yozuv`}</span>
              </div>
              {recordsLoading ? (
                <div className="space-y-3 p-4 sm:p-5">
                  {[0, 1, 2].map((item) => <Skeleton key={item} className="h-10" />)}
                </div>
              ) : newestFirst.length === 0 ? (
                <div className="p-10 text-center text-sm text-text-3">Bu oy uchun davomat yozuvi yo'q</div>
              ) : (
                <>
                  {/* Mobile card list (hidden on sm+) */}
                  <ul className="divide-y divide-border sm:hidden">
                    {newestFirst.map((record) => (
                      <li key={record.id} className="flex items-center gap-3 px-4 py-3">
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[12px] text-text-2">{dateKey(record.date)}</div>
                          <div className="flex items-center gap-1 text-xs text-text-3 mt-0.5">
                            <User className="size-3 shrink-0" />
                            {record.group?.name ?? '-'}
                          </div>
                          {record.note && (
                            <div className="flex items-center gap-1 text-[11px] text-text-3 mt-0.5">
                              <MessageSquare className="size-3 shrink-0" />
                              <span className="truncate">{record.note}</span>
                            </div>
                          )}
                        </div>
                        <Badge variant={badgeVariant(record.status)} size="sm">
                          {STATUS_LABEL[record.status]}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                  {/* Desktop table (hidden below sm) */}
                  <div className="hidden overflow-x-auto sm:block">
                    <div
                      className="grid items-center gap-3 border-b border-border bg-surface-2 px-5 py-2.5"
                      style={{ gridTemplateColumns: '120px 1fr 92px 1fr' }}
                    >
                      {['Sana', 'Guruh', 'Holat', "O'qituvchi izohi"].map((header) => (
                        <div key={header} className="text-[11px] font-semibold uppercase tracking-widest text-text-3">{header}</div>
                      ))}
                    </div>
                    <ul>
                      {newestFirst.map((record) => (
                        <li
                          key={record.id}
                          className="grid items-center gap-3 border-b border-border px-5 py-3 transition-colors last:border-0 hover:bg-surface-2"
                          style={{ gridTemplateColumns: '120px 1fr 92px 1fr' }}
                        >
                          <span className="font-mono text-[12px] text-text-2">{dateKey(record.date)}</span>
                          <span className="flex items-center gap-1.5 text-sm">
                            <User className="size-3.5 shrink-0 text-text-3" />
                            {record.group?.name ?? '-'}
                          </span>
                          <Badge variant={badgeVariant(record.status)} size="sm">
                            {STATUS_LABEL[record.status]}
                          </Badge>
                          <span className="flex items-center gap-1.5 text-xs text-text-3">
                            {record.note ? (
                              <>
                                <MessageSquare className="size-3 shrink-0" />
                                {record.note}
                              </>
                            ) : '-'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
