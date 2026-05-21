import { Injectable, Logger } from '@nestjs/common';
import { Telegraf, Context } from 'telegraf';
import { TelegramService } from './telegram.service';

/**
 * Telegram bot update handler — TZ §13.
 * Token bo'lganda avtomatik ishga tushadi.
 */
@Injectable()
export class TelegramUpdate {
  private readonly logger = new Logger('TelegramBot');
  public bot: Telegraf | null = null;

  constructor(private readonly svc: TelegramService) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      this.logger.warn("⚠ TELEGRAM_BOT_TOKEN .env'da yo'q — bot ishlamaydi");
      return;
    }
    this.initBot(token);
  }

  private initBot(token: string): void {
    this.bot = new Telegraf(token);

    this.bot.command('start', async (ctx) => this.handleStart(ctx));
    this.bot.command('balance', async (ctx) => this.handleBalance(ctx));
    this.bot.command('attendance', async (ctx) => this.handleAttendance(ctx));
    this.bot.command('help', async (ctx) => this.handleHelp(ctx));

    // 6 raqamli kod qabul qilish
    this.bot.on('text', async (ctx) => {
      const text = ctx.message.text.trim();
      if (/^\d{6}$/.test(text)) {
        await this.handleLinkingCode(ctx, text);
      }
    });

    // Long polling (production'da webhook'ga o'zgartirish)
    this.bot.launch().then(() => {
      this.logger.log('🤖 Telegram bot launched (long polling)');
    }).catch((e: Error) => {
      this.logger.error(`Telegram bot launch xatosi: ${e.message}`);
    });

    process.once('SIGINT', () => this.bot?.stop('SIGINT'));
    process.once('SIGTERM', () => this.bot?.stop('SIGTERM'));
  }

  private async handleStart(ctx: Context): Promise<void> {
    const chatId = String(ctx.chat?.id ?? '');
    const existing = await this.svc.findUserByChat(chatId);
    if (existing) {
      await ctx.reply(
        `👋 Xush kelibsiz, ${existing.firstName}!\n\n` +
        `Sizning hisobingiz ulangan.\n\n` +
        `Buyruqlar:\n` +
        `/balance — Coin balansi\n` +
        `/attendance — Davomat\n` +
        `/help — Yordam`,
      );
      return;
    }
    await ctx.reply(
      `👋 EduPulse botiga xush kelibsiz!\n\n` +
      `Hisobingizni ulash uchun web ilovada:\n` +
      `1. Sozlamalar → Telegram\n` +
      `2. "Linking kod" tugmasini bosing\n` +
      `3. Bu yerga 6 raqamli kodni yuboring\n\n` +
      `Yordam: /help`,
    );
  }

  private async handleLinkingCode(ctx: Context, code: string): Promise<void> {
    const chatId = String(ctx.chat?.id ?? '');
    try {
      const result = await this.svc.consumeLinkingCode(code, chatId);
      await ctx.reply(`✅ Ulanish muvaffaqiyatli!\n\nSalom, ${result.userName}.\n\nEndi /balance va /attendance buyruqlaridan foydalanishingiz mumkin.`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Xato';
      await ctx.reply(`❌ ${msg}`);
    }
  }

  private async handleBalance(ctx: Context): Promise<void> {
    const chatId = String(ctx.chat?.id ?? '');
    const result = await this.svc.getBalance(chatId);
    if (!result) {
      await ctx.reply("❌ Hisobingiz ulanmagan yoki siz o'quvchi emassiz");
      return;
    }
    await ctx.reply(`💰 ${result.name}\n\nJoriy balans: *${result.balance}* coin`, { parse_mode: 'Markdown' });
  }

  private async handleAttendance(ctx: Context): Promise<void> {
    const chatId = String(ctx.chat?.id ?? '');
    const result = await this.svc.getRecentAttendance(chatId, 7);
    if (!result) {
      await ctx.reply("❌ Hisobingiz ulanmagan yoki siz o'quvchi emassiz");
      return;
    }
    if (result.total === 0) {
      await ctx.reply("📅 Oxirgi 7 kunda davomat ma'lumoti yo'q");
      return;
    }
    const rate = Math.round(((result.present + result.late * 0.5) / result.total) * 100);
    await ctx.reply(
      `📅 *Oxirgi 7 kun davomati*\n\n` +
      `✅ Keldi: ${result.present}\n` +
      `⏰ Kech: ${result.late}\n` +
      `❌ Kelmadi: ${result.absent}\n\n` +
      `Foiz: *${rate}%*`,
      { parse_mode: 'Markdown' },
    );
  }

  private async handleHelp(ctx: Context): Promise<void> {
    await ctx.reply(
      `🤖 *EduPulse Bot Yordami*\n\n` +
      `/start — Boshlash va ulash\n` +
      `/balance — Coin balansi\n` +
      `/attendance — Davomat statistikasi\n` +
      `/help — Bu yordam\n\n` +
      `Veb-saytda: https://edupulse.uz`,
      { parse_mode: 'Markdown' },
    );
  }

  /** Ixtiyoriy foydalanuvchiga xabar yuborish */
  async sendMessage(chatId: string, text: string): Promise<void> {
    if (!this.bot) return;
    try {
      await this.bot.telegram.sendMessage(chatId, text, { parse_mode: 'Markdown' });
    } catch (e) {
      this.logger.error(`Telegram send error: ${(e as Error).message}`);
    }
  }
}
