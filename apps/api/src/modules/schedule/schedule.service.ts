import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreateScheduleEntry {
  groupId: string;
  dayOfWeek: number;
  startTime: string; // "14:00"
  endTime: string;
  room?: string;
  repeat?: 'WEEKLY' | 'BIWEEKLY' | 'ONCE';
}

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  async list(centerId: string) {
    return this.prisma.schedule.findMany({
      where: { centerId, isActive: true },
      include: {
        group: { include: { teachers: { include: { teacher: { include: { user: true } } } } } },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async forTeacher(centerId: string, teacherId: string) {
    const teacherGroups = await this.prisma.teacherGroup.findMany({
      where: { teacherId },
      select: { groupId: true },
    });
    const groupIds = teacherGroups.map((t) => t.groupId);
    return this.prisma.schedule.findMany({
      where: { centerId, groupId: { in: groupIds }, isActive: true },
      include: { group: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async forGroup(groupId: string) {
    return this.prisma.schedule.findMany({
      where: { groupId, isActive: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  /** To'qnashuv tekshirish: bir o'qituvchi yoki xona bir vaqtda ikki guruhga */
  async findConflicts(centerId: string, entry: CreateScheduleEntry, ignoreId?: string) {
    const group = await this.prisma.group.findFirst({
      where: { id: entry.groupId, centerId },
      include: { teachers: { include: { teacher: true } } },
    });
    if (!group) throw new NotFoundException('Guruh topilmadi');

    const teacherIds = group.teachers.map((t) => t.teacherId);

    const overlapping = await this.prisma.schedule.findMany({
      where: {
        centerId,
        dayOfWeek: entry.dayOfWeek,
        isActive: true,
        ...(ignoreId ? { NOT: { id: ignoreId } } : {}),
      },
      include: {
        group: { include: { teachers: true } },
      },
    });

    const conflicts: Array<{ type: 'TEACHER' | 'ROOM'; message: string; conflictWith: string }> = [];
    const [eStart, eEnd] = [this.toMin(entry.startTime), this.toMin(entry.endTime)];

    for (const s of overlapping) {
      const [sStart, sEnd] = [this.toMin(s.startTime), this.toMin(s.endTime)];
      const overlaps = sStart < eEnd && sEnd > eStart;
      if (!overlaps) continue;

      // Teacher conflict
      const overlapTeacher = s.group.teachers.find((t) => teacherIds.includes(t.teacherId));
      if (overlapTeacher) {
        conflicts.push({
          type: 'TEACHER',
          message: `O'qituvchi ${s.startTime}–${s.endTime} da ${s.group.name} guruhi bilan band`,
          conflictWith: s.id,
        });
      }
      // Room conflict
      if (entry.room && s.room === entry.room) {
        conflicts.push({
          type: 'ROOM',
          message: `Xona ${entry.room} ${s.startTime}–${s.endTime} da ${s.group.name} bilan band`,
          conflictWith: s.id,
        });
      }
    }
    return conflicts;
  }

  async create(centerId: string, dto: CreateScheduleEntry) {
    if (this.toMin(dto.startTime) >= this.toMin(dto.endTime)) {
      throw new BadRequestException('Boshlanish vaqti tugashdan oldin bo\'lishi kerak');
    }
    const conflicts = await this.findConflicts(centerId, dto);
    if (conflicts.length > 0) {
      throw new BadRequestException({
        message: 'To\'qnashuv aniqlandi',
        conflicts,
      });
    }
    return this.prisma.schedule.create({
      data: {
        centerId,
        groupId: dto.groupId,
        dayOfWeek: dto.dayOfWeek,
        startTime: dto.startTime,
        endTime: dto.endTime,
        room: dto.room ?? null,
        repeat: (dto.repeat ?? 'WEEKLY') as never,
      },
    });
  }

  async update(centerId: string, id: string, dto: Partial<CreateScheduleEntry>) {
    const existing = await this.prisma.schedule.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException('Dars topilmadi');

    const merged = { ...existing, ...dto };
    const conflicts = await this.findConflicts(centerId, {
      groupId: merged.groupId,
      dayOfWeek: merged.dayOfWeek,
      startTime: merged.startTime,
      endTime: merged.endTime,
      room: merged.room ?? undefined,
    }, id);
    if (conflicts.length > 0) {
      throw new BadRequestException({ message: "To'qnashuv aniqlandi", conflicts });
    }

    return this.prisma.schedule.update({
      where: { id },
      data: {
        ...(dto.dayOfWeek !== undefined ? { dayOfWeek: dto.dayOfWeek } : {}),
        ...(dto.startTime ? { startTime: dto.startTime } : {}),
        ...(dto.endTime ? { endTime: dto.endTime } : {}),
        ...(dto.room !== undefined ? { room: dto.room } : {}),
        ...(dto.repeat ? { repeat: dto.repeat as never } : {}),
      },
    });
  }

  async remove(centerId: string, id: string) {
    const s = await this.prisma.schedule.findFirst({ where: { id, centerId } });
    if (!s) throw new NotFoundException('Dars topilmadi');
    return this.prisma.schedule.delete({ where: { id } });
  }

  // ─── Holidays ───
  async listHolidays(centerId: string) {
    return this.prisma.holiday.findMany({
      where: { centerId },
      orderBy: { date: 'asc' },
    });
  }

  async addHoliday(centerId: string, name: string, date: string) {
    return this.prisma.holiday.create({
      data: { centerId, name, date: new Date(date) },
    });
  }

  async removeHoliday(centerId: string, id: string) {
    const h = await this.prisma.holiday.findFirst({ where: { id, centerId } });
    if (!h) throw new NotFoundException('Bayram topilmadi');
    return this.prisma.holiday.delete({ where: { id } });
  }

  private toMin(time: string): number {
    const [h = '0', m = '0'] = time.split(':');
    return Number(h) * 60 + Number(m);
  }
}
