import { Injectable, BadRequestException, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { Role, STREAK_BONUSES } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { CoinsService } from '../coins/coins.service';
import { TeacherScopeService } from '../../common/auth/teacher-scope.service';

export type AttStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceItem {
  studentId: string;
  status: AttStatus;
  note?: string;
}

export interface MarkBulkPayload {
  groupId: string;
  date: string; // ISO yyyy-MM-dd
  items: AttendanceItem[];
}

interface AttendanceViewer {
  sub: string;
  role: Role;
  centerId: string | null;
}

@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly coins: CoinsService,
    private readonly scope: TeacherScopeService,
  ) {}

  private async assertStudentAccess(centerId: string, studentId: string, viewer: AttendanceViewer) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, centerId },
      select: { id: true, userId: true },
    });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");

    if (viewer.role === Role.STUDENT && student.userId !== viewer.sub) {
      throw new ForbiddenException("Bu o'quvchi davomatini ko'ra olmaysiz");
    }

    if (viewer.role === Role.PARENT) {
      const link = await this.prisma.parentStudent.findFirst({
        where: {
          studentId,
          parent: { userId: viewer.sub, centerId },
        },
        select: { id: true },
      });
      if (!link) throw new ForbiddenException("Bu farzand davomatini ko'ra olmaysiz");
    }
  }

  /**
   * Qo'lda davomat belgilash (bulk).
   *
   * Idempotent: kuniga bir o'quvchiga bir guruh uchun bir yozuv. Qayta belgilash
   * status'ni yangilaydi, lekin streak/bonus DOUBLE hisoblanmaydi — bonus faqat
   * yangi yozuv yaratilganda beriladi.
   */
  async markBulk(centerId: string, teacherUserId: string, role: Role, payload: MarkBulkPayload) {
    if (!payload.items?.length) {
      throw new BadRequestException("Hech bo'lmaganda 1 o'quvchi belgilang");
    }

    // O'qituvchi bo'lsa, bu guruhga biriktirilganini tekshirish
    await this.scope.assertCanGradeGroup(teacherUserId, role, payload.groupId);

    const teacher = await this.prisma.teacher.findUnique({ where: { userId: teacherUserId } });
    const date = this.normalizeDate(payload.date);

    // Guruh shu markazga tegishlimi?
    const group = await this.prisma.group.findFirst({ where: { id: payload.groupId, centerId } });
    if (!group) throw new ForbiddenException("Guruh sizga tegishli emas");

    const studentIds = payload.items.map((i) => i.studentId);
    const students = await this.prisma.student.findMany({
      where: { id: { in: studentIds }, centerId },
    });
    if (students.length !== studentIds.length) {
      throw new ForbiddenException("Ba'zi o'quvchilar mavjud emas");
    }

    // O'sha kun uchun mavjud yozuvlar (bonus double'ni oldini olish uchun)
    const existing = await this.prisma.attendance.findMany({
      where: { groupId: payload.groupId, date, studentId: { in: studentIds } },
      select: { studentId: true },
    });
    const alreadyMarked = new Set(existing.map((e) => e.studentId));

    const upserts = payload.items.map((item) =>
      this.prisma.attendance.upsert({
        where: {
          studentId_groupId_date: { studentId: item.studentId, groupId: payload.groupId, date },
        },
        create: {
          centerId,
          studentId: item.studentId,
          groupId: payload.groupId,
          markedById: teacher?.id ?? null,
          date,
          status: item.status as never,
          note: item.note ?? null,
        },
        update: {
          status: item.status as never,
          markedById: teacher?.id ?? null,
          note: item.note ?? null,
        },
      }),
    );
    const results = await this.prisma.$transaction(upserts);

    // Streak/bonus faqat YANGI yozuvlar uchun — qayta belgilashda emas
    const bonusGranted: Array<{ studentId: string; bonus: number; streak: number }> = [];
    for (const item of payload.items) {
      if (alreadyMarked.has(item.studentId)) continue;
      const streak = await this.updateStreak(item.studentId, item.status, date);
      const bonus = STREAK_BONUSES.find((b) => b.streakDays === streak);
      if (bonus && bonus.coinBonus > 0) {
        await this.coins.grantStreakBonus(centerId, item.studentId, streak, bonus.coinBonus);
        bonusGranted.push({ studentId: item.studentId, bonus: bonus.coinBonus, streak });
      }
    }

    return { marked: results.length, bonusGranted };
  }

  /** Streak'ni yangilash:
   *  - Keldi yoki Kech keldi → streak +1
   *  - Kelmadi → streak 0
   *  - Sababli → streak o'zgarmasligi mumkin (admin sozlamaga ko'ra)
   */
  private async updateStreak(studentId: string, status: AttStatus, date: Date): Promise<number> {
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) return 0;

    let newStreak = student.currentStreak;
    if (status === 'PRESENT') newStreak += 1;
    else if (status === 'LATE') newStreak += 1; // late ham streak'ni buzmaydi
    else if (status === 'ABSENT') newStreak = 0;
    // EXCUSED — streak'ni o'zgartirmaymiz

    const longest = Math.max(student.longestStreak, newStreak);

    await this.prisma.student.update({
      where: { id: studentId },
      data: {
        currentStreak: newStreak,
        longestStreak: longest,
        lastAttendanceDate: date,
      },
    });

    return newStreak;
  }

  /** Guruh + sana bo'yicha davomat */
  async byDate(groupId: string, dateStr: string) {
    const date = this.normalizeDate(dateStr);
    return this.prisma.attendance.findMany({
      where: { groupId, date },
      include: { student: { include: { user: true } } },
    });
  }

  /** Bugungi davomat guruh uchun */
  async today(groupId: string) {
    const today = this.normalizeDate(new Date().toISOString());
    return this.byDate(groupId, today.toISOString());
  }

  /** O'quvchining oylik kalendari */
  async monthlyForStudent(centerId: string, studentId: string, viewer: AttendanceViewer, year: number, month: number) {
    await this.assertStudentAccess(centerId, studentId, viewer);
    const from = new Date(year, month - 1, 1);
    const to = new Date(year, month, 0, 23, 59, 59);
    return this.prisma.attendance.findMany({
      where: { studentId, date: { gte: from, lte: to } },
      include: { group: { select: { id: true, name: true } } },
      orderBy: { date: 'asc' },
    });
  }

  /** Guruh statistikasi (oxirgi 30 kun) */
  async groupStats(groupId: string) {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const records = await this.prisma.attendance.findMany({
      where: { groupId, date: { gte: since } },
    });
    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    return {
      total,
      present,
      late,
      absent,
      attendanceRate: total ? Math.round(((present + late * 0.5) / total) * 100) : 0,
    };
  }

  /** Bitta davomatni tahrirlash */
  async update(id: string, status: AttStatus, note?: string) {
    const record = await this.prisma.attendance.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Davomat yozuvi topilmadi');
    return this.prisma.attendance.update({
      where: { id },
      data: { status: status as never, note: note ?? null },
    });
  }

  private normalizeDate(dateStr: string): Date {
    const d = new Date(dateStr);
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }
}
