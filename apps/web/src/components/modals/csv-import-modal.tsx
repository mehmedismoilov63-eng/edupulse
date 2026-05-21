'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface ImportRow {
  firstName: string;
  lastName: string;
  phone: string;
  groupName?: string;
  parentName?: string;
  parentPhone?: string;
}

interface ImportResult {
  success: number;
  failed: number;
  errors: Array<{ row: number; reason: string }>;
}

/**
 * CSV format kutiladi (header qatorda):
 *   firstName,lastName,phone,groupName,parentName,parentPhone
 *
 * Misol:
 *   Aziz,Karimov,+998901234567,A1,Bobur Karimov,+998937654321
 *   Malika,Yo'ldosh,+998901234568,A1,,
 */
function parseCsv(text: string): { rows: ImportRow[]; parseError?: string } {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { rows: [], parseError: "Fayl bo'sh" };
  const header = lines[0]!.split(',').map((s) => s.trim().toLowerCase());
  const expectMin = ['firstname', 'lastname', 'phone'];
  for (const col of expectMin) {
    if (!header.includes(col)) {
      return { rows: [], parseError: `"${col}" ustun sarlavhasi topilmadi` };
    }
  }
  const idx = {
    firstName: header.indexOf('firstname'),
    lastName: header.indexOf('lastname'),
    phone: header.indexOf('phone'),
    groupName: header.indexOf('groupname'),
    parentName: header.indexOf('parentname'),
    parentPhone: header.indexOf('parentphone'),
  };
  const rows: ImportRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i]!.split(',').map((s) => s.trim());
    rows.push({
      firstName: cells[idx.firstName] ?? '',
      lastName: cells[idx.lastName] ?? '',
      phone: cells[idx.phone] ?? '',
      groupName: idx.groupName >= 0 ? cells[idx.groupName] || undefined : undefined,
      parentName: idx.parentName >= 0 ? cells[idx.parentName] || undefined : undefined,
      parentPhone: idx.parentPhone >= 0 ? cells[idx.parentPhone] || undefined : undefined,
    });
  }
  return { rows };
}

export function CsvImportModal({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ImportRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const importMut = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<{ success: boolean; data: ImportResult }>(
        '/students/import',
        { rows: parsed },
      );
      return data.data;
    },
    onSuccess: (data) => {
      setResult(data);
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success(`${data.success} ta qo'shildi`, {
        description: data.failed > 0 ? `${data.failed} ta xato` : undefined,
      });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    const text = await f.text();
    const { rows, parseError: pErr } = parseCsv(text);
    setParsed(rows);
    setParseError(pErr ?? null);
  };

  const reset = () => {
    setFile(null); setParsed([]); setParseError(null); setResult(null);
  };

  const handleClose = () => {
    onClose();
    setTimeout(reset, 200);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="size-5 text-primary" /> CSV import
          </DialogTitle>
          <DialogDescription>
            O&apos;quvchilarni CSV fayldan ommaviy qo&apos;shish
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* Format hint */}
          <div className="rounded-lg border border-border bg-surface-2/40 p-3 text-xs">
            <div className="mb-1.5 font-semibold text-text">CSV format:</div>
            <code className="block whitespace-pre rounded bg-surface p-2 font-mono text-[11px]">
{`firstName,lastName,phone,groupName,parentName,parentPhone
Aziz,Karimov,+998901234567,A1,Bobur Karimov,+998937654321
Malika,Yo'ldosh,+998901234568,A1,,`}
            </code>
            <p className="mt-2 text-[11px] text-text-3">
              Ustunlar: <b>firstName, lastName, phone</b> — majburiy.
              groupName, parentName, parentPhone — ixtiyoriy.
            </p>
          </div>

          {/* File input */}
          <div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-border bg-surface-2 p-4 transition-colors hover:bg-surface-3">
              <FileText className="size-5 text-text-3" />
              <div className="flex-1 text-sm">
                {file ? (
                  <>
                    <div className="font-medium text-text">{file.name}</div>
                    <div className="text-xs text-text-3">{(file.size / 1024).toFixed(1)} KB · {parsed.length} qator</div>
                  </>
                ) : (
                  <span className="text-text-3">CSV fayl tanlash...</span>
                )}
              </div>
              <input type="file" accept=".csv,text/csv" onChange={onFileChange} className="sr-only" />
            </label>
          </div>

          {/* Parse error */}
          {parseError && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive-soft p-3 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <span className="text-destructive">{parseError}</span>
            </div>
          )}

          {/* Preview */}
          {parsed.length > 0 && !result && (
            <div className="rounded-lg border border-border bg-surface p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-text-3">
                <span>Topildi: {parsed.length} ta o&apos;quvchi</span>
                <Badge variant="info" size="sm">{parsed.length} qator</Badge>
              </div>
              <div className="max-h-32 overflow-y-auto text-xs">
                {parsed.slice(0, 5).map((r, i) => (
                  <div key={i} className="border-t border-border py-1 first:border-t-0">
                    {r.firstName} {r.lastName} · <span className="font-mono text-text-3">{r.phone}</span>
                    {r.groupName && <span className="text-text-3"> · {r.groupName}</span>}
                  </div>
                ))}
                {parsed.length > 5 && (
                  <div className="border-t border-border py-1 text-text-3">+ yana {parsed.length - 5} ta</div>
                )}
              </div>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="space-y-2">
              <div className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                <span className="text-success">
                  {result.success} ta muvaffaqiyatli qo&apos;shildi
                </span>
              </div>
              {result.failed > 0 && (
                <div className="rounded-lg border border-destructive/30 bg-destructive-soft p-3 text-xs">
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-destructive">
                    <AlertCircle className="size-3.5" />
                    {result.failed} ta xato
                  </div>
                  <ul className="max-h-32 space-y-0.5 overflow-y-auto">
                    {result.errors.map((err, i) => (
                      <li key={i} className="text-destructive">
                        <span className="font-mono">Qator {err.row}:</span> {err.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={handleClose}>
            {result ? 'Yopish' : 'Bekor'}
          </Button>
          {!result && (
            <Button
              type="button"
              onClick={() => importMut.mutate()}
              disabled={parsed.length === 0 || !!parseError || importMut.isPending}
            >
              {importMut.isPending && <Loader2 className="size-3.5 animate-spin" />}
              {parsed.length > 0 ? `${parsed.length} ta qo'shish` : 'Import'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
