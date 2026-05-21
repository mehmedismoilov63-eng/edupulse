'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, UserCircle } from 'lucide-react';
import { teachersCreate, groupsApi, type CreateTeacherPayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateTeacherModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateTeacherPayload>({
    firstName: '', lastName: '', phone: '', specialization: '', groupIds: [],
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list() as Promise<Array<{ id: string; name: string }>>,
    enabled: open,
  });

  const create = useMutation({
    mutationFn: (payload: CreateTeacherPayload) => teachersCreate.create(payload),
    onSuccess: () => {
      toast.success("O'qituvchi qo'shildi", {
        description: `${form.firstName} — vaqtinchalik parol: changeme123`,
      });
      void qc.invalidateQueries({ queryKey: ['teachers'] });
      onClose();
      setTimeout(() => setForm({ firstName: '', lastName: '', phone: '', specialization: '', groupIds: [] }), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCircle className="size-5 text-primary" /> Yangi o'qituvchi
          </DialogTitle>
          <DialogDescription>
            Vaqtinchalik parol: <code className="text-xs">changeme123</code> · Birinchi kirishda o'zgartirish so'raladi
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}>
          <div className="grid grid-cols-2 gap-2">
            <Input value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} required minLength={2} placeholder="Ism *" />
            <Input value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} required minLength={2} placeholder="Familiya *" />
          </div>
          <Input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required placeholder="Telefon * (login uchun, +998...)" />
          <Input value={form.specialization ?? ''} onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))} placeholder="Mutaxassislik (masalan: Ingliz tili)" />
          <div>
            <label className="text-xs font-medium text-text-2">Guruhga biriktirish (ixtiyoriy)</label>
            <select
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              value={form.groupIds?.[0] ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, groupIds: e.target.value ? [e.target.value] : [] }))}
            >
              <option value="">— Guruh tanlang —</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Qo'shish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
