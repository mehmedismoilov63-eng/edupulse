'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Heart } from 'lucide-react';
import { parentsApi, studentsApi, type CreateParentPayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateParentModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateParentPayload>({
    firstName: '', lastName: '', phone: '', childrenIds: [],
  });

  const { data: resp } = useQuery({
    queryKey: ['students', { limit: 100 }],
    queryFn: () => studentsApi.list({ limit: 100 }),
    enabled: open,
  });

  const students = (resp?.data as Array<{ id: string; user: { firstName: string; lastName: string } }> | undefined) ?? [];

  const create = useMutation({
    mutationFn: (payload: CreateParentPayload) => parentsApi.create(payload),
    onSuccess: () => {
      toast.success("Ota-ona qo'shildi", {
        description: `${form.firstName} — telefon: ${form.phone}, parol: changeme123`,
      });
      void qc.invalidateQueries({ queryKey: ['parents'] });
      onClose();
      setTimeout(() => setForm({ firstName: '', lastName: '', phone: '', childrenIds: [] }), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const toggleChild = (id: string) => {
    setForm((f) => ({
      ...f,
      childrenIds: f.childrenIds?.includes(id)
        ? f.childrenIds.filter((x) => x !== id)
        : [...(f.childrenIds ?? []), id],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="size-5 text-primary" /> Yangi ota-ona
          </DialogTitle>
          <DialogDescription>
            Bitta ota-onaga bir nechta farzand bog'lash mumkin
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}>
          <div className="grid grid-cols-2 gap-2">
            <Input value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} required placeholder="Ism *" />
            <Input value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} required placeholder="Familiya *" />
          </div>
          <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required placeholder="Telefon * (+998...)" />

          <div>
            <label className="text-xs font-medium text-text-2">Farzandlar ({form.childrenIds?.length ?? 0} ta tanlandi)</label>
            <div className="mt-1 max-h-40 overflow-y-auto rounded-md border border-border bg-surface p-2">
              {students.length === 0 ? (
                <p className="p-3 text-xs text-text-3">Avval o'quvchi qo'shing</p>
              ) : (
                students.map((s) => {
                  const name = `${s.user.firstName} ${s.user.lastName}`;
                  const checked = form.childrenIds?.includes(s.id) ?? false;
                  return (
                    <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-surface-2 transition-colors">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChild(s.id)}
                        className="size-3.5"
                      />
                      {name}
                    </label>
                  );
                })
              )}
            </div>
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
