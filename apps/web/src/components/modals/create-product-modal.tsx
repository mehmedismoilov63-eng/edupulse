'use client';
import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, ShoppingBag } from 'lucide-react';
import { storeApi } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface EditingProduct {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  category?: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: EditingProduct | null;
}

const CATEGORIES = [
  { key: 'DAFTAR', label: 'Daftar' },
  { key: 'RUCHKA', label: 'Ruchka' },
  { key: 'STIKER', label: 'Stiker' },
  { key: 'KITOB',  label: 'Kitob' },
  { key: 'OTHER',  label: 'Boshqa' },
];

const initial = {
  name: '',
  description: '',
  price: 10,
  stock: 10,
  category: 'OTHER',
};

export function CreateProductModal({ open, onClose, editing }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState(initial);

  useEffect(() => {
    if (open) {
      if (editing) {
        setForm({
          name: editing.name,
          description: editing.description ?? '',
          price: editing.price,
          stock: editing.stock,
          category: editing.category ?? 'OTHER',
        });
      } else {
        setForm(initial);
      }
    }
  }, [open, editing]);

  const mut = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category || undefined,
      };
      return editing
        ? storeApi.updateProduct(editing.id, payload)
        : storeApi.createProduct(payload);
    },
    onSuccess: () => {
      toast.success(editing ? "Mahsulot yangilandi" : "Mahsulot qo'shildi", { description: form.name });
      void qc.invalidateQueries({ queryKey: ['store'] });
      onClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-primary" />
            {editing ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}
          </DialogTitle>
          <DialogDescription>
            O&apos;quvchilar coin'ga almashtirib oladigan mahsulot
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (form.name && form.price > 0) mut.mutate();
          }}
        >
          <div>
            <label className="text-xs font-medium text-text-2">Nomi *</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              minLength={2}
              maxLength={120}
              placeholder="Masalan: Sariq daftar A5"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Tavsif (ixtiyoriy)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              maxLength={500}
              rows={2}
              className="mt-0.5 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              placeholder="Mahsulot haqida qisqacha..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-2">Narxi (coin) *</label>
              <Input
                type="number"
                min={1}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-2">Mavjud zaxira *</label>
              <Input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Kategoriya</label>
            <select
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={mut.isPending || !form.name || form.price <= 0}>
              {mut.isPending && <Loader2 className="size-3.5 animate-spin" />}
              {editing ? 'Saqlash' : "Qo'shish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
