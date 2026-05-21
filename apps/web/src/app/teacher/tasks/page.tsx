'use client';
import { Check, X, Clock, Plus, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { CoinAmount } from '@/components/shared/coin-amount';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { tasksApi } from '@/lib/api';
import { useModals } from '@/lib/modal-store';

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  coinReward: number;
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'OVERDUE';
  deadline: string | null;
  createdAt: string;
  student: { user: { firstName: string; lastName: string } };
}

export default function TeacherTasksPage() {
  const qc = useQueryClient();
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => tasksApi.list() as Promise<TaskRow[]>,
  });

  const review = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) => tasksApi.review(id, approved),
    onSuccess: (_, vars) => {
      toast.success(vars.approved ? 'Vazifa qabul qilindi · coin berildi' : 'Vazifa rad etildi');
      void qc.invalidateQueries({ queryKey: ['tasks'] });
      void qc.invalidateQueries({ queryKey: ['coins'] });
      void qc.invalidateQueries({ queryKey: ['students'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const pending  = tasks.filter((t) => t.status === 'PENDING' || t.status === 'SUBMITTED');
  const approved = tasks.filter((t) => t.status === 'APPROVED');
  const rejected = tasks.filter((t) => t.status === 'REJECTED');

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-6">
        <PageHeader
          title="Vazifalar"
          description={`${tasks.length} ta vazifa · ${pending.length} ta tekshirilishi kerak`}
          actions={
            <Button size="sm" onClick={() => useModals.getState().open('task')}>
              <Plus className="size-3.5" /> Yangi vazifa
            </Button>
          }
        />

        <Tabs defaultValue="pending">
          <TabsList className="mb-5">
            <TabsTrigger value="pending">
              Tekshirishda
              {pending.length > 0 && (
                <Badge variant="warning" size="sm" className="ml-1.5">{pending.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="approved">
              Yangi yuborilgan
              {approved.length > 0 && (
                <Badge variant="success" size="sm" className="ml-1.5">{approved.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Yakunlangan
              {rejected.length > 0 && (
                <Badge variant="neutral" size="sm" className="ml-1.5">{rejected.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {(['pending', 'approved', 'rejected'] as const).map((tab) => {
            const list = tab === 'pending' ? pending : tab === 'approved' ? approved : rejected;
            return (
              <TabsContent key={tab} value={tab}>
                {isLoading ? (
                  <Card className="p-12 text-center">
                    <div className="mx-auto size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  </Card>
                ) : list.length === 0 ? (
                  <Card className="p-12 text-center text-sm text-text-3">
                    {tab === 'pending' ? "Tekshirilishi kerak bo'lgan vazifalar yo'q" : "Hech narsa yo'q"}
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {list.map((t) => {
                      const studentName = `${t.student.user.firstName} ${t.student.user.lastName}`;
                      return (
                        <Card key={t.id} className="p-4 sm:p-5">
                          <div className="flex flex-wrap items-start gap-3">
                            <UserAvatar name={studentName} size="md" className="shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold">{studentName}</div>
                              <div className="mt-1 text-base font-medium">{t.title}</div>
                              {t.description && (
                                <p className="mt-1 text-sm text-text-3">{t.description}</p>
                              )}
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <CoinAmount value={t.coinReward} size={13} fontWeight={600} />
                                {t.deadline && (
                                  <Badge variant="outline" size="sm" className="gap-1">
                                    <Clock className="size-3" />
                                    {new Date(t.deadline).toLocaleDateString('uz-UZ')}
                                  </Badge>
                                )}
                                {/* Submission timestamp */}
                                <span className="text-[11px] text-text-3 font-mono whitespace-nowrap">
                                  Topshirildi: {new Date(t.createdAt).toLocaleDateString('uz-UZ')}
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            {tab === 'pending' ? (
                              <div className="flex shrink-0 flex-wrap gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => review.mutate({ id: t.id, approved: false })}
                                  disabled={review.isPending}
                                  className="gap-1"
                                >
                                  <X className="size-3.5 text-destructive" /> Rad
                                </Button>
                                <Button
                                  variant="coin"
                                  size="sm"
                                  onClick={() => review.mutate({ id: t.id, approved: true })}
                                  disabled={review.isPending}
                                  className="gap-1"
                                >
                                  {review.isPending ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <Check className="size-3.5" />
                                  )}
                                  Tekshirish
                                </Button>
                              </div>
                            ) : tab === 'approved' ? (
                              <Badge variant="success" size="sm" className="gap-1 shrink-0">
                                <Check className="size-3" /> Qabul
                              </Badge>
                            ) : (
                              <Badge variant="danger" size="sm" className="gap-1 shrink-0">
                                <X className="size-3" /> Rad
                              </Badge>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </AppShell>
  );
}
