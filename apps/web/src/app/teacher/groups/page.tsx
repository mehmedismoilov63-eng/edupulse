'use client';
import { Users, Calendar, ArrowRight, PlayCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { groupsApi } from '@/lib/api';

export default function TeacherGroupsPage() {
  const router = useRouter();
  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
  });

  const totalStudents = groups.reduce((s, g) => s + g.studentsCount, 0);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-6">
        <PageHeader
          title="Guruhlarim"
          description={`${groups.length} ta guruh · ${totalStudents} ta o'quvchi`}
        />

        {isLoading ? (
          <Card className="p-12 text-center text-sm text-text-3">Yuklanmoqda...</Card>
        ) : groups.length === 0 ? (
          <Card className="p-12 text-center text-sm text-text-3">
            Hozircha guruhlar biriktirilmagan
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 min-w-0">
            {groups.map((group) => (
              <Card key={group.id} className="p-5 flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white text-sm font-bold"
                    style={{ background: group.color ?? 'var(--primary-ink)' }}
                  >
                    {group.name.split('·')[0]?.trim().slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold leading-snug truncate">{group.name}</div>
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-text-3">
                      <Calendar className="size-3" />
                      <span>Jadval backend'dan</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col items-center rounded-lg bg-surface-2 px-2 py-2.5 text-center border border-border">
                    <Users className="size-3.5 text-text-3 mb-1" />
                    <span className="text-lg font-semibold tabular-nums leading-none">{group.studentsCount}</span>
                    <span className="mt-0.5 text-[10px] text-text-3">o'quvchi</span>
                  </div>
                  <div className="flex flex-col items-center rounded-lg bg-surface-2 px-2 py-2.5 text-center border border-border">
                    <span className="text-sm mb-1">👨‍🏫</span>
                    <span className="text-lg font-semibold tabular-nums leading-none">{group.teacherNames.length}</span>
                    <span className="mt-0.5 text-[10px] text-text-3">o'qituvchi</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline" size="sm" className="flex-1 gap-1"
                    onClick={() => toast.info('Guruh tafsilot sahifasi tez orada', { description: group.name })}
                  >
                    <ArrowRight className="size-3.5" />
                    Tafsilot
                  </Button>
                  <Button
                    size="sm" className="flex-1 gap-1" variant="coin"
                    onClick={() => router.push('/teacher/attendance')}
                  >
                    <PlayCircle className="size-3.5" />
                    Darsga kirish
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {groups.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {groups.map((g) => (
              <Badge key={g.id} variant="outline" size="md" className="gap-1.5">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: g.color ?? 'var(--primary-ink)' }}
                />
                {g.name.split('·')[0]?.trim()} · {g.studentsCount} ta
              </Badge>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
