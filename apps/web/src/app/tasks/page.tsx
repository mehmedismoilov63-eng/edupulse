'use client';
import { useState } from 'react';
import { CheckSquare, Clock, CheckCircle2, XCircle, Plus, Calendar } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { CoinAmount } from '@/components/shared/coin-amount';
import { EmptyState } from '@/components/shared/empty-state';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/ui/avatar';
import { tasksApi } from '@/lib/api';
import type { TaskListItem } from '@/lib/api';
import { CreateTaskModal } from '@/components/modals/create-task-modal';

// ── Status helpers ─────────────────────────────────────────────────────────────
function statusBadge(status: string) {
  switch (status) {
    case 'PENDING':  return <Badge variant="warning" size="sm">Tekshirilmoqda</Badge>;
    case 'APPROVED': return <Badge variant="success" size="sm">Tasdiqlandi</Badge>;
    case 'REJECTED': return <Badge variant="danger"  size="sm">Rad etildi</Badge>;
    case 'OVERDUE':  return <Badge variant="danger"  size="sm">Muddati o'tdi</Badge>;
    default:         return <Badge variant="neutral" size="sm">{status}</Badge>;
  }
}

function formatDeadline(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function TaskCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="mb-1.5 h-5 w-3/4" />
      <Skeleton className="mb-4 h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="mt-4 flex items-center justify-between">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-4 w-16" />
      </div>
    </div>
  );
}

const TAB_KEYS = ['all', 'pending', 'approved', 'rejected'] as const;
type TabKey = typeof TAB_KEYS[number];

const TAB_LABELS: Record<TabKey, string> = {
  all:      'Hammasi',
  pending:  'Tekshirishda',
  approved: 'Yakunlandi',
  rejected: 'Bekor qilingan',
};

// ── Task Card ──────────────────────────────────────────────────────────────────
interface TaskCardProps {
  task: TaskListItem;
  onApprove: (id: string) => void;
  onReject:  (id: string) => void;
  isPending: boolean;
}

function TaskCard({ task, onApprove, onReject, isPending }: TaskCardProps) {
  const studentName = `${task.student.user.firstName} ${task.student.user.lastName}`;
  const deadline = formatDeadline(task.deadline);

  return (
    <Card className="flex flex-col gap-3 p-4 transition-shadow hover:shadow-sm">
      {/* Top: status + coin */}
      <div className="flex items-start justify-between gap-2">
        {statusBadge(task.status)}
        <CoinAmount value={task.coinReward} size={13} color="var(--gold-hex, #c89018)" fontWeight={600} />
      </div>

      {/* Title */}
      <div>
        <h3 className="text-sm font-semibold leading-snug text-text">{task.title}</h3>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-3">
            {task.description}
          </p>
        )}
      </div>

      {/* Bottom row: student + deadline */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <UserAvatar name={studentName} size="sm" />
          <span className="text-xs font-medium text-text-2">{studentName}</span>
        </div>
        {deadline && (
          <div className="flex items-center gap-1 text-[11px] tabular-nums text-text-3">
            <Calendar className="size-3" />
            {deadline}
          </div>
        )}
      </div>

      {/* Action row for PENDING tasks */}
      {task.status === 'PENDING' && (
        <div className="flex gap-2">
          <Button
            variant="soft"
            size="sm"
            className="flex-1 text-xs"
            disabled={isPending}
            onClick={() => onApprove(task.id)}
          >
            <CheckCircle2 className="size-3.5" />
            Tasdiqlash
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs text-destructive hover:text-destructive"
            disabled={isPending}
            onClick={() => onReject(task.id)}
          >
            <XCircle className="size-3.5" />
            Rad etish
          </Button>
        </div>
      )}
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function TasksPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [openCreate, setOpenCreate] = useState(false);

  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksApi.list,
  });

  // Review mutation (preserved)
  const reviewMutation = useMutation({
    mutationFn: ({ id, approved, note }: { id: string; approved: boolean; note?: string }) =>
      tasksApi.review(id, approved, note),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // KPI
  const activeCount   = tasks.filter((t) => t.status === 'PENDING').length;
  const reviewCount   = tasks.filter((t) => t.status === 'PENDING').length;
  const approvedMonth = tasks.filter((t) => {
    if (t.status !== 'APPROVED') return false;
    if (!t.reviewedAt) return false;
    const d = new Date(t.reviewedAt);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  // Filtered list
  const filtered = tasks.filter((t) => {
    if (activeTab === 'all')      return true;
    if (activeTab === 'pending')  return t.status === 'PENDING';
    if (activeTab === 'approved') return t.status === 'APPROVED';
    if (activeTab === 'rejected') return t.status === 'REJECTED' || t.status === 'OVERDUE';
    return true;
  });

  const tabCount = (key: TabKey) => {
    if (key === 'all')      return tasks.length;
    if (key === 'pending')  return tasks.filter((t) => t.status === 'PENDING').length;
    if (key === 'approved') return tasks.filter((t) => t.status === 'APPROVED').length;
    if (key === 'rejected') return tasks.filter((t) => t.status === 'REJECTED' || t.status === 'OVERDUE').length;
    return 0;
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Vazifalar"
          description="Vazifa berish, tekshirish va mukofotlash"
          actions={
            <Button size="sm" onClick={() => setOpenCreate(true)}>
              <Plus className="size-3.5" />
              Yangi vazifa
            </Button>
          }
        />

        {/* ── KPI row ── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Faol vazifalar"
            value={activeCount}
            icon={Clock}
            hint="Bajarilishini kutmoqda"
          />
          <StatCard
            label="Tekshirilmoqda"
            value={reviewCount}
            icon={CheckSquare}
            hint="O'qituvchi tekshiruvi kutilmoqda"
            delta={reviewCount > 0 ? `${reviewCount} ta` : undefined}
            deltaDir="down"
          />
          <StatCard
            label="Bu oy yakunlandi"
            value={approvedMonth}
            icon={CheckCircle2}
            iconColor="green"
            hint="Tasdiqlangan va coin berilgan"
          />
        </div>

        {/* ── Tab filter ── */}
        <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
        <div className="flex gap-1 rounded-md border border-border bg-surface-2 p-1 w-max sm:w-fit">
          {TAB_KEYS.map((key) => {
            const count = tabCount(key);
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={[
                  'inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 text-sm font-medium transition-all',
                  activeTab === key
                    ? 'bg-surface text-text shadow-xs'
                    : 'text-text-2 hover:text-text',
                ].join(' ')}
              >
                {TAB_LABELS[key]}
                {count > 0 && (
                  <Badge
                    variant={key === 'pending' ? 'warning' : 'neutral'}
                    size="sm"
                    className="px-1.5 py-0 text-[10px]"
                  >
                    {count}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
        </div>

        {/* ── Task grid ── */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <TaskCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={CheckSquare}
              title="Vazifalar yo'q"
              description="Bu bo'limda hali vazifa qo'shilmagan."
              action={
                activeTab === 'all' ? (
                  <Button size="sm" onClick={() => setOpenCreate(true)}>
                    <Plus className="size-3.5" />
                    Yangi vazifa
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isPending={reviewMutation.isPending}
                onApprove={(id) => reviewMutation.mutate({ id, approved: true })}
                onReject={(id)  => reviewMutation.mutate({ id, approved: false })}
              />
            ))}
          </div>
        )}
      </div>

      <CreateTaskModal open={openCreate} onClose={() => setOpenCreate(false)} />
    </AppShell>
  );
}
