import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

export type NotifType =
  | 'COIN_RECEIVED' | 'COIN_DEDUCTED' | 'TASK_ASSIGNED' | 'TASK_APPROVED'
  | 'TASK_REJECTED' | 'ATTENDANCE_ABSENT' | 'LEVEL_UP' | 'BADGE_EARNED'
  | 'STREAK_BONUS' | 'CHALLENGE_STARTED' | 'CHALLENGE_ENDED' | 'STORE_PURCHASE'
  | 'WEEKLY_REPORT' | 'PAYMENT_REMINDER' | 'PAYMENT_OVERDUE' | 'SCHEDULE_CHANGED';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  /** Asosiy create — DB + real-time emit */
  async create(opts: {
    recipientId: string;
    centerId: string | null;
    type: NotifType;
    title: string;
    body: string;
    data?: Record<string, unknown>;
    channel?: 'IN_APP' | 'TELEGRAM' | 'PUSH' | 'SMS';
  }) {
    const notif = await this.prisma.notification.create({
      data: {
        recipientId: opts.recipientId,
        centerId: opts.centerId,
        type: opts.type as never,
        channel: (opts.channel ?? 'IN_APP') as never,
        status: 'PENDING' as never,
        title: opts.title,
        body: opts.body,
        data: (opts.data ?? {}) as Prisma.InputJsonValue,
      },
    });
    // In-app real-time
    this.realtime.emitNotification(opts.recipientId, {
      id: notif.id,
      type: opts.type,
      title: opts.title,
      body: opts.body,
    });
    // Mark sent (in-app)
    await this.prisma.notification.update({
      where: { id: notif.id },
      data: { status: 'SENT' as never, sentAt: new Date() },
    });
    return notif;
  }

  async myList(userId: string, limit = 50) {
    return this.prisma.notification.findMany({
      where: { recipientId: userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { recipientId: userId, readAt: null },
    });
    return { count };
  }

  async markRead(id: string, userId: string) {
    const notif = await this.prisma.notification.findFirst({ where: { id, recipientId: userId } });
    if (!notif) throw new NotFoundException('Bildirishnoma topilmadi');
    return this.prisma.notification.update({
      where: { id },
      data: { readAt: new Date(), status: 'READ' as never },
    });
  }

  async markAllRead(userId: string) {
    const r = await this.prisma.notification.updateMany({
      where: { recipientId: userId, readAt: null },
      data: { readAt: new Date(), status: 'READ' as never },
    });
    return { updated: r.count };
  }

  async remove(id: string, userId: string) {
    const notif = await this.prisma.notification.findFirst({ where: { id, recipientId: userId } });
    if (!notif) throw new NotFoundException('Bildirishnoma topilmadi');
    return this.prisma.notification.delete({ where: { id } });
  }
}
