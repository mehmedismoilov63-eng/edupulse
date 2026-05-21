import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Role, TaskStatus } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { CoinsService } from '../coins/coins.service';
import { TeacherScopeService } from '../../common/auth/teacher-scope.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

export interface CreateTaskPayload {
  studentId: string;
  title: string;
  description?: string;
  coinReward: number;
  deadline?: string;
}

export interface CreateBulkTasksPayload {
  groupId: string;
  title: string;
  description?: string;
  coinReward: number;
  deadline?: string;
}

interface TaskViewer {
  sub: string;
  role: Role;
  centerId: string | null;
}

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly coins: CoinsService,
    private readonly scope: TeacherScopeService,
    private readonly realtime: RealtimeGateway,
  ) {}

  /**
   * Task creator resolution:
   *   - Caller is TEACHER → o'z teacher record'i
   *   - Caller is CENTER_ADMIN → markazdagi har qanday teacher (admin'da teacher
   *     record yo'q, lekin schema teacher reference talab qiladi)
   */
  private async resolveCreatorTeacher(centerId: string, userId: string): Promise<{ id: string }> {
    const own = await this.prisma.teacher.findUnique({ where: { userId } });
    if (own) return { id: own.id };

    const anyTeacher = await this.prisma.teacher.findFirst({ where: { centerId } });
    if (!anyTeacher) {
      throw new BadRequestException("Markazda hech qanday o'qituvchi yo'q — avval o'qituvchi qo'shing");
    }
    return { id: anyTeacher.id };
  }

  private async assertStudentAccess(centerId: string, studentId: string, viewer: TaskViewer) {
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

  private async assertTaskAccess(task: Awaited<ReturnType<TasksService['byIdUnsafe']>>, viewer: TaskViewer) {
    if (viewer.role === Role.CENTER_ADMIN || viewer.role === Role.TEACHER) {
      if (task.centerId !== viewer.centerId) {
        throw new ForbiddenException("Bu vazifa sizning markazingizga tegishli emas");
      }
      return;
    }

    await this.assertStudentAccess(task.centerId, task.studentId, viewer);
  }

  async create(centerId: string, userId: string, role: Role, dto: CreateTaskPayload) {
    if (dto.coinReward <= 0 || dto.coinReward > 100) {
      throw new BadRequestException('Coin mukofoti 1-100 oralig\'ida');
    }

    // O'qituvchi shu o'quvchi bilan ishlay oladimi?
    await this.scope.assertCanGradeStudent(userId, role, dto.studentId);

    const creator = await this.resolveCreatorTeacher(centerId, userId);

    const student = await this.prisma.student.findFirst({
      where: { id: dto.studentId, centerId },
    });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");

    return this.prisma.task.create({
      data: {
        centerId,
        studentId: dto.studentId,
        createdById: creator.id,
        title: dto.title,
        description: dto.description ?? null,
        coinReward: dto.coinReward,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
      },
    });
  }

  /** Guruhga vazifa berish (har o'quvchiga alohida) */
  async createBulk(centerId: string, userId: string, role: Role, dto: CreateBulkTasksPayload) {
    await this.scope.assertCanGradeGroup(userId, role, dto.groupId);
    const creator = await this.resolveCreatorTeacher(centerId, userId);

    const members = await this.prisma.studentGroup.findMany({
      where: { groupId: dto.groupId, leftAt: null },
      include: { student: true },
    });
    if (members.length === 0) throw new BadRequestException("Guruhda o'quvchi yo'q");

    const data = members.map((m) => ({
      centerId,
      studentId: m.studentId,
      groupId: dto.groupId,
      createdById: creator.id,
      title: dto.title,
      description: dto.description ?? null,
      coinReward: dto.coinReward,
      deadline: dto.deadline ? new Date(dto.deadline) : null,
    }));

    await this.prisma.task.createMany({ data });
    return { created: data.length };
  }

  async list(centerId: string, opts: { status?: string; teacherId?: string; studentId?: string } = {}) {
    return this.prisma.task.findMany({
      where: {
        centerId,
        ...(opts.status ? { status: opts.status as never } : {}),
        ...(opts.teacherId ? { createdById: opts.teacherId } : {}),
        ...(opts.studentId ? { studentId: opts.studentId } : {}),
      },
      include: {
        student: { include: { user: true } },
        createdBy: { include: { user: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async byIdUnsafe(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        student: { include: { user: true } },
        createdBy: { include: { user: true } },
        group: true,
      },
    });
    if (!task) throw new NotFoundException('Vazifa topilmadi');
    return task;
  }

  async byId(id: string, viewer: TaskViewer) {
    const task = await this.byIdUnsafe(id);
    await this.assertTaskAccess(task, viewer);
    return task;
  }

  async listForStudent(centerId: string, studentId: string, viewer: TaskViewer) {
    await this.assertStudentAccess(centerId, studentId, viewer);
    return this.prisma.task.findMany({
      where: { centerId, studentId },
      include: {
        student: { include: { user: true } },
        createdBy: { include: { user: true } },
        group: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Vazifani approve/reject qilish va coin avtomatik berish */
  async review(taskId: string, approved: boolean, note?: string, viewer?: TaskViewer) {
    const task = await this.byIdUnsafe(taskId);
    if (viewer) {
      await this.assertTaskAccess(task, viewer);
      // Faqat biriktirilgan guruh o'qituvchisi (yoki admin) approve/reject qila oladi
      await this.scope.assertCanGradeStudent(viewer.sub, viewer.role, task.studentId);
    }
    if (task.status !== 'SUBMITTED' && task.status !== 'PENDING') {
      throw new BadRequestException('Vazifa allaqachon tekshirilgan');
    }

    const newStatus = approved ? TaskStatus.APPROVED : TaskStatus.REJECTED;

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: newStatus as never,
        reviewedAt: new Date(),
        reviewNote: note ?? null,
      },
    });

    // Approve bo'lsa — coin berish (alohida service orqali → audit + level/badge auto)
    if (approved) {
      await this.coins.grantTaskReward(task.centerId, task.studentId, task.id, task.coinReward);
    }

    return updated;
  }

  /**
   * Student vazifani bajardim deb belgilaydi.
   *
   * Tranzaksiya: PENDING → SUBMITTED. Vazifa o'quvchining vazifasi bo'lishi va
   * hali tekshirilmagan bo'lishi shart. Coin transferi shu yerda BERILMAYDI —
   * o'qituvchi `review` orqali approve qilganda ishga tushadi.
   */
  async submit(taskId: string, studentUserId: string, submissionNote?: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId: studentUserId },
      include: { user: { select: { firstName: true, lastName: true } } },
    });
    if (!student) throw new ForbiddenException("Faqat o'quvchilar topshira oladi");

    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { createdBy: { include: { user: { select: { id: true } } } } },
    });
    if (!task) throw new NotFoundException('Vazifa topilmadi');
    if (task.studentId !== student.id) {
      throw new ForbiddenException("Bu sizning vazifangiz emas");
    }
    if (task.status !== 'PENDING') {
      throw new BadRequestException("Vazifa allaqachon topshirilgan yoki yopilgan");
    }

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.SUBMITTED as never,
        submittedAt: new Date(),
        submissionNote: submissionNote ?? null,
      },
    });

    // O'qituvchiga real-time bildirishnoma — coin avtomat berilmaydi, tekshirsin
    const teacherUserId = task.createdBy?.user?.id;
    if (teacherUserId && updated.submittedAt) {
      this.realtime.emitTaskSubmitted(teacherUserId, {
        taskId: task.id,
        studentId: student.id,
        studentName: `${student.user.firstName} ${student.user.lastName}`,
        taskTitle: task.title,
        submittedAt: updated.submittedAt.toISOString(),
        note: submissionNote ?? null,
      });
    }

    return updated;
  }

  async remove(id: string) {
    const task = await this.byIdUnsafe(id);
    if (task.status === 'APPROVED') {
      throw new BadRequestException("Tasdiqlangan vazifani o'chirib bo'lmaydi");
    }
    return this.prisma.task.delete({ where: { id } });
  }

  async myTasks(studentUserId: string, status?: string) {
    const student = await this.prisma.student.findUnique({ where: { userId: studentUserId } });
    if (!student) return [];
    return this.prisma.task.findMany({
      where: { studentId: student.id, ...(status ? { status: status as never } : {}) },
      include: { createdBy: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
