import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';

interface LinkingCode {
  userId: string;
  code: string;
  expiresAt: number;
}

/**
 * Telegram bot service — TZ §18.
 * - Linking kod (6 raqamli, 10 min TTL)
 * - Bildirishnoma yuborish (queue dan)
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly linkingCodes = new Map<string, LinkingCode>(); // code → linking record

  constructor(private readonly prisma: PrismaService) {
    setInterval(() => this.cleanupCodes(), 60_000).unref?.();
  }

  /** Foydalanuvchi uchun yangi linking kod yaratish */
  async createLinkingCode(userId: string): Promise<{ code: string; expiresInMinutes: number }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
    if (user.telegramLinked) {
      throw new BadRequestException('Telegram allaqachon ulangan');
    }

    // Eskirgan kodlar tozalash
    for (const [k, v] of this.linkingCodes) {
      if (v.userId === userId) this.linkingCodes.delete(k);
    }

    const code = String(crypto.randomInt(100000, 999999));
    this.linkingCodes.set(code, {
      userId,
      code,
      expiresAt: Date.now() + 10 * 60_000,
    });

    return { code, expiresInMinutes: 10 };
  }

  /** Bot tomonidan chaqiriladi — kod tasdiqlanganda user.telegramChatId saqlanadi */
  async consumeLinkingCode(code: string, chatId: string): Promise<{ userId: string; userName: string }> {
    const entry = this.linkingCodes.get(code);
    if (!entry) throw new BadRequestException("Kod noto'g'ri yoki muddati o'tgan");
    if (entry.expiresAt < Date.now()) {
      this.linkingCodes.delete(code);
      throw new BadRequestException('Kod muddati o\'tgan');
    }

    const user = await this.prisma.user.update({
      where: { id: entry.userId },
      data: {
        telegramChatId: chatId,
        telegramLinked: true,
      },
    });

    this.linkingCodes.delete(code);
    this.logger.log(`✅ Telegram linked: ${user.email} → chat ${chatId}`);
    return { userId: user.id, userName: `${user.firstName} ${user.lastName}` };
  }

  /** Telegramni uzish */
  async unlink(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { telegramChatId: null, telegramLinked: false },
    });
  }

  /** Bot orqali ma'lumot olish */
  async findUserByChat(chatId: string) {
    return this.prisma.user.findUnique({
      where: { telegramChatId: chatId },
      include: { student: true, parent: true },
    });
  }

  /** Bot uchun student balans olish */
  async getBalance(chatId: string): Promise<{ balance: number; name: string } | null> {
    const user = await this.findUserByChat(chatId);
    if (!user?.student) return null;
    return {
      balance: user.student.coinBalance,
      name: `${user.firstName} ${user.lastName}`,
    };
  }

  /** Bot uchun oxirgi 7 kun davomati */
  async getRecentAttendance(chatId: string, days = 7) {
    const user = await this.findUserByChat(chatId);
    if (!user?.student) return null;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const records = await this.prisma.attendance.findMany({
      where: { studentId: user.student.id, date: { gte: since } },
      orderBy: { date: 'desc' },
    });
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    return { total: records.length, present, late, absent };
  }

  private cleanupCodes(): void {
    const now = Date.now();
    for (const [k, v] of this.linkingCodes) {
      if (v.expiresAt < now) this.linkingCodes.delete(k);
    }
  }
}
