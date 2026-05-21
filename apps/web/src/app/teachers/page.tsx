'use client';
import { useState } from 'react';
import { Plus, MoreVertical, UserCircle, Pencil, Ban, Trash2, Search, Play } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { apiClient } from '@/lib/api';
import { PageHeader } from '@/components/shared/page-header';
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
import { teachersApi } from '@/lib/api';
import { CreateTeacherModal } from '@/components/modals/create-teacher-modal';
import { EditTeacherModal } from '@/components/modals/edit-teacher-modal';
import { EmptyState } from '@/components/shared/empty-state';

interface TeacherRow {
  id: string;
  specialization: string | null;
  isActive: boolean;
  user: { firstName: string; lastName: string; email: string | null; phone: string | null };
  groups: Array<{ group: { id: string; name: string } }>;
}

const COL_HEADERS = ['#', "Ism familiya", 'Fanlar', 'Guruhlari', 'Bu hafta coin', 'Davomati', 'Amallar'];
// Columns hidden on mobile: index 2 (Fanlar), 4 (Bu hafta coin), 5 (Davomati)
const COL_MOBILE_HIDDEN = new Set([2, 4, 5]);

export default function TeachersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherRow | null>(null);

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => teachersApi.list() as Promise<TeacherRow[]>,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ['teachers'] });

  const setActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiClient.patch(`/teachers/${id}`, { isActive }),
    onSuccess: (_d, v) => { toast.success(v.isActive ? 'Faollashtirildi' : 'Bloklandi'); refresh(); },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/teachers/${id}`),
    onSuccess: () => { toast.success("O'chirildi"); refresh(); },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const confirmDelete = (id: string, name: string) => {
    if (window.confirm(`"${name}" — rostdan o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.`)) {
      remove.mutate(id);
    }
  };

  const active = teachers.filter((t) => t.isActive);

  const filtered = search
    ? teachers.filter((t) => {
        const name = `${t.user.firstName} ${t.user.lastName}`.toLowerCase();
        return name.includes(search.toLowerCase());
      })
    : teachers;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="O'qituvchilar"
          description={`${active.length} ta faol · jami ${teachers.length} ta`}
          actions={
            <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
              <Plus className="size-3.5" /> Yangi o'qituvchi
            </Button>
          }
        />

        {/* Filter bar */}
        <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
          <div className="relative max-w-xs flex-1" role="search" aria-label="O'qituvchilarni qidirish">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3 pointer-events-none" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="O'qituvchi ismi..."
              className="pl-9"
              aria-label="O'qituvchi ismi"
              type="search"
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant={active.length === teachers.length ? 'success' : 'warning'} size="sm">
              {active.length}/{teachers.length} faol
            </Badge>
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
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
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
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-5 w-24 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-4 w-14" /></td>
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-2 w-24 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-7 w-7 rounded-md ml-auto" /></td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        icon={UserCircle}
                        title={search ? 'Hech narsa topilmadi' : "O'qituvchilar topilmadi"}
                        description={
                          search
                            ? "Boshqa kalit so'z bilan qidiring."
                            : "Birinchi o'qituvchini qo'shing va guruhlarni boshqaring."
                        }
                        action={
                          !search ? (
                            <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
                              <Plus className="size-3.5" /> Yangi o'qituvchi qo'shing
                            </Button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  filtered.map((t, idx) => {
                    const name = `${t.user.firstName} ${t.user.lastName}`;

                    return (
                      <tr
                        key={t.id}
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
                                {t.user.email ?? 'Email yo\'q'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Fanlar (specialization chips) */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          {t.specialization ? (
                            <Badge variant="info" size="sm">{t.specialization}</Badge>
                          ) : (
                            <span className="text-text-3">—</span>
                          )}
                        </td>

                        {/* Groups count */}
                        <td className="px-4 py-3">
                          {t.groups.length === 0 ? (
                            <span className="text-text-3">—</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1">
                              {t.groups.slice(0, 2).map((g, gi) => (
                                <Badge key={gi} variant="neutral" size="sm">
                                  {g.group.name.split('·')[0]?.trim()}
                                </Badge>
                              ))}
                              {t.groups.length > 2 && (
                                <span className="text-[11px] font-medium text-text-3">
                                  +{t.groups.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Weekly coin */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          <span className="text-text-3">-</span>
                        </td>

                        {/* Attendance */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          {t.isActive ? (
                            <span className="text-text-3">-</span>
                          ) : (
                            <Badge variant="neutral" size="sm">Faol emas</Badge>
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
                              <DropdownMenuItem onSelect={() => setEditingTeacher(t)}>
                                <Pencil className="size-4" /> Tahrirlash
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => setActive.mutate({ id: t.id, isActive: !t.isActive })}
                              >
                                {t.isActive ? <Ban className="size-4" /> : <Play className="size-4" />}
                                {t.isActive ? 'Bloklash' : 'Faollashtirish'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:bg-destructive-soft focus:text-destructive"
                                onSelect={() => confirmDelete(t.id, `${t.user.firstName} ${t.user.lastName}`)}
                              >
                                <Trash2 className="size-4" /> O'chirish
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

        <CreateTeacherModal open={openCreate} onClose={() => setOpenCreate(false)} />
        <EditTeacherModal
          open={!!editingTeacher}
          onClose={() => setEditingTeacher(null)}
          teacher={editingTeacher}
        />
      </div>
    </AppShell>
  );
}
