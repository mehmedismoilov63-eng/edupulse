import {
  BadRequestException, Body, Controller, Delete, Get, Injectable, Module,
  NotFoundException, Param, Patch, Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsDateString, IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Role, DEFAULT_LEVELS, DEFAULT_BADGES, calculateLevel } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

const BADGE_CONDITIONS = ['TOTAL_COINS', 'STREAK', 'TASKS_DONE', 'PERFECT_MONTH', 'TOP_3_WEEK', 'TOP_1_MONTH', 'TOP_1_ALLTIME'] as const;
const BADGE_CATEGORIES = ['coin', 'attendance', 'task', 'special'] as const;
const CHALLENGE_TYPES = ['WEEKLY', 'MONTHLY', 'CUSTOM'] as const;
const CHALLENGE_STATUSES = ['UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const;
const CHALLENGE_METRICS = ['COINS', 'ATTENDANCE', 'TASKS_DONE', 'CUSTOM'] as const;

class CreateBadgeDto {
  @ApiProperty() @IsString() @MaxLength(80) name!: string;
  @ApiProperty() @IsString() @MaxLength(8) icon!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(300) description?: string;
  @ApiProperty({ enum: BADGE_CATEGORIES }) @IsIn(BADGE_CATEGORIES as readonly string[]) category!: typeof BADGE_CATEGORIES[number];
  @ApiProperty({ enum: BADGE_CONDITIONS }) @IsIn(BADGE_CONDITIONS as readonly string[]) conditionType!: typeof BADGE_CONDITIONS[number];
  @ApiProperty({ minimum: 1 }) @IsInt() @Min(1) conditionValue!: number;
}

class CreateChallengeDto {
  @ApiProperty() @IsString() @MaxLength(80) name!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(500) description?: string;
  @ApiProperty({ enum: CHALLENGE_TYPES }) @IsIn(CHALLENGE_TYPES as readonly string[]) type!: typeof CHALLENGE_TYPES[number];
  @ApiProperty({ enum: CHALLENGE_METRICS }) @IsIn(CHALLENGE_METRICS as readonly string[]) metric!: typeof CHALLENGE_METRICS[number];
  @ApiProperty() @IsDateString() startDate!: string;
  @ApiProperty() @IsDateString() endDate!: string;
  @ApiProperty({ minimum: 0 }) @IsInt() @Min(0) coinReward!: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() badgeReward?: string;
}

class UpdateChallengeDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
  @ApiProperty({ required: false, enum: CHALLENGE_STATUSES })
  @IsOptional() @IsIn(CHALLENGE_STATUSES as readonly string[]) status?: typeof CHALLENGE_STATUSES[number];
  @ApiProperty({ required: false }) @IsOptional() @IsDateString() startDate?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsDateString() endDate?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsInt() @Min(0) coinReward?: number;
}

@Injectable()
class GamificationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Markaz uchun DEFAULT_BADGES'ni jadval'ga upsert qiladi (idempotent).
   * Birinchi marta student/admin badge'larni ko'rganda chaqiriladi.
   */
  private async ensureDefaultBadges(centerId: string): Promise<void> {
    if (!centerId) return;
    for (const b of DEFAULT_BADGES) {
      await this.prisma.badgeDefinition.upsert({
        where: { centerId_code: { centerId, code: b.code } },
        create: {
          centerId,
          code: b.code,
          name: b.name,
          description: b.name,
          icon: b.icon,
          category: b.category,
          conditionType: b.conditionType,
          conditionValue: b.conditionValue,
        },
        update: {},
      });
    }
  }

  /**
   * O'quvchining hozirgi statiga qarab unga tegishli bo'lishi kerak bo'lgan
   * BadgeDefinition'larni EarnedBadge'ga yozadi. Idempotent.
   */
  private async grantEligibleBadges(studentId: string, centerId: string): Promise<number> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: { earnedBadges: { select: { badgeId: true } } },
    });
    if (!student) return 0;

    const tasksDone = await this.prisma.task.count({
      where: { studentId, status: 'APPROVED' as never },
    });

    const earnedIds = new Set(student.earnedBadges.map((b) => b.badgeId));
    const defs = await this.prisma.badgeDefinition.findMany({
      where: { centerId, isActive: true },
    });

    let granted = 0;
    for (const def of defs) {
      if (earnedIds.has(def.id)) continue;
      let shouldGrant = false;
      switch (def.conditionType) {
        case 'TOTAL_COINS':
          shouldGrant = student.totalCoinsEarned >= def.conditionValue;
          break;
        case 'STREAK':
          shouldGrant = student.currentStreak >= def.conditionValue;
          break;
        case 'TASKS_DONE':
          shouldGrant = tasksDone >= def.conditionValue;
          break;
        default:
          break;
      }
      if (shouldGrant) {
        await this.prisma.earnedBadge.upsert({
          where: { studentId_badgeId: { studentId, badgeId: def.id } },
          create: { studentId, badgeId: def.id },
          update: {},
        });
        granted++;
      }
    }
    return granted;
  }

  async myProfile(userId: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: { earnedBadges: { include: { badge: true } } },
    });
    if (!student) return null;

    // Lazy: yangi badge'lar yoki kondisiyalarni tekshirib qo'ying
    await this.ensureDefaultBadges(student.centerId);
    await this.grantEligibleBadges(student.id, student.centerId);

    const tasksApproved = await this.prisma.task.count({
      where: { studentId: student.id, status: 'APPROVED' as never },
    });
    const level = calculateLevel(student.totalCoinsEarned);

    // Yangi olingan badge'larni qayta o'qing
    const fresh = await this.prisma.student.findUnique({
      where: { id: student.id },
      include: { earnedBadges: { include: { badge: true } } },
    });

    return {
      coinBalance: student.coinBalance,
      totalCoinsEarned: student.totalCoinsEarned,
      currentStreak: student.currentStreak,
      longestStreak: student.longestStreak,
      tasksApproved,
      level,
      badges: (fresh?.earnedBadges ?? []).map((eb) => eb.badge),
    };
  }

  /**
   * Badge'lar ro'yxati. STUDENT bo'lsa, har badge'da `isEarned` to'g'rilanadi
   * va auto-grant ishlaydi. Admin uchun — sof ro'yxat.
   */
  async badges(centerId: string, userId?: string, role?: Role) {
    if (!centerId) return DEFAULT_BADGES;

    // Bir marta default badge'larni jadval'ga yozish
    await this.ensureDefaultBadges(centerId);

    // STUDENT bo'lsa — lazy auto-grant
    let earnedIds = new Set<string>();
    if (role === Role.STUDENT && userId) {
      const student = await this.prisma.student.findUnique({
        where: { userId },
        select: { id: true, centerId: true },
      });
      if (student) {
        await this.grantEligibleBadges(student.id, student.centerId);
        const earned = await this.prisma.earnedBadge.findMany({
          where: { studentId: student.id },
          select: { badgeId: true },
        });
        earnedIds = new Set(earned.map((e) => e.badgeId));
      }
    }

    const defs = await this.prisma.badgeDefinition.findMany({
      where: { centerId, isActive: true },
      orderBy: { conditionValue: 'asc' },
    });

    return defs.map((d) => ({ ...d, isEarned: earnedIds.has(d.id) }));
  }

  async createBadge(centerId: string, dto: CreateBadgeDto) {
    if (!centerId) throw new BadRequestException("Markaz aniqlanmadi");
    const code = `${dto.category}_${Date.now().toString(36)}`;
    return this.prisma.badgeDefinition.create({
      data: {
        centerId,
        code,
        name: dto.name,
        icon: dto.icon,
        description: dto.description ?? '',
        category: dto.category,
        conditionType: dto.conditionType,
        conditionValue: dto.conditionValue,
      },
    });
  }

  async deleteBadge(centerId: string, id: string) {
    const def = await this.prisma.badgeDefinition.findFirst({ where: { id, centerId } });
    if (!def) throw new NotFoundException('Badge topilmadi');
    return this.prisma.badgeDefinition.update({ where: { id }, data: { isActive: false } });
  }

  async challenges(centerId: string, allStatuses = false) {
    return this.prisma.challenge.findMany({
      where: {
        centerId,
        ...(allStatuses ? {} : { status: { in: ['ACTIVE', 'UPCOMING'] as never } }),
      },
      include: { participants: true },
      orderBy: { startDate: 'asc' },
    });
  }

  async createChallenge(centerId: string, dto: CreateChallengeDto) {
    if (!centerId) throw new BadRequestException("Markaz aniqlanmadi");
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    if (end <= start) {
      throw new BadRequestException("Tugash sanasi boshlanish sanasidan keyin bo'lishi kerak");
    }
    const status: typeof CHALLENGE_STATUSES[number] = start <= new Date() ? 'ACTIVE' : 'UPCOMING';

    return this.prisma.challenge.create({
      data: {
        centerId,
        name: dto.name,
        description: dto.description ?? null,
        type: dto.type as never,
        metric: dto.metric,
        startDate: start,
        endDate: end,
        coinReward: dto.coinReward,
        badgeReward: dto.badgeReward ?? null,
        status: status as never,
      },
    });
  }

  async updateChallenge(centerId: string, id: string, dto: UpdateChallengeDto) {
    const ch = await this.prisma.challenge.findFirst({ where: { id, centerId } });
    if (!ch) throw new NotFoundException('Challenge topilmadi');
    return this.prisma.challenge.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.status !== undefined ? { status: dto.status as never } : {}),
        ...(dto.startDate !== undefined ? { startDate: new Date(dto.startDate) } : {}),
        ...(dto.endDate !== undefined ? { endDate: new Date(dto.endDate) } : {}),
        ...(dto.coinReward !== undefined ? { coinReward: dto.coinReward } : {}),
      },
    });
  }

  async deleteChallenge(centerId: string, id: string) {
    const ch = await this.prisma.challenge.findFirst({ where: { id, centerId } });
    if (!ch) throw new NotFoundException('Challenge topilmadi');
    return this.prisma.challenge.delete({ where: { id } });
  }
}

@ApiTags('gamification')
@ApiBearerAuth()
@Controller('gamification')
class GamificationController {
  constructor(private svc: GamificationService) {}

  @Public()
  @Get('levels')
  levels() { return DEFAULT_LEVELS; }

  @Get('badges')
  badges(@CurrentUser() u: JwtPayload) {
    return this.svc.badges(u.centerId ?? '', u.sub, u.role);
  }

  @Post('badges')
  @Roles(Role.CENTER_ADMIN)
  createBadge(@Body() dto: CreateBadgeDto, @CurrentUser() u: JwtPayload) {
    return this.svc.createBadge(u.centerId ?? '', dto);
  }

  @Delete('badges/:id')
  @Roles(Role.CENTER_ADMIN)
  removeBadge(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.deleteBadge(u.centerId ?? '', id);
  }

  @Get('challenges')
  challenges(@CurrentUser() u: JwtPayload) {
    return this.svc.challenges(u.centerId ?? '', u.role === Role.CENTER_ADMIN);
  }

  @Post('challenges')
  @Roles(Role.CENTER_ADMIN)
  createChallenge(@Body() dto: CreateChallengeDto, @CurrentUser() u: JwtPayload) {
    return this.svc.createChallenge(u.centerId ?? '', dto);
  }

  @Patch('challenges/:id')
  @Roles(Role.CENTER_ADMIN)
  updateChallenge(@Param('id') id: string, @Body() dto: UpdateChallengeDto, @CurrentUser() u: JwtPayload) {
    return this.svc.updateChallenge(u.centerId ?? '', id, dto);
  }

  @Delete('challenges/:id')
  @Roles(Role.CENTER_ADMIN)
  removeChallenge(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.deleteChallenge(u.centerId ?? '', id);
  }

  @Get('my')
  @Roles(Role.STUDENT)
  my(@CurrentUser() u: JwtPayload) {
    return this.svc.myProfile(u.sub);
  }
}

@Module({ controllers: [GamificationController], providers: [GamificationService] })
export class GamificationModule {}
