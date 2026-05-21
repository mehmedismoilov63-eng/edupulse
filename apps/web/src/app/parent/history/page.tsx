'use client';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Coins } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { Card } from '@/components/ui/card';
import { CoinAmount } from '@/components/shared/coin-amount';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { timeAgoUz } from '@/lib/utils';
import type { CoinTransaction } from '@edupulse/shared';

interface ChildSummary { studentId: string; fullName: string }

export default function ParentHistoryPage() {
  const user = useAuth((s) => s.user);

  const { data: children = [] } = useQuery({
    queryKey: ['parent', 'children'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: ChildSummary[] }>('/parents/my-children');
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });

  const { data: txs = [] } = useQuery({
    queryKey: ['parent', 'transactions'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: CoinTransaction[] }>('/coins/my/transactions');
      return data.success ? data.data : [];
    },
    enabled: !!user,
  });

  const childName = children[0]?.fullName ?? '';

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Faoliyat tarixi"
          description={childName ? `${childName} bo'yicha so'nggi yozuvlar` : "Farzand bo'yicha so'nggi yozuvlar"}
        />

        {txs.length === 0 ? (
          <Card className="p-8 text-center sm:p-12">
            <BookOpen className="mx-auto mb-3 size-10 text-text-3" />
            <p className="text-sm text-text-3">Hozircha tranzaksiya yo'q</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {txs.map((t) => (
              <Card key={t.id} className="flex items-center gap-3 p-3 sm:p-4">
                <div className={`grid size-9 shrink-0 place-items-center rounded-lg ${t.amount > 0 ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                  <Coins className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {t.note ?? (t.amount > 0 ? 'Coin olindi' : 'Coin sarflandi')}
                  </div>
                  <div className="text-[11px] text-text-3">{timeAgoUz(t.createdAt)}</div>
                </div>
                <CoinAmount value={Math.abs(t.amount)} size={14} fontWeight={600} prefix={t.amount > 0 ? '+' : '-'} />
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
