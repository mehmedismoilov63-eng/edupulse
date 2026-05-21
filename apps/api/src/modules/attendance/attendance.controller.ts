import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@edupulse/shared';
import { AttendanceService } from './attendance.service';
import { MarkAttendanceDto, UpdateAttendanceDto } from './dto/attendance.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('attendance')
@ApiBearerAuth()
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly svc: AttendanceService) {}

  @Post('mark')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  @ApiOperation({ summary: "Davomat belgilash (qo'lda bulk, kuniga 1 marta)" })
  mark(@Body() dto: MarkAttendanceDto, @CurrentUser() user: JwtPayload) {
    return this.svc.markBulk(user.centerId ?? '', user.sub, user.role, dto);
  }

  @Get('group/:groupId/today')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  today(@Param('groupId') groupId: string) {
    return this.svc.today(groupId);
  }

  @Get('group/:groupId')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  byDate(@Param('groupId') groupId: string, @Query('date') date: string) {
    return this.svc.byDate(groupId, date);
  }

  @Get('group/:groupId/stats')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  stats(@Param('groupId') groupId: string) {
    return this.svc.groupStats(groupId);
  }

  @Get('student/:studentId/monthly')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN, Role.PARENT, Role.STUDENT)
  monthly(
    @Param('studentId') studentId: string,
    @CurrentUser() user: JwtPayload,
    @Query('year') year = String(new Date().getFullYear()),
    @Query('month') month = String(new Date().getMonth() + 1),
  ) {
    return this.svc.monthlyForStudent(user.centerId ?? '', studentId, user, Number(year), Number(month));
  }

  @Patch(':id')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateAttendanceDto) {
    return this.svc.update(id, dto.status, dto.note);
  }
}
