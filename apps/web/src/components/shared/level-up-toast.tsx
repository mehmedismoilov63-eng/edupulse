'use client';
import { useEffect } from 'react';
import { Trophy, Award, Sparkles, Coins } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-store';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Real-time bildirishnoma — level-up, badge, coin received uchun yorqin toast.
 * AppShell ichidagi useRealtime hook'i WebSocket'dan kelgan event'larni handle qiladi.
 * Bu komponent ularning yuqori darajadagi UX wrapperi.
 */
export function LevelUpListener() {
  const user = useAuth((s) => s.user);
  const qc = useQueryClient();

  useEffect(() => {
    if (!user) return;
    // useRealtime hook AppShell'da chaqirilgan — bu komponent qo'shimcha
    // tinglovchi sifatida queryClient invalidatsiya qiladi
    const handler = () => {
      void qc.invalidateQueries({ queryKey: ['gamification'] });
      void qc.invalidateQueries({ queryKey: ['coins'] });
      void qc.invalidateQueries({ queryKey: ['leaderboard'] });
    };
    window.addEventListener('coin:received', handler);
    window.addEventListener('level:up', handler);
    window.addEventListener('badge:earned', handler);
    return () => {
      window.removeEventListener('coin:received', handler);
      window.removeEventListener('level:up', handler);
      window.removeEventListener('badge:earned', handler);
    };
  }, [user, qc]);

  return null;
}

// Manual trigger helpers (testing)
export function showCoinToast(amount: number, note?: string) {
  toast.success(`+${amount} coin olindi!`, {
    icon: <Coins className="size-4 text-coin" />,
    description: note,
    duration: 4000,
  });
}

export function showLevelUpToast(levelName: string, icon: string) {
  toast(
    <div className="flex items-center gap-3">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-3xl">
        {icon}
      </div>
      <div>
        <div className="font-bold text-base">🎉 Yangi level!</div>
        <div className="text-sm opacity-80">{levelName} darajasiga ko&apos;tarildingiz</div>
      </div>
    </div>,
    { duration: 8000, icon: <Trophy className="size-4 text-coin" /> },
  );
}

export function showBadgeToast(badgeName: string, badgeIcon: string) {
  toast(
    <div className="flex items-center gap-3">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-coin to-warning text-2xl">
        {badgeIcon}
      </div>
      <div>
        <div className="font-bold text-base flex items-center gap-1">
          <Sparkles className="size-3.5" /> Yangi badge!
        </div>
        <div className="text-sm opacity-80">{badgeName}</div>
      </div>
    </div>,
    { duration: 8000, icon: <Award className="size-4 text-coin" /> },
  );
}
