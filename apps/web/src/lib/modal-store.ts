'use client';
import { create } from 'zustand';

/**
 * Global modal store — har joydan create modal'larni ochish.
 *
 * Foydalanish:
 *   import { useModals } from '@/lib/modal-store';
 *   useModals.getState().open('student');
 *   <button onClick={() => useModals.getState().open('student')}>+</button>
 *
 * AppShell ichidagi <GlobalModals /> komponent har bir kalitga modal'ni render qiladi.
 */

export type ModalKey =
  | 'student'
  | 'teacher'
  | 'parent'
  | 'group'
  | 'task'
  | 'center'
  | null;

interface ModalState {
  active: ModalKey;
  open: (key: Exclude<ModalKey, null>) => void;
  close: () => void;
}

export const useModals = create<ModalState>((set) => ({
  active: null,
  open: (key) => set({ active: key }),
  close: () => set({ active: null }),
}));
