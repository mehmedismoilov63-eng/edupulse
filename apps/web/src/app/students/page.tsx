'use client';
import { useState } from 'react';
import { Search, Plus, Download, MoreVertical, Users, Pencil, Ban, Trash2, Play } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { CoinAmount } from '@/components/shared/coin-amount';
import { LevelBadge, levelFor } from '@/components/shared/level-badge';
import { StreakChip } from '@/components/shared/streak-chip';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserAvatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { studentsApi, groupsApi } from '@/lib/api';
import { CreateStudentModal } from '@/components/modals/create-student-modal';
import { EditStudentModal } from '@/components/modals/edit-student-modal';
import { CsvImportModal } from '@/components/modals/csv-import-modal';
import { EmptyState } from '@/components/shared/empty-state';

interface StudentRow {
  id: string;
  status: string;
  coinBalance: number;
  totalCoinsEarned: number;
  currentStreak: number;
  birthDate?: string | null;
  user: { firstName: string; lastName: string; email: string | null; phone: string | null };
  groups: Array<{ group: { id: string; name: string; color: string | null } }>;
  parentLinks: Array<{ parent: { user: { firstName: string; lastName: string } } }>;
}

const COL_HEADERS = ['#', "Ism familiya", 'Guruh', 'Sath', 'Coin', 'Davomat %', 'Amallar'];
// Columns hidden on mobile: index 3 (Sath), 5 (Davomat%)
const COL_MOBILE_HIDDEN = new Set([3, 5]);

export default function StudentsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('');
  const [openCreate, setOpenCreate] = useState(false);
  const [openImport, setOpenImport] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRow | null>(null);

  // ── Mutations: block, unblock, delete ──────────────────────────────────
  const refresh = () => qc.invalidateQueries({ queryKey: ['students'] });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' }) =>
      apiClient.patch(`/students/${id}`, { status }),
    onSuccess: (_d, vars) => {
      toast.success(vars.status === 'PAUSED' ? 'Bloklandi' : vars.status === 'ARCHIVED' ? 'Arxivlandi' : 'Faollashtirildi');
      refresh();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  // Hard delete o'rniga soft-archive — coin tarixi, davomat saqlanadi.
  const archive = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/students/${id}`, { status: 'ARCHIVED' }),
    onSuccess: () => { toast.success('Arxivga ko\'chirildi'); refresh(); },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const confirmDelete = (id: string, name: string) => {
    if (window.confirm(`"${name}" — arxivga ko'chirilsinmi? Ro'yxatlardan yashiriladi, lekin tarix saqlanadi.`)) {
      archive.mutate(id);
    }
  };

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list() as Promise<Array<{ id: string; name: string }>>,
  });

  const { data: resp, isLoading } = useQuery({
    queryKey: ['students', { search, groupFilter }],
    queryFn: () => studentsApi.list({ search: search || undefined, groupId: groupFilter || undefined, limit: 100 }),
  });

  const students = (resp?.data as StudentRow[] | undefined) ?? [];

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="O'quvchilar"
          description={`${students.length} ta o'quvchi`}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOpenImport(true)}
              >
                <Download className="size-3.5" /> CSV import
              </Button>
              <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
                <Plus className="size-3.5" /> Yangi o'quvchi
              </Button>
            </>
          }
        />

        {/* Filter bar */}
        <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
          <div className="relative max-w-xs flex-1" role="search" aria-label="O'quvchilarni qidirish">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3 pointer-events-none" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki ota-ona..."
              className="pl-9"
              aria-label="O'quvchi yoki ota-ona ismi"
              type="search"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant={groupFilter === '' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setGroupFilter('')}
            >
              Hammasi
            </Button>
            {groups.slice(0, 4).map((g) => (
              <Button
                key={g.id}
                variant={groupFilter === g.id ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setGroupFilter(g.id)}
              >
                {g.name.split('·')[0]?.trim()}
              </Button>
            ))}
          </div>
        </Card>

        {/* Table card */}
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-2 border-b border-border">
                  {COL_HEADERS.map((h, i) => (
                    <th
                      key={h}
                      className={[
                        'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-text-3 text-left',
                        i === 0 ? 'w-10' : '',
                        i === COL_HEADERS.length - 1 ? 'w-14 text-right' : '',
                        COL_MOBILE_HIDDEN.has(i) ? 'hidden sm:table-cell' : '',
                      ].join(' ')}
                    >
                      {i === 0 ? '#' : h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-border last:border-0">
                      <td className="px-4 py-3"><Skeleton className="h-4 w-6" /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-7 w-7 rounded-full" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-3 w-28" />
                            <Skeleton className="h-2.5 w-20" />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-14" /></td>
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-2 w-24 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-7 w-7 rounded-md ml-auto" /></td>
                    </tr>
                  ))
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        icon={Users}
                        title={search || groupFilter ? 'Hech narsa topilmadi' : "Hozircha o'quvchilar yo'q"}
                        description={
                          search || groupFilter
                            ? "Boshqa kalit so'z yoki guruh bilan urinib ko'ring."
                            : "Birinchi o'quvchini qo'shib, coinlar va gamifikatsiyani boshlang."
                        }
                        action={
                          !search && !groupFilter ? (
                            <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
                              <Plus className="size-3.5" /> Birinchi o'quvchini qo'shing
                            </Button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  students.map((s, idx) => {
                    const name = `${s.user.firstName} ${s.user.lastName}`;
                    const g = s.groups[0]?.group;
                    const level = levelFor(s.totalCoinsEarned);

                    return (
                      <tr
                        key={s.id}
                        className="border-b border-border last:border-0 transition-colors hover:bg-surface-2"
                      >
                        {/* # */}
                        <td className="px-4 py-3 tabular-nums text-[12px] text-text-3">
                          {idx + 1}
                        </td>

                        {/* Name + Avatar */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={name} size="sm" />
                            <div>
                              <div className="text-sm font-medium text-text leading-tight">{name}</div>
                              <div className="mt-0.5 text-[11px] text-text-3">
                                {s.parentLinks?.[0]
                                  ? `Ota-ona: ${s.parentLinks[0].parent.user.firstName}`
                                  : 'Ota-ona ulanmagan'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Group */}
                        <td className="px-4 py-3">
                          {g ? (
                            <Badge variant="neutral" size="sm">{g.name.split('·')[0]?.trim()}</Badge>
                          ) : (
                            <span className="text-text-3">—</span>
                          )}
                        </td>

                        {/* Level */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          <LevelBadge level={level} size="sm" />
                        </td>

                        {/* Coin */}
                        <td className="px-4 py-3">
                          <CoinAmount value={s.coinBalance} size={13} />
                        </td>

                        {/* Attendance */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          {s.currentStreak > 0 ? (
                            <StreakChip days={s.currentStreak} size="sm" />
                          ) : (
                            <span className="text-text-3">-</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-3 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label="Amallar" className="h-7 w-7">
                                <MoreVertical className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => setEditingStudent(s)}>
                                <Pencil className="size-4" /> Tahrirlash
                              </DropdownMenuItem>
                              {s.status === 'PAUSED' ? (
                                <DropdownMenuItem
                                  onSelect={() => setStatus.mutate({ id: s.id, status: 'ACTIVE' })}
                                >
                                  <Play className="size-4" /> Faollashtirish
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onSelect={() => setStatus.mutate({ id: s.id, status: 'PAUSED' })}
                                >
                                  <Ban className="size-4" /> Bloklash
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:bg-destructive-soft focus:text-destructive"
                                onSelect={() => confirmDelete(s.id, `${s.user.firstName} ${s.user.lastName}`)}
                              >
                                <Trash2 className="size-4" /> Arxivlash
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <CreateStudentModal open={openCreate} onClose={() => setOpenCreate(false)} />
        <CsvImportModal open={openImport} onClose={() => setOpenImport(false)} />
        <EditStudentModal
          open={!!editingStudent}
          onClose={() => setEditingStudent(null)}
          student={editingStudent}
        />
      </div>
    </AppShell>
  );
}
