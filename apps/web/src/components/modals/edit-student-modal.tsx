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

type StudentStatus = 'ACTIVE' | 'PAUSED' | 'ARCHIVED';

interface StudentLite {
  id: string;
  status: string;
  user: { firstName: string; lastName: string; phone: string | null };
  birthDate?: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  student: StudentLite | null;
}

const STATUS_LABEL: Record<StudentStatus, string> = {
  ACTIVE: 'Faol',
  PAUSED: 'Bloklangan',
  ARCHIVED: 'Arxivlangan',
};

export function EditStudentModal({ open, onClose, student }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', birthDate: '', status: 'ACTIVE' as StudentStatus,
  });

  useEffect(() => {
    if (open && student) {
      setForm({
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        phone: student.user.phone ?? '',
        birthDate: student.birthDate ? student.birthDate.slice(0, 10) : '',
        status: (student.status as StudentStatus) ?? 'ACTIVE',
      });
    }
  }, [open, student]);

  const update = useMutation({
    mutationFn: () => apiClient.patch(`/students/${student!.id}`, {
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone || undefined,
      birthDate: form.birthDate || undefined,
      status: form.status,
    }),
    onSuccess: () => {
      toast.success("O'quvchi yangilandi");
      qc.invalidateQueries({ queryKey: ['students'] });
      onClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  if (!student) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="size-5 text-primary" /> O&apos;quvchini tahrirlash
          </DialogTitle>
          <DialogDescription>
            {student.user.firstName} {student.user.lastName}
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
            <label className="text-xs font-medium text-text-2">Telefon</label>
            <Input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+998 90 123 45 67"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Tug&apos;ilgan sana</label>
            <Input
              type="date"
              value={form.birthDate}
              onChange={(e) => setForm((f) => ({ ...f, birthDate: e.target.value }))}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-text-2">Holat</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as StudentStatus }))}
              className="mt-0.5 h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
            >
              {(Object.keys(STATUS_LABEL) as StudentStatus[]).map((k) => (
                <option key={k} value={k}>{STATUS_LABEL[k]}</option>
              ))}
            </select>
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
