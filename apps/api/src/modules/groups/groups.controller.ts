import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsArray, IsHexColor, IsOptional, IsString, MaxLength } from 'class-validator';
import { Role } from '@edupulse/shared';
import { GroupsService } from './groups.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

class CreateGroupDto {
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(500) description?: string;
  @ApiProperty({ required: false, example: '#10B981' }) @IsOptional() @IsHexColor() color?: string;
  @ApiProperty({ required: false, type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  teacherIds?: string[];
}

class UpdateGroupDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsHexColor() color?: string;
}

@ApiTags('groups')
@ApiBearerAuth()
@Controller('groups')
export class GroupsController {
  constructor(private readonly svc: GroupsService) {}

  @Get()
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  list(@CurrentUser() u: JwtPayload) {
    return this.svc.list(u.centerId ?? '');
  }

  @Post()
  @Roles(Role.CENTER_ADMIN)
  create(@Body() dto: CreateGroupDto, @CurrentUser() u: JwtPayload) {
    return this.svc.create(u.centerId ?? '', dto);
  }

  @Get(':id')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  byId(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.byId(u.centerId ?? '', id);
  }

  @Patch(':id')
  @Roles(Role.CENTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateGroupDto, @CurrentUser() u: JwtPayload) {
    return this.svc.update(u.centerId ?? '', id, dto);
  }

  @Delete(':id')
  @Roles(Role.CENTER_ADMIN)
  archive(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.archive(u.centerId ?? '', id);
  }

  @Post(':id/teachers')
  @Roles(Role.CENTER_ADMIN)
  addTeacher(
    @Param('id') id: string,
    @Body() body: { teacherId: string; isPrimary?: boolean },
    @CurrentUser() u: JwtPayload,
  ) {
    return this.svc.addTeacher(u.centerId ?? '', id, body.teacherId, body.isPrimary);
  }

  @Get(':id/stats')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  stats(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.stats(u.centerId ?? '', id);
  }
}
