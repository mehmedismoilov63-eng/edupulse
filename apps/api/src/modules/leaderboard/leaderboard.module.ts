import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { calculateLevel } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@Injectable()
class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  async list(centerId: string, scope: 'all' | 'week' | 'month' = 'all', limit = 50) {
    const students = await this.prisma.student.findMany({
      where: { centerId, status: 'ACTIVE' as any },
      include: { user: true },
      orderBy: scope === 'all' ? { totalCoinsEarned: 'desc' } : { coinBalance: 'desc' },
      take: limit,
    });
    return students.map((s, i) => {
      const level = calculateLevel(s.totalCoinsEarned);
      return {
        rank: i + 1,
        studentId: s.id,
        fullName: `${s.user.firstName} ${s.user.lastName}`,
        avatar: s.user.avatar,
        level: level.current.level,
        levelName: level.current.name,
        coins: s.coinBalance,
        totalEarned: s.totalCoinsEarned,
        streak: s.currentStreak,
      };
    });
  }
}

@ApiTags('leaderboard')
@ApiBearerAuth()
@Controller('leaderboard')
class LeaderboardController {
  constructor(private svc: LeaderboardService) {}

  @Get()
  list(
    @CurrentUser() u: JwtPayload,
    @Query('scope') scope: 'all' | 'week' | 'month' = 'all',
    @Query('limit') limit = '50',
  ) {
    return this.svc.list(u.centerId ?? '', scope, Number(limit));
  }
}

@Module({ controllers: [LeaderboardController], providers: [LeaderboardService] })
export class LeaderboardModule {}
