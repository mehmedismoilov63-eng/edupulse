import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@edupulse/shared';
import { TasksService } from './tasks.service';
import { CreateTaskDto, CreateBulkTasksDto, ReviewTaskDto, SubmitTaskDto } from './dto/tasks.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly svc: TasksService) {}

  @Post()
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  create(@Body() dto: CreateTaskDto, @CurrentUser() u: JwtPayload) {
    return this.svc.create(u.centerId ?? '', u.sub, u.role, dto);
  }

  @Post('bulk')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  createBulk(@Body() dto: CreateBulkTasksDto, @CurrentUser() u: JwtPayload) {
    return this.svc.createBulk(u.centerId ?? '', u.sub, u.role, dto);
  }

  @Get()
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  list(
    @CurrentUser() u: JwtPayload,
    @Query('status') status?: string,
    @Query('studentId') studentId?: string,
  ) {
    return this.svc.list(u.centerId ?? '', { status, studentId });
  }

  @Get('my')
  @Roles(Role.STUDENT)
  myTasks(@CurrentUser() u: JwtPayload, @Query('status') status?: string) {
    return this.svc.myTasks(u.sub, status);
  }

  @Get(':id')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN, Role.STUDENT, Role.PARENT)
  byId(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.byId(id, u);
  }

  @Patch(':id/review')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  review(@Param('id') id: string, @Body() dto: ReviewTaskDto, @CurrentUser() u: JwtPayload) {
    return this.svc.review(id, dto.approved, dto.note, u);
  }

  @Post(':id/submit')
  @Roles(Role.STUDENT)
  submit(
    @Param('id') id: string,
    @Body() dto: SubmitTaskDto,
    @CurrentUser() u: JwtPayload,
  ) {
    return this.svc.submit(id, u.sub, dto.note);
  }

  @Delete(':id')
  @Roles(Role.TEACHER, Role.CENTER_ADMIN)
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
