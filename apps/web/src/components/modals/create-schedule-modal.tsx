'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, CalendarDays } from 'lucide-react';
import { scheduleApi, groupsApi } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

const DAYS = [
  { value: 1, label: 'Dushanba' },
  { value: 2, label: 'Seshanba' },
  { value: 3, label: 'Chorshanba' },
  { value: 4, label: 'Payshanba' },
  { value: 5, label: 'Juma' },
  { value: 6, label: 'Shanba' },
  { value: 0, label: 'Yakshanba' },
];

const initialForm = {
  groupId: '',
  dayOfWeek: 1,
  startTime: '09:00',
  endTime: '10:30',
  room: '',
  repeat: 'WEEKLY' as 'WEEKLY' | 'BIWEEKLY' | 'ONCE',
};

export function CreateScheduleModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState(initialForm);

  const { data: groups = [] } = useQuery({
    queryKey: ['groups'],
    queryFn: () => groupsApi.list(),
    enabled: open,
  });

  const create = useMutation({
    mutationFn: () => scheduleApi.create({
      groupId: form.groupId,
      dayOfWeek: form.dayOfWeek,
      startTime: form.startTime,
      endTime: form.endTime,
      room: form.room || undefined,
    }),
    onSuccess: () => {
      toast.success('Dars qo\'shildi', { description: `${DAYS.find((d) => d.value === form.dayOfWeek)?.label} ${form.startTime}–${form.endTime}` });
      qc.invalidateQueries({ queryKey: ['schedule'] });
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
            <CalendarDays className="size-5 text-primary" /> Yangi dars qo&apos;shish
          </DialogTitle>
          <DialogDescription>
            Guruh uchun jadval — kun, vaqt va xona
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(e) => { e.preventDefault(); if (form.groupId) create.mutate(); }}
        >
          <div>
            <label className="text-xs font-medium text-text-2">Guruh *</label>
            <select
              value={form.groupId}
              onChange={(e) => setForm((f) => ({ ...f, groupId: e.target.value }))}
              required
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
            >
              <option value="">— Guruh tanlang —</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            {groups.length === 0 && (
              <p className="mt-0.5 text-[10px] text-text-3">Avval guruh qo&apos;shing</p>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Hafta kuni *</label>
            <select
              value={form.dayOfWeek}
              onChange={(e) => setForm((f) => ({ ...f, dayOfWeek: Number(e.target.value) }))}
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
            >
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Boshlanish vaqti *</label>
              <Input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Tugash vaqti *</label>
              <Input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Xona (ixtiyoriy)</label>
            <Input
              value={form.room}
              onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))}
              placeholder="A-101"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Takrorlash</label>
            <select
              value={form.repeat}
              onChange={(e) => setForm((f) => ({ ...f, repeat: e.target.value as typeof form.repeat }))}
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
            >
              <option value="WEEKLY">Haftasiga (har hafta)</option>
              <option value="BIWEEKLY">Ikki haftada bir</option>
              <option value="ONCE">Bir martalik</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={create.isPending || !form.groupId}>
              {create.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Qo&apos;shish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
