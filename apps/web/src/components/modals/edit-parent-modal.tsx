'use client';
import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Pencil } from 'lucide-react';
import { apiClient } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ParentLite {
  id: string;
  user: { firstName: string; lastName: string; phone: string | null };
}

interface Props {
  open: boolean;
  onClose: () => void;
  parent: ParentLite | null;
}

export function EditParentModal({ open, onClose, parent }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' });

  useEffect(() => {
    if (open && parent) {
      setForm({
        firstName: parent.user.firstName,
        lastName: parent.user.lastName,
        phone: parent.user.phone ?? '',
      });
    }
  }, [open, parent]);

  const update = useMutation({
    mutationFn: () => apiClient.patch(`/parents/${parent!.id}`, {
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone || undefined,
    }),
    onSuccess: () => {
      toast.success("Ota-ona yangilandi");
      qc.invalidateQueries({ queryKey: ['parents'] });
      onClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  if (!parent) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="size-5 text-primary" /> Ota-onani tahrirlash
          </DialogTitle>
          <DialogDescription>
            {parent.user.firstName} {parent.user.lastName}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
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
            <label className="text-xs font-medium text-text-2">Telefon * (login uchun)</label>
            <Input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              required
              placeholder="+998 90 123 45 67"
            />
          </div>

          <DialogFooter>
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
