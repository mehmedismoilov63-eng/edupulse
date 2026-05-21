import { Injectable, BadRequestException, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { Role, TransactionType, calculateLevel, DEFAULT_BADGES } from '@edupulse/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { TeacherScopeService } from '../../common/auth/teacher-scope.service';

export interface GiveCoinsPayload {
  studentIds: string[];
  amount: number;
  note?: string;
}

export interface AdjustCoinsPayload {
  studentId: string;
  amount: number;
  reason: string;
}

/**
 * TZ §11 — EduCoin Engine.
 * - Tranzaksiya append-only
 * - Balans atomik yangilanadi
 * - Level/badge avto-tekshiriladi
 * - Limit + audit + validatsiya
 */
@Injectable()
export class CoinsService {
  private readonly logger = new Logger(CoinsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
    private readonly scope: TeacherScopeService,
  ) {}

  /** O'qituvchi yoki admin bir yoki bir nechta o'quvchiga coin beradi */
  async give(centerId: string, actorUserId: string, role: Role, payload: GiveCoinsPayload) {
    if (payload.studentIds.length === 0) {
      throw new BadRequestException("Hech bo'lmaganda 1 o'quvchi tanlang");
    }
    if (payload.amount <= 0 || !Number.isInteger(payload.amount)) {
      throw new BadRequestException("Coin musbat butun son bo'lishi kerak");
    }

    const center = await this.prisma.center.findUnique({ where: { id: centerId } });
    if (!center) throw new NotFoundException('Markaz topilmadi');
    if (payload.amount > center.maxCoinPerGive) {
      throw new BadRequestException(`Maksimal coin: ${center.maxCoinPerGive}`);
    }

    // Aktorni topish (teacher yoki admin)
    const actorUser = await this.prisma.user.findUnique({
      where: { id: actorUserId },
      include: { teacher: true },
    });
    if (!actorUser) throw new NotFoundException("Aktor topilmadi");
    const teacherId = actorUser.teacher?.id ?? null;

    // Mavjud o'quvchilarni tekshirish (faqat shu markazdan)
    const students = await this.prisma.student.findMany({
      where: { id: { in: payload.studentIds }, centerId },
    });
    if (students.length !== payload.studentIds.length) {
      throw new ForbiddenException("Ba'zi o'quvchilar mavjud emas yoki sizning markazga tegishli emas");
    }

    // O'qituvchi faqat o'z guruhi o'quvchilariga coin berishi mumkin
    for (const s of students) {
      await this.scope.assertCanGradeStudent(actorUserId, role, s.id);
    }

    // Har bir o'quvchi uchun ketma-ket atomik tranzaksiya
    const results: Array<{ id: string; studentId: string; balanceAfter: number }> = [];
    for (const student of students) {
      const tx = await this.giveSingle(student.id, centerId, teacherId, payload.amount, payload.note);
      results.push(tx);
    }

    // Level/badge tekshiruvi har bir o'quvchi uchun (alohida, transactiondan tashqari)
    const actorName = `${actorUser.firstName} ${actorUser.lastName}`;
    for (const student of students) {
      await this.checkLevelAndBadges(student.id, centerId);
      const result = results.find((r) => r.studentId === student.id);
      // Real-time emit
      const parentIds = await this.getParentUserIds(student.id);
      this.realtime.emitCoinReceived(student.userId, parentIds, {
        amount: payload.amount,
        balance: result?.balanceAfter ?? 0,
        actorName,
        note: payload.note,
      });
    }

    return {
      given: results.length,
      totalCoins: payload.amount * results.length,
      transactions: results.map((r) => ({ id: r.id, studentId: r.studentId, balance: r.balanceAfter })),
    };
  }

  /** Helper: studentning ota-ona userId'larini olish (WebSocket emit uchun) */
  private async getParentUserIds(studentId: string): Promise<string[]> {
    const links = await this.prisma.parentStudent.findMany({
      where: { studentId },
      include: { parent: true },
    });
    return links.map((l) => l.parent.userId);
  }

  /** Admin maxsus hollarda coin yechishi mumkin (TZ §11.3) */
  async adjust(centerId: string, payload: AdjustCoinsPayload) {
    const student = await this.prisma.student.findFirst({
      where: { id: payload.studentId, centerId },
    });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");

    const newBalance = student.coinBalance + payload.amount;
    if (newBalance < 0) {
      throw new BadRequestException("Balans manfiy bo'la olmaydi");
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.student.update({
        where: { id: student.id },
        data: {
          coinBalance: { increment: payload.amount },
          ...(payload.amount > 0 ? { totalCoinsEarned: { increment: payload.amount } } : {}),
        },
      });
      return tx.coinTransaction.create({
        data: {
          centerId,
          studentId: student.id,
          type: TransactionType.ADMIN_ADJUSTMENT as never,
          amount: payload.amount,
          balanceAfter: updated.coinBalance,
          note: payload.reason,
        },
      });
    });
  }

  /** Bitta o'quvchiga coin berish — atomic Prisma operatsiya */
  private giveSingle(studentId: string, centerId: string, actorId: string | null, amount: number, note?: string) {
    return this.prisma.$transaction(async (tx) => {
      const student = await tx.student.update({
        where: { id: studentId },
        data: {
          coinBalance: { increment: amount },
          totalCoinsEarned: { increment: amount },
        },
      });
      return tx.coinTransaction.create({
        data: {
          centerId,
          studentId,
          actorId,
          type: TransactionType.MANUAL_GIVE as never,
          amount,
          balanceAfter: student.coinBalance,
          note: note ?? null,
        },
      });
    });
  }

  /** Vazifa bajarilgani uchun avtomatik coin beradi (Tasks moduli chaqiradi) */
  async grantTaskReward(centerId: string, studentId: string, taskId: string, amount: number) {
    const result = await this.prisma.$transaction(async (tx) => {
      const student = await tx.student.update({
        where: { id: studentId },
        data: {
          coinBalance: { increment: amount },
          totalCoinsEarned: { increment: amount },
        },
      });
      return tx.coinTransaction.create({
        data: {
          centerId,
          studentId,
          type: TransactionType.TASK_REWARD as never,
          amount,
          balanceAfter: student.coinBalance,
          referenceType: 'task',
          referenceId: taskId,
          note: `Vazifa mukofoti`,
        },
      });
    });
    await this.checkLevelAndBadges(studentId, centerId);
    return result;
  }

  /** Streak bonusi (Attendance moduli chaqiradi) */
  async grantStreakBonus(centerId: string, studentId: string, days: number, amount: number) {
    const result = await this.prisma.$transaction(async (tx) => {
      const student = await tx.student.update({
        where: { id: studentId },
        data: {
          coinBalance: { increment: amount },
          totalCoinsEarned: { increment: amount },
        },
      });
      return tx.coinTransaction.create({
        data: {
          centerId,
          studentId,
          type: TransactionType.STREAK_BONUS as never,
          amount,
          balanceAfter: student.coinBalance,
          note: `${days} kun ketma-ket kelish bonusi`,
        },
      });
    });
    await this.checkLevelAndBadges(studentId, centerId);
    return result;
  }

  /** Level oshganini tekshirish va badge sharlarini sinash */
  private async checkLevelAndBadges(studentId: string, centerId: string): Promise<void> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: { earnedBadges: true, tasks: { where: { status: 'APPROVED' as never } } },
    });
    if (!student) return;

    // Level yangilash (lifetime totalga qarab)
    const { current } = calculateLevel(student.totalCoinsEarned);
    if (current.level !== student.currentLevel) {
      await this.prisma.student.update({
        where: { id: studentId },
        data: { currentLevel: current.level },
      });
      this.logger.log(`🎉 Student ${student.id} → Level ${current.level} (${current.name})`);
      // Real-time
      const parentIds = await this.getParentUserIds(studentId);
      this.realtime.emitLevelUp(student.userId, parentIds, {
        newLevel: current.level, levelName: current.name, icon: current.icon,
      });
    }

    // Badge tekshiruvi
    const tasksDone = student.tasks.length;
    const earnedIds = new Set(student.earnedBadges.map((b) => b.badgeId));
    const definitions = await this.prisma.badgeDefinition.findMany({ where: { centerId, isActive: true } });

    for (const def of definitions) {
      if (earnedIds.has(def.id)) continue;
      let shouldGrant = false;
      switch (def.conditionType) {
        case 'TOTAL_COINS':
          shouldGrant = student.totalCoinsEarned >= def.conditionValue;
          break;
        case 'STREAK':
          shouldGrant = student.currentStreak >= def.conditionValue;
          break;
        case 'TASKS_DONE':
          shouldGrant = tasksDone >= def.conditionValue;
          break;
        default:
          break;
      }
      if (shouldGrant) {
        await this.prisma.earnedBadge.create({
          data: { studentId, badgeId: def.id },
        });
        this.logger.log(`🏅 Student ${studentId} earned badge "${def.name}"`);
        const parentIds = await this.getParentUserIds(studentId);
        this.realtime.emitBadgeEarned(student.userId, parentIds, {
          badgeName: def.name, badgeIcon: def.icon,
        });
      }
    }

    // Default badges fallback (agar BadgeDefinition jadvalida hech narsa bo'lmasa)
    if (definitions.length === 0) {
      for (const b of DEFAULT_BADGES) {
        let shouldGrant = false;
        if (b.conditionType === 'TOTAL_COINS') shouldGrant = student.totalCoinsEarned >= b.conditionValue;
        if (b.conditionType === 'STREAK') shouldGrant = student.currentStreak >= b.conditionValue;
        if (b.conditionType === 'TASKS_DONE') shouldGrant = tasksDone >= b.conditionValue;
        if (shouldGrant) {
          const def = await this.prisma.badgeDefinition.upsert({
            where: { centerId_code: { centerId, code: b.code } },
            create: {
              centerId, code: b.code, name: b.name, description: b.name,
              icon: b.icon, category: b.category,
              conditionType: b.conditionType, conditionValue: b.conditionValue,
            },
            update: {},
          });
          await this.prisma.earnedBadge.upsert({
            where: { studentId_badgeId: { studentId, badgeId: def.id } },
            create: { studentId, badgeId: def.id },
            update: {},
          });
        }
      }
    }
  }

  async listTransactions(centerId: string, opts: { limit: number; studentId?: string; type?: string }) {
    return this.prisma.coinTransaction.findMany({
      where: {
        centerId,
        ...(opts.studentId ? { studentId: opts.studentId } : {}),
        ...(opts.type ? { type: opts.type as never } : {}),
      },
      include: { student: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
      take: opts.limit,
    });
  }

  /**
   * STUDENT — o'z tranzaksiyalari.
   * PARENT — farzand(lar)ining tranzaksiyalari (barcha bog'langan o'quvchilar).
   */
  async myTransactions(userId: string, limit = 50) {
    // STUDENT yo'li
    const student = await this.prisma.student.findUnique({ where: { userId } });
    if (student) {
      return this.prisma.coinTransaction.findMany({
        where: { studentId: student.id },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    }
    // PARENT yo'li
    const parent = await this.prisma.parent.findUnique({
      where: { userId },
      include: { children: { select: { studentId: true } } },
    });
    if (!parent) return [];
    const childIds = parent.children.map((c) => c.studentId);
    if (childIds.length === 0) return [];
    return this.prisma.coinTransaction.findMany({
      where: { studentId: { in: childIds } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async statsForCenter(centerId: string) {
    const [total, monthly, daily, students] = await Promise.all([
      this.prisma.coinTransaction.aggregate({
        where: { centerId, amount: { gt: 0 } },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.coinTransaction.aggregate({
        where: {
          centerId,
          amount: { gt: 0 },
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.coinTransaction.aggregate({
        where: {
          centerId,
          amount: { gt: 0 },
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.student.aggregate({
        where: { centerId },
        _sum: { coinBalance: true, totalCoinsEarned: true },
        _count: true,
      }),
    ]);
    return {
      total: { coins: total._sum.amount ?? 0, transactions: total._count },
      monthly: { coins: monthly._sum.amount ?? 0, transactions: monthly._count },
      daily: { coins: daily._sum.amount ?? 0, transactions: daily._count },
      students: {
        count: students._count,
        totalBalance: students._sum.coinBalance ?? 0,
        totalEarned: students._sum.totalCoinsEarned ?? 0,
      },
    };
  }
}
