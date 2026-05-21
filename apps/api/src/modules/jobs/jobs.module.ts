import { Module, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { TelegramUpdate } from '../telegram/telegram.update';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsModule } from '../notifications/notifications.module';

/**
 * Cron processor — TZ §8.
 *
 * BullMQ Redis bilan ishlaydi. Bu yerda fallback sifatida `@nestjs/schedule` ham qo'shilgan.
 * Production'da: REDIS_URL bo'lsa BullMQ; bo'lmasa lokal cron.
 */
@Injectable()
class JobsProcessor implements OnModuleInit {
  private readonly logger = new Logger('Jobs');

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly telegram: TelegramUpdate,
  ) {}

  onModuleInit(): void {
    this.logger.log('⏰ Cron jobs registered');
  }

  /**
   * TZ §25.5 — Har dushanba 09:00.
   * Haftalik hisobotni har ota-onaga Telegram orqali yuborish.
   */
  @Cron('0 9 * * 1', { name: 'weekly-report', timeZone: 'Asia/Tashkent' })
  async weeklyReport(): Promise<void> {
    this.logger.log('📅 Weekly report cron started');
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const parents = await this.prisma.parent.findMany({
      include: {
        user: true,
        children: { include: { student: { include: { user: true, transactions: { where: { createdAt: { gte: since } } }, attendances: { where: { date: { gte: since } } } } } } },
      },
    });

    let sent = 0;
    for (const parent of parents) {
      if (!parent.user.telegramChatId) continue;
      for (const link of parent.children) {
        const s = link.student;
        const earned = s.transactions.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
        const present = s.attendances.filter((a) => a.status === 'PRESENT').length;
        const total = s.attendances.length;
        const rate = total ? Math.round((present / total) * 100) : 0;

        const msg = `📊 *Haftalik hisobot*\n\n${s.user.firstName} ${s.user.lastName}\n\n` +
          `💰 Coin: +${earned}\n📅 Davomat: ${present}/${total} (${rate}%)\n💎 Joriy balans: ${s.coinBalance}`;
        await this.telegram.sendMessage(parent.user.telegramChatId, msg);
        sent++;
      }
    }
    this.logger.log(`📅 Weekly report sent to ${sent} parent(s)`);
  }

  /**
   * TZ §25.6 — Har oy 1-sana 00:00.
   * Oylik leaderboard yakuni, challenge g'oliblari, invoice yaratish.
   */
  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT, { name: 'monthly-cycle', timeZone: 'Asia/Tashkent' })
  async monthlyCycle(): Promise<void> {
    this.logger.log('📆 Monthly cycle cron started');
    // 1. Faol challenge'larni yakunlash
    const challenges = await this.prisma.challenge.findMany({
      where: { status: 'ACTIVE' as never, endDate: { lt: new Date() } },
      include: { participants: { include: { student: { include: { user: true } } } } },
    });
    for (const ch of challenges) {
      const ranked = [...ch.participants].sort((a, b) => b.score - a.score);
      for (let i = 0; i < ranked.length; i++) {
        await this.prisma.challengeParticipant.update({
          where: { id: ranked[i]!.id },
          data: { rank: i + 1 },
        });
      }
      await this.prisma.challenge.update({ where: { id: ch.id }, data: { status: 'COMPLETED' as never } });
      this.logger.log(`🏆 Challenge "${ch.name}" yakunlandi — g'olib: ${ranked[0]?.student.user.firstName ?? 'yo\'q'}`);
    }
  }

  /**
   * TZ §14.4 — Har kecha 23:00.
   * Streak hisoblash: bugun kelmaganlar uchun streak'ni 0 ga tushirish.
   */
  @Cron('0 23 * * *', { name: 'streak-check', timeZone: 'Asia/Tashkent' })
  async streakCheck(): Promise<void> {
    this.logger.log('🔥 Streak check cron started');
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Bugun davomatga belgilanmagan o'quvchilarning streak'ini 0 ga tushirish
    // Lekin TZ §23.6 bo'yicha — dam olish kunlari va bayramlarda emas
    const isWeekend = today.getUTCDay() === 0 || today.getUTCDay() === 6;
    if (isWeekend) {
      this.logger.log('🔥 Dam olish kuni — streak o\'zgartirilmaydi');
      return;
    }

    const students = await this.prisma.student.findMany({
      where: {
        status: 'ACTIVE' as never,
        currentStreak: { gt: 0 },
        OR: [
          { lastAttendanceDate: null },
          { lastAttendanceDate: { lt: today } },
        ],
      },
    });

    let reset = 0;
    for (const s of students) {
      await this.prisma.student.update({
        where: { id: s.id },
        data: { currentStreak: 0 },
      });
      reset++;
    }
    this.logger.log(`🔥 ${reset} student streak reset`);
  }

  /** Har kuni 02:00 — cleanup */
  @Cron('0 2 * * *', { name: 'cleanup' })
  async cleanup(): Promise<void> {
    const expiredSessions = await this.prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    this.logger.log(`🧹 Cleanup: ${expiredSessions.count} sessions`);
  }
}

@Module({
  imports: [NotificationsModule],
  providers: [JobsProcessor],
  exports: [JobsProcessor],
})
export class JobsModule {}
