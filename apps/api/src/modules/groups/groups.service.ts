import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreateGroupPayload {
  name: string;
  description?: string;
  color?: string;
  teacherIds?: string[];
}

@Injectable()
export class GroupsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(centerId: string) {
    const groups = await this.prisma.group.findMany({
      where: { centerId, isActive: true },
      include: {
        teachers: { include: { teacher: { include: { user: true } } } },
        students: { where: { leftAt: null }, include: { student: { include: { user: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return groups.map((g) => ({
      ...g,
      studentsCount: g.students.length,
      teacherNames: g.teachers.map((t) => `${t.teacher.user.firstName} ${t.teacher.user.lastName}`),
    }));
  }

  async byId(centerId: string, id: string) {
    const g = await this.prisma.group.findFirst({
      where: { id, centerId },
      include: {
        teachers: { include: { teacher: { include: { user: true } } } },
        students: { where: { leftAt: null }, include: { student: { include: { user: true } } } },
        schedules: { orderBy: { dayOfWeek: 'asc' } },
      },
    });
    if (!g) throw new NotFoundException('Guruh topilmadi');
    return g;
  }

  async create(centerId: string, dto: CreateGroupPayload) {
    return this.prisma.$transaction(async (tx) => {
      const group = await tx.group.create({
        data: {
          centerId,
          name: dto.name,
          description: dto.description ?? null,
          color: dto.color ?? '#10B981',
        },
      });
      if (dto.teacherIds?.length) {
        await tx.teacherGroup.createMany({
          data: dto.teacherIds.map((tid, i) => ({
            teacherId: tid,
            groupId: group.id,
            isPrimary: i === 0,
          })),
        });
      }
      return group;
    });
  }

  async update(centerId: string, id: string, dto: Partial<CreateGroupPayload>) {
    const existing = await this.prisma.group.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException('Guruh topilmadi');
    return this.prisma.group.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
      },
    });
  }

  async archive(centerId: string, id: string) {
    const existing = await this.prisma.group.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException('Guruh topilmadi');
    return this.prisma.group.update({ where: { id }, data: { isActive: false } });
  }

  async addTeacher(centerId: string, groupId: string, teacherId: string, isPrimary = false) {
    const [g, t] = await Promise.all([
      this.prisma.group.findFirst({ where: { id: groupId, centerId } }),
      this.prisma.teacher.findFirst({ where: { id: teacherId, centerId } }),
    ]);
    if (!g || !t) throw new NotFoundException('Guruh yoki o\'qituvchi topilmadi');
    return this.prisma.teacherGroup.upsert({
      where: { teacherId_groupId: { teacherId, groupId } },
      create: { teacherId, groupId, isPrimary },
      update: { isPrimary },
    });
  }

  async stats(centerId: string, id: string) {
    const group = await this.prisma.group.findFirst({
      where: { id, centerId },
      include: {
        students: { where: { leftAt: null }, include: { student: true } },
        attendances: { where: { date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      },
    });
    if (!group) throw new NotFoundException('Guruh topilmadi');
    const studentsCount = group.students.length;
    const totalCoins = group.students.reduce((a, sg) => a + sg.student.coinBalance, 0);
    const totalAtt = group.attendances.length;
    const present = group.attendances.filter((a) => a.status === 'PRESENT').length;
    const late = group.attendances.filter((a) => a.status === 'LATE').length;
    return {
      studentsCount,
      totalCoins,
      attendanceRate: totalAtt ? Math.round(((present + late * 0.5) / totalAtt) * 100) : 0,
      monthlyAttendances: totalAtt,
    };
  }
}
