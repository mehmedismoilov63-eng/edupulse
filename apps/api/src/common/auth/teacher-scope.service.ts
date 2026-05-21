import { ForbiddenException, Injectable } from '@nestjs/common';
import { Role } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Markaz admini → har bir guruh + har bir o'quvchi uchun avtomat ruxsat.
 * O'qituvchi → faqat o'ziga biriktirilgan guruhdagi o'quvchilarni baholay oladi.
 *
 * Davomat, vazifa, coin berish — barchasi shu service orqali tekshiriladi.
 */
@Injectable()
export class TeacherScopeService {
  constructor(private readonly prisma: PrismaService) {}

  /** O'qituvchi (yoki admin) shu guruh bilan ishlay oladimi? */
  async assertCanGradeGroup(userId: string, role: Role, groupId: string): Promise<void> {
    if (role === Role.CENTER_ADMIN || role === Role.SUPERADMIN) return;
    if (role !== Role.TEACHER) {
      throw new ForbiddenException("Faqat o'qituvchi yoki admin ushbu amalni bajara oladi");
    }

    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!teacher) throw new ForbiddenException("O'qituvchi yozuvi topilmadi");

    const link = await this.prisma.teacherGroup.findUnique({
      where: { teacherId_groupId: { teacherId: teacher.id, groupId } },
      select: { id: true },
    });
    if (!link) {
      throw new ForbiddenException("Bu guruh sizga biriktirilmagan. Markaz admini biriktirishi shart.");
    }
  }

  /** O'qituvchi shu o'quvchini baholay oladimi? (umumiy biriktirilgan guruhi bormi) */
  async assertCanGradeStudent(userId: string, role: Role, studentId: string): Promise<void> {
    if (role === Role.CENTER_ADMIN || role === Role.SUPERADMIN) return;
    if (role !== Role.TEACHER) {
      throw new ForbiddenException("Faqat o'qituvchi yoki admin ushbu amalni bajara oladi");
    }

    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!teacher) throw new ForbiddenException("O'qituvchi yozuvi topilmadi");

    const shared = await this.prisma.studentGroup.findFirst({
      where: {
        studentId,
        leftAt: null,
        group: { teachers: { some: { teacherId: teacher.id } } },
      },
      select: { id: true },
    });
    if (!shared) {
      throw new ForbiddenException("Bu o'quvchi sizga biriktirilgan guruhlarda emas");
    }
  }
}
