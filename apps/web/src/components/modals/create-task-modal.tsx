'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, CheckSquare } from 'lucide-react';
import { tasksApi, studentsApi } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

const initialForm = {
  studentId: '',
  title: '',
  description: '',
  coinReward: 10,
  deadline: '',
};

export function CreateTaskModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState(initialForm);

  const { data: resp } = useQuery({
    queryKey: ['students', { limit: 200 }],
    queryFn: () => studentsApi.list({ limit: 200 }),
    enabled: open,
  });
  const students = resp?.data ?? [];

  const create = useMutation({
    mutationFn: () => tasksApi.create({
      studentId: form.studentId,
      title: form.title,
      description: form.description || undefined,
      coinReward: Number(form.coinReward),
      deadline: form.deadline || undefined,
    }),
    onSuccess: () => {
      toast.success('Vazifa qo\'shildi', { description: form.title });
      void qc.invalidateQueries({ queryKey: ['tasks'] });
      onClose();
      setTimeout(() => setForm(initialForm), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckSquare className="size-5 text-primary" /> Yangi vazifa
          </DialogTitle>
          <DialogDescription>
            O'quvchiga vazifa biriktiring — bajarilgach coin mukofoti beriladi
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(e) => { e.preventDefault(); if (form.studentId && form.title) create.mutate(); }}
        >
          <div>
            <label className="text-xs font-medium text-text-2">O'quvchi *</label>
            <select
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              value={form.studentId}
              onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}
              required
            >
              <option value="">— O'quvchi tanlang —</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user.firstName} {s.user.lastName}
                </option>
              ))}
            </select>
            {students.length === 0 && (
              <p className="mt-0.5 text-[10px] text-text-3">Avval o&apos;quvchi qo&apos;shing</p>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Sarlavha *</label>
            <Input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              minLength={2}
              maxLength={120}
              placeholder="Masalan: Cambridge Unit 5 — reading"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Tavsif (ixtiyoriy)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              maxLength={1000}
              rows={3}
              className="mt-0.5 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              placeholder="Vazifa shartlari, ko'rsatmalar..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Coin mukofoti *</label>
              <Input
                type="number"
                min={1}
                max={100}
                value={form.coinReward}
                onChange={(e) => setForm((f) => ({ ...f, coinReward: Number(e.target.value) }))}
                required
              />
              <p className="mt-0.5 text-[10px] text-text-3">1-100 oralig&apos;ida</p>
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Muddat (ixtiyoriy)</label>
              <Input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={create.isPending || !form.studentId || !form.title}>
              {create.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Qo&apos;shish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
