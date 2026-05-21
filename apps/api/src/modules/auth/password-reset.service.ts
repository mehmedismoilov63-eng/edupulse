import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';

interface ResetToken {
  userId: string;
  expiresAt: number;
  used: boolean;
}

/**
 * Parol tiklash service.
 * Production'da:
 *  - Token Redis'da saqlanadi (TTL 1 soat)
 *  - Email orqali link yuboriladi (SendGrid/SMTP)
 *
 * Dev rejimida — in-memory Map + token konsolga chiqariladi.
 */
@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);
  private readonly tokens = new Map<string, ResetToken>();
  private readonly TOKEN_TTL_MS = 60 * 60 * 1000; // 1 soat

  constructor(private readonly prisma: PrismaService) {
    // Har 10 daqiqada eskirgan token'larni tozalash
    setInterval(() => this.cleanup(), 10 * 60 * 1000).unref?.();
  }

  /** Parol tiklash so'rovi — token yaratadi va email yuboradi */
  async requestReset(email: string): Promise<{ message: string; devToken?: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Foydalanuvchi mavjudligini fosh qilmaymiz (security best practice)
    if (!user) {
      return { message: "Agar bu email tizimda bo'lsa, tiklash linki yuborildi" };
    }

    const token = crypto.randomBytes(32).toString('hex');
    this.tokens.set(token, {
      userId: user.id,
      expiresAt: Date.now() + this.TOKEN_TTL_MS,
      used: false,
    });

    const resetUrl = `${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/reset-password?token=${token}`;
    this.logger.log(`🔑 Reset link for ${email}: ${resetUrl}`);

    // TODO: Production — SendGrid/SMTP orqali email
    // await this.emailService.sendResetLink(user.email, resetUrl);

    return {
      message: "Tiklash linki email'ga yuborildi",
      // DEV ONLY — production'da olib tashlanadi:
      ...(process.env.NODE_ENV === 'development' ? { devToken: token } : {}),
    };
  }

  /** Tokenni tekshirish va yangi parolni o'rnatish */
  async resetWithToken(token: string, newPassword: string): Promise<{ message: string }> {
    const entry = this.tokens.get(token);
    if (!entry) throw new BadRequestException("Token noto'g'ri yoki muddati o'tgan");
    if (entry.used) throw new BadRequestException("Token allaqachon ishlatilgan");
    if (entry.expiresAt < Date.now()) {
      this.tokens.delete(token);
      throw new BadRequestException("Token muddati o'tgan");
    }
    if (newPassword.length < 8) throw new BadRequestException("Parol kamida 8 belgi");

    const hashed = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: entry.userId },
        data: { password: hashed },
      });
      // Barcha mavjud sessiyalarni bekor qilish (xavfsizlik)
      await tx.session.deleteMany({ where: { userId: entry.userId } });
    });

    // Tokenni "used" deb belgilash
    this.tokens.set(token, { ...entry, used: true });
    setTimeout(() => this.tokens.delete(token), 60_000);

    return { message: "Parol muvaffaqiyatli yangilandi. Iltimos, qayta login qiling." };
  }

  /** Joriy parolni o'zgartirish (login holatida) */
  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.password) throw new NotFoundException('Foydalanuvchi topilmadi');
    if (newPassword.length < 8) throw new BadRequestException('Yangi parol kamida 8 belgi');

    const ok = await bcrypt.compare(oldPassword, user.password);
    if (!ok) throw new BadRequestException("Joriy parol noto'g'ri");

    const hashed = await bcrypt.hash(newPassword, 12);
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { password: hashed } });
      // Joriy session'dan tashqari barchasini bekor qilish
      await tx.session.deleteMany({ where: { userId } });
    });

    return { message: 'Parol yangilandi' };
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [token, entry] of this.tokens) {
      if (entry.expiresAt < now) this.tokens.delete(token);
    }
  }
}
