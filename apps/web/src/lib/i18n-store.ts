'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import uz from '@/messages/uz.json';
import ru from '@/messages/ru.json';
import en from '@/messages/en.json';

type Lang = 'uz' | 'ru' | 'en';
type Messages = typeof uz;

const MESSAGES: Record<Lang, Messages> = { uz, ru, en };

interface I18nState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (path: string) => string;
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      lang: 'uz',
      setLang: (lang) => set({ lang }),
      t(path) {
        const messages = MESSAGES[get().lang];
        const parts = path.split('.');
        let cur: unknown = messages;
        for (const p of parts) {
          if (cur && typeof cur === 'object' && p in cur) {
            cur = (cur as Record<string, unknown>)[p];
          } else {
            return path;
          }
        }
        return typeof cur === 'string' ? cur : path;
      },
    }),
    { name: 'edupulse-lang' },
  ),
);
