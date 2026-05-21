'use client';
import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Building2 } from 'lucide-react';
import { centersApi, type UpdateCenterPayload, type CenterDetail } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
  center: CenterDetail;
}

type PlanKey = 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
type StatusKey = 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'BLOCKED' | 'ARCHIVED';

const PLAN_LABEL: Record<PlanKey, string> = {
  STARTER: 'Starter',
  PROFESSIONAL: 'Professional',
  ENTERPRISE: 'Enterprise',
};

const STATUS_LABEL: Record<StatusKey, string> = {
  ACTIVE:    'Faol',
  TRIAL:     'Sinov',
  SUSPENDED: "To'xtatildi",
  BLOCKED:   'Bloklangan',
  ARCHIVED:  "O'chirilgan",
};

export function EditCenterModal({ open, onClose, center }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<UpdateCenterPayload>({
    name: center.name,
    phone: center.phone ?? '',
    address: center.address ?? '',
    coinName: center.coinName,
    maxCoinPerGive: center.maxCoinPerGive,
    dailyCoinLimit: center.dailyCoinLimit,
    storeEnabled: center.storeEnabled,
  });
  const [plan, setPlan] = useState<PlanKey>(center.plan as PlanKey);
  const [status, setStatus] = useState<StatusKey>(center.status as StatusKey);

  useEffect(() => {
    if (open) {
      setForm({
        name: center.name,
        phone: center.phone ?? '',
        address: center.address ?? '',
        coinName: center.coinName,
        maxCoinPerGive: center.maxCoinPerGive,
        dailyCoinLimit: center.dailyCoinLimit,
        storeEnabled: center.storeEnabled,
      });
      setPlan(center.plan as PlanKey);
      setStatus(center.status as StatusKey);
    }
  }, [open, center]);

  const update = useMutation({
    mutationFn: async () => {
      // 3 ta endpoint: fields update + plan + status
      await centersApi.update(center.id, form);
      if (plan !== center.plan) await centersApi.setPlan(center.id, plan);
      if (status !== center.status) await centersApi.setStatus(center.id, status);
    },
    onSuccess: () => {
      toast.success('Markaz yangilandi', { description: form.name });
      void qc.invalidateQueries({ queryKey: ['centers'] });
      void qc.invalidateQueries({ queryKey: ['centers', center.id] });
      onClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="size-5 text-primary" /> Markaz ma&apos;lumotlari
          </DialogTitle>
          <DialogDescription>{center.name} — sozlamalarni tahrirlash</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3 max-h-[70vh] overflow-y-auto pr-1"
          onSubmit={(e) => { e.preventDefault(); update.mutate(); }}
        >
          {/* Basic info */}
          <div>
            <label className="text-xs font-medium text-text-2">Markaz nomi *</label>
            <Input
              value={form.name ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required minLength={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Telefon</label>
              <Input
                value={form.phone ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+998 71 200 33 44"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Slug</label>
              <Input value={center.slug} disabled readOnly className="font-mono opacity-60" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-text-2">Manzil</label>
            <Input
              value={form.address ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="Toshkent, Yunusobod tumani..."
            />
          </div>

          {/* Status + Plan */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Holat</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusKey)}
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              >
                {(Object.keys(STATUS_LABEL) as StatusKey[]).map((k) => (
                  <option key={k} value={k}>{STATUS_LABEL[k]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Tarif</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as PlanKey)}
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              >
                {(Object.keys(PLAN_LABEL) as PlanKey[]).map((k) => (
                  <option key={k} value={k}>{PLAN_LABEL[k]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Coin settings */}
          <div className="rounded-lg border border-border bg-surface-2/40 p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-3">Coin sozlamalari</div>
            <div className="space-y-2">
              <div>
                <label className="text-xs font-medium text-text-2">Coin nomi</label>
                <Input
                  value={form.coinName ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, coinName: e.target.value }))}
                  placeholder="EduCoin"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-text-2">Bir berishda max</label>
                  <Input
                    type="number" min={1} max={1000}
                    value={form.maxCoinPerGive ?? 100}
                    onChange={(e) => setForm((f) => ({ ...f, maxCoinPerGive: Number(e.target.value) }))}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-2">Kunlik limit</label>
                  <Input
                    type="number" min={1} max={10000}
                    value={form.dailyCoinLimit ?? 500}
                    onChange={(e) => setForm((f) => ({ ...f, dailyCoinLimit: Number(e.target.value) }))}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2 rounded-lg border border-border bg-surface-2/40 p-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer text-sm">
              <span>Do&apos;kon yoqilgan</span>
              <input
                type="checkbox"
                checked={!!form.storeEnabled}
                onChange={(e) => setForm((f) => ({ ...f, storeEnabled: e.target.checked }))}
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
