'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@edupulse/shared';
import { authApi, tokenStore } from './api';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  pending2FA: { tempToken: string; phone: string } | null;
  login: (phone: string, password: string) => Promise<AuthUser | { requires2FA: true; tempToken: string; phone: string }>;
  verify2FA: (code: string) => Promise<AuthUser>;
  cancel2FA: () => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      pending2FA: null,

      async login(phone, password) {
        set({ isLoading: true, error: null });
        try {
          const result = await authApi.login(phone, password);
          if (result.requires2FA && result.tempToken) {
            set({ isLoading: false, pending2FA: { tempToken: result.tempToken, phone } });
            return { requires2FA: true, tempToken: result.tempToken, phone };
          }
          set({ user: result.user, isAuthenticated: true, isLoading: false, pending2FA: null });
          return result.user;
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : "Login xatosi";
          set({ error: msg, isLoading: false });
          throw e;
        }
      },

      async verify2FA(code) {
        const pending = get().pending2FA;
        if (!pending) throw new Error('2FA kutilmagan');
        set({ isLoading: true });
        try {
          const result = await authApi.verify2FA(pending.tempToken, code);
          set({ user: result.user, isAuthenticated: true, isLoading: false, pending2FA: null });
          return result.user;
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      cancel2FA() {
        set({ pending2FA: null });
      },

      async logout() {
        await authApi.logout();
        set({ user: null, isAuthenticated: false, pending2FA: null });
      },

      async refresh() {
        if (!tokenStore.get()) return;
        try {
          const user = await authApi.me();
          set({ user, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
          tokenStore.clear();
        }
      },

      setUser(user) {
        set({ user, isAuthenticated: !!user });
      },
    }),
    {
      name: 'edupulse-auth',
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
);
