'use client';
import { useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, PlayCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { CoinAmount } from '@/components/shared/coin-amount';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';

interface ChildSummary { studentId: string; fullName: string }
interface ApiTask {
  id: string;
  title: string;
  description: string | null;
  coinReward: number;
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'OVERDUE';
  deadline: string | null;
}

type TaskTab = 'active' | 'done' | 'overdue';

const STATUS_META: Record<TaskTab, { label: string; variant: 'success' | 'warning' | 'danger'; icon: React.ReactNode }> = {
  active:  { label: 'Faol',        variant: 'warning', icon: <PlayCircle   className="size-3" /> },
  done:    { label: 'Yakunlangan', variant: 'success', icon: <CheckCircle2 className="size-3" /> },
  overdue: { label: 'Kechikkan',   variant: 'danger',  icon: <AlertCircle  className="size-3" /> },
};

function bucketOf(t: ApiTask): TaskTab {
  if (t.status === 'APPROVED' || t.status === 'SUBMITTED') return 'done';
  if (t.status === 'OVERDUE' || t.status === 'REJECTED') return 'overdue';
  return 'active';
}

function formatDeadline(d: string | null): string {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('uz-UZ'); } catch { return d; }
}

export default function ParentTasksPage() {
  const user = useAuth((s) => s.user);
  const [tab, setTab] = useState<TaskTab>('active');

  const { data: children = [] } = useQuery({
    queryKey: ['parent', 'children'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ChildSummary[] }>('/parents/my-children');
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });
  const childId = children[0]?.studentId;

  const { data: tasks = [] } = useQuery({
    queryKey: ['parent', 'tasks', childId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ApiTask[] }>(`/students/${childId}/tasks`);
      return data.success ? data.data : [];
    },
    enabled: !!childId,
  });

  const active  = tasks.filter((t) => bucketOf(t) === 'active');
  const done    = tasks.filter((t) => bucketOf(t) === 'done');
  const overdue = tasks.filter((t) => bucketOf(t) === 'overdue');
  const lists: Record<TaskTab, ApiTask[]> = { active, done, overdue };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Farzand vazifalari"
          description="Farzandingizga berilgan barcha vazifalar holati"
        />

        <Tabs value={tab} onValueChange={(v) => setTab(v as TaskTab)}>
          <TabsList className="mb-5 w-full sm:w-auto">
            <TabsTrigger value="active" className="flex-1 sm:flex-none">
              Faol
              {active.length > 0 && (
                <Badge variant="warning" size="sm" className="ml-1.5">{active.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="done" className="flex-1 sm:flex-none">Yakunlangan</TabsTrigger>
            <TabsTrigger value="overdue" className="flex-1 sm:flex-none">
              Kechikkan
              {overdue.length > 0 && (
                <Badge variant="danger" size="sm" className="ml-1.5">{overdue.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={tab}>
            {lists[tab].length === 0 ? (
              <Card className="p-12 text-center text-sm text-text-3">
                Bu bo&apos;limda hozircha vazifa yo&apos;q
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {lists[tab].map((task) => {
                  const bucket = bucketOf(task);
                  const s = STATUS_META[bucket];
                  return (
                    <Card key={task.id} className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <Badge variant={s.variant} size="sm" className="gap-1 mb-2">
                            {s.icon}
                            {s.label}
                          </Badge>
                          <div className="font-semibold leading-snug">{task.title}</div>
                          {task.description && (
                            <div className="mt-0.5 text-xs text-text-3">{task.description}</div>
                          )}
                          <div className="mt-3 flex items-center gap-3">
                            <div className="flex items-center gap-1 text-[11px] text-text-3">
                              <Clock className="size-3" />
                              <span className="font-mono">{formatDeadline(task.deadline)}</span>
                            </div>
                            <CoinAmount value={task.coinReward} size={12} fontWeight={600} />
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
