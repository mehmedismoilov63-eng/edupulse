'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Trophy } from 'lucide-react';
import { gamificationApi, type CreateChallengePayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

const TYPES: Array<{ key: CreateChallengePayload['type']; label: string }> = [
  { key: 'WEEKLY',  label: 'Haftalik' },
  { key: 'MONTHLY', label: 'Oylik' },
  { key: 'CUSTOM',  label: 'Maxsus' },
];

const METRICS: Array<{ key: CreateChallengePayload['metric']; label: string }> = [
  { key: 'COINS',       label: 'Coin yig\'ish' },
  { key: 'ATTENDANCE',  label: 'Davomat' },
  { key: 'TASKS_DONE',  label: 'Vazifa bajarish' },
  { key: 'CUSTOM',      label: 'Maxsus' },
];

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
function plusDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const initial: CreateChallengePayload = {
  name: '',
  description: '',
  type: 'WEEKLY',
  metric: 'COINS',
  startDate: todayISO(),
  endDate: plusDaysISO(7),
  coinReward: 50,
};

export function CreateChallengeModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateChallengePayload>(initial);

  const mut = useMutation({
    mutationFn: () => gamificationApi.createChallenge(form),
    onSuccess: () => {
      toast.success("Challenge qo'shildi", { description: form.name });
      void qc.invalidateQueries({ queryKey: ['gamification', 'challenges'] });
      onClose();
      setTimeout(() => setForm(initial), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="size-5 text-primary" /> Yangi challenge
          </DialogTitle>
          <DialogDescription>
            O&apos;quvchilar uchun musobaqa — yutuq, sovrin va muddat
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (form.name && form.startDate && form.endDate) mut.mutate();
          }}
        >
          <div>
            <label className="text-xs font-medium text-text-2">Nomi *</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              minLength={2}
              maxLength={80}
              placeholder="Masalan: Hafta yulduzi"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Tavsif</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              maxLength={500}
              rows={2}
              className="mt-0.5 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              placeholder="Challenge qoidalari va shartlari"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Turi</label>
              <select
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as CreateChallengePayload['type'] }))}
              >
                {TYPES.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Metrik</label>
              <select
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
                value={form.metric}
                onChange={(e) => setForm((f) => ({ ...f, metric: e.target.value as CreateChallengePayload['metric'] }))}
              >
                {METRICS.map((m) => (
                  <option key={m.key} value={m.key}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Boshlanish *</label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Tugash *</label>
              <Input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Sovrin (coin)</label>
            <Input
              type="number"
              min={0}
              value={form.coinReward}
              onChange={(e) => setForm((f) => ({ ...f, coinReward: Number(e.target.value) }))}
            />
            <p className="mt-0.5 text-[10px] text-text-3">G&apos;oliblarga avtomatik beriladi</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={mut.isPending || !form.name}>
              {mut.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Qo&apos;shish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
