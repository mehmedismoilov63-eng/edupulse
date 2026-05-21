'use client';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Send, Copy, ExternalLink } from 'lucide-react';
import apiClient from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
  onLinked?: () => void;
}

export function TelegramLinkModal({ open, onClose, onLinked }: Props) {
  const [code, setCode] = useState<string | null>(null);
  const [expiresIn, setExpiresIn] = useState<number>(0);

  const generate = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<{ success: boolean; data: { code: string; expiresInMinutes: number } }>('/telegram/link');
      return data.data;
    },
    onSuccess: (data) => {
      setCode(data.code);
      setExpiresIn(data.expiresInMinutes);
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const handleClose = () => {
    onClose();
    setTimeout(() => setCode(null), 200);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="size-5 text-info" /> Telegram bilan ulanish
          </DialogTitle>
          <DialogDescription>
            Telegram bot orqali real-time bildirishnomalar oling
          </DialogDescription>
        </DialogHeader>

        {!code ? (
          <div className="space-y-4">
            <ol className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold">1</span>
                <span>Telegram&apos;da <strong>@EduPulseBot</strong> ni oching va <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs">/start</code> yuboring</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold">2</span>
                <span>Pastdagi tugmani bosib 6 raqamli kod oling</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold">3</span>
                <span>Kodni botga yuboring — ulanish tugaydi!</span>
              </li>
            </ol>
            <DialogFooter>
              <Button variant="ghost" onClick={handleClose}>Bekor</Button>
              <Button onClick={() => generate.mutate()} disabled={generate.isPending}>
                {generate.isPending && <Loader2 className="size-3.5 animate-spin" />}
                Linking kod olish
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-lg border-2 border-dashed border-primary/40 bg-primary-soft p-6 text-center">
              <div className="text-xs uppercase tracking-wider text-text-3 mb-2">Sizning linking kod</div>
              <div className="font-mono text-5xl font-bold tracking-widest text-primary">{code}</div>
              <div className="mt-2 text-xs text-text-3">{expiresIn} daqiqa amal qiladi</div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline" className="flex-1"
                onClick={() => { navigator.clipboard.writeText(code); toast.success('Nusxalandi'); }}
              >
                <Copy className="size-3.5" /> Kodni nusxalash
              </Button>
              <Button
                variant="outline" className="flex-1" asChild
              >
                <a href="https://t.me/EduPulseBot" target="_blank" rel="noreferrer">
                  <ExternalLink className="size-3.5" /> Botni ochish
                </a>
              </Button>
            </div>
            <p className="text-center text-xs text-text-3">
              Botga shu kodni yuborganingizdan keyin sahifa avtomatik yangilanadi
            </p>
            <DialogFooter>
              <Button onClick={() => { onLinked?.(); handleClose(); }}>Tayyor</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
