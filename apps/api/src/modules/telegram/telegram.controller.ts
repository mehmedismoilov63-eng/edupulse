import { Body, Controller, Delete, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TelegramService } from './telegram.service';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('telegram')
@ApiBearerAuth()
@Controller('telegram')
export class TelegramController {
  constructor(private readonly svc: TelegramService) {}

  /** Linking kod yaratish — foydalanuvchi botga shu kodni yuboradi */
  @Post('link')
  link(@CurrentUser() user: JwtPayload) {
    return this.svc.createLinkingCode(user.sub);
  }

  /** Telegramni uzish */
  @Delete('link')
  unlink(@CurrentUser() user: JwtPayload) {
    return this.svc.unlink(user.sub);
  }
}
