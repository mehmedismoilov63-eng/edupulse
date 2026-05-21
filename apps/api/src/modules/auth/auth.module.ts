import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TwoFactorService } from './two-factor.service';
import { PasswordResetService } from './password-reset.service';
import { BruteForceService } from './brute-force.service';
import { SessionsService } from './sessions.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-min-32-chars-long-aaaaaa',
      signOptions: { expiresIn: process.env.JWT_ACCESS_EXPIRES ?? '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TwoFactorService,
    PasswordResetService,
    BruteForceService,
    SessionsService,
    JwtStrategy,
  ],
  exports: [AuthService, TwoFactorService, SessionsService],
})
export class AuthModule {}
