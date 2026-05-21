import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Role } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateStudentDto, UpdateStudentDto, StudentImportRow } from './dto/students.dto';

interface StudentViewer {
  sub: string;
  role: Role;
  centerId: string | null;
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('998')) return '+' + digits;
  if (digits.length === 9) return '+998' + digits;
  return digits.startsWith('+') ? digits : '+' + digits;
}

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertStudentAccess(centerId: string, studentId: string, viewer: StudentViewer) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, centerId },
      select: { id: true, userId: true },
    });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");

    if (viewer.role === Role.STUDENT && student.userId !== viewer.sub) {
      throw new ForbiddenException("Bu o'quvchi ma'lumotlarini ko'ra olmaysiz");
    }

    if (viewer.role === Role.PARENT) {
      const link = await this.prisma.parentStudent.findFirst({
        where: {
          studentId,
          parent: { userId: viewer.sub, centerId },
        },
        select: { id: true },
      });
      if (!link) throw new ForbiddenException("Bu farzand ma'lumotlarini ko'ra olmaysiz");
    }

    return student;
  }

  async list(centerId: string, opts: { search?: string; groupId?: string; status?: string; page: number; limit: number }) {
    const where = {
      centerId,
      ...(opts.status ? { status: opts.status as never } : {}),
      ...(opts.groupId ? { groups: { some: { groupId: opts.groupId, leftAt: null } } } : {}),
      ...(opts.search
        ? {
            user: {
              OR: [
                { firstName: { contains: opts.search, mode: 'insensitive' as const } },
                { lastName: { contains: opts.search, mode: 'insensitive' as const } },
              ],
            },
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        include: {
          user: true,
          groups: { where: { leftAt: null }, include: { group: true } },
          parentLinks: { include: { parent: { include: { user: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
      }),
      this.prisma.student.count({ where }),
    ]);
    return {
      data: items,
      meta: { total, page: opts.page, limit: opts.limit, totalPages: Math.ceil(total / opts.limit) },
    };
  }

  async findOne(centerId: string, id: string, viewer?: StudentViewer) {
    if (viewer) await this.assertStudentAccess(centerId, id, viewer);
    const s = await this.prisma.student.findFirst({
      where: { id, centerId },
      include: {
        user: true,
        groups: { include: { group: true } },
        parentLinks: { include: { parent: { include: { user: true } } } },
        earnedBadges: { include: { badge: true } },
        transactions: { take: 20, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!s) throw new NotFoundException("O'quvchi topilmadi");
    return s;
  }

  async tasks(centerId: string, id: string, viewer: StudentViewer, status?: string) {
    await this.assertStudentAccess(centerId, id, viewer);
    return this.prisma.task.findMany({
      where: {
        centerId,
        studentId: id,
        ...(status ? { status: status as never } : {}),
      },
      include: {
        student: { include: { user: true } },
        createdBy: { include: { user: true } },
        group: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(centerId: string, dto: CreateStudentDto) {
    if (!dto.phone) {
      throw new ConflictException("O'quvchi uchun telefon raqam shart");
    }
    const phone = normalizePhone(dto.phone);
    const [existingPhone, existingEmail] = await Promise.all([
      this.prisma.user.findFirst({ where: { phone } }),
      dto.email ? this.prisma.user.findUnique({ where: { email: dto.email } }) : Promise.resolve(null),
    ]);
    if (existingPhone) throw new ConflictException("Bu telefon raqam allaqachon bor");
    if (existingEmail) throw new ConflictException("Bu email allaqachon bor");

    const tempPassword = await bcrypt.hash('changeme123', 12);
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          phone,
          email: dto.email ?? null,
          password: tempPassword,
          firstName: dto.firstName,
          lastName: dto.lastName,
          role: 'STUDENT',
          centerId,
        },
      });
      const student = await tx.student.create({
        data: {
          userId: user.id,
          centerId,
          birthDate: dto.birthDate ? new Date(dto.birthDate) : null,
          note: dto.note ?? null,
        },
      });
      if (dto.groupIds?.length) {
        await tx.studentGroup.createMany({
          data: dto.groupIds.map((groupId) => ({ studentId: student.id, groupId })),
        });
      }
      return student;
    });
  }

  async update(centerId: string, id: string, dto: UpdateStudentDto) {
    const existing = await this.prisma.student.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException("O'quvchi topilmadi");
    return this.prisma.$transaction(async (tx) => {
      const userUpdate: Record<string, unknown> = {};
      if (dto.firstName) userUpdate.firstName = dto.firstName;
      if (dto.lastName) userUpdate.lastName = dto.lastName;
      if (dto.phone) userUpdate.phone = dto.phone;
      if (Object.keys(userUpdate).length) {
        await tx.user.update({ where: { id: existing.userId }, data: userUpdate });
      }
      const studentUpdate: Record<string, unknown> = {};
      if (dto.note !== undefined) studentUpdate.note = dto.note;
      if (dto.status) studentUpdate.status = dto.status as never;
      if (dto.birthDate) studentUpdate.birthDate = new Date(dto.birthDate);
      if (Object.keys(studentUpdate).length) {
        return tx.student.update({ where: { id }, data: studentUpdate });
      }
      return existing;
    });
  }

  async setStatus(centerId: string, id: string, status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED') {
    const s = await this.prisma.student.findFirst({ where: { id, centerId } });
    if (!s) throw new NotFoundException("O'quvchi topilmadi");
    return this.prisma.student.update({
      where: { id },
      data: { status: status as never },
    });
  }

  async addToGroup(centerId: string, studentId: string, groupId: string) {
    const [student, group] = await Promise.all([
      this.prisma.student.findFirst({ where: { id: studentId, centerId } }),
      this.prisma.group.findFirst({ where: { id: groupId, centerId } }),
    ]);
    if (!student || !group) throw new NotFoundException("O'quvchi yoki guruh topilmadi");
    return this.prisma.studentGroup.upsert({
      where: { studentId_groupId: { studentId, groupId } },
      create: { studentId, groupId },
      update: { leftAt: null },
    });
  }

  async removeFromGroup(centerId: string, studentId: string, groupId: string) {
    const link = await this.prisma.studentGroup.findFirst({
      where: { studentId, groupId, student: { centerId } },
    });
    if (!link) throw new NotFoundException("O'quvchi guruhda emas");
    return this.prisma.studentGroup.update({
      where: { id: link.id },
      data: { leftAt: new Date() },
    });
  }

  /** CSV/JSON import — TZ §8.2 */
  async bulkImport(centerId: string, rows: StudentImportRow[]) {
    const result = { success: 0, failed: 0, errors: [] as Array<{ row: number; reason: string }> };
    const tempPassword = await bcrypt.hash('changeme123', 12);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]!;
      try {
        if (!r.firstName?.trim() || !r.lastName?.trim()) {
          throw new Error("Ism va familiya majburiy");
        }
        if (!r.phone?.trim()) {
          throw new Error("Telefon raqam majburiy");
        }
        const phone = normalizePhone(r.phone);
        const collision = await this.prisma.user.findFirst({ where: { phone } });
        if (collision) throw new Error(`Telefon allaqachon mavjud: ${phone}`);
        await this.prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: {
              phone,
              firstName: r.firstName,
              lastName: r.lastName,
              role: 'STUDENT',
              centerId,
              password: tempPassword,
            },
          });
          const student = await tx.student.create({
            data: { userId: user.id, centerId },
          });
          // Group bo'yicha biriktirish (agar guruh nomi berilsa)
          if (r.groupName) {
            const group = await tx.group.findFirst({ where: { centerId, name: { contains: r.groupName } } });
            if (group) {
              await tx.studentGroup.create({ data: { studentId: student.id, groupId: group.id } });
            }
          }
        });
        result.success++;
      } catch (e) {
        result.failed++;
        result.errors.push({ row: i + 1, reason: (e as Error).message });
      }
    }
    return result;
  }

  async stats(centerId: string, id: string, viewer?: StudentViewer) {
    if (viewer) await this.assertStudentAccess(centerId, id, viewer);
    const student = await this.prisma.student.findFirst({
      where: { id, centerId },
      include: { earnedBadges: true, tasks: true, attendances: { take: 100, orderBy: { date: 'desc' } } },
    });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");
    const totalAtt = student.attendances.length;
    const present = student.attendances.filter((a) => a.status === 'PRESENT').length;
    const late = student.attendances.filter((a) => a.status === 'LATE').length;
    return {
      coinBalance: student.coinBalance,
      totalCoinsEarned: student.totalCoinsEarned,
      currentLevel: student.currentLevel,
      currentStreak: student.currentStreak,
      longestStreak: student.longestStreak,
      attendanceRate: totalAtt ? Math.round(((present + late * 0.5) / totalAtt) * 100) : 0,
      badgesEarned: student.earnedBadges.length,
      tasksCompleted: student.tasks.filter((t) => t.status === 'APPROVED').length,
      tasksTotal: student.tasks.length,
    };
  }
}
