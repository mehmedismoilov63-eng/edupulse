import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsEmail, IsOptional, IsString } from 'class-validator';
import { Role } from '@edupulse/shared';
import { TeachersService } from './teachers.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

class CreateTeacherDto {
  @ApiProperty() @IsString() firstName!: string;
  @ApiProperty() @IsString() lastName!: string;
  @ApiProperty({ example: '+998901234567' }) @IsString() phone!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() email?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() specialization?: string;
  @ApiProperty({ required: false, type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  groupIds?: string[];
}

class UpdateTeacherDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() firstName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() lastName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() phone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() specialization?: string;
  @ApiProperty({ required: false, type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  groupIds?: string[];
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() isActive?: boolean;
}

@ApiTags('teachers')
@ApiBearerAuth()
@Controller('teachers')
export class TeachersController {
  constructor(private readonly svc: TeachersService) {}

  @Get()
  @Roles(Role.CENTER_ADMIN)
  list(@CurrentUser() u: JwtPayload) {
    return this.svc.list(u.centerId ?? '');
  }

  @Get('ranking')
  @Roles(Role.CENTER_ADMIN)
  ranking(@CurrentUser() u: JwtPayload) {
    return this.svc.ranking(u.centerId ?? '');
  }

  @Post()
  @Roles(Role.CENTER_ADMIN)
  create(@Body() dto: CreateTeacherDto, @CurrentUser() u: JwtPayload) {
    return this.svc.create(u.centerId ?? '', dto);
  }

  @Get(':id')
  @Roles(Role.CENTER_ADMIN)
  byId(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.byId(u.centerId ?? '', id);
  }

  @Patch(':id')
  @Roles(Role.CENTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateTeacherDto, @CurrentUser() u: JwtPayload) {
    return this.svc.update(u.centerId ?? '', id, dto);
  }

  @Delete(':id')
  @Roles(Role.CENTER_ADMIN)
  deactivate(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.setActive(u.centerId ?? '', id, false);
  }

  @Get(':id/stats')
  @Roles(Role.CENTER_ADMIN)
  stats(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.stats(u.centerId ?? '', id);
  }
}
