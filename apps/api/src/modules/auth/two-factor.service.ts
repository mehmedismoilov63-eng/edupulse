import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import * as crypto from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';

const APP_NAME = 'EduPulse';
const BACKUP_CODE_COUNT = 10;

@Injectable()
export class TwoFactorService {
  constructor(private readonly prisma: PrismaService) {}

  /** Step 1: Foydalanuvchi uchun TOTP secret + QR kod yaratish (hali yoqilmagan) */
  async setupBegin(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
    if (user.twoFactorEnabled) throw new ConflictException('2FA allaqachon yoqilgan');

    const secret = authenticator.generateSecret();
    const accountName = user.email ?? user.id;
    const otpAuthUrl = authenticator.keyuri(accountName, APP_NAME, secret);
    const qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl);

    // Vaqtinchalik saqlash — verify chaqirilganda tasdiqlanadi
    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: secret }, // hali enabled=false
    });

    return {
      qrCodeDataUrl,
      secret, // foydalanuvchi qo'lda kiritish uchun
      manualEntryKey: secret,
    };
  }

  /** Step 2: Kodni tasdiqlash va 2FA yoqish + backup kodlar yaratish */
  async setupVerify(userId: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
    if (!user.twoFactorSecret) throw new BadRequestException('Avval setupBegin chaqiring');
    if (user.twoFactorEnabled) throw new ConflictException('2FA allaqachon yoqilgan');

    const isValid = authenticator.check(code, user.twoFactorSecret);
    if (!isValid) throw new BadRequestException("Kod noto'g'ri yoki muddati o'tgan");

    // Backup kodlar (10 ta bir martalik)
    const backupCodes = this.generateBackupCodes();
    const hashedCodes = await Promise.all(backupCodes.map((c) => bcrypt.hash(c, 10)));

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: true,
        backupCodes: hashedCodes,
      },
    });

    return {
      enabled: true,
      backupCodes, // faqat shu safar ko'rsatiladi
      warning: "Backup kodlarni xavfsiz joyda saqlang. Ular faqat hozir ko'rsatiladi.",
    };
  }

  /** 2FA o'chirish — joriy parol + 2FA kod kerak */
  async disable(userId: string, password: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
    if (!user.twoFactorEnabled) throw new BadRequestException("2FA yoqilmagan");
    if (!user.password) throw new BadRequestException('Parol yo\'q');

    const passwordOk = await bcrypt.compare(password, user.password);
    if (!passwordOk) throw new BadRequestException("Parol noto'g'ri");

    const codeOk = user.twoFactorSecret && authenticator.check(code, user.twoFactorSecret);
    if (!codeOk) {
      // Backup kod sinab ko'ramiz
      const backupOk = await this.consumeBackupCode(user.id, code, user.backupCodes);
      if (!backupOk) throw new BadRequestException("2FA kod yoki backup kod noto'g'ri");
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: false, twoFactorSecret: null, backupCodes: [] },
    });

    return { disabled: true };
  }

  /** Login paytida 2FA kod tekshirish (yoki backup kod) */
  async verifyForLogin(userId: string, code: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) return false;

    const otpOk = authenticator.check(code, user.twoFactorSecret);
    if (otpOk) return true;

    return this.consumeBackupCode(userId, code, user.backupCodes);
  }

  /** Yangi backup kodlar yaratish (eskilarini bekor qiladi) */
  async regenerateBackupCodes(userId: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.twoFactorEnabled) throw new BadRequestException("2FA yoqilmagan");
    if (!user.password) throw new BadRequestException("Parol yo'q");

    const passwordOk = await bcrypt.compare(password, user.password);
    if (!passwordOk) throw new BadRequestException("Parol noto'g'ri");

    const backupCodes = this.generateBackupCodes();
    const hashedCodes = await Promise.all(backupCodes.map((c) => bcrypt.hash(c, 10)));

    await this.prisma.user.update({
      where: { id: userId },
      data: { backupCodes: hashedCodes },
    });

    return { backupCodes };
  }

  /** Backup kodni ishlatish (bir martalik) */
  private async consumeBackupCode(
    userId: string,
    code: string,
    hashedCodes: string[],
  ): Promise<boolean> {
    for (let i = 0; i < hashedCodes.length; i++) {
      const match = await bcrypt.compare(code, hashedCodes[i]!);
      if (match) {
        const remaining = [...hashedCodes];
        remaining.splice(i, 1);
        await this.prisma.user.update({
          where: { id: userId },
          data: { backupCodes: remaining },
        });
        return true;
      }
    }
    return false;
  }

  private generateBackupCodes(): string[] {
    return Array.from({ length: BACKUP_CODE_COUNT }, () => {
      const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
      const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
      return `${part1}-${part2}`;
    });
  }
}
