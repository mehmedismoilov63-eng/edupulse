import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@Injectable()
class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** Admin dashboard — TZ §20 */
  async today(centerId: string) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [students, todayAtt, todayCoins, todayTasks, monthCoins] = await Promise.all([
      this.prisma.student.count({ where: { centerId, status: 'ACTIVE' as never } }),
      this.prisma.attendance.findMany({ where: { centerId, date: todayStart } }),
      this.prisma.coinTransaction.aggregate({
        where: { centerId, amount: { gt: 0 }, createdAt: { gte: todayStart } },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.task.count({ where: { centerId, reviewedAt: { gte: todayStart } } }),
      this.prisma.coinTransaction.aggregate({
        where: {
          centerId, amount: { gt: 0 },
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const presentCount = todayAtt.filter((a) => a.status === 'PRESENT').length;
    const lateCount = todayAtt.filter((a) => a.status === 'LATE').length;
    const attRate = todayAtt.length ? Math.round(((presentCount + lateCount * 0.5) / todayAtt.length) * 100) : 0;

    return {
      activeStudents: students,
      todayAttendancePercent: attRate,
      todayMarked: todayAtt.length,
      todayCoinsGiven: todayCoins._sum.amount ?? 0,
      todayTransactions: todayCoins._count,
      todayTasksReviewed: todayTasks,
      monthCoinsGiven: monthCoins._sum.amount ?? 0,
      monthTransactions: monthCoins._count,
    };
  }

  /** Top o'quvchilar (coin bo'yicha) */
  async topStudents(centerId: string, limit = 10) {
    return this.prisma.student.findMany({
      where: { centerId, status: 'ACTIVE' as never },
      include: { user: true, groups: { where: { leftAt: null }, include: { group: true } } },
      orderBy: { coinBalance: 'desc' },
      take: limit,
    });
  }

  /** Top o'qituvchilar (coin bergan) */
  async topTeachers(centerId: string, limit = 5) {
    const teachers = await this.prisma.teacher.findMany({
      where: { centerId, isActive: true },
      include: {
        user: true,
        givenTransactions: { where: { type: 'MANUAL_GIVE' as never } },
      },
    });
    return teachers
      .map((t) => ({
        id: t.id,
        name: `${t.user.firstName} ${t.user.lastName}`,
        coinsGiven: t.givenTransactions.reduce((a, b) => a + b.amount, 0),
        transactionsCount: t.givenTransactions.length,
      }))
      .sort((a, b) => b.coinsGiven - a.coinsGiven)
      .slice(0, limit);
  }

  /** Coin grafik (oxirgi 7 kun) */
  async coinsByDay(centerId: string) {
    const days: Array<{ label: string; value: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - i);
      const end = new Date(start);
      end.setHours(23, 59, 59, 999);
      const agg = await this.prisma.coinTransaction.aggregate({
        where: { centerId, amount: { gt: 0 }, createdAt: { gte: start, lte: end } },
        _sum: { amount: true },
      });
      days.push({
        label: ['Yak', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'][start.getDay()]!,
        value: agg._sum.amount ?? 0,
      });
    }
    return days;
  }

  /** Davomat dinamikasi (oxirgi 6 oy) */
  async attendanceByMonth(centerId: string) {
    const months: Array<{ label: string; value: number }> = [];
    const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
    for (let i = 5; i >= 0; i--) {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const records = await this.prisma.attendance.findMany({
        where: { centerId, date: { gte: start, lte: end } },
      });
      const total = records.length;
      const present = records.filter((r) => r.status === 'PRESENT').length;
      const late = records.filter((r) => r.status === 'LATE').length;
      const rate = total ? Math.round(((present + late * 0.5) / total) * 100) : 0;
      months.push({ label: MONTHS[start.getMonth()]!, value: rate });
    }
    return months;
  }

  /** Guruh taqqoslash */
  async groupComparison(centerId: string) {
    const groups = await this.prisma.group.findMany({
      where: { centerId, isActive: true },
      include: {
        students: { where: { leftAt: null }, include: { student: true } },
        attendances: { where: { date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      },
    });
    return groups.map((g) => {
      const total = g.attendances.length;
      const present = g.attendances.filter((a) => a.status === 'PRESENT').length;
      const late = g.attendances.filter((a) => a.status === 'LATE').length;
      const rate = total ? Math.round(((present + late * 0.5) / total) * 100) : 0;
      return {
        label: g.name.split('·')[0]?.trim() ?? g.name,
        value: rate,
        studentsCount: g.students.length,
        color: g.color ?? '#10B981',
      };
    });
  }

  async alerts(centerId: string) {
    const alerts: Array<{ kind: string; message: string; severity: 'info' | 'warning' | 'danger' }> = [];

    // Ketma-ket 3+ kun kelmagan.
    // Faqat 3+ kun avval qo'shilgan o'quvchilar hisobga olinadi — yangi qo'shilgan
    // o'quvchi'da lastAttendanceDate=null tabiiy holat (hali davomat qilmagan),
    // shu sabab createdAt filter shart.
    const threeDays = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const absentees = await this.prisma.student.count({
      where: {
        centerId,
        status: 'ACTIVE' as never,
        createdAt: { lt: threeDays }, // 3+ kun avval qo'shilgan
        OR: [
          { lastAttendanceDate: { lt: threeDays } },
          { lastAttendanceDate: null },
        ],
      },
    });
    if (absentees > 0) {
      alerts.push({
        kind: 'attendance',
        message: `${absentees} ta o'quvchi 3+ kun davomat qilmadi`,
        severity: 'warning',
      });
    }


    // Tekshirilmagan vazifalar (3+ kun)
    const pendingTasks = await this.prisma.task.count({
      where: { centerId, status: 'PENDING' as never, createdAt: { lt: threeDays } },
    });
    if (pendingTasks > 0) {
      alerts.push({
        kind: 'tasks',
        message: `${pendingTasks} ta vazifa 3+ kundan beri kutilmoqda`,
        severity: 'info',
      });
    }
    return alerts;
  }
}

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
class DashboardController {
  constructor(private readonly svc: DashboardService) {}

  @Get('today')
  @Roles(Role.CENTER_ADMIN)
  today(@CurrentUser() u: JwtPayload) {
    return this.svc.today(u.centerId ?? '');
  }

  @Get('top-students')
  @Roles(Role.CENTER_ADMIN)
  topStudents(@CurrentUser() u: JwtPayload) {
    return this.svc.topStudents(u.centerId ?? '');
  }

  @Get('top-teachers')
  @Roles(Role.CENTER_ADMIN)
  topTeachers(@CurrentUser() u: JwtPayload) {
    return this.svc.topTeachers(u.centerId ?? '');
  }

  @Get('charts/coins')
  @Roles(Role.CENTER_ADMIN)
  coinsByDay(@CurrentUser() u: JwtPayload) {
    return this.svc.coinsByDay(u.centerId ?? '');
  }

  @Get('charts/attendance')
  @Roles(Role.CENTER_ADMIN)
  attByMonth(@CurrentUser() u: JwtPayload) {
    return this.svc.attendanceByMonth(u.centerId ?? '');
  }

  @Get('charts/groups')
  @Roles(Role.CENTER_ADMIN)
  groupComparison(@CurrentUser() u: JwtPayload) {
    return this.svc.groupComparison(u.centerId ?? '');
  }

  @Get('alerts')
  @Roles(Role.CENTER_ADMIN)
  alerts(@CurrentUser() u: JwtPayload) {
    return this.svc.alerts(u.centerId ?? '');
  }
}

@Module({ controllers: [DashboardController], providers: [DashboardService] })
export class DashboardModule {}
