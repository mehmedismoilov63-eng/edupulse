import { Controller, Delete, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly svc: NotificationsService) {}

  @Get()
  list(@CurrentUser() u: JwtPayload, @Query('limit') limit = '50') {
    return this.svc.myList(u.sub, Number(limit));
  }

  @Get('unread-count')
  unread(@CurrentUser() u: JwtPayload) {
    return this.svc.unreadCount(u.sub);
  }

  @Patch(':id/read')
  read(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.markRead(id, u.sub);
  }

  @Patch('read-all')
  readAll(@CurrentUser() u: JwtPayload) {
    return this.svc.markAllRead(u.sub);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.remove(id, u.sub);
  }
}
