'use client';
import { useState } from 'react';
import {
  Clock, CheckCircle2, XCircle, Loader2, Sparkles, Hourglass,
  CalendarDays, BookOpen,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Display, FoilBadge } from '@/components/design';
import { apiClient, tasksApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { cn } from '@/lib/utils';

interface ApiTask {
  id: string;
  title: string;
  description: string | null;
  coinReward: number;
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'OVERDUE';
  deadline: string | null;
  reviewNote?: string | null;
  submittedAt?: string | null;
  createdAt: string;
  createdBy?: { user: { firstName: string; lastName: string } } | null;
}

type TaskTab = 'active' | 'waiting' | 'approved' | 'rejected';

const STATUS_CFG: Record<TaskTab, {
  label: string;
  badgeVariant: 'warning' | 'info' | 'success' | 'danger';
  icon: React.ReactNode;
  emptyText: string;
}> = {
  active:   { label: 'Faol',         badgeVariant: 'warning', icon: <Sparkles className="size-3" />,   emptyText: 'Hozircha faol vazifa yo\'q. O\'qituvchi vazifa berganda bu yerda paydo bo\'ladi.' },
  waiting:  { label: 'Tekshiruvda',  badgeVariant: 'info',    icon: <Hourglass className="size-3" />,  emptyText: 'Tekshiruvda turgan vazifa yo\'q' },
  approved: { label: 'Tasdiqlandi',  badgeVariant: 'success', icon: <CheckCircle2 className="size-3" />, emptyText: 'Hali tasdiqlangan vazifa yo\'q' },
  rejected: { label: 'Rad qilindi',  badgeVariant: 'danger',  icon: <XCircle className="size-3" />,    emptyText: 'Rad qilingan vazifa yo\'q' },
};

function bucketOf(task: ApiTask): TaskTab {
  if (task.status === 'APPROVED') return 'approved';
  if (task.status === 'REJECTED' || task.status === 'OVERDUE') return 'rejected';
  if (task.status === 'SUBMITTED') return 'waiting';
  return 'active';
}

function deadlineState(deadline: string | null) {
  if (!deadline) return null;
  const d = new Date(deadline);
  const diff = d.getTime() - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return { label: 'Muddati o\'tdi', tone: 'danger' as const, daysLeft: days };
  if (days === 0) return { label: 'Bugun', tone: 'warning' as const, daysLeft: 0 };
  if (days === 1) return { label: 'Ertaga', tone: 'warning' as const, daysLeft: 1 };
  if (days <= 3) return { label: `${days} kun`, tone: 'warning' as const, daysLeft: days };
  return { label: d.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' }), tone: 'neutral' as const, daysLeft: days };
}

export default function MyTasksPage() {
  const user = useAuth((s) => s.user);
  const qc = useQueryClient();
  const [tab, setTab] = useState<TaskTab>('active');

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', 'my'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ApiTask[] }>('/tasks/my');
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });

  const submitMutation = useMutation({
    mutationFn: (taskId: string) => tasksApi.submit(taskId),
    onSuccess: () => {
      toast.success("Vazifa o'qituvchiga topshirildi", {
        description: "Tasdiqlangach coin avtomat beriladi",
      });
      qc.invalidateQueries({ queryKey: ['tasks', 'my'] });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Xatolik');
    },
  });

  const buckets = {
    active:   tasks.filter((t) => bucketOf(t) === 'active'),
    waiting:  tasks.filter((t) => bucketOf(t) === 'waiting'),
    approved: tasks.filter((t) => bucketOf(t) === 'approved'),
    rejected: tasks.filter((t) => bucketOf(t) === 'rejected'),
  };

  const list = buckets[tab];
  const totalPending = buckets.active.length + buckets.waiting.length;
  const totalApproved = buckets.approved.length;
  const totalEarned = buckets.approved.reduce((sum, t) => sum + t.coinReward, 0);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
        <header className="mb-6">
          <div className="ep-eyebrow text-text-3">Mening vazifalarim</div>
          <Display size="page" voice="serious" className="mt-1">
            <span className="font-light">Vazifa</span>{' '}
            <span className="ep-headline-soft">jurnali</span>
          </Display>
          <p className="mt-2 text-sm text-text-3">
            O&apos;qituvchi bergan topshiriqlar va ularning holati
          </p>
        </header>

        {/* Stat strip */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          <Card className="p-4">
            <div className="ep-eyebrow text-text-3 mb-1">Kutilmoqda</div>
            <div className="ep-metric text-2xl font-semibold">{totalPending}</div>
            <div className="mt-0.5 text-[11px] text-text-3">
              {buckets.active.length} faol · {buckets.waiting.length} tekshiruvda
            </div>
          </Card>
          <Card className="p-4">
            <div className="ep-eyebrow text-text-3 mb-1">Bajarildi</div>
            <div className="ep-metric text-2xl font-semibold text-success">{totalApproved}</div>
            <div className="mt-0.5 text-[11px] text-text-3">jami tasdiqlangan</div>
          </Card>
          <Card className="p-4">
            <div className="ep-eyebrow text-text-3 mb-1">Yig&apos;ilgan coin</div>
            <FoilBadge variant="filled" className="!text-[20px] !font-semibold">
              +{totalEarned}
            </FoilBadge>
            <div className="mt-0.5 text-[11px] text-text-3">vazifalardan</div>
          </Card>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as TaskTab)}>
          <TabsList className="mb-5">
            {(['active', 'waiting', 'approved', 'rejected'] as TaskTab[]).map((k) => {
              const cfg = STATUS_CFG[k];
              const count = buckets[k].length;
              return (
                <TabsTrigger key={k} value={k}>
                  {cfg.label}
                  {count > 0 && (
                    <Badge variant={cfg.badgeVariant} size="sm" className="ml-1.5">{count}</Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value={tab}>
            {isLoading ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <Card key={i} className="p-5">
                    <Skeleton className="mb-3 h-5 w-20" />
                    <Skeleton className="mb-2 h-4 w-3/4" />
                    <Skeleton className="mb-4 h-3 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </Card>
                ))}
              </div>
            ) : list.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-12 text-center">
                <BookOpen className="size-10 text-text-3/40" />
                <div className="font-semibold">{STATUS_CFG[tab].label} vazifa yo&apos;q</div>
                <div className="max-w-sm text-sm text-text-3">{STATUS_CFG[tab].emptyText}</div>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {list.map((task) => {
                  const bucket = bucketOf(task);
                  const cfg = STATUS_CFG[bucket];
                  const dl = deadlineState(task.deadline);
                  const teacherName = task.createdBy?.user
                    ? `${task.createdBy.user.firstName} ${task.createdBy.user.lastName}`
                    : null;

                  return (
                    <Card
                      key={task.id}
                      className={cn(
                        'group relative flex flex-col gap-3 p-5 transition-all',
                        bucket === 'approved' && 'border-success/30 bg-success/[0.02]',
                        bucket === 'rejected' && 'border-destructive/30 bg-destructive/[0.02]',
                      )}
                    >
                      {/* Top row: status + coin reward */}
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={cfg.badgeVariant} size="sm" className="gap-1">
                          {cfg.icon}
                          {cfg.label}
                        </Badge>
                        <span className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums',
                          bucket === 'approved'
                            ? 'bg-success/10 text-success'
                            : 'bg-gold-soft text-gold',
                        )}>
                          {bucket === 'approved' ? '+' : ''}{task.coinReward} coin
                        </span>
                      </div>

                      {/* Title + description */}
                      <div className="flex-1">
                        <h3 className="text-[15px] font-semibold leading-tight">{task.title}</h3>
                        {task.description && (
                          <p className="mt-1.5 text-[12.5px] leading-snug text-text-2 line-clamp-3">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Meta row */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-3">
                        {dl && (
                          <span className={cn(
                            'inline-flex items-center gap-1',
                            dl.tone === 'danger' && 'text-destructive font-semibold',
                            dl.tone === 'warning' && 'text-warning font-semibold',
                          )}>
                            <Clock className="size-2.5" />
                            <span>{dl.label}</span>
                          </span>
                        )}
                        {teacherName && (
                          <span className="inline-flex items-center gap-1">
                            <span className="text-text-3/70">·</span>
                            <span className="truncate max-w-[140px]">{teacherName}</span>
                          </span>
                        )}
                        {bucket === 'waiting' && task.submittedAt && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-2.5" />
                            <span>Topshirildi: {new Date(task.submittedAt).toLocaleDateString('uz-UZ')}</span>
                          </span>
                        )}
                      </div>

                      {/* Review note (if rejected) */}
                      {task.reviewNote && bucket === 'rejected' && (
                        <div className="rounded-md border border-destructive/20 bg-destructive/5 p-2 text-[11.5px] text-destructive">
                          <strong>Izoh:</strong> {task.reviewNote}
                        </div>
                      )}
                      {task.reviewNote && bucket === 'approved' && (
                        <div className="rounded-md border border-success/20 bg-success/5 p-2 text-[11.5px] text-success">
                          <strong>O&apos;qituvchi:</strong> {task.reviewNote}
                        </div>
                      )}

                      {/* Action button */}
                      {bucket === 'active' && (
                        <Button
                          size="sm"
                          variant="coin"
                          className="w-full"
                          onClick={() => submitMutation.mutate(task.id)}
                          disabled={submitMutation.isPending && submitMutation.variables === task.id}
                        >
                          {submitMutation.isPending && submitMutation.variables === task.id ? (
                            <>
                              <Loader2 className="size-3.5 animate-spin" />
                              Topshirilmoqda...
                            </>
                          ) : (
                            <>
                              <Sparkles className="size-3.5" />
                              Bajardim
                            </>
                          )}
                        </Button>
                      )}
                      {bucket === 'waiting' && (
                        <div className="rounded-md border border-info/20 bg-info/5 px-3 py-2 text-center text-[11.5px] text-info">
                          O&apos;qituvchi tekshiryapti...
                        </div>
                      )}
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
