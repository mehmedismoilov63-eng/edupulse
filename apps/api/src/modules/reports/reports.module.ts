import {
  Controller, Get, Injectable, Module, Query, Res, StreamableFile, NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import * as ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { calculateLevel, Role } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@Injectable()
class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Davomat hisoboti (Excel) */
  async attendanceXlsx(centerId: string, from: Date, to: Date): Promise<Buffer> {
    const records = await this.prisma.attendance.findMany({
      where: { centerId, date: { gte: from, lte: to } },
      include: { student: { include: { user: true } }, group: true },
      orderBy: { date: 'asc' },
    });

    const wb = new ExcelJS.Workbook();
    wb.creator = 'EduPulse';
    wb.created = new Date();
    const ws = wb.addWorksheet('Davomat');

    ws.columns = [
      { header: 'Sana', key: 'date', width: 14 },
      { header: "O'quvchi", key: 'student', width: 30 },
      { header: 'Guruh', key: 'group', width: 25 },
      { header: 'Holat', key: 'status', width: 14 },
      { header: 'Izoh', key: 'note', width: 30 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6F4EA' } };

    const STATUS_UZ = {
      PRESENT: 'Keldi', ABSENT: 'Kelmadi', LATE: 'Kech keldi', EXCUSED: 'Sababli',
    };

    records.forEach((r) => {
      ws.addRow({
        date: r.date.toISOString().slice(0, 10),
        student: `${r.student.user.firstName} ${r.student.user.lastName}`,
        group: r.group.name,
        status: STATUS_UZ[r.status as keyof typeof STATUS_UZ] ?? r.status,
        note: r.note ?? '',
      });
    });

    // Summary row
    ws.addRow({});
    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const summaryRow = ws.addRow({
      date: 'JAMI',
      student: `${total} yozuv`,
      status: `${present} keldi, ${late} kech, ${total - present - late} kelmadi`,
    });
    summaryRow.font = { bold: true };
    summaryRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF4D6' } };

    return Buffer.from(await wb.xlsx.writeBuffer());
  }

  /** Coin tranzaksiyalar hisoboti (Excel) */
  async coinsXlsx(centerId: string, from: Date, to: Date): Promise<Buffer> {
    const txs = await this.prisma.coinTransaction.findMany({
      where: { centerId, createdAt: { gte: from, lte: to } },
      include: { student: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Coin tranzaksiyalari');

    ws.columns = [
      { header: 'Sana', key: 'date', width: 18 },
      { header: "O'quvchi", key: 'student', width: 30 },
      { header: 'Turi', key: 'type', width: 18 },
      { header: 'Miqdor', key: 'amount', width: 10 },
      { header: 'Balans', key: 'balance', width: 10 },
      { header: 'Izoh', key: 'note', width: 40 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };

    txs.forEach((t) => {
      ws.addRow({
        date: t.createdAt.toISOString().replace('T', ' ').slice(0, 16),
        student: `${t.student.user.firstName} ${t.student.user.lastName}`,
        type: t.type,
        amount: t.amount,
        balance: t.balanceAfter,
        note: t.note ?? '',
      });
    });

    return Buffer.from(await wb.xlsx.writeBuffer());
  }

  /** O'qituvchilar faollik hisoboti (Excel) */
  async teachersXlsx(centerId: string): Promise<Buffer> {
    const teachers = await this.prisma.teacher.findMany({
      where: { centerId },
      include: {
        user: true,
        givenTransactions: true,
        markedAttendances: true,
        createdTasks: true,
        groups: true,
      },
    });

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("O'qituvchilar");
    ws.columns = [
      { header: "O'qituvchi", key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Guruhlar', key: 'groups', width: 10 },
      { header: 'Berilgan coin', key: 'coins', width: 15 },
      { header: 'Tranzaksiyalar', key: 'tx', width: 15 },
      { header: 'Davomat belgilangan', key: 'att', width: 20 },
      { header: 'Vazifa yaratgan', key: 'tasks', width: 18 },
    ];
    ws.getRow(1).font = { bold: true };

    teachers.forEach((t) => {
      ws.addRow({
        name: `${t.user.firstName} ${t.user.lastName}`,
        email: t.user.email ?? '',
        groups: t.groups.length,
        coins: t.givenTransactions.reduce((a, x) => a + x.amount, 0),
        tx: t.givenTransactions.length,
        att: t.markedAttendances.length,
        tasks: t.createdTasks.length,
      });
    });

    return Buffer.from(await wb.xlsx.writeBuffer());
  }

  /** O'quvchi profil hisoboti (PDF) — ota-onaga yuborish uchun */
  async studentProfilePdf(studentId: string): Promise<Buffer> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: true,
        center: true,
        groups: { include: { group: true } },
        earnedBadges: { include: { badge: true } },
        transactions: { take: 30, orderBy: { createdAt: 'desc' } },
        attendances: { take: 30, orderBy: { date: 'desc' } },
      },
    });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");

    const level = calculateLevel(student.totalCoinsEarned);
    const name = `${student.user.firstName} ${student.user.lastName}`;

    const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: `${name} — Portfolio` } });
    const buffers: Buffer[] = [];
    doc.on('data', (b: Buffer) => buffers.push(b));
    const done = new Promise<Buffer>((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(buffers)));
    });

    // Header
    doc.fontSize(24).fillColor('#10B981').text('EduPulse', { align: 'center' });
    doc.fontSize(10).fillColor('#666').text(student.center.name, { align: 'center' });
    doc.moveDown(2);

    // Profile
    doc.fontSize(20).fillColor('#000').text(name);
    doc.fontSize(11).fillColor('#666').text(
      student.groups.map((g) => g.group.name).join(', ') || 'Guruhsiz',
    );
    doc.moveDown(1);

    // Level box
    doc.rect(50, doc.y, 495, 80).fillAndStroke('#F0FDF4', '#10B981');
    doc.fillColor('#000').fontSize(16).text(`${level.current.icon} ${level.current.name}`, 60, doc.y - 70);
    doc.fontSize(10).fillColor('#666').text(level.current.description ?? '', 60, doc.y - 50);
    doc.fontSize(11).text(`Jami coin: ${student.totalCoinsEarned}`, 60, doc.y - 30);
    doc.text(`Joriy balans: ${student.coinBalance}`, 300, doc.y - 13);
    doc.text(`Seriya: ${student.currentStreak} kun`, 60, doc.y);
    doc.text(`Eng uzun: ${student.longestStreak} kun`, 300, doc.y - 13);
    doc.moveDown(3);

    // Badges
    doc.fillColor('#000').fontSize(14).text('Badge kolleksiyasi', { underline: true });
    doc.moveDown(0.5);
    if (student.earnedBadges.length === 0) {
      doc.fontSize(10).fillColor('#999').text('Hozircha badge yo\'q');
    } else {
      student.earnedBadges.forEach((eb) => {
        doc.fontSize(10).fillColor('#000').text(`${eb.badge.icon} ${eb.badge.name} — ${eb.badge.description}`);
      });
    }
    doc.moveDown(1);

    // Recent transactions
    doc.fontSize(14).fillColor('#000').text("Oxirgi 10 tranzaksiya", { underline: true });
    doc.moveDown(0.5);
    student.transactions.slice(0, 10).forEach((t) => {
      const sign = t.amount > 0 ? '+' : '';
      doc.fontSize(9).fillColor(t.amount > 0 ? '#10B981' : '#EF4444')
        .text(`${t.createdAt.toISOString().slice(0, 10)}  ${sign}${t.amount}  ${t.note ?? t.type}`);
    });

    // Footer
    doc.fontSize(8).fillColor('#999').text(
      `Tayyorlangan: ${new Date().toLocaleDateString('uz-UZ')} · EduPulse · edupulse.uz`,
      50, 780, { align: 'center', width: 495 },
    );

    doc.end();
    return done;
  }

  /** Haftalik xulosa (PDF) */
  async weeklyDigestPdf(centerId: string): Promise<Buffer> {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [studentsCount, txs, attendances, center] = await Promise.all([
      this.prisma.student.count({ where: { centerId, status: 'ACTIVE' as never } }),
      this.prisma.coinTransaction.findMany({ where: { centerId, createdAt: { gte: since } } }),
      this.prisma.attendance.findMany({ where: { centerId, date: { gte: since } } }),
      this.prisma.center.findUnique({ where: { id: centerId } }),
    ]);

    const coinsGiven = txs.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
    const presentCount = attendances.filter((a) => a.status === 'PRESENT').length;
    const lateCount = attendances.filter((a) => a.status === 'LATE').length;
    const attRate = attendances.length ? Math.round(((presentCount + lateCount * 0.5) / attendances.length) * 100) : 0;

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const buffers: Buffer[] = [];
    doc.on('data', (b: Buffer) => buffers.push(b));
    const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(buffers))));

    doc.fontSize(22).fillColor('#10B981').text('Haftalik hisobot', { align: 'center' });
    doc.fontSize(11).fillColor('#666').text(center?.name ?? '', { align: 'center' });
    doc.text(`${since.toISOString().slice(0, 10)} — ${new Date().toISOString().slice(0, 10)}`, { align: 'center' });
    doc.moveDown(2);

    [
      { label: "Faol o'quvchilar", value: studentsCount },
      { label: 'Berilgan coin', value: coinsGiven },
      { label: 'Tranzaksiyalar', value: txs.length },
      { label: 'Belgilangan davomat', value: attendances.length },
      { label: "O'rtacha davomat", value: `${attRate}%` },
    ].forEach((s) => {
      doc.fontSize(12).fillColor('#000').text(`${s.label}:`, { continued: true });
      doc.fillColor('#10B981').text(`  ${s.value}`, { align: 'right' });
      doc.moveDown(0.5);
    });

    doc.end();
    return done;
  }
}

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
class ReportsController {
  constructor(private readonly svc: ReportsService) {}

  @Get('attendance')
  @Roles(Role.CENTER_ADMIN)
  async attendance(
    @CurrentUser() u: JwtPayload,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<StreamableFile> {
    const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(to) : new Date();
    const buf = await this.svc.attendanceXlsx(u.centerId ?? '', fromDate, toDate);
    res?.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="attendance-${fromDate.toISOString().slice(0, 10)}.xlsx"`,
    });
    return new StreamableFile(buf);
  }

  @Get('coins')
  @Roles(Role.CENTER_ADMIN)
  async coins(
    @CurrentUser() u: JwtPayload,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<StreamableFile> {
    const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(to) : new Date();
    const buf = await this.svc.coinsXlsx(u.centerId ?? '', fromDate, toDate);
    res?.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="coins-${fromDate.toISOString().slice(0, 10)}.xlsx"`,
    });
    return new StreamableFile(buf);
  }

  @Get('teachers')
  @Roles(Role.CENTER_ADMIN)
  async teachers(
    @CurrentUser() u: JwtPayload,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<StreamableFile> {
    const buf = await this.svc.teachersXlsx(u.centerId ?? '');
    res?.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="teachers-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    });
    return new StreamableFile(buf);
  }

  @Get('student/:id')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER, Role.PARENT, Role.STUDENT)
  async studentPdf(
    @Query('id') id: string,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<StreamableFile> {
    const buf = await this.svc.studentProfilePdf(id);
    res?.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="student-${id}.pdf"`,
    });
    return new StreamableFile(buf);
  }

  @Get('weekly')
  @Roles(Role.CENTER_ADMIN)
  async weekly(
    @CurrentUser() u: JwtPayload,
    @Res({ passthrough: true }) res?: Response,
  ): Promise<StreamableFile> {
    const buf = await this.svc.weeklyDigestPdf(u.centerId ?? '');
    res?.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="weekly-${new Date().toISOString().slice(0, 10)}.pdf"`,
    });
    return new StreamableFile(buf);
  }
}

@Module({ controllers: [ReportsController], providers: [ReportsService], exports: [ReportsService] })
export class ReportsModule {}
