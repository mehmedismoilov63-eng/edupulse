'use client';
import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { scheduleApi } from '@/lib/api';
import { CreateScheduleModal } from '@/components/modals/create-schedule-modal';

// Days 1=Mon … 7=Sun (ISO dayOfWeek)
const DAY_LABELS: Record<number, string> = {
  1: 'Dush',
  2: 'Sesh',
  3: 'Chor',
  4: 'Pay',
  5: 'Jum',
  6: 'Sha',
  7: 'Yak',
};
const DAYS = [1, 2, 3, 4, 5, 6, 7];

// Timeline hours 08:00–21:00
const HOURS = Array.from({ length: 14 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`);

interface ScheduleEntry {
  id: string;
  groupId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string | null;
  group: { name: string; color: string | null };
}

/** Return true if entry's startTime falls within the given hour slot */
function entryInHour(entry: ScheduleEntry, hour: string): boolean {
  return entry.startTime.startsWith(hour.slice(0, 2));
}

function ScheduleSkeleton() {
  return (
    <Card className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <div
          className="grid min-w-[800px]"
          style={{ gridTemplateColumns: '56px repeat(7, 1fr)' }}
        >
          {/* Header row */}
          <div className="h-10 border-b border-r border-border bg-surface-2" />
          {DAYS.map((d) => (
            <div key={d} className="h-10 border-b border-r border-border bg-surface-2 last:border-r-0" />
          ))}
          {/* Body skeleton rows */}
          {HOURS.map((h) => [
            <div key={`ts-${h}`} className="border-b border-r border-border bg-surface-2/40 p-2">
              <Skeleton className="h-3 w-10" />
            </div>,
            ...DAYS.map((d) => (
              <div
                key={`cs-${h}-${d}`}
                className="min-h-[56px] border-b border-r border-border last:border-r-0"
              />
            )),
          ])}
        </div>
      </div>
    </Card>
  );
}

export default function SchedulePage() {
  const [view, setView] = useState<'week' | 'day'>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [openCreate, setOpenCreate] = useState(false);

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => scheduleApi.list() as Promise<ScheduleEntry[]>,
  });

  const totalLessons = entries.length;

  // Week label (placeholder — real impl would compute from weekOffset)
  const weekLabel = weekOffset === 0 ? 'Joriy hafta' : weekOffset > 0 ? `+${weekOffset} hafta` : `${weekOffset} hafta`;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Jadval"
          description={`${totalLessons} ta dars · 7 kunlik hafta`}
          actions={
            <Button size="sm" onClick={() => setOpenCreate(true)}>
              <Plus className="size-3.5" />
              Yangi dars
            </Button>
          }
        />

        {/* Toolbar: view toggle + week nav */}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <Tabs value={view} onValueChange={(v) => setView(v as 'week' | 'day')}>
            <TabsList>
              <TabsTrigger value="week">Hafta</TabsTrigger>
              <TabsTrigger value="day">Kun</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setWeekOffset(0)}
              className="text-xs"
            >
              Bugun
            </Button>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setWeekOffset((o) => o - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="min-w-[100px] text-center text-sm font-medium text-text-2">
                {weekLabel}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setWeekOffset((o) => o + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <ScheduleSkeleton />
        ) : entries.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={Calendar}
              title="Jadval bo'sh"
              description="Hozircha dars jadvali yo'q. &quot;Yangi dars&quot; tugmasi orqali qo'shing — tizim avtomatik to'qnashuvni tekshiradi."
              action={
                <Button size="sm" onClick={() => setOpenCreate(true)}>
                  <Plus className="size-3.5" />
                  Yangi dars
                </Button>
              }
            />
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <div
                className="grid min-w-[800px]"
                style={{ gridTemplateColumns: '56px repeat(7, 1fr)' }}
              >
                {/* ── Header row ── */}
                <div className="border-b border-r border-border bg-surface-2 p-2" />
                {DAYS.map((d) => (
                  <div
                    key={d}
                    className="border-b border-r border-border bg-surface-2 p-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-text-3 last:border-r-0"
                  >
                    {DAY_LABELS[d]}
                  </div>
                ))}

                {/* ── Timeline rows ── */}
                {HOURS.flatMap((hour) => [
                  /* Time label cell */
                  <div
                    key={`t-${hour}`}
                    className="border-b border-r border-border bg-surface-2/40 p-2 text-center text-[11px] font-semibold tabular-nums text-text-3"
                  >
                    {hour}
                  </div>,

                  /* Day cells */
                  ...DAYS.map((day) => {
                    const lesson = entries.find(
                      (e) => e.dayOfWeek === day && entryInHour(e, hour),
                    );
                    return (
                      <div
                        key={`c-${hour}-${day}`}
                        className="min-h-[56px] border-b border-r border-border bg-surface p-1 last:border-r-0 hover:bg-surface-2"
                      >
                        {lesson ? (
                          <div className="flex h-full flex-col gap-0.5 rounded-md border border-primary/20 bg-primary-soft p-2 text-xs">
                            <span className="font-semibold leading-tight text-primary">
                              {lesson.group.name}
                            </span>
                            <span className="text-[10px] tabular-nums text-primary/70">
                              {lesson.startTime}–{lesson.endTime}
                            </span>
                            {lesson.room && (
                              <span className="text-[10px] text-primary/60">{lesson.room}</span>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  }),
                ])}
              </div>
            </div>
          </Card>
        )}
      </div>
      <CreateScheduleModal open={openCreate} onClose={() => setOpenCreate(false)} />
    </AppShell>
  );
}
