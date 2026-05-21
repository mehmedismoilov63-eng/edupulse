import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Role } from '@edupulse/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';
import { CentersService } from './centers.service';

class CreateCenterDto {
  @ApiProperty() @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @ApiProperty({ example: 'bilim-ziyo' }) @IsString() slug!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() phone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() email?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
  @ApiProperty({ required: false, enum: ['STARTER', 'PROFESSIONAL', 'ENTERPRISE'] })
  @IsOptional() @IsIn(['STARTER', 'PROFESSIONAL', 'ENTERPRISE'])
  plan?: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';

  @ApiProperty({ example: '+998901234567' }) @IsString() adminPhone!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() adminEmail?: string;
  @ApiProperty({ required: false, minLength: 8 }) @IsOptional() @IsString() @MinLength(8) adminPassword?: string;
  @ApiProperty() @IsString() @MinLength(2) adminFirstName!: string;
  @ApiProperty() @IsString() @MinLength(2) adminLastName!: string;
}

class UpdateCenterDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() phone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() email?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsInt() maxCoinPerGive?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsInt() dailyCoinLimit?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() coinName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() storeEnabled?: boolean;
}

class StatusDto {
  @ApiProperty({ enum: ['ACTIVE', 'TRIAL', 'SUSPENDED', 'BLOCKED', 'ARCHIVED'] })
  @IsIn(['ACTIVE', 'TRIAL', 'SUSPENDED', 'BLOCKED', 'ARCHIVED'])
  status!: 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'BLOCKED' | 'ARCHIVED';
}

class PlanDto {
  @ApiProperty({ enum: ['STARTER', 'PROFESSIONAL', 'ENTERPRISE'] })
  @IsIn(['STARTER', 'PROFESSIONAL', 'ENTERPRISE'])
  plan!: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
}

@ApiTags('centers')
@ApiBearerAuth()
@Controller('centers')
export class CentersController {
  constructor(private readonly centers: CentersService) {}

  @Get()
  @Roles(Role.SUPERADMIN)
  list() {
    return this.centers.list();
  }

  @Get('my')
  my(@CurrentUser() user: JwtPayload) {
    return this.centers.myCenter(user.centerId);
  }

  @Post()
  @Roles(Role.SUPERADMIN)
  @ApiOperation({ summary: "Yangi markaz + admin yaratish (atomik)" })
  create(@Body() dto: CreateCenterDto) {
    return this.centers.create(dto);
  }

  @Patch('my/settings')
  @Roles(Role.CENTER_ADMIN)
  updateOwn(@Body() dto: UpdateCenterDto, @CurrentUser() user: JwtPayload) {
    return this.centers.updateOwn(user.centerId ?? '', dto);
  }

  @Patch(':id')
  @Roles(Role.SUPERADMIN)
  updateById(@Param('id') id: string, @Body() dto: UpdateCenterDto) {
    return this.centers.updateOwn(id, dto);
  }

  @Patch(':id/status')
  @Roles(Role.SUPERADMIN)
  setStatus(@Param('id') id: string, @Body() dto: StatusDto) {
    return this.centers.setStatus(id, dto.status);
  }

  @Patch(':id/plan')
  @Roles(Role.SUPERADMIN)
  setPlan(@Param('id') id: string, @Body() dto: PlanDto) {
    return this.centers.setPlan(id, dto.plan);
  }

  @Get(':id')
  @Roles(Role.SUPERADMIN)
  findOne(@Param('id') id: string) {
    return this.centers.findOne(id);
  }
}
