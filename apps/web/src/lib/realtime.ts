'use client';
import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { Coins, Trophy, Award, ClipboardCheck } from 'lucide-react';
import { createElement } from 'react';
import { tokenStore } from './api';
import { useAuth } from './auth-store';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL?.replace('ws://', 'http://').replace('wss://', 'https://')
  ?? 'http://localhost:4000';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

/**
 * Hook: real-time WebSocket'ga ulanish.
 * Login bo'lgan har bir sahifada chaqirilishi kerak.
 */
export function useRealtime(): void {
  const user = useAuth((s) => s.user);
  const connectedRef = useRef(false);

  useEffect(() => {
    if (!user || connectedRef.current) return;
    const token = tokenStore.get();
    if (!token) return;

    socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
    });

    socket.on('connect', () => {
      connectedRef.current = true;
    });

    socket.on('coin:received', (data: { amount: number; balance: number; actorName: string; note?: string }) => {
      toast.success(`+${data.amount} coin olindi!`, {
        icon: createElement(Coins, { className: 'size-4 text-coin' }),
        description: `${data.actorName}${data.note ? ` · ${data.note}` : ''} · Balans: ${data.balance}`,
        duration: 5000,
      });
      window.dispatchEvent(new CustomEvent('coin:received', { detail: data }));
    });

    socket.on('level:up', (data: { newLevel: number; levelName: string; icon: string }) => {
      toast.success(`🎉 Yangi level: ${data.icon} ${data.levelName}!`, {
        icon: createElement(Trophy, { className: 'size-4 text-coin' }),
        duration: 8000,
      });
      window.dispatchEvent(new CustomEvent('level:up', { detail: data }));
    });

    socket.on('badge:earned', (data: { badgeName: string; badgeIcon: string }) => {
      toast.success(`🏅 Badge: ${data.badgeIcon} ${data.badgeName}`, {
        icon: createElement(Award, { className: 'size-4 text-coin' }),
        duration: 8000,
      });
      window.dispatchEvent(new CustomEvent('badge:earned', { detail: data }));
    });

    socket.on('notification:new', (data: { title: string; body: string }) => {
      toast(data.title, { description: data.body });
    });

    socket.on('attendance:marked', (data: { studentId: string; status: string }) => {
      window.dispatchEvent(new CustomEvent('attendance:marked', { detail: data }));
    });

    socket.on('task:submitted', (data: {
      taskId: string; studentId: string; studentName: string;
      taskTitle: string; submittedAt: string; note?: string | null;
    }) => {
      toast(`${data.studentName} vazifani topshirdi`, {
        icon: createElement(ClipboardCheck, { className: 'size-4 text-primary' }),
        description: data.taskTitle,
        duration: 7000,
      });
      window.dispatchEvent(new CustomEvent('task:submitted', { detail: data }));
    });

    socket.on('disconnect', () => {
      connectedRef.current = false;
    });

    return () => {
      socket?.disconnect();
      socket = null;
      connectedRef.current = false;
    };
  }, [user]);
}
