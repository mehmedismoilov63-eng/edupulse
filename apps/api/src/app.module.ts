import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule as ScheduleCronModule } from '@nestjs/schedule';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './prisma/prisma.module';
import { CommonAuthModule } from './common/auth/auth.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CentersModule } from './modules/centers/centers.module';
import { StudentsModule } from './modules/students/students.module';
import { TeachersModule } from './modules/teachers/teachers.module';
import { GroupsModule } from './modules/groups/groups.module';
import { CoinsModule } from './modules/coins/coins.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';
import { PortfolioModule } from './modules/portfolio/portfolio.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { StoreModule } from './modules/store/store.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { ParentsModule } from './modules/parents/parents.module';
import { HealthModule } from './modules/health/health.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { ReportsModule } from './modules/reports/reports.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: true, translateTime: 'SYS:HH:MM:ss' },
              }
            : undefined,
        redact: ['req.headers.authorization', '*.password', '*.refreshToken', '*.token'],
        autoLogging: { ignore: (req) => req.url?.startsWith('/api/v1/health') ?? false },
        serializers: {
          req: (req) => ({ method: req.method, url: req.url, ip: req.ip }),
          res: (res) => ({ statusCode: res.statusCode }),
        },
      },
    }),
    // Default global limit. SkipThrottle decorator exempts hot session endpoints
    // (auth/me, auth/refresh, health). Login keeps the limit + brute-force chain.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    ScheduleCronModule.forRoot(),
    PrismaModule,
    CommonAuthModule,
    RealtimeModule,
    AuthModule,
    UsersModule,
    CentersModule,
    StudentsModule,
    TeachersModule,
    GroupsModule,
    CoinsModule,
    AttendanceModule,
    TasksModule,
    GamificationModule,
    LeaderboardModule,
    PortfolioModule,
    ScheduleModule,
    StoreModule,
    DashboardModule,
    NotificationsModule,
    ParentsModule,
    TelegramModule,
    ReportsModule,
    UploadsModule,
    JobsModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
