import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@edupulse/shared';
import { StudentsService } from './students.service';
import { CreateStudentDto, UpdateStudentDto, StudentBulkImportDto } from './dto/students.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('students')
@ApiBearerAuth()
@Controller('students')
export class StudentsController {
  constructor(private readonly svc: StudentsService) {}

  @Get()
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  list(
    @CurrentUser() u: JwtPayload,
    @Query('search') search?: string,
    @Query('groupId') groupId?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.svc.list(u.centerId ?? '', {
      search, groupId, status, page: Number(page), limit: Number(limit),
    });
  }

  @Post()
  @Roles(Role.CENTER_ADMIN)
  @ApiOperation({ summary: "Yangi o'quvchi qo'shish" })
  create(@Body() dto: CreateStudentDto, @CurrentUser() u: JwtPayload) {
    return this.svc.create(u.centerId ?? '', dto);
  }

  @Post('import')
  @Roles(Role.CENTER_ADMIN)
  @ApiOperation({ summary: 'CSV/JSON bulk import' })
  bulkImport(@Body() dto: StudentBulkImportDto, @CurrentUser() u: JwtPayload) {
    return this.svc.bulkImport(u.centerId ?? '', dto.rows);
  }

  @Get(':id')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER, Role.PARENT, Role.STUDENT)
  findOne(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.findOne(u.centerId ?? '', id, u);
  }

  @Get(':id/tasks')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER, Role.PARENT, Role.STUDENT)
  tasks(@Param('id') id: string, @CurrentUser() u: JwtPayload, @Query('status') status?: string) {
    return this.svc.tasks(u.centerId ?? '', id, u, status);
  }

  @Patch(':id')
  @Roles(Role.CENTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateStudentDto, @CurrentUser() u: JwtPayload) {
    return this.svc.update(u.centerId ?? '', id, dto);
  }

  @Patch(':id/status')
  @Roles(Role.CENTER_ADMIN)
  setStatus(
    @Param('id') id: string,
    @Body() body: { status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED' },
    @CurrentUser() u: JwtPayload,
  ) {
    return this.svc.setStatus(u.centerId ?? '', id, body.status);
  }

  @Post(':id/groups')
  @Roles(Role.CENTER_ADMIN)
  addToGroup(
    @Param('id') id: string,
    @Body() body: { groupId: string },
    @CurrentUser() u: JwtPayload,
  ) {
    return this.svc.addToGroup(u.centerId ?? '', id, body.groupId);
  }

  @Delete(':id/groups/:groupId')
  @Roles(Role.CENTER_ADMIN)
  removeFromGroup(
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @CurrentUser() u: JwtPayload,
  ) {
    return this.svc.removeFromGroup(u.centerId ?? '', id, groupId);
  }

  @Get(':id/stats')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER, Role.PARENT, Role.STUDENT)
  stats(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.stats(u.centerId ?? '', id, u);
  }
}
