'use client';
import { useState } from 'react';
import {
  Shield, Smartphone, Monitor, Trash2, Loader2, KeyRound, Copy,
  ShieldCheck, ShieldOff, Send, User, Bell, Puzzle,
  Building2,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { sessionsApi, twoFactorApi, authApi } from '@/lib/api';
import apiClient from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { timeAgoUz } from '@/lib/utils';
import { TelegramLinkModal } from '@/components/modals/telegram-link-modal';
import { AvatarUpload } from '@/components/modals/avatar-upload';

// ─── Main component ───────────────────────────────────────────────────────────

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl p-4 sm:p-5 lg:p-7">
        <PageHeader title="Sozlamalar" description="Profil, xavfsizlik, bildirishnomalar va integratsiyalar" />

        <Tabs defaultValue="profile">
          <div className="mb-5 overflow-x-auto">
            <TabsList className="w-max">
              <TabsTrigger value="profile" className="gap-1.5">
                <User className="size-3.5" /> Profil
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-1.5">
                <Shield className="size-3.5" /> Xavfsizlik
              </TabsTrigger>
              <TabsTrigger value="telegram" className="gap-1.5">
                <Send className="size-3.5" /> Telegram
              </TabsTrigger>
              <TabsTrigger value="sessions" className="gap-1.5">
                <Monitor className="size-3.5" /> Sessiyalar
              </TabsTrigger>
              <TabsTrigger value="password" className="gap-1.5">
                <KeyRound className="size-3.5" /> Parol
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-1.5">
                <Bell className="size-3.5" /> Bildirishnomalar
              </TabsTrigger>
              <TabsTrigger value="integrations" className="gap-1.5">
                <Puzzle className="size-3.5" /> Integratsiyalar
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="profile">     <ProfileSection /></TabsContent>
          <TabsContent value="security">    <TwoFactorSection /></TabsContent>
          <TabsContent value="telegram">    <TelegramSection /></TabsContent>
          <TabsContent value="sessions">    <SessionsSection /></TabsContent>
          <TabsContent value="password">    <ChangePasswordSection /></TabsContent>
          <TabsContent value="notifications"><NotificationsSection /></TabsContent>
          <TabsContent value="integrations"> <IntegrationsSection /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

// ─── Profile ──────────────────────────────────────────────────────────────────

function ProfileSection() {
  const user = useAuth((s) => s.user);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="size-5 text-primary" /> Profil ma&apos;lumotlari
        </CardTitle>
        <CardDescription>Avatar va shaxsiy ma&apos;lumotlar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-5">
        <AvatarUpload />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-text-3">Ism</label>
            <Input value={user?.firstName ?? ''} disabled />
          </div>
          <div>
            <label className="text-xs font-medium text-text-3">Familiya</label>
            <Input value={user?.lastName ?? ''} disabled />
          </div>
          <div>
            <label className="text-xs font-medium text-text-3">Email</label>
            <Input value={user?.email ?? ''} disabled />
          </div>
          <div>
            <label className="text-xs font-medium text-text-3">Telefon</label>
            <Input value={user?.phone ?? ''} disabled placeholder="Hali kiritilmagan" />
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-lg border border-border-strong bg-surface-2 p-3">
          <Building2 className="size-4 text-text-3 mt-0.5 shrink-0" />
          <p className="text-xs text-text-3">
            Ma&apos;lumotlarni o&apos;zgartirish uchun markaz administratorga murojaat qiling.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── 2FA ─────────────────────────────────────────────────────────────────────

function TwoFactorSection() {
  const user = useAuth((s) => s.user);
  const refresh = useAuth((s) => s.refresh);
  const [openSetup, setOpenSetup] = useState(false);
  const [openDisable, setOpenDisable] = useState(false);

  const enabled = user?.twoFactorEnabled ?? false;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="size-5 text-primary" /> Ikki bosqichli tekshiruv (2FA)
        </CardTitle>
        <CardDescription>
          TOTP autentifikator orqali qo&apos;shimcha himoya (Google Authenticator, Authy, va h.k.)
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
          <div className="flex items-center gap-3">
            {enabled ? (
              <div className="grid size-10 place-items-center rounded-lg bg-success-soft text-success">
                <ShieldCheck className="size-5" />
              </div>
            ) : (
              <div className="grid size-10 place-items-center rounded-lg bg-surface-3 text-text-3">
                <ShieldOff className="size-5" />
              </div>
            )}
            <div>
              <div className="font-semibold">{enabled ? '2FA Yoqilgan' : '2FA Yoqilmagan'}</div>
              <div className="text-xs text-text-3">
                {enabled
                  ? "Login paytida authenticator kod kerak bo'ladi"
                  : "Hisobingizni qo'shimcha himoyalang"}
              </div>
            </div>
          </div>
          {enabled ? (
            <Button variant="outline" onClick={() => setOpenDisable(true)}>O&apos;chirish</Button>
          ) : (
            <Button onClick={() => setOpenSetup(true)}>Yoqish</Button>
          )}
        </div>

        {openSetup && (
          <TwoFactorSetupWizard
            onClose={() => setOpenSetup(false)}
            onSuccess={() => { setOpenSetup(false); void refresh(); }}
          />
        )}
        {openDisable && (
          <DisableTwoFactorDialog
            onClose={() => setOpenDisable(false)}
            onSuccess={() => { setOpenDisable(false); void refresh(); }}
          />
        )}
      </CardContent>
    </Card>
  );
}

function TwoFactorSetupWizard({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [step, setStep] = useState<'qr' | 'verify' | 'backup'>('qr');
  const [code, setCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);

  const setup = useQuery({
    queryKey: ['2fa-setup'],
    queryFn: () => twoFactorApi.setup(),
    gcTime: 0,
  });

  const verify = useMutation({
    mutationFn: () => twoFactorApi.verify(code),
    onSuccess: (data) => {
      setBackupCodes(data.backupCodes);
      setStep('backup');
      toast.success('2FA yoqildi!');
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>2FA sozlash</DialogTitle>
          <DialogDescription>
            {step === 'qr' && 'Authenticator ilovasi orqali QR kodni skanerlang'}
            {step === 'verify' && "Ilova ko'rsatgan 6 raqamli kodni kiriting"}
            {step === 'backup' && 'Backup kodlarni xavfsiz joyda saqlang'}
          </DialogDescription>
        </DialogHeader>

        {step === 'qr' && (
          <div className="space-y-4">
            {setup.isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="size-8 animate-spin text-primary" /></div>
            ) : setup.data ? (
              <>
                <div className="flex justify-center">
                  <div className="rounded-lg border-2 bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={setup.data.qrCodeDataUrl} alt="2FA QR" className="size-48" />
                  </div>
                </div>
                <div className="rounded-lg bg-surface-2 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-text-3 mb-1">Yoki qo&apos;lda:</div>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <code className="flex-1 break-all">{setup.data.manualEntryKey}</code>
                    <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(setup.data!.manualEntryKey); toast.success('Nusxalandi'); }}>
                      <Copy className="size-3" />
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={onClose}>Bekor</Button>
                  <Button onClick={() => setStep('verify')}>Davom etish</Button>
                </DialogFooter>
              </>
            ) : null}
          </div>
        )}

        {step === 'verify' && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); verify.mutate(); }}>
            <Input
              value={code} onChange={(e) => setCode(e.target.value.trim())}
              placeholder="123456" autoFocus maxLength={6}
              className="text-center font-mono text-2xl tracking-widest"
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setStep('qr')}>Orqaga</Button>
              <Button type="submit" disabled={verify.isPending || code.length !== 6}>
                {verify.isPending && <Loader2 className="size-3.5 animate-spin" />}
                Tasdiqlash
              </Button>
            </DialogFooter>
          </form>
        )}

        {step === 'backup' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-warning/30 bg-warning-soft p-3 text-xs text-text-2">
              ⚠ Bu kodlar faqat hozir ko&apos;rsatiladi. Telefoningizni yo&apos;qotsangiz — backup kod orqali kira olasiz.
            </div>
            <div className="grid grid-cols-2 gap-2">
              {backupCodes.map((c, i) => (
                <code key={i} className="rounded bg-surface-2 p-2 text-center font-mono text-sm">{c}</code>
              ))}
            </div>
            <Button
              variant="outline" className="w-full"
              onClick={() => { navigator.clipboard.writeText(backupCodes.join('\n')); toast.success('Barchasi nusxalandi'); }}
            >
              <Copy className="size-3.5" /> Hammasini nusxalash
            </Button>
            <DialogFooter>
              <Button onClick={onSuccess}>Tugadi</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DisableTwoFactorDialog({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const disable = useMutation({
    mutationFn: () => twoFactorApi.disable(password, code),
    onSuccess: () => {
      toast.success("2FA o'chirildi");
      onSuccess();
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>2FA ni o&apos;chirish</DialogTitle>
          <DialogDescription>Joriy parolingiz va 2FA kod kerak</DialogDescription>
        </DialogHeader>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); disable.mutate(); }}>
          <Input type="password" placeholder="Joriy parol" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Input
            placeholder="2FA yoki backup kod" value={code} onChange={(e) => setCode(e.target.value.trim())}
            required className="font-mono"
          />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Bekor</Button>
            <Button type="submit" variant="destructive" disabled={disable.isPending}>
              {disable.isPending && <Loader2 className="size-3.5 animate-spin" />}
              O&apos;chirish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Sessions ─────────────────────────────────────────────────────────────────

function SessionsSection() {
  const qc = useQueryClient();
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => sessionsApi.list(),
  });

  const revoke = useMutation({
    mutationFn: (id: string) => sessionsApi.revoke(id),
    onSuccess: () => {
      toast.success('Sessiya bekor qilindi');
      void qc.invalidateQueries({ queryKey: ['sessions'] });
    },
  });

  const revokeAll = useMutation({
    mutationFn: () => sessionsApi.revokeAll(),
    onSuccess: (data) => {
      toast.success(`${data.revoked} ta sessiya bekor qilindi`);
      void qc.invalidateQueries({ queryKey: ['sessions'] });
    },
  });

  return (
    <Card>
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="size-5 text-primary" /> Faol sessiyalar
          </CardTitle>
          <CardDescription>Login bo&apos;lgan qurilmalar ro&apos;yxati</CardDescription>
        </div>
        {sessions.length > 1 && (
          <Button variant="outline" size="sm" onClick={() => revokeAll.mutate()} disabled={revokeAll.isPending}>
            {revokeAll.isPending && <Loader2 className="size-3.5 animate-spin" />}
            Hammasini bekor qilish
          </Button>
        )}
      </CardHeader>
      <CardContent className="pt-5">
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : sessions.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-3">Faol sessiyalar yo&apos;q</p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <div className="grid size-10 place-items-center rounded-lg bg-surface-2">
                  <Smartphone className="size-4 text-text-3" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.device ?? "Noma'lum qurilma"}</div>
                  <div className="font-mono text-[11px] text-text-3">
                    IP: {s.ip ?? '?'} · {timeAgoUz(s.createdAt)}
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => revoke.mutate(s.id)} disabled={revoke.isPending}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Telegram ─────────────────────────────────────────────────────────────────

function TelegramSection() {
  const user = useAuth((s) => s.user);
  const refresh = useAuth((s) => s.refresh);
  const [openLink, setOpenLink] = useState(false);
  const linked = user?.telegramLinked ?? false;

  const unlink = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.delete('/telegram/link');
      return data;
    },
    onSuccess: () => {
      toast.success('Telegram uzildi');
      void refresh();
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="size-5 text-info" /> Telegram bot
        </CardTitle>
        <CardDescription>
          Coin, davomat, vazifa va boshqa hodisalar uchun real-time bildirishnomalar
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
          <div className="flex items-center gap-3">
            <div className={`grid size-10 place-items-center rounded-lg ${linked ? 'bg-success-soft text-success' : 'bg-surface-3 text-text-3'}`}>
              <Send className="size-5" />
            </div>
            <div>
              <div className="font-semibold">{linked ? 'Telegram ulangan' : 'Telegram ulanmagan'}</div>
              <div className="text-xs text-text-3">
                {linked
                  ? "Bildirishnomalar shaxsiy chatga keladi"
                  : "Bog'lash uchun @EduPulseBot ga 6 raqamli kod yuboring"}
              </div>
            </div>
          </div>
          {linked ? (
            <Button variant="outline" onClick={() => unlink.mutate()} disabled={unlink.isPending}>
              {unlink.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Uzish
            </Button>
          ) : (
            <Button onClick={() => setOpenLink(true)}>
              <Send className="size-3.5" /> Ulash
            </Button>
          )}
        </div>

        <TelegramLinkModal
          open={openLink}
          onClose={() => setOpenLink(false)}
          onLinked={() => { void refresh(); }}
        />
      </CardContent>
    </Card>
  );
}

// ─── Change Password ──────────────────────────────────────────────────────────

function ChangePasswordSection() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const change = useMutation({
    mutationFn: () => authApi.changePassword(oldPassword, newPassword),
    onSuccess: (data) => {
      toast.success(data.message);
      setOldPassword(''); setNewPassword(''); setConfirmPassword('');
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-5 text-primary" /> Parolni o&apos;zgartirish
        </CardTitle>
        <CardDescription>Yangi parol kamida 8 belgi bo&apos;lishi kerak</CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <form
          className="max-w-sm space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (newPassword !== confirmPassword) return toast.error('Yangi parollar mos kelmadi');
            change.mutate();
          }}
        >
          <div>
            <label className="text-xs font-medium text-text-3">Joriy parol</label>
            <Input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
          </div>
          <div>
            <label className="text-xs font-medium text-text-3">Yangi parol</label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
          </div>
          <div>
            <label className="text-xs font-medium text-text-3">Yangi parolni qaytaring</label>
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
          </div>
          <Button type="submit" disabled={change.isPending}>
            {change.isPending && <Loader2 className="size-3.5 animate-spin" />}
            Saqlash
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ─── Notifications ────────────────────────────────────────────────────────────

function NotificationsSection() {
  const items = [
    { key: 'coin',      label: 'Coin berilganda',          hint: "O'quvchi coin olganda xabar" },
    { key: 'attendance', label: 'Davomat belgilananda',    hint: 'Keldi/kelmadi holatida' },
    { key: 'payment',   label: "To'lov muddati yaqinlashganda", hint: '3 kun oldin eslatma' },
    { key: 'task',      label: 'Vazifa tekshirilganda',     hint: "O'qituvchi fikr yozganda" },
    { key: 'report',    label: 'Haftalik hisobot',          hint: "Har dushanba 09:00 da" },
  ];

  const [enabled, setEnabled] = useState<Set<string>>(new Set(['coin', 'attendance', 'payment']));

  const toggle = (key: string) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="size-5 text-primary" /> Bildirishnomalar
        </CardTitle>
        <CardDescription>Qaysi hodisalar uchun xabar olishni sozlang</CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.key} className="flex items-center justify-between py-3">
              <div>
                <div className="text-sm font-medium">{item.label}</div>
                <div className="text-xs text-text-3">{item.hint}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled.has(item.key)}
                onClick={() => toggle(item.key)}
                className={`relative h-6 w-11 rounded-full transition-colors ${enabled.has(item.key) ? 'bg-primary' : 'bg-surface-3 border border-border-strong'}`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${enabled.has(item.key) ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <Button
            size="sm"
            onClick={() => toast.success('Sozlamalar saqlandi', { description: `${enabled.size} ta bildirishnoma faol` })}
          >
            Saqlash
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Integrations ─────────────────────────────────────────────────────────────

function IntegrationsSection() {
  const integrations = [
    { name: 'Telegram Bot', description: 'Real-time bildirishnomalar', icon: Send, status: 'Faol' as const, color: 'text-success' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Puzzle className="size-5 text-primary" /> Integratsiyalar
        </CardTitle>
        <CardDescription>Tashqi xizmatlar bilan bog&apos;lash</CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <ul className="space-y-3">
          {integrations.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name} className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-4 sm:gap-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2">
                  <Icon className={`size-5 ${item.color}`} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-xs text-text-3">{item.description}</div>
                </div>
                <Button
                  size="sm"
                  variant={item.status === 'Faol' ? 'outline' : 'default'}
                  onClick={() =>
                    item.status === 'Faol'
                      ? toast.info(`${item.name} aloqasini uzish tez orada`)
                      : toast.info(`${item.name} integratsiyasi tez orada`, {
                          description: 'API kalitlar /super/settings\'da sozlanadi',
                        })
                  }
                >
                  {item.status === 'Faol' ? "Uzish" : "Ulash"}
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
