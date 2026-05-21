'use client';
import { useState } from 'react';
import { Plus, Heart, Phone, Search, MoreVertical, Pencil, Trash2, MessageCircle } from 'lucide-react';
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
import { parentsApi } from '@/lib/api';
import { CreateParentModal } from '@/components/modals/create-parent-modal';
import { EditParentModal } from '@/components/modals/edit-parent-modal';

interface ParentRow {
  id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    telegramLinked?: boolean;
    lastLoginAt?: string | null;
  };
  children: Array<{ student: { user: { firstName: string; lastName: string } } }>;
}

const COL_HEADERS = ['#', 'Ism familiya', 'Farzandlari', 'Telefon', 'Telegram', 'Oxirgi kirish', 'Amallar'];
// Columns hidden on mobile: index 4 (Telegram), 5 (Oxirgi kirish)
const COL_MOBILE_HIDDEN = new Set([4, 5]);

export default function ParentsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const [editingParent, setEditingParent] = useState<ParentRow | null>(null);

  const { data: parents = [], isLoading } = useQuery({
    queryKey: ['parents'],
    queryFn: () => parentsApi.list() as Promise<ParentRow[]>,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/parents/${id}`),
    onSuccess: () => { toast.success("O'chirildi"); qc.invalidateQueries({ queryKey: ['parents'] }); },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const confirmDelete = (id: string, name: string) => {
    if (window.confirm(`"${name}" — rostdan o'chirilsinmi? Farzand bog'lanmalar ham yo'qoladi.`)) {
      remove.mutate(id);
    }
  };

  const filtered = search
    ? parents.filter((p) => {
        const name = `${p.user.firstName} ${p.user.lastName}`.toLowerCase();
        const phone = (p.user.phone ?? '').toLowerCase();
        return name.includes(search.toLowerCase()) || phone.includes(search.toLowerCase());
      })
    : parents;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Ota-onalar"
          description={`${parents.length} ta ota-ona`}
          actions={
            <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
              <Plus className="size-3.5" /> Yangi ota-ona
            </Button>
          }
        />

        {/* Filter bar */}
        <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki telefon..."
              className="pl-9"
            />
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
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-24 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                      <td className="hidden sm:table-cell px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-7 w-7 rounded-md ml-auto" /></td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="flex flex-col items-center justify-center gap-3 py-16">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-2">
                          <Heart className="size-7 text-text-3" />
                        </div>
                        <p className="text-sm font-medium text-text-2">
                          {search ? 'Hech narsa topilmadi' : "Hozircha ota-onalar yo'q"}
                        </p>
                        {!search && (
                          <Button variant="primary" size="sm" onClick={() => setOpenCreate(true)}>
                            <Plus className="size-3.5" /> Birinchi ota-onani qo'shing
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((p, idx) => {
                    const name = `${p.user.firstName} ${p.user.lastName}`;
                    const lastLogin = p.user.lastLoginAt
                      ? new Date(p.user.lastLoginAt).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })
                      : null;

                    return (
                      <tr
                        key={p.id}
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
                            <div className="text-sm font-medium text-text">{name}</div>
                          </div>
                        </td>

                        {/* Children count + names tooltip */}
                        <td className="px-4 py-3">
                          {p.children.length === 0 ? (
                            <span className="text-text-3">—</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1" title={p.children.map(c => `${c.student.user.firstName} ${c.student.user.lastName}`).join(', ')}>
                              <Badge variant="primary" size="sm">
                                {p.children.length} farzand
                              </Badge>
                              <span className="text-[11px] text-text-3 truncate max-w-[120px]">
                                {p.children[0]?.student.user.firstName}
                                {p.children.length > 1 && ` +${p.children.length - 1}`}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Phone */}
                        <td className="px-4 py-3">
                          {p.user.phone ? (
                            <a
                              href={`tel:${p.user.phone}`}
                              className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-text-2 hover:text-primary transition-colors"
                            >
                              <Phone className="size-3 text-text-3" />
                              {p.user.phone}
                            </a>
                          ) : (
                            <span className="text-text-3">—</span>
                          )}
                        </td>

                        {/* Telegram */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          {p.user.telegramLinked ? (
                            <Badge variant="info" size="sm">
                              <MessageCircle className="size-3" /> Ulangan
                            </Badge>
                          ) : (
                            <Badge variant="neutral" size="sm">Ulanmagan</Badge>
                          )}
                        </td>

                        {/* Last login */}
                        <td className="hidden sm:table-cell px-4 py-3 tabular-nums text-[12px] text-text-3 font-mono">
                          {lastLogin ?? '-'}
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
                              <DropdownMenuItem onSelect={() => setEditingParent(p)}>
                                <Pencil className="size-4" /> Tahrirlash
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:bg-destructive-soft focus:text-destructive"
                                onSelect={() => confirmDelete(p.id, `${p.user.firstName} ${p.user.lastName}`)}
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

        <CreateParentModal open={openCreate} onClose={() => setOpenCreate(false)} />
        <EditParentModal
          open={!!editingParent}
          onClose={() => setEditingParent(null)}
          parent={editingParent}
        />
      </div>
    </AppShell>
  );
}
