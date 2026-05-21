import {
  Injectable, UnauthorizedException, ConflictException, BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'node:crypto';
import { Role, type AuthUser, type LoginResponse } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { BruteForceService } from './brute-force.service';
import { TwoFactorService } from './two-factor.service';

interface LoginContext {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class AuthService {
  // 2FA uchun vaqtinchalik tokenlar (5 daqiqa)
  private readonly tempTokens = new Map<string, { userId: string; expiresAt: number }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly bruteForce: BruteForceService,
    private readonly twoFactor: TwoFactorService,
  ) {
    setInterval(() => this.cleanupTempTokens(), 60_000).unref?.();
  }

  async login(phone: string, password: string, ctx: LoginContext = {}): Promise<LoginResponse> {
    const normalizedPhone = this.normalizePhone(phone);
    const key = `login:${normalizedPhone}:${ctx.ip ?? 'unknown'}`;
    await this.bruteForce.checkBeforeLogin(key);

    const user = await this.prisma.user
      .findFirst({ where: { phone: normalizedPhone }, include: { center: true } })
      .catch(() => null);

    if (!user || !user.password) {
      await this.bruteForce.recordFailure(key);
      throw new UnauthorizedException("Telefon raqam yoki parol noto'g'ri");
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Hisob faol emas');
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      await this.bruteForce.recordFailure(key);
      throw new UnauthorizedException("Telefon raqam yoki parol noto'g'ri");
    }

    // Muvaffaqiyatli password — counter reset
    await this.bruteForce.recordSuccess(key);

    // Agar 2FA yoqilgan bo'lsa — vaqtinchalik token qaytarish
    if (user.twoFactorEnabled) {
      const tempToken = crypto.randomBytes(32).toString('hex');
      this.tempTokens.set(tempToken, { userId: user.id, expiresAt: Date.now() + 5 * 60_000 });
      return {
        user: this.toAuthUser(user),
        tokens: { accessToken: '', refreshToken: '', expiresIn: 0 },
        requires2FA: true,
        tempToken,
      };
    }

    return this.completeLogin(user, ctx);
  }

  /** 2FA kod tasdiqlash va login yakunlash */
  async verifyTwoFactor(tempToken: string, code: string, ctx: LoginContext = {}): Promise<LoginResponse> {
    const entry = this.tempTokens.get(tempToken);
    if (!entry || entry.expiresAt < Date.now()) {
      throw new UnauthorizedException("Token noto'g'ri yoki muddati o'tgan");
    }

    const ok = await this.twoFactor.verifyForLogin(entry.userId, code);
    if (!ok) throw new UnauthorizedException("2FA kod noto'g'ri");

    this.tempTokens.delete(tempToken);

    const user = await this.prisma.user.findUnique({
      where: { id: entry.userId },
      include: { center: true },
    });
    if (!user) throw new UnauthorizedException('Foydalanuvchi topilmadi');

    return this.completeLogin(user, ctx);
  }

  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: Role;
    centerId?: string | null;
  }): Promise<AuthUser> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");
    if (input.password.length < 8) throw new BadRequestException('Parol kamida 8 belgi');

    const hashed = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        password: hashed,
        firstName: input.firstName,
        lastName: input.lastName,
        role: input.role as never,
        centerId: input.centerId ?? null,
      },
    });

    return this.toAuthUser(user);
  }

  async refresh(refreshToken: string, ctx: LoginContext = {}) {
    const session = await this.prisma.session
      .findUnique({ where: { refreshToken }, include: { user: true } })
      .catch(() => null);
    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException("Refresh token noto'g'ri yoki muddati o'tgan");
    }
    // Rotation
    await this.prisma.session.delete({ where: { id: session.id } });
    return this.issueTokens(
      session.userId,
      session.user.role as Role,
      session.user.centerId,
      session.user.email,
      ctx,
    );
  }

  async logout(refreshToken: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { refreshToken } }).catch(() => undefined);
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { center: true },
    });
    if (!user) throw new UnauthorizedException();
    return this.toAuthUser(user);
  }

  // ─── Private helpers ───

  private async completeLogin(
    user: { id: string; role: string; centerId: string | null; email: string | null } & Record<string, unknown>,
    ctx: LoginContext,
  ): Promise<LoginResponse> {
    const tokens = await this.issueTokens(
      user.id,
      user.role as Role,
      user.centerId,
      user.email,
      ctx,
    );

    await this.prisma.user
      .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
      .catch(() => undefined);

    return { user: this.toAuthUser(user as never), tokens };
  }

  private normalizePhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('998')) return '+' + digits;
    if (digits.length === 9) return '+998' + digits;
    if (digits.startsWith('8') && digits.length === 12) return '+99' + digits;
    return digits.startsWith('+') ? digits : '+' + digits;
  }

  private toAuthUser(user: {
    id: string;
    email: string | null;
    phone: string | null;
    firstName: string;
    lastName: string;
    avatar: string | null;
    role: string;
    centerId: string | null;
    language: string;
    darkMode: boolean;
    twoFactorEnabled: boolean;
    telegramLinked: boolean;
    center?: { name: string } | null;
  }): AuthUser {
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      role: user.role as Role,
      centerId: user.centerId,
      centerName: user.center?.name ?? null,
      language: user.language as AuthUser['language'],
      darkMode: user.darkMode,
      twoFactorEnabled: user.twoFactorEnabled,
      telegramLinked: user.telegramLinked,
    };
  }

  private async issueTokens(
    userId: string,
    role: Role,
    centerId: string | null,
    email: string | null,
    ctx: LoginContext = {},
  ) {
    const accessToken = this.jwt.sign({ sub: userId, role, centerId, email });

    const refreshToken = this.jwt.sign(
      { sub: userId, kind: 'refresh' },
      {
        secret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-min-32-chars-long-bbbbb',
        expiresIn: process.env.JWT_REFRESH_EXPIRES ?? '30d',
      },
    );

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await this.prisma.session
      .create({
        data: {
          userId,
          refreshToken,
          expiresAt,
          ip: ctx.ip ?? null,
          device: ctx.userAgent?.slice(0, 200) ?? null,
        },
      })
      .catch(() => undefined);

    return { accessToken, refreshToken, expiresIn: 15 * 60 };
  }

  private cleanupTempTokens(): void {
    const now = Date.now();
    for (const [k, v] of this.tempTokens) {
      if (v.expiresAt < now) this.tempTokens.delete(k);
    }
  }
}
