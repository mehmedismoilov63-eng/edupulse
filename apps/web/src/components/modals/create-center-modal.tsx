'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Building2, Copy } from 'lucide-react';
import { centersApi, type CreateCenterPayload } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

const initialForm: CreateCenterPayload = {
  name: '',
  slug: '',
  plan: 'PROFESSIONAL',
  adminPhone: '',
  adminPassword: 'changeme123',
  adminFirstName: '',
  adminLastName: '',
};

export function CreateCenterModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState<CreateCenterPayload>(initialForm);
  const [credentials, setCredentials] = useState<{ phone: string; pwd: string } | null>(null);

  const create = useMutation({
    mutationFn: (payload: CreateCenterPayload) => centersApi.create(payload),
    onSuccess: (data) => {
      toast.success('Markaz yaratildi!', { description: data.name });
      setCredentials({
        phone: data._adminCredentials.phone,
        pwd: data._adminCredentials.temporaryPassword,
      });
      void qc.invalidateQueries({ queryKey: ['centers'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const reset = () => {
    setForm(initialForm);
    setCredentials(null);
  };

  const handleClose = () => {
    onClose();
    setTimeout(reset, 200);
  };

  const slugify = (text: string) =>
    text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/['ʻ`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 32);

  const onNameChange = (name: string) => {
    setForm((f) => ({ ...f, name, slug: f.slug ? f.slug : slugify(name) }));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="size-5 text-primary" /> Yangi markaz qo'shish
          </DialogTitle>
          <DialogDescription>Markaz + admin foydalanuvchi avtomatik yaratiladi</DialogDescription>
        </DialogHeader>

        {credentials ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-success/30 bg-success/10 p-4">
              <div className="text-sm font-semibold text-success">✅ Muvaffaqiyatli yaratildi</div>
              <div className="mt-1 text-xs text-success/80">14 kun bepul sinov rejimida</div>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-text-3">Admin uchun login</div>
              <div className="rounded-lg bg-surface-2 p-3 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span>Telefon: {credentials.phone}</span>
                  <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(credentials.phone); toast.success('Nusxalandi'); }}>
                    <Copy className="size-3" />
                  </Button>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span>Parol: {credentials.pwd}</span>
                  <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(credentials.pwd); toast.success('Nusxalandi'); }}>
                    <Copy className="size-3" />
                  </Button>
                </div>
              </div>
              <p className="text-[11px] text-text-3">
                Bu ma'lumotlarni admin'ga yuboring. Birinchi kirishda parolni o'zgartirsin.
              </p>
            </div>
            <DialogFooter>
              <Button onClick={handleClose}>Yopish</Button>
            </DialogFooter>
          </div>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}
          >
            <div>
              <label className="text-xs font-medium text-text-2">Markaz nomi *</label>
              <Input value={form.name} onChange={(e) => onNameChange(e.target.value)} required minLength={2} placeholder="Bilim Ziyo O'quv Markazi" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Slug (URL identifikator) *</label>
              <Input
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                required pattern="[a-z][a-z0-9-]{2,30}"
                className="font-mono"
                placeholder="bilim-ziyo"
              />
              <p className="mt-0.5 text-[10px] text-text-3">faqat lowercase + tire (-)</p>
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Markaz telefoni</label>
              <Input value={form.phone ?? ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+998 71 200 33 44" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Tarif</label>
              <select
                className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
                value={form.plan}
                onChange={(e) => setForm((f) => ({ ...f, plan: e.target.value as never }))}
              >
                <option value="STARTER">Starter — 199,000 so'm/oy</option>
                <option value="PROFESSIONAL">Professional — 499,000 so'm/oy</option>
                <option value="ENTERPRISE">Enterprise — kelishuv asosida</option>
              </select>
            </div>

            <div className="rounded-lg border border-primary/30 bg-primary-soft/30 p-3">
              <div className="text-xs font-semibold text-primary">Admin foydalanuvchi (avtomatik yaratiladi)</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Input value={form.adminFirstName} onChange={(e) => setForm((f) => ({ ...f, adminFirstName: e.target.value }))} required placeholder="Ism *" />
                <Input value={form.adminLastName} onChange={(e) => setForm((f) => ({ ...f, adminLastName: e.target.value }))} required placeholder="Familiya *" />
              </div>
              <Input
                className="mt-2"
                type="tel"
                value={form.adminPhone}
                onChange={(e) => setForm((f) => ({ ...f, adminPhone: e.target.value }))}
                required
                placeholder="Telefon * (+998...)"
              />
              <Input className="mt-2 font-mono" value={form.adminPassword ?? ''} onChange={(e) => setForm((f) => ({ ...f, adminPassword: e.target.value }))} minLength={8} placeholder="Vaqtinchalik parol (min 8)" />
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={handleClose}>Bekor</Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="size-3.5 animate-spin" />}
                Yaratish
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
