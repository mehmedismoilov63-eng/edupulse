'use client';
import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Pencil, Layers } from 'lucide-react';
import { apiClient, groupsApi } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TeacherLite {
  id: string;
  isActive: boolean;
  specialization: string | null;
  user: { firstName: string; lastName: string; phone: string | null };
  groups?: Array<{ group: { id: string; name: string } }>;
}

interface Props {
  open: boolean;
  onClose: () => void;
  teacher: TeacherLite | null;
}

export function EditTeacherModal({ open, onClose, teacher }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', specialization: '', isActive: true,
  });
  const [groupIds, setGroupIds] = useState<string[]>([]);

  // Mavjud guruhlar — multi-select uchun
  const { data: allGroups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
    enabled: open,
  });

  useEffect(() => {
    if (open && teacher) {
      setForm({
        firstName: teacher.user.firstName,
        lastName: teacher.user.lastName,
        phone: teacher.user.phone ?? '',
        specialization: teacher.specialization ?? '',
        isActive: teacher.isActive,
      });
      setGroupIds(teacher.groups?.map((g) => g.group.id) ?? []);
    }
  }, [open, teacher]);

  const update = useMutation({
    mutationFn: () => apiClient.patch(`/teachers/${teacher!.id}`, {
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone || undefined,
      specialization: form.specialization || undefined,
      isActive: form.isActive,
      groupIds,
    }),
    onSuccess: () => {
      toast.success("O'qituvchi yangilandi");
      qc.invalidateQueries({ queryKey: ['teachers'] });
      qc.invalidateQueries({ queryKey: ['groups'] });
      onClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const toggleGroup = (id: string) => {
    setGroupIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  if (!teacher) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="size-5 text-primary" /> O&apos;qituvchini tahrirlash
          </DialogTitle>
          <DialogDescription>
            {teacher.user.firstName} {teacher.user.lastName}
          </DialogDescription>
        </DialogHeader>

        <form
          className="max-h-[70vh] space-y-3 overflow-y-auto pr-1"
          onSubmit={(e) => { e.preventDefault(); update.mutate(); }}
        >
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium text-text-2">Ism *</label>
              <Input
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required minLength={2}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Familiya *</label>
              <Input
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required minLength={2}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Telefon</label>
            <Input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+998 90 123 45 67"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Mutaxassislik</label>
            <Input
              value={form.specialization}
              onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
              placeholder="Ingliz tili"
            />
          </div>

          {/* Group multi-select */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-text-2">
              <Layers className="size-3.5" />
              Guruhlar ({groupIds.length} ta tanlangan)
            </label>
            <div className="mt-1 max-h-40 overflow-y-auto rounded-md border border-border bg-surface p-2">
              {allGroups.length === 0 ? (
                <p className="p-2 text-xs text-text-3">Hech qanday guruh yo&apos;q. Avval guruh qo&apos;shing.</p>
              ) : (
                allGroups.map((g) => {
                  const checked = groupIds.includes(g.id);
                  return (
                    <label
                      key={g.id}
                      className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-surface-2"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleGroup(g.id)}
                        className="size-3.5 cursor-pointer accent-primary"
                      />
                      <span className="flex-1 truncate">{g.name}</span>
                      {checked && groupIds[0] === g.id && (
                        <Badge variant="primary" size="sm">Asosiy</Badge>
                      )}
                    </label>
                  );
                })
              )}
            </div>
            <p className="mt-0.5 text-[10px] text-text-3">
              Birinchi tanlangan guruh asosiy bo&apos;ladi
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-2/40 p-3">
            <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
              <span>Faol holatda</span>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                className="size-4 cursor-pointer accent-primary"
              />
            </label>
          </div>

          <DialogFooter className="sticky bottom-0 -mx-1 bg-surface pt-3">
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Saqlash
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
