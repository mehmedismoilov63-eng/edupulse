import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { TwoFactorService } from './two-factor.service';
import { PasswordResetService } from './password-reset.service';
import { SessionsService } from './sessions.service';
import {
  LoginDto, RefreshDto, Verify2FADto, ForgotPasswordDto, ResetPasswordDto,
  ChangePasswordDto, Enable2FAVerifyDto, Disable2FADto, RegenerateBackupCodesDto,
} from './dto/auth.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly twoFactor: TwoFactorService,
    private readonly passwordReset: PasswordResetService,
    private readonly sessions: SessionsService,
  ) {}

  // ─── Public ───

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Telefon + parol bilan kirish' })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.auth.login(dto.phone, dto.password, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Public()
  @Post('verify-2fa')
  @ApiOperation({ summary: '2FA kod tasdiqlash (login uchun)' })
  verify2FA(@Body() dto: Verify2FADto, @Req() req: Request) {
    return this.auth.verifyTwoFactor(dto.tempToken, dto.code, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Public()
  @SkipThrottle()
  @Post('refresh')
  @ApiOperation({ summary: 'Access tokenni yangilash' })
  refresh(@Body() dto: RefreshDto, @Req() req: Request) {
    return this.auth.refresh(dto.refreshToken, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Public()
  @Post('forgot-password')
  @ApiOperation({ summary: 'Parol tiklash linkini emailga yuborish' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.passwordReset.requestReset(dto.email);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({ summary: 'Yangi parol o\'rnatish (token bilan)' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.passwordReset.resetWithToken(dto.token, dto.newPassword);
  }

  // ─── Authenticated ───

  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sessiyani tugatish' })
  async logout(@Body() dto: RefreshDto) {
    await this.auth.logout(dto.refreshToken);
    return { message: 'Chiqildi' };
  }

  @SkipThrottle()
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: "Joriy foydalanuvchi ma'lumoti" })
  me(@CurrentUser() user: JwtPayload) {
    return this.auth.me(user.sub);
  }

  @Patch('change-password')
  @ApiBearerAuth()
  @ApiOperation({ summary: "Parolni o'zgartirish (login holatida)" })
  changePassword(@Body() dto: ChangePasswordDto, @CurrentUser() user: JwtPayload) {
    return this.passwordReset.changePassword(user.sub, dto.oldPassword, dto.newPassword);
  }

  // ─── 2FA ───

  @Post('2fa/setup')
  @ApiBearerAuth()
  @ApiOperation({ summary: '2FA yoqishni boshlash (QR + secret)' })
  setup2FA(@CurrentUser() user: JwtPayload) {
    return this.twoFactor.setupBegin(user.sub);
  }

  @Post('2fa/verify')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Setup paytidagi kodni tasdiqlash + backup kodlar' })
  verifySetup(@Body() dto: Enable2FAVerifyDto, @CurrentUser() user: JwtPayload) {
    return this.twoFactor.setupVerify(user.sub, dto.code);
  }

  @Delete('2fa/disable')
  @ApiBearerAuth()
  @ApiOperation({ summary: "2FA o'chirish" })
  disable2FA(@Body() dto: Disable2FADto, @CurrentUser() user: JwtPayload) {
    return this.twoFactor.disable(user.sub, dto.password, dto.code);
  }

  @Post('2fa/backup-codes/regenerate')
  @ApiBearerAuth()
  regenerateBackupCodes(@Body() dto: RegenerateBackupCodesDto, @CurrentUser() user: JwtPayload) {
    return this.twoFactor.regenerateBackupCodes(user.sub, dto.password);
  }

  // ─── Sessions ───

  @Get('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Faol sessiyalar' })
  listSessions(@CurrentUser() user: JwtPayload) {
    return this.sessions.list(user.sub);
  }

  @Delete('sessions/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sessiyani bekor qilish' })
  revokeSession(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.sessions.revoke(user.sub, id);
  }

  @Delete('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Barcha sessiyalarni bekor qilish' })
  revokeAllSessions(@CurrentUser() user: JwtPayload) {
    return this.sessions.revokeAll(user.sub);
  }
}
