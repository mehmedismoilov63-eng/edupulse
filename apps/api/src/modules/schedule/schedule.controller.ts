import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsDateString, IsIn, IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { Role } from '@edupulse/shared';
import { ScheduleService } from './schedule.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

class CreateScheduleDto {
  @ApiProperty() @IsString() groupId!: string;
  @ApiProperty({ minimum: 0, maximum: 6 }) @IsInt() @Min(0) @Max(6) dayOfWeek!: number;
  @ApiProperty({ example: '14:00' }) @IsString() @Matches(/^([01]?\d|2[0-3]):[0-5]\d$/) startTime!: string;
  @ApiProperty({ example: '15:30' }) @IsString() @Matches(/^([01]?\d|2[0-3]):[0-5]\d$/) endTime!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() room?: string;
  @ApiProperty({ required: false, enum: ['WEEKLY', 'BIWEEKLY', 'ONCE'] })
  @IsOptional() @IsIn(['WEEKLY', 'BIWEEKLY', 'ONCE'])
  repeat?: 'WEEKLY' | 'BIWEEKLY' | 'ONCE';
}

class UpdateScheduleDto {
  @ApiProperty({ required: false }) @IsOptional() @IsInt() @Min(0) @Max(6) dayOfWeek?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() startTime?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() endTime?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() room?: string;
}

class AddHolidayDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty({ example: '2026-03-21' }) @IsDateString() date!: string;
}

@ApiTags('schedule')
@ApiBearerAuth()
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly svc: ScheduleService) {}

  @Get()
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  list(@CurrentUser() u: JwtPayload) {
    return this.svc.list(u.centerId ?? '');
  }

  @Post()
  @Roles(Role.CENTER_ADMIN)
  create(@Body() dto: CreateScheduleDto, @CurrentUser() u: JwtPayload) {
    return this.svc.create(u.centerId ?? '', dto);
  }

  @Get('teacher/:teacherId')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  forTeacher(@Param('teacherId') teacherId: string, @CurrentUser() u: JwtPayload) {
    return this.svc.forTeacher(u.centerId ?? '', teacherId);
  }

  @Get('group/:groupId')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  forGroup(@Param('groupId') groupId: string) {
    return this.svc.forGroup(groupId);
  }

  @Patch(':id')
  @Roles(Role.CENTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateScheduleDto, @CurrentUser() u: JwtPayload) {
    return this.svc.update(u.centerId ?? '', id, dto);
  }

  @Delete(':id')
  @Roles(Role.CENTER_ADMIN)
  remove(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.remove(u.centerId ?? '', id);
  }

  @Get('holidays')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  holidays(@CurrentUser() u: JwtPayload) {
    return this.svc.listHolidays(u.centerId ?? '');
  }

  @Post('holidays')
  @Roles(Role.CENTER_ADMIN)
  addHoliday(@Body() dto: AddHolidayDto, @CurrentUser() u: JwtPayload) {
    return this.svc.addHoliday(u.centerId ?? '', dto.name, dto.date);
  }

  @Delete('holidays/:id')
  @Roles(Role.CENTER_ADMIN)
  removeHoliday(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.removeHoliday(u.centerId ?? '', id);
  }
}
