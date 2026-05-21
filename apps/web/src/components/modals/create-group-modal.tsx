'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Layers } from 'lucide-react';
import { groupsCreate, teachersApi, type CreateGroupPayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

const COLORS = ['#10B981', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444', '#6B7280'];

export function CreateGroupModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateGroupPayload>({
    name: '', description: '', color: '#10B981', teacherIds: [],
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => teachersApi.list() as Promise<Array<{ id: string; user: { firstName: string; lastName: string } }>>,
    enabled: open,
  });

  const create = useMutation({
    mutationFn: (payload: CreateGroupPayload) => groupsCreate.create(payload),
    onSuccess: () => {
      toast.success("Guruh yaratildi", { description: form.name });
      void qc.invalidateQueries({ queryKey: ['groups'] });
      onClose();
      setTimeout(() => setForm({ name: '', description: '', color: '#10B981', teacherIds: [] }), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Layers className="size-5 text-primary" /> Yangi guruh
          </DialogTitle>
          <DialogDescription>O'quvchilarni guruhlash uchun</DialogDescription>
        </DialogHeader>

        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}>
          <div>
            <label className="text-xs font-medium text-text-2">Guruh nomi *</label>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required placeholder="IELTS Boshlang'ich · A1" />
          </div>
          <div>
            <label className="text-xs font-medium text-text-2">Tavsif</label>
            <Input value={form.description ?? ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Qisqacha tavsif" />
          </div>
          <div>
            <label className="text-xs font-medium text-text-2">Rang</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  className={`size-8 rounded-full ring-2 transition-all ${form.color === c ? 'ring-primary scale-110' : 'ring-transparent'}`}
                  style={{ background: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-text-2">O'qituvchi (ixtiyoriy)</label>
            <select
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              value={form.teacherIds?.[0] ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, teacherIds: e.target.value ? [e.target.value] : [] }))}
            >
              <option value="">— Tanlash —</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.user.firstName} {t.user.lastName}</option>
              ))}
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Yaratish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
