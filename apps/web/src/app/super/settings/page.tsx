'use client';
import { useState } from 'react';
import {
  Settings, Globe, AlertTriangle, Mail, MessageSquare, Webhook,
  Database, Loader2, Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth-store';

// ─── Toggle primitive ─────────────────────────────────────────────────────────

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className={`relative h-6 w-11 rounded-full transition-colors ${value ? 'bg-primary' : 'bg-surface-3 border border-border-strong'}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`}
      />
    </button>
  );
}

// ─── Form row primitives ──────────────────────────────────────────────────────

function FormRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="mt-0.5 text-xs text-text-3">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function FormField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-text-2">{label}</label>
      {children}
      {hint && <div className="text-[11px] text-text-3">{hint}</div>}
    </div>
  );
}

// ─── Save button ──────────────────────────────────────────────────────────────

function SaveButton({ saving, onSave }: { saving: boolean; onSave: () => void }) {
  return (
    <div className="mt-5 flex flex-wrap justify-end border-t border-border pt-4">
      <Button onClick={onSave} disabled={saving}>
        {saving && <Loader2 className="size-3.5 animate-spin" />}
        Saqlash
      </Button>
    </div>
  );
}

// ─── Sections ─────────────────────────────────────────────────────────────────

function GeneralSection() {
  const [saving, setSaving] = useState(false);
  const [maintenance, setMaintenance] = useState(false);
  const [registrations, setRegistrations] = useState(true);
  const [debugMode, setDebugMode] = useState(false);

  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success("Umumiy sozlamalar saqlandi"); }, 800);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="size-5 text-primary" /> Umumiy sozlamalar
        </CardTitle>
        <CardDescription>Platform nomi, holati va global parametrlar</CardDescription>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Platform nomi">
            <Input defaultValue="EduPulse" />
          </FormField>
          <FormField label="Asosiy domen">
            <Input defaultValue="edupulse.uz" />
          </FormField>
          <FormField label="Aloqa email">
            <Input type="email" defaultValue="support@edupulse.uz" />
          </FormField>
          <FormField label="Vaqt zonasi">
            <select className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none focus:ring-1 focus:ring-primary">
              <option>Asia/Tashkent (UTC+5)</option>
              <option>Europe/Moscow (UTC+3)</option>
              <option>UTC</option>
            </select>
          </FormField>
        </div>

        <div className="rounded-xl border border-border divide-y divide-border">
          <FormRow label="Texnik ishlar rejimi" hint="Foydalanuvchilar kirisha olmaydi">
            <Toggle value={maintenance} onChange={setMaintenance} />
          </FormRow>
          <FormRow label="Yangi ro'yxatdan o'tish" hint="Yangi markazlar ro'yxatdan o'ta oladi">
            <Toggle value={registrations} onChange={setRegistrations} />
          </FormRow>
          <FormRow label="Debug rejimi" hint="Kengaytirilgan xato xabarlari">
            <Toggle value={debugMode} onChange={setDebugMode} />
          </FormRow>
        </div>

        <SaveButton saving={saving} onSave={save} />
      </CardContent>
    </Card>
  );
}

function LimitsSection() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success('Limitlar saqlandi'); }, 800);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="size-5 text-primary" /> Global limitlar
        </CardTitle>
        <CardDescription>Tarif rejalari va xavfsizlik chegaralari</CardDescription>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Starter: maks o'quvchilar" hint="Ushbu tarif uchun chegara">
            <Input type="number" defaultValue="100" />
          </FormField>
          <FormField label="Professional: maks o'quvchilar">
            <Input type="number" defaultValue="500" />
          </FormField>
          <FormField label="API rate limit (so'rov/min)">
            <Input type="number" defaultValue="300" />
          </FormField>
          <FormField label="File upload hajmi (MB)">
            <Input type="number" defaultValue="10" />
          </FormField>
          <FormField label="Sinov davri (kun)">
            <Input type="number" defaultValue="14" />
          </FormField>
          <FormField label="Sessiya muddati (soat)">
            <Input type="number" defaultValue="720" />
          </FormField>
        </div>
        <SaveButton saving={saving} onSave={save} />
      </CardContent>
    </Card>
  );
}

function EmailSection() {
  const [saving, setSaving] = useState(false);
  const [testSent, setTestSent] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success('Email sozlamalari saqlandi'); }, 800);
  };
  const sendTest = () => {
    setTestSent(true);
    setTimeout(() => { setTestSent(false); toast.success('Test email yuborildi'); }, 1000);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="size-5 text-primary" /> Email sozlamalari (SMTP)
        </CardTitle>
        <CardDescription>Tranzaksion emaillar uchun SMTP konfiguratsiyasi</CardDescription>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="SMTP Host">
            <Input defaultValue="smtp.gmail.com" />
          </FormField>
          <FormField label="Port">
            <Input type="number" defaultValue="587" />
          </FormField>
          <FormField label="SMTP Login">
            <Input defaultValue="noreply@edupulse.uz" />
          </FormField>
          <FormField label="SMTP Parol">
            <Input type="password" defaultValue="••••••••••••" />
          </FormField>
          <FormField label="Jo'natuvchi nomi">
            <Input defaultValue="EduPulse" />
          </FormField>
          <FormField label="Reply-To email">
            <Input type="email" defaultValue="support@edupulse.uz" />
          </FormField>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={sendTest} disabled={testSent}>
            {testSent && <Loader2 className="size-3.5 animate-spin" />}
            Test email yuborish
          </Button>
        </div>
        <SaveButton saving={saving} onSave={save} />
      </CardContent>
    </Card>
  );
}

function SmsSection() {
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success('SMS sozlamalari saqlandi'); }, 800);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-5 text-primary" /> SMS sozlamalari
        </CardTitle>
        <CardDescription>SMS Aero yoki Eskiz orqali bildirishnomalar</CardDescription>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="rounded-xl border border-border divide-y divide-border">
          <FormRow label="SMS integratsiyasi" hint="Yoqish / o'chirish">
            <Toggle value={enabled} onChange={setEnabled} />
          </FormRow>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Provider">
            <select className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none focus:ring-1 focus:ring-primary">
              <option>Eskiz.uz</option>
              <option>SMS Aero</option>
              <option>Twilio</option>
            </select>
          </FormField>
          <FormField label="API Key">
            <Input type="password" defaultValue="sk_••••••••••••" />
          </FormField>
          <FormField label="Sender nomi">
            <Input defaultValue="EduPulse" />
          </FormField>
        </div>
        <SaveButton saving={saving} onSave={save} />
      </CardContent>
    </Card>
  );
}

function WebhookSection() {
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success('Webhook saqlandi'); }, 800);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Webhook className="size-5 text-primary" /> Webhook
        </CardTitle>
        <CardDescription>Tashqi tizimga hodisalar yuborish</CardDescription>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="rounded-xl border border-border divide-y divide-border">
          <FormRow label="Webhook yoqilgan">
            <Toggle value={enabled} onChange={setEnabled} />
          </FormRow>
        </div>
        <FormField label="Webhook URL" hint="POST so'rovi yuboriladigan manzil">
          <Input placeholder="https://your-server.com/webhook" />
        </FormField>
        <FormField label="Secret token" hint="HMAC imzo uchun">
          <Input type="password" placeholder="whsec_••••••••" />
        </FormField>
        <div>
          <div className="mb-2 text-xs font-medium text-text-2">Voqealar (events)</div>
          <div className="flex flex-wrap gap-2">
            {['center.created', 'center.suspended', 'plan.upgraded', 'payment.overdue', 'user.registered'].map((ev) => (
              <label key={ev} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-surface-2">
                <input type="checkbox" className="rounded" defaultChecked /> {ev}
              </label>
            ))}
          </div>
        </div>
        <SaveButton saving={saving} onSave={save} />
      </CardContent>
    </Card>
  );
}

function BackupSection() {
  const [saving, setSaving] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success('Backup sozlamalari saqlandi'); }, 800);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="size-5 text-primary" /> Backup va tiklash
        </CardTitle>
        <CardDescription>Avtomatik zahira nusxa va ma'lumotlarni tiklash</CardDescription>
      </CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="rounded-xl border border-border divide-y divide-border">
          <FormRow label="Avtomatik backup" hint="Har kuni 03:00 da">
            <Toggle value={autoBackup} onChange={setAutoBackup} />
          </FormRow>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Saqlash joyi">
            <select className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none focus:ring-1 focus:ring-primary">
              <option>S3 (AWS)</option>
              <option>Google Cloud Storage</option>
              <option>Local disk</option>
            </select>
          </FormField>
          <FormField label="Saqlash muddati (kun)">
            <Input type="number" defaultValue="30" />
          </FormField>
          <FormField label="S3 Bucket nomi">
            <Input defaultValue="edupulse-backups" />
          </FormField>
          <FormField label="S3 Region">
            <Input defaultValue="eu-west-1" />
          </FormField>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline" size="sm"
            onClick={() => toast.info("Backup tez orada", { description: 'S3 ulanmagan. Sozlamalardan API kalit kiriting.' })}
          >
            <Database className="size-3.5" /> Hozir backup qilish
          </Button>
          <Button
            variant="outline" size="sm"
            onClick={() => toast.info("Backup tarixi tez orada", { description: 'S3 ulanmagan' })}
          >
            Oxirgi backup yuklab olish
          </Button>
        </div>
        <SaveButton saving={saving} onSave={save} />
      </CardContent>
    </Card>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SuperSettingsPage() {
  const user = useAuth((s) => s.user);

  // RBAC guard
  if (user && user.role !== 'SUPERADMIN') {
    return (
      <AppShell>
        <div className="flex h-full flex-col items-center justify-center gap-3 p-12 text-center">
          <AlertTriangle className="size-12 text-warning" />
          <p className="text-lg font-semibold">Ruxsat yo&apos;q</p>
          <p className="text-sm text-text-3">Bu sahifa faqat SUPERADMIN uchun.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Platform sozlamalari"
          description="Global konfiguratsiya, integratsiyalar va xavfsizlik"
          actions={
            <Badge variant="neutral" size="md">
              <Settings className="size-3.5" /> SUPERADMIN
            </Badge>
          }
        />

        <Tabs defaultValue="umumiy">
          <div className="mb-5 overflow-x-auto">
            <TabsList>
              <TabsTrigger value="umumiy">
                <Globe className="size-3.5" /> Umumiy
              </TabsTrigger>
              <TabsTrigger value="limitlar">
                <Shield className="size-3.5" /> Limitlar
              </TabsTrigger>
              <TabsTrigger value="email">
                <Mail className="size-3.5" /> Email
              </TabsTrigger>
              <TabsTrigger value="sms">
                <MessageSquare className="size-3.5" /> SMS
              </TabsTrigger>
              <TabsTrigger value="webhook">
                <Webhook className="size-3.5" /> Webhook
              </TabsTrigger>
              <TabsTrigger value="backup">
                <Database className="size-3.5" /> Backup
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="umumiy">  <GeneralSection /></TabsContent>
          <TabsContent value="limitlar"><LimitsSection /></TabsContent>
          <TabsContent value="email">   <EmailSection /></TabsContent>
          <TabsContent value="sms">     <SmsSection /></TabsContent>
          <TabsContent value="webhook"> <WebhookSection /></TabsContent>
          <TabsContent value="backup">  <BackupSection /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
