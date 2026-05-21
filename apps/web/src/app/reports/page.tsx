'use client';
import { useState } from 'react';
import {
  FileSpreadsheet, FileText, Calendar, Coins, UserCircle, Loader2, Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/lib/api';

interface Report {
  key: string;
  title: string;
  description: string;
  format: 'XLSX' | 'PDF';
  icon: typeof Calendar;
  endpoint: string;
  filename: string;
  useFilter: boolean;
}

const REPORTS: Report[] = [
  {
    key: 'attendance', title: 'Davomat hisoboti', description: "Tanlangan davr · har o'quvchi bo'yicha kunlik",
    format: 'XLSX', icon: Calendar, endpoint: '/reports/attendance', filename: 'attendance.xlsx', useFilter: true,
  },
  {
    key: 'coins', title: 'Coin tranzaksiyalari', description: 'Berilgan, sarflangan, balans tarixi',
    format: 'XLSX', icon: Coins, endpoint: '/reports/coins', filename: 'coins.xlsx', useFilter: true,
  },
  {
    key: 'teachers', title: "O'qituvchi faolligi", description: 'Berilgan coin, vazifa, davomat',
    format: 'XLSX', icon: UserCircle, endpoint: '/reports/teachers', filename: 'teachers.xlsx', useFilter: false,
  },
  {
    key: 'weekly', title: "Haftalik yig'ma", description: 'Oxirgi 7 kun statistikasi',
    format: 'PDF', icon: FileText, endpoint: '/reports/weekly', filename: 'weekly.pdf', useFilter: false,
  },
];

async function downloadReport(report: Report, from: string, to: string, setDownloading: (k: string | null) => void) {
  try {
    setDownloading(report.key);
    const response = await apiClient.get(report.endpoint, {
      responseType: 'blob',
      params: report.useFilter ? { from, to } : {},
    });
    const blob = new Blob([response.data as BlobPart]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = report.filename;
    document.body.appendChild(a); a.click(); a.remove();
    window.URL.revokeObjectURL(url);
    toast.success(`${report.title} yuklab olindi`);
  } catch (e: unknown) {
    toast.error(e instanceof Error ? e.message : 'Yuklab olish xatosi');
  } finally {
    setDownloading(null);
  }
}

export default function ReportsPage() {
  const [from, setFrom] = useState<string>(() => {
    const d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [downloading, setDownloading] = useState<string | null>(null);

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Hisobotlar"
          description="Markaz faoliyati bo'yicha Excel va PDF eksport"
        />

        <Card className="mb-5 p-4">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="text-sm font-semibold">Sana oralig'i</div>
            <div className="text-xs text-text-3">
              Filter faqat <strong>Davomat</strong> va <strong>Coin</strong> hisobotlariga qo'llaniladi
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
            <div className="w-full sm:w-auto">
              <label className="text-xs font-medium text-text-3">Dan</label>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full sm:w-auto" />
            </div>
            <div className="w-full sm:w-auto">
              <label className="text-xs font-medium text-text-3">Gacha</label>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full sm:w-auto" />
            </div>
          </div>
        </Card>

        <div className="grid gap-3">
          {REPORTS.map((r) => (
            <Card key={r.key} className="flex flex-wrap items-center gap-3 p-4 sm:gap-4">
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${r.format === 'PDF' ? 'bg-destructive-soft text-destructive' : 'bg-success-soft text-success'}`}>
                {r.format === 'PDF' ? <FileText className="size-5" /> : <FileSpreadsheet className="size-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{r.title}</div>
                <div className="text-xs text-text-3">{r.description}</div>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <Badge variant={r.format === 'PDF' ? 'danger' : 'success'}>{r.format}</Badge>
                <Button
                  size="sm"
                  onClick={() => void downloadReport(r, from, to, setDownloading)}
                  disabled={downloading === r.key}
                >
                  {downloading === r.key ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                  Yuklash
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-5 border-primary/20 bg-primary-soft p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Calendar className="size-4" />
            </div>
            <div>
              <div className="font-semibold text-primary">Avtomatik hisobotlar</div>
              <p className="mt-1 text-sm text-text-2">
                Har <strong>dushanba 09:00</strong> da haftalik hisobot ota-onalarning Telegram'iga avtomat yuboriladi.
                <br />
                Har oy <strong>1-sanasi 00:00</strong> da oylik tsikl (challenge yakuni, invoice yaratish, leaderboard) ishga tushadi.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
