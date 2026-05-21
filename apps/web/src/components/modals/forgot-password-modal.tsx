'use client';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, KeyRound, Copy } from 'lucide-react';
import { authApi } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ForgotPasswordModal({ open, onClose }: Props) {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'request' | 'sent' | 'reset'>('request');
  const [devToken, setDevToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const request = useMutation({
    mutationFn: () => authApi.forgotPassword(email),
    onSuccess: (data) => {
      toast.success(data.message);
      if (data.devToken) {
        setDevToken(data.devToken);
        setStep('reset');
      } else {
        setStep('sent');
      }
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const reset = useMutation({
    mutationFn: () => authApi.resetPassword(devToken!, newPassword),
    onSuccess: (data) => {
      toast.success(data.message);
      handleClose();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep('request');
      setEmail('');
      setNewPassword('');
      setDevToken(null);
    }, 200);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-primary" /> Parolni tiklash
          </DialogTitle>
          <DialogDescription>
            {step === 'request' && "Email manzilingizni kiriting — tiklash linki yuboriladi"}
            {step === 'sent' && "Tiklash linki yuborildi"}
            {step === 'reset' && "Yangi parolni o'rnating (dev rejimida token ko'rsatilgan)"}
          </DialogDescription>
        </DialogHeader>

        {step === 'request' && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); request.mutate(); }}>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bilim-ziyo.uz"
              required
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={handleClose}>Bekor</Button>
              <Button type="submit" disabled={request.isPending}>
                {request.isPending && <Loader2 className="size-3.5 animate-spin" />}
                Link yuborish
              </Button>
            </DialogFooter>
          </form>
        )}

        {step === 'sent' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success">
              📧 Email yuborildi (agar shu email tizimda mavjud bo'lsa)
            </div>
            <DialogFooter>
              <Button onClick={handleClose}>Yopish</Button>
            </DialogFooter>
          </div>
        )}

        {step === 'reset' && devToken && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); reset.mutate(); }}>
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-xs font-mono">
              <div className="text-[10px] uppercase tracking-wider text-text-3 mb-1">DEV Token:</div>
              <div className="flex items-center gap-1">
                <code className="break-all">{devToken.slice(0, 32)}...</code>
                <Button type="button" variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(devToken); toast.success('Nusxalandi'); }}>
                  <Copy className="size-3" />
                </Button>
              </div>
              <p className="mt-2 text-[10px] text-text-3">
                Production'da: email orqali link yuboriladi
              </p>
            </div>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Yangi parol (kamida 8 belgi)"
              minLength={8}
              required
              autoFocus
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={handleClose}>Bekor</Button>
              <Button type="submit" disabled={reset.isPending || newPassword.length < 8}>
                {reset.isPending && <Loader2 className="size-3.5 animate-spin" />}
                Saqlash
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
