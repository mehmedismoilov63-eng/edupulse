import {
  BadRequestException, Body, Controller, ForbiddenException, Get, Injectable, Module,
  NotFoundException, Param, Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString, MaxLength, Matches } from 'class-validator';
import { Role, calculateLevel } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

class UpdatePortfolioDto {
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean()
  portfolioPublic?: boolean;

  @ApiProperty({ required: false, description: 'lowercase a-z + raqam + tire' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: "Slug formatida xato: faqat kichik harf, raqam, tire" })
  portfolioSlug?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  portfolioSections?: string[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

@Injectable()
class PortfolioService {
  constructor(private prisma: PrismaService) {}

  async getBySlug(slug: string) {
    const student = await this.prisma.student.findUnique({
      where: { portfolioSlug: slug },
      include: {
        user: true,
        groups: { include: { group: true } },
        earnedBadges: { include: { badge: true } },
        center: true,
      },
    });
    if (!student) throw new NotFoundException('Portfolio topilmadi');
    if (!student.portfolioPublic) throw new NotFoundException('Portfolio yopiq');

    const level = calculateLevel(student.totalCoinsEarned);

    // 30 kunlik davomat foizi
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const attendances = await this.prisma.attendance.findMany({
      where: { studentId: student.id, date: { gte: since } },
      select: { status: true },
    });
    const total = attendances.length;
    const presentLike = attendances.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
    const attendanceRate = total ? Math.round((presentLike / total) * 100) : 0;

    const tasksApproved = await this.prisma.task.count({
      where: { studentId: student.id, status: 'APPROVED' as never },
    });

    return {
      student: {
        fullName: `${student.user.firstName} ${student.user.lastName}`,
        avatar: student.user.avatar,
        centerName: student.center.name,
        groups: student.groups.map((g) => g.group.name),
      },
      level,
      stats: {
        totalCoinsEarned: student.totalCoinsEarned,
        coinBalance: student.coinBalance,
        currentStreak: student.currentStreak,
        longestStreak: student.longestStreak,
        attendanceRate,
        tasksApproved,
      },
      badges: student.earnedBadges.map((eb) => eb.badge),
      sections: student.portfolioSections,
    };
  }

  /** Slug auto-generation: avval ism asosida, kollizion bo'lsa raqam qo'shiladi */
  private async ensureUniqueSlug(studentId: string, base: string): Promise<string> {
    let candidate = base || `student-${studentId.slice(0, 6)}`;
    let suffix = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.prisma.student.findUnique({
        where: { portfolioSlug: candidate },
        select: { id: true },
      });
      if (!existing || existing.id === studentId) return candidate;
      suffix++;
      candidate = `${base}-${suffix}`;
    }
  }

  async getMyPortfolio(userId: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: {
        user: true,
        groups: { include: { group: true } },
        earnedBadges: { include: { badge: true } },
        center: true,
      },
    });
    if (!student) throw new NotFoundException("O'quvchi yozuvi topilmadi");

    // Slug avtomat: birinchi marta kirganda ism asosida yaratiladi
    let slug = student.portfolioSlug;
    if (!slug) {
      const baseSlug = slugify(`${student.user.firstName}-${student.user.lastName}`);
      slug = await this.ensureUniqueSlug(student.id, baseSlug);
      await this.prisma.student.update({
        where: { id: student.id },
        data: { portfolioSlug: slug },
      });
    }

    const level = calculateLevel(student.totalCoinsEarned);

    // 30 kunlik davomat foizi
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const attendances = await this.prisma.attendance.findMany({
      where: { studentId: student.id, date: { gte: since } },
      select: { status: true },
    });
    const total = attendances.length;
    const presentLike = attendances.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
    const attendanceRate = total ? Math.round((presentLike / total) * 100) : 0;

    const tasksApproved = await this.prisma.task.count({
      where: { studentId: student.id, status: 'APPROVED' as never },
    });

    // Markaz reytingida o'quvchi joyi (totalCoinsEarned bo'yicha)
    const better = await this.prisma.student.count({
      where: {
        centerId: student.centerId,
        status: 'ACTIVE' as never,
        totalCoinsEarned: { gt: student.totalCoinsEarned },
      },
    });

    return {
      student: {
        id: student.id,
        fullName: `${student.user.firstName} ${student.user.lastName}`,
        avatar: student.user.avatar,
        centerName: student.center.name,
        groups: student.groups.map((g) => g.group.name),
      },
      level,
      stats: {
        totalCoinsEarned: student.totalCoinsEarned,
        coinBalance: student.coinBalance,
        currentStreak: student.currentStreak,
        longestStreak: student.longestStreak,
        attendanceRate,
        tasksApproved,
        rank: better + 1,
      },
      badges: student.earnedBadges.map((eb) => eb.badge),
      portfolio: {
        slug,
        isPublic: student.portfolioPublic,
        sections: student.portfolioSections,
      },
    };
  }

  async updateMyPortfolio(userId: string, dto: UpdatePortfolioDto) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: { user: true },
    });
    if (!student) throw new NotFoundException("O'quvchi yozuvi topilmadi");

    // Slug o'zgarsa — unique tekshiruv
    if (dto.portfolioSlug && dto.portfolioSlug !== student.portfolioSlug) {
      const taken = await this.prisma.student.findUnique({
        where: { portfolioSlug: dto.portfolioSlug },
        select: { id: true },
      });
      if (taken && taken.id !== student.id) {
        throw new BadRequestException("Bu slug allaqachon band");
      }
    }

    return this.prisma.student.update({
      where: { id: student.id },
      data: {
        ...(dto.portfolioPublic !== undefined ? { portfolioPublic: dto.portfolioPublic } : {}),
        ...(dto.portfolioSlug !== undefined ? { portfolioSlug: dto.portfolioSlug } : {}),
        ...(dto.portfolioSections !== undefined ? { portfolioSections: dto.portfolioSections } : {}),
      },
      select: { portfolioSlug: true, portfolioPublic: true, portfolioSections: true },
    });
  }
}

@ApiTags('portfolio')
@ApiBearerAuth()
@Controller('portfolio')
class PortfolioController {
  constructor(private svc: PortfolioService) {}

  @Public()
  @Get('public/:slug')
  bySlug(@Param('slug') slug: string) {
    return this.svc.getBySlug(slug);
  }

  @Get('me')
  @Roles(Role.STUDENT)
  myPortfolio(@CurrentUser() u: JwtPayload) {
    if (u.role !== Role.STUDENT) {
      throw new ForbiddenException("Faqat o'quvchilar uchun");
    }
    return this.svc.getMyPortfolio(u.sub);
  }

  @Patch('me')
  @Roles(Role.STUDENT)
  updateMyPortfolio(@Body() dto: UpdatePortfolioDto, @CurrentUser() u: JwtPayload) {
    if (u.role !== Role.STUDENT) {
      throw new ForbiddenException("Faqat o'quvchilar uchun");
    }
    return this.svc.updateMyPortfolio(u.sub, dto);
  }
}

@Module({ controllers: [PortfolioController], providers: [PortfolioService] })
export class PortfolioModule {}
