'use client';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Shield } from 'lucide-react';
import { authApi } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  tempToken: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function TwoFactorVerifyModal({ open, tempToken, onClose, onSuccess }: Props) {
  const [code, setCode] = useState('');

  const verify = useMutation({
    mutationFn: () => authApi.verify2FA(tempToken, code),
    onSuccess: () => {
      toast.success('2FA tasdiqlandi · Kirildi');
      onSuccess();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="size-5 text-primary" /> 2FA tasdiqlash
          </DialogTitle>
          <DialogDescription>
            Authenticator ilovasidan 6 raqamli kodni yoki backup kodni kiriting
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.length < 6) return toast.error('Kod kamida 6 belgi');
            verify.mutate();
          }}
        >
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.trim())}
            placeholder="123456"
            autoFocus
            inputMode="text"
            maxLength={9}
            className="text-center font-mono text-lg tracking-widest"
          />

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" disabled={verify.isPending || code.length < 6}>
              {verify.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Tasdiqlash
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
