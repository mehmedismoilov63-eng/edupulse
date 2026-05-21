'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-store';
import { ROLE_HOME } from '@/lib/nav-config';

export default function RootPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const refresh = useAuth((s) => s.refresh);

  useEffect(() => {
    // Tokenni tekshirib me() chaqirilsin
    void refresh().finally(() => {
      const current = useAuth.getState().user;
      if (current) router.replace(ROLE_HOME[current.role]);
      else router.replace('/login');
    });
  }, [router, refresh, user]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="size-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}
