'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Award } from 'lucide-react';
import { gamificationApi, type CreateBadgePayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ key: CreateBadgePayload['category']; label: string }> = [
  { key: 'coin',       label: 'Coin' },
  { key: 'attendance', label: 'Davomat' },
  { key: 'task',       label: 'Vazifa' },
  { key: 'special',    label: 'Maxsus' },
];

const CONDITIONS: Array<{ key: CreateBadgePayload['conditionType']; label: string; unit: string }> = [
  { key: 'TOTAL_COINS',    label: 'Jami coin', unit: 'coin' },
  { key: 'STREAK',         label: 'Streak kunlari', unit: 'kun' },
  { key: 'TASKS_DONE',     label: 'Bajarilgan vazifalar', unit: 'vazifa' },
  { key: 'PERFECT_MONTH',  label: 'Ideal oy (oy)', unit: 'oy' },
  { key: 'TOP_3_WEEK',     label: 'Haftada top-3', unit: 'marta' },
  { key: 'TOP_1_MONTH',    label: 'Oyda top-1', unit: 'marta' },
  { key: 'TOP_1_ALLTIME',  label: 'Bor vaqt top-1', unit: 'marta' },
];

const ICON_OPTIONS = ['🪙', '💰', '🤑', '👑', '🔥', '⭐', '💪', '🎯', '📝', '✅', '🏅', '🌟', '🌙', '🏆', '💎', '🎖'];

const initial: CreateBadgePayload = {
  name: '',
  icon: '🏅',
  description: '',
  category: 'coin',
  conditionType: 'TOTAL_COINS',
  conditionValue: 100,
};

export function CreateBadgeModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateBadgePayload>(initial);

  const mut = useMutation({
    mutationFn: () => gamificationApi.createBadge(form),
    onSuccess: () => {
      toast.success("Badge qo'shildi", { description: form.name });
      void qc.invalidateQueries({ queryKey: ['gamification', 'badges'] });
      onClose();
      setTimeout(() => setForm(initial), 200);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const unit = CONDITIONS.find((c) => c.key === form.conditionType)?.unit ?? '';

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="size-5 text-primary" /> Yangi badge
          </DialogTitle>
          <DialogDescription>
            O&apos;quvchilar yutuq ko&apos;rinishida oladigan belgi
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (form.name && form.conditionValue > 0) mut.mutate();
          }}
        >
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Nomi *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                minLength={2}
                maxLength={80}
                placeholder="Masalan: Ishchan"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Ikon</label>
              <div className="mt-0.5 flex h-9 items-center gap-1 rounded-md border border-border bg-surface px-2">
                <span className="text-xl leading-none">{form.icon}</span>
                <select
                  className="ml-1 bg-transparent text-xs text-text-3 focus:outline-none"
                  value={form.icon}
                  onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                >
                  {ICON_OPTIONS.map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Tavsif</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              maxLength={300}
              rows={2}
              className="mt-0.5 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              placeholder="Bu badge nimani belgilaydi"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Kategoriya</label>
              <select
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as CreateBadgePayload['category'] }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Shart turi</label>
              <select
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
                value={form.conditionType}
                onChange={(e) => setForm((f) => ({ ...f, conditionType: e.target.value as CreateBadgePayload['conditionType'] }))}
              >
                {CONDITIONS.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Qiymat *</label>
            <div className="mt-0.5 flex items-center gap-2">
              <Input
                type="number"
                min={1}
                value={form.conditionValue}
                onChange={(e) => setForm((f) => ({ ...f, conditionValue: Number(e.target.value) }))}
                required
              />
              <span className="text-xs text-text-3">{unit}</span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={mut.isPending || !form.name || form.conditionValue <= 0}>
              {mut.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Qo&apos;shish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
