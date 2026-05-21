import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreateTeacherPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  specialization?: string;
  groupIds?: string[];
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('998')) return '+' + digits;
  if (digits.length === 9) return '+998' + digits;
  return digits.startsWith('+') ? digits : '+' + digits;
}

@Injectable()
export class TeachersService {
  constructor(private readonly prisma: PrismaService) {}

  list(centerId: string) {
    return this.prisma.teacher.findMany({
      where: { centerId },
      include: {
        user: true,
        groups: { include: { group: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async byId(centerId: string, id: string) {
    const t = await this.prisma.teacher.findFirst({
      where: { id, centerId },
      include: {
        user: true,
        groups: { include: { group: true } },
        givenTransactions: { take: 20, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!t) throw new NotFoundException("O'qituvchi topilmadi");
    return t;
  }

  async create(centerId: string, dto: CreateTeacherPayload) {
    const phone = normalizePhone(dto.phone);
    const [existingPhone, existingEmail] = await Promise.all([
      this.prisma.user.findFirst({ where: { phone } }),
      dto.email ? this.prisma.user.findUnique({ where: { email: dto.email } }) : Promise.resolve(null),
    ]);
    if (existingPhone) throw new ConflictException("Bu telefon raqam allaqachon ro'yxatdan o'tgan");
    if (existingEmail) throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");

    const password = await bcrypt.hash('changeme123', 12);
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          phone,
          email: dto.email ?? null,
          password,
          firstName: dto.firstName,
          lastName: dto.lastName,
          role: 'TEACHER',
          centerId,
        },
      });
      const teacher = await tx.teacher.create({
        data: {
          userId: user.id,
          centerId,
          specialization: dto.specialization ?? null,
        },
      });
      if (dto.groupIds?.length) {
        await tx.teacherGroup.createMany({
          data: dto.groupIds.map((groupId) => ({ teacherId: teacher.id, groupId })),
        });
      }
      return teacher;
    });
  }

  async update(
    centerId: string,
    id: string,
    dto: Partial<CreateTeacherPayload> & { isActive?: boolean },
  ) {
    const existing = await this.prisma.teacher.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException("O'qituvchi topilmadi");
    return this.prisma.$transaction(async (tx) => {
      // User fields
      const userUpdate: Record<string, unknown> = {};
      if (dto.firstName) userUpdate.firstName = dto.firstName;
      if (dto.lastName) userUpdate.lastName = dto.lastName;
      if (dto.phone) userUpdate.phone = dto.phone;
      if (Object.keys(userUpdate).length) {
        await tx.user.update({ where: { id: existing.userId }, data: userUpdate });
      }

      // Teacher fields
      const teacherUpdate: Record<string, unknown> = {};
      if (dto.specialization !== undefined) teacherUpdate.specialization = dto.specialization;
      if (dto.isActive !== undefined) teacherUpdate.isActive = dto.isActive;
      if (Object.keys(teacherUpdate).length) {
        await tx.teacher.update({ where: { id }, data: teacherUpdate });
      }

      // Group reassignment — replace all current groups with the new set
      if (dto.groupIds !== undefined) {
        // Validate groups belong to the same center
        const groups = await tx.group.findMany({
          where: { id: { in: dto.groupIds }, centerId },
          select: { id: true },
        });
        const validIds = groups.map((g) => g.id);
        // Wipe existing links then add the new ones
        await tx.teacherGroup.deleteMany({ where: { teacherId: id } });
        if (validIds.length > 0) {
          await tx.teacherGroup.createMany({
            data: validIds.map((groupId, idx) => ({
              teacherId: id, groupId,
              isPrimary: idx === 0, // first group is primary
            })),
          });
        }
      }

      return tx.teacher.findUnique({ where: { id }, include: { user: true, groups: { include: { group: true } } } });
    });
  }

  async setActive(centerId: string, id: string, isActive: boolean) {
    const t = await this.prisma.teacher.findFirst({ where: { id, centerId } });
    if (!t) throw new NotFoundException("O'qituvchi topilmadi");
    return this.prisma.teacher.update({ where: { id }, data: { isActive } });
  }

  async stats(centerId: string, id: string) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id, centerId },
      include: {
        groups: { include: { group: { include: { students: true } } } },
        givenTransactions: { where: { type: 'MANUAL_GIVE' as never } },
        createdTasks: true,
        markedAttendances: { take: 100 },
      },
    });
    if (!teacher) throw new NotFoundException("O'qituvchi topilmadi");
    const studentsCount = new Set(teacher.groups.flatMap((g) => g.group.students.map((s) => s.studentId))).size;
    const coinsGiven = teacher.givenTransactions.reduce((a, b) => a + b.amount, 0);
    return {
      groupsCount: teacher.groups.length,
      studentsCount,
      coinsGiven,
      tasksCreated: teacher.createdTasks.length,
      tasksReviewed: teacher.createdTasks.filter((t) => t.status !== 'PENDING').length,
      attendancesMarked: teacher.markedAttendances.length,
    };
  }

  /** O'qituvchilar reytingi (TZ §10.3) */
  async ranking(centerId: string) {
    const teachers = await this.prisma.teacher.findMany({
      where: { centerId, isActive: true },
      include: {
        user: true,
        givenTransactions: { where: { type: 'MANUAL_GIVE' as never } },
        markedAttendances: { take: 100 },
        createdTasks: true,
      },
    });
    return teachers
      .map((t) => ({
        id: t.id,
        name: `${t.user.firstName} ${t.user.lastName}`,
        coinsGiven: t.givenTransactions.reduce((a, b) => a + b.amount, 0),
        attendancesMarked: t.markedAttendances.length,
        tasksCreated: t.createdTasks.length,
        tasksReviewed: t.createdTasks.filter((tk) => tk.status !== 'PENDING').length,
      }))
      .sort((a, b) => b.coinsGiven - a.coinsGiven);
  }
}
