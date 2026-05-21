'use client';
import { useState } from 'react';
import { Layers, Plus, Users, Search, Settings, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { CoinAmount } from '@/components/shared/coin-amount';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserAvatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { groupsApi } from '@/lib/api';
import { CreateGroupModal } from '@/components/modals/create-group-modal';
import { EmptyState } from '@/components/shared/empty-state';

export default function GroupsPage() {
  const [search, setSearch] = useState('');
  const [openCreate, setOpenCreate] = useState(false);

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
  });

  const filtered = search
    ? groups.filter((g) => g.name.toLowerCase().includes(search.toLowerCase()))
    : groups;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Guruhlar"
          description={`${groups.length} ta faol guruh`}
          actions={
            <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
              <Plus className="size-3.5" /> Yangi guruh
            </Button>
          }
        />

        {/* Filter bar */}
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-3">
          <div className="relative max-w-xs flex-1" role="search" aria-label="Guruhlarni qidirish">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3 pointer-events-none" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Guruh nomi..."
              className="pl-9"
              aria-label="Guruh nomi"
              type="search"
            />
          </div>
          {search && (
            <span className="text-xs text-text-3">
              {filtered.length} ta topildi
            </span>
          )}
        </Card>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden p-0">
                <div className="p-4 border-b border-border">
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-10 w-10 rounded-md flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-5 w-36" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <div key={j} className="space-y-1.5 text-center">
                        <Skeleton className="h-2.5 w-14 mx-auto" />
                        <Skeleton className="h-5 w-10 mx-auto" />
                      </div>
                    ))}
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-6 w-6 rounded-full" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <div className="flex gap-2 border-t border-border p-3">
                  <Skeleton className="h-8 flex-1 rounded-md" />
                  <Skeleton className="h-8 flex-1 rounded-md" />
                </div>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={Layers}
              title={search ? 'Hech narsa topilmadi' : "Hozircha guruhlar yo'q"}
              description={
                search
                  ? "Boshqa nom bilan qidiring."
                  : "Birinchi guruhni yarating va o'quvchilarni qo'shing."
              }
              action={
                !search ? (
                  <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
                    <Plus className="size-3.5" /> Birinchi guruhni yarating
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((g) => {
              const totalCoins = g.students.reduce((a, s) => a + s.student.coinBalance, 0);
              const teacher = g.teachers[0]?.teacher;
              const teacherName = teacher
                ? `${teacher.user.firstName} ${teacher.user.lastName}`
                : g.teacherNames[0] ?? null;

              // Derive a short class code from name (e.g. "A1", "B2")
              const codeMatch = g.name.match(/[A-Za-z]\d+/);
              const classCode = codeMatch ? codeMatch[0].toUpperCase() : g.name.slice(0, 2).toUpperCase();

              return (
                <Card
                  key={g.id}
                  className="group overflow-hidden p-0 transition-all hover:border-border-strong hover:shadow-sm hover:scale-[1.01] duration-200"
                >
                  {/* Header */}
                  <div className="flex items-start gap-3 p-4 pb-3 border-b border-border">
                    {/* Class code badge */}
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md font-bold text-sm"
                      style={{
                        background: g.color ?? 'var(--primary-ink)',
                        color: 'var(--accent-bright, #9af0c4)',
                      }}
                    >
                      {classCode}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[15px] font-semibold text-text leading-tight">
                          {g.name.split('·')[0]?.trim()}
                        </span>
                        {g.isActive ? (
                          <Badge variant="success" size="sm">Faol</Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">Arxiv</Badge>
                        )}
                      </div>
                      {g.name.includes('·') && (
                        <div className="mt-0.5 truncate text-[12px] text-text-3">
                          {g.name.split('·').slice(1).join('·').trim()}
                        </div>
                      )}
                      {g.description && (
                        <div className="mt-0.5 truncate text-[12px] text-text-3">{g.description}</div>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-4">
                    {/* 3 mini-stats */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-text-3">
                          O'quvchilar
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-1">
                          <Users className="size-3.5 text-text-3" />
                          <span className="text-[17px] font-semibold tabular-nums text-text">
                            {g.studentsCount}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-text-3">
                          Davomat
                        </div>
                        <div className="mt-1 text-[17px] font-semibold tabular-nums text-text">
                          -
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-text-3">
                          Coin/oy
                        </div>
                        <div className="mt-1">
                          {totalCoins > 0 ? (
                            <CoinAmount value={totalCoins} size={13} fontWeight={600} />
                          ) : (
                            <span className="text-text-3">-</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Teacher row */}
                    <div className="flex items-center gap-2">
                      {teacherName ? (
                        <>
                          <UserAvatar name={teacherName} size="sm" />
                          <span className="text-[12px] text-text-2 truncate">{teacherName}</span>
                        </>
                      ) : (
                        <>
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-3">
                            <Users className="size-3.5 text-text-3" />
                          </div>
                          <span className="text-[12px] text-text-3">O'qituvchi yo'q</span>
                        </>
                      )}

                      {/* Student avatar stack */}
                      {g.students.length > 0 && (
                        <div className="ml-auto flex -space-x-1.5">
                          {g.students.slice(0, 4).map((sg, i) => {
                            const sName = `${sg.student.user.firstName} ${sg.student.user.lastName}`;
                            return (
                              <UserAvatar
                                key={i}
                                name={sName}
                                size="sm"
                                className="border-2 border-surface ring-0"
                              />
                            );
                          })}
                          {g.students.length > 4 && (
                            <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-surface-3 text-[10px] font-semibold text-text-2">
                              +{g.students.length - 4}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex gap-2 border-t border-border p-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1.5"
                      onClick={() => toast.info('Guruh tafsilot sahifasi tez orada', { description: g.name })}
                    >
                      <ArrowRight className="size-3.5" /> Tafsilot
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 gap-1.5"
                      onClick={() => toast.info("Guruh boshqaruvi tez orada", { description: g.name })}
                    >
                      <Settings className="size-3.5" /> Boshqarish
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <CreateGroupModal open={openCreate} onClose={() => setOpenCreate(false)} />
      </div>
    </AppShell>
  );
}
