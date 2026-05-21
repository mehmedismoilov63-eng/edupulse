'use client';
import { useState } from 'react';
import { Plus, Trophy, Sparkles, Trash2, Award } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { CoinPill } from '@/components/shared/coin-pill';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DEFAULT_LEVELS } from '@edupulse/shared';
import { gamificationApi } from '@/lib/api';
import { LevelShield } from '@/components/shared/level-shield';
import { CreateBadgeModal } from '@/components/modals/create-badge-modal';
import { CreateChallengeModal } from '@/components/modals/create-challenge-modal';
import { useAuth } from '@/lib/auth-store';
import { cn } from '@/lib/utils';

interface BadgeItem {
  id: string;
  name: string;
  icon: string;
  description?: string | null;
  category?: string | null;
  conditionType?: string;
  conditionValue?: number;
  isEarned?: boolean;
  isActive?: boolean;
}
interface ChallengeItem {
  id: string;
  name: string;
  description?: string | null;
  type: string;
  status?: string;
  coinReward: number;
  startDate?: string;
  endDate?: string;
  progress?: number;
  daysLeft?: number;
}

type ActiveTab = 'levels' | 'badges' | 'challenges';

export default function GamificationPage() {
  const qc = useQueryClient();
  const user = useAuth((s) => s.user);
  const isAdmin = user?.role === 'CENTER_ADMIN' || user?.role === 'SUPERADMIN';

  const [tab, setTab] = useState<ActiveTab>('levels');
  const [badgeModalOpen, setBadgeModalOpen] = useState(false);
  const [challengeModalOpen, setChallengeModalOpen] = useState(false);

  const { data: badges = [] } = useQuery({
    queryKey: ['gamification', 'badges'],
    queryFn: () => gamificationApi.badges() as Promise<BadgeItem[]>,
  });
  const { data: challenges = [] } = useQuery({
    queryKey: ['gamification', 'challenges'],
    queryFn: () => gamificationApi.challenges() as Promise<ChallengeItem[]>,
  });

  const deleteBadge = useMutation({
    mutationFn: (id: string) => gamificationApi.deleteBadge(id),
    onSuccess: () => {
      toast.success("Badge o'chirildi");
      void qc.invalidateQueries({ queryKey: ['gamification', 'badges'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const deleteChallenge = useMutation({
    mutationFn: (id: string) => gamificationApi.deleteChallenge(id),
    onSuccess: () => {
      toast.success("Challenge o'chirildi");
      void qc.invalidateQueries({ queryKey: ['gamification', 'challenges'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const handleAdd = () => {
    if (tab === 'badges') setBadgeModalOpen(true);
    else if (tab === 'challenges') setChallengeModalOpen(true);
    else toast.info("Levellar tizimda belgilangan", { description: "Bronze → Legend — 6 daraja avtomatik" });
  };

  const addLabel = tab === 'badges' ? 'Badge qo\'shish'
    : tab === 'challenges' ? 'Challenge qo\'shish'
    : 'Qo\'shish';

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Gamification"
          description="Levellar, badge'lar va challenge'lar boshqaruvi"
          actions={
            isAdmin && tab !== 'levels' ? (
              <Button size="sm" onClick={handleAdd}>
                <Plus className="size-3.5" /> {addLabel}
              </Button>
            ) : null
          }
        />

        <Tabs value={tab} onValueChange={(v) => setTab(v as ActiveTab)}>
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="levels">Levellar</TabsTrigger>
              <TabsTrigger value="badges">Badge&apos;lar</TabsTrigger>
              <TabsTrigger value="challenges">Challenge&apos;lar</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="levels" className="space-y-6">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {DEFAULT_LEVELS.map((l) => (
                <Card
                  key={l.level}
                  className="flex flex-col items-center gap-3 p-5 text-center transition-transform hover:scale-[1.03]"
                >
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-text-3">
                    Daraja {l.level}
                  </div>
                  <LevelShield
                    bodyColor={l.bodyColor}
                    frameColor={l.frameColor}
                    accentColor={l.accentColor}
                    size={140}
                    label={l.name}
                  />
                  <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
                    🪙 {l.minCoins.toLocaleString()}+ coin
                  </div>
                  <div className="text-xs text-text-3">{l.description}</div>
                </Card>
              ))}
            </div>

            <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-2 text-[11px] uppercase tracking-wider text-text-3">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-semibold">Daraja</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Nomi</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Min coin</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Tavsif</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Rang</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {DEFAULT_LEVELS.map((l) => (
                      <tr key={l.level} className="hover:bg-surface-2">
                        <td className="px-4 py-3 font-semibold tabular-nums">{l.level}</td>
                        <td className="px-4 py-3 font-medium">{l.name}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">{l.minCoins.toLocaleString()}</td>
                        <td className="px-4 py-3 text-text-3">{l.description}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-2">
                            <span className="inline-block size-4 rounded border border-border" style={{ background: l.frameColor }} />
                            <span className="font-mono text-[11px] text-text-3">{l.color}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="badges">
            {badges.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-12 text-center">
                <Award className="size-8 text-text-3/60" />
                <div className="font-semibold">Hozircha badge&apos;lar yo&apos;q</div>
                {isAdmin && (
                  <Button size="sm" onClick={() => setBadgeModalOpen(true)}>
                    <Plus className="size-3.5" /> Birinchi badge
                  </Button>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {badges.map((b) => (
                  <Card
                    key={b.id}
                    className={cn(
                      'group relative p-5 text-center transition-all hover:border-primary',
                      !b.isEarned && 'opacity-70',
                    )}
                  >
                    {isAdmin && b.id && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`"${b.name}" o'chirilsinmi?`)) {
                            deleteBadge.mutate(b.id);
                          }
                        }}
                        className="absolute right-2 top-2 grid size-7 place-items-center rounded-md text-text-3 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                        title="O'chirish"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                    <div className="text-4xl">{b.icon}</div>
                    <div className="mt-3 text-sm font-semibold">{b.name}</div>
                    <div className="mt-1 min-h-[2.5rem] text-[11px] text-text-3">{b.description ?? ''}</div>
                    {b.conditionType && b.conditionValue ? (
                      <Badge variant="outline" size="sm" className="mt-2">
                        {b.conditionType === 'TOTAL_COINS' && `${b.conditionValue} coin`}
                        {b.conditionType === 'STREAK' && `${b.conditionValue} kun streak`}
                        {b.conditionType === 'TASKS_DONE' && `${b.conditionValue} vazifa`}
                        {!['TOTAL_COINS', 'STREAK', 'TASKS_DONE'].includes(b.conditionType) && b.conditionType}
                      </Badge>
                    ) : null}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="challenges">
            {challenges.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-12 text-center">
                <Trophy className="size-8 text-text-3/60" />
                <div className="font-semibold">Faol challenge yo&apos;q</div>
                {isAdmin && (
                  <Button size="sm" onClick={() => setChallengeModalOpen(true)}>
                    <Plus className="size-3.5" /> Birinchi challenge
                  </Button>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {challenges.map((ch) => {
                  const end = ch.endDate ? new Date(ch.endDate) : null;
                  const daysLeft = end ? Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86400000)) : (ch.daysLeft ?? 0);
                  const progress = ch.progress ?? 0;
                  return (
                    <Card key={ch.id} className="group relative overflow-hidden p-5">
                      <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-accent via-primary to-coin" />
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`"${ch.name}" o'chirilsinmi?`)) {
                              deleteChallenge.mutate(ch.id);
                            }
                          }}
                          className="absolute right-2 top-3 grid size-7 place-items-center rounded-md text-text-3 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                          title="O'chirish"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                          <Trophy className="size-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold">{ch.name}</div>
                          <div className="text-xs text-text-3">
                            {ch.type === 'WEEKLY' ? 'Haftalik' : ch.type === 'MONTHLY' ? 'Oylik' : ch.type}
                            {ch.status && ch.status !== 'ACTIVE' && (
                              <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] uppercase tracking-wider">
                                {ch.status}
                              </span>
                            )}
                          </div>
                        </div>
                        {ch.coinReward > 0 && <CoinPill amount={ch.coinReward} />}
                      </div>
                      {ch.description && (
                        <p className="mt-3 text-xs text-text-3">{ch.description}</p>
                      )}
                      <div className="mt-4">
                        <div className="mb-2 flex justify-between text-[11px] text-text-3">
                          <span>Progress</span>
                          <span className="font-semibold">{daysLeft} kun qoldi</span>
                        </div>
                        <Progress value={progress} indicatorClassName="bg-gradient-to-r from-coin to-accent" />
                      </div>
                      <div className="mt-3 flex items-center gap-2 text-xs text-text-3">
                        <Sparkles className="size-3.5" /> Joriy progress: {progress}%
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <CreateBadgeModal open={badgeModalOpen} onClose={() => setBadgeModalOpen(false)} />
        <CreateChallengeModal open={challengeModalOpen} onClose={() => setChallengeModalOpen(false)} />
      </div>
    </AppShell>
  );
}
