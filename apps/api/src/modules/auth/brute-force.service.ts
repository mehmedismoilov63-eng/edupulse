import { Injectable, ForbiddenException, Logger } from '@nestjs/common';

interface AttemptRecord {
  count: number;
  blockedUntil: number | null;
  blockLevel: number; // 0=none, 1=15min, 2=30min, 3=1soat
}

/**
 * Brute-force himoya. TZ §6.6.
 *
 * Production'da Redis bilan almashtirish kerak (TTL bilan).
 * Hozir in-memory Map — lekin interfeysi Redis-ready.
 */
@Injectable()
export class BruteForceService {
  private readonly logger = new Logger(BruteForceService.name);
  private readonly attempts = new Map<string, AttemptRecord>();
  private readonly MAX_ATTEMPTS = 5;
  private readonly WINDOW_MS = 15 * 60 * 1000; // 15 daqiqa

  constructor() {
    setInterval(() => this.cleanup(), 5 * 60 * 1000).unref?.();
  }

  /** Login urinishini tekshirish. Agar bloklangan bo'lsa — ForbiddenException tashlaydi. */
  async checkBeforeLogin(key: string): Promise<void> {
    const record = this.attempts.get(key);
    if (!record) return;
    if (record.blockedUntil && record.blockedUntil > Date.now()) {
      const minutesLeft = Math.ceil((record.blockedUntil - Date.now()) / 60_000);
      throw new ForbiddenException(
        `Juda ko'p urinish. ${minutesLeft} daqiqadan keyin urinib ko'ring.`,
      );
    }
  }

  /** Muvaffaqiyatsiz urinish — counter oshiriladi va kerak bo'lsa blok. */
  async recordFailure(key: string): Promise<void> {
    const now = Date.now();
    const existing = this.attempts.get(key) ?? { count: 0, blockedUntil: null, blockLevel: 0 };

    // Eski blok tugagan bo'lsa — counter qayta boshlanadi
    if (existing.blockedUntil && existing.blockedUntil < now) {
      existing.count = 0;
      existing.blockedUntil = null;
    }

    existing.count += 1;

    if (existing.count >= this.MAX_ATTEMPTS) {
      existing.blockLevel = Math.min(existing.blockLevel + 1, 3);
      const blockMinutes = [15, 30, 60][existing.blockLevel - 1] ?? 60;
      existing.blockedUntil = now + blockMinutes * 60_000;
      existing.count = 0; // counter reset to 0 inside block
      this.logger.warn(`🚨 Brute-force blok: ${key} ${blockMinutes} daqiqaga`);
    }

    this.attempts.set(key, existing);
  }

  /** Muvaffaqiyatli login — counter tozalanadi */
  async recordSuccess(key: string): Promise<void> {
    const existing = this.attempts.get(key);
    if (existing) {
      this.attempts.set(key, { count: 0, blockedUntil: null, blockLevel: existing.blockLevel });
      // blockLevel 24 soat yashaydi (TZ §6.6) — progressiv blok uchun
      setTimeout(() => {
        const cur = this.attempts.get(key);
        if (cur && cur.count === 0 && !cur.blockedUntil) {
          this.attempts.delete(key);
        }
      }, 24 * 60 * 60 * 1000).unref?.();
    }
  }

  getStatus(key: string): { attempts: number; blockedUntil: number | null; blockLevel: number } {
    const record = this.attempts.get(key) ?? { count: 0, blockedUntil: null, blockLevel: 0 };
    return {
      attempts: record.count,
      blockedUntil: record.blockedUntil,
      blockLevel: record.blockLevel,
    };
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, record] of this.attempts) {
      // Eskirgan blok yoki bo'sh recordlarni o'chirish
      if (
        (!record.blockedUntil || record.blockedUntil < now - this.WINDOW_MS) &&
        record.count === 0
      ) {
        this.attempts.delete(key);
      }
    }
  }
}
