'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, UserPlus } from 'lucide-react';
import { studentsCreate, groupsApi, type CreateStudentPayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateStudentModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateStudentPayload>({
    firstName: '', lastName: '', phone: '', groupIds: [],
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list() as Promise<Array<{ id: string; name: string }>>,
    enabled: open,
  });

  const create = useMutation({
    mutationFn: (payload: CreateStudentPayload) => studentsCreate.create(payload),
    onSuccess: () => {
      toast.success("O'quvchi qo'shildi", { description: `${form.firstName} ${form.lastName}` });
      void qc.invalidateQueries({ queryKey: ['students'] });
      onClose();
      setTimeout(() => setForm({ firstName: '', lastName: '', phone: '', groupIds: [] }), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="size-5 text-primary" /> Yangi o'quvchi
          </DialogTitle>
          <DialogDescription>
            O'quvchi telefon raqami va vaqtinchalik <code className="text-xs">changeme123</code> parol bilan login qila oladi
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium text-text-2">Ism *</label>
              <Input value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} required minLength={2} placeholder="Aziz" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Familiya *</label>
              <Input value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} required minLength={2} placeholder="Karimov" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-text-2">Telefon * (login uchun)</label>
            <Input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required placeholder="+998 90 123 45 67" />
          </div>
          <div>
            <label className="text-xs font-medium text-text-2">Guruh (ixtiyoriy)</label>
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
