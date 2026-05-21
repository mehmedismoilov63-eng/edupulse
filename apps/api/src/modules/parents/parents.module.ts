import {
  Body, ConflictException, Controller, Delete, ForbiddenException, Get, Injectable,
  Module, NotFoundException, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsArray, IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import * as bcrypt from 'bcryptjs';
import { Role } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

class CreateParentDto {
  @ApiProperty() @IsString() @MinLength(2) firstName!: string;
  @ApiProperty() @IsString() @MinLength(2) lastName!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() email?: string;
  @ApiProperty() @IsString() phone!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() password?: string;
  @ApiProperty({ required: false, type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  childrenIds?: string[];
}

class LinkChildDto {
  @ApiProperty() @IsString() studentId!: string;
  @ApiProperty({ required: false, enum: ['MOTHER', 'FATHER', 'GRANDMOTHER', 'GRANDFATHER', 'OTHER'] })
  @IsOptional() @IsIn(['MOTHER', 'FATHER', 'GRANDMOTHER', 'GRANDFATHER', 'OTHER'])
  relation?: 'MOTHER' | 'FATHER' | 'GRANDMOTHER' | 'GRANDFATHER' | 'OTHER';
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('998')) return '+' + digits;
  if (digits.length === 9) return '+998' + digits;
  return digits.startsWith('+') ? digits : '+' + digits;
}

@Injectable()
export class ParentsService {
  constructor(private readonly prisma: PrismaService) {}

  list(centerId: string) {
    return this.prisma.parent.findMany({
      where: { centerId },
      include: {
        user: true,
        children: { include: { student: { include: { user: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async byId(centerId: string, id: string) {
    const p = await this.prisma.parent.findFirst({
      where: { id, centerId },
      include: {
        user: true,
        children: { include: { student: { include: { user: true, groups: { include: { group: true } } } } } },
      },
    });
    if (!p) throw new NotFoundException('Ota-ona topilmadi');
    return p;
  }

  async create(centerId: string, dto: CreateParentDto) {
    const phone = normalizePhone(dto.phone);
    const [existingPhone, existingEmail] = await Promise.all([
      this.prisma.user.findFirst({ where: { phone } }),
      dto.email ? this.prisma.user.findUnique({ where: { email: dto.email } }) : Promise.resolve(null),
    ]);
    if (existingPhone) throw new ConflictException("Bu telefon raqam allaqachon ro'yxatdan o'tgan");
    if (existingEmail) throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");
    const password = await bcrypt.hash(dto.password ?? 'changeme123', 12);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          phone,
          email: dto.email ?? null,
          password,
          firstName: dto.firstName,
          lastName: dto.lastName,
          role: 'PARENT',
          centerId,
        },
      });
      const parent = await tx.parent.create({
        data: { userId: user.id, centerId },
      });
      if (dto.childrenIds?.length) {
        for (const studentId of dto.childrenIds) {
          const student = await tx.student.findFirst({ where: { id: studentId, centerId } });
          if (!student) continue;
          await tx.parentStudent.create({
            data: { parentId: parent.id, studentId, relation: 'OTHER' as never },
          });
        }
      }
      return parent;
    });
  }

  async update(centerId: string, id: string, dto: Partial<CreateParentDto>) {
    const existing = await this.prisma.parent.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException('Ota-ona topilmadi');
    return this.prisma.$transaction(async (tx) => {
      const userUpdate: Record<string, unknown> = {};
      if (dto.firstName) userUpdate.firstName = dto.firstName;
      if (dto.lastName) userUpdate.lastName = dto.lastName;
      if (dto.phone) userUpdate.phone = dto.phone;
      if (Object.keys(userUpdate).length) {
        await tx.user.update({ where: { id: existing.userId }, data: userUpdate });
      }
      return existing;
    });
  }

  /** Ota-onani to'liq o'chirish: bog'lanmalar + user record + parent record. */
  async remove(centerId: string, id: string) {
    const existing = await this.prisma.parent.findFirst({ where: { id, centerId } });
    if (!existing) throw new NotFoundException('Ota-ona topilmadi');
    return this.prisma.$transaction(async (tx) => {
      await tx.parentStudent.deleteMany({ where: { parentId: id } });
      await tx.parent.delete({ where: { id } });
      await tx.user.delete({ where: { id: existing.userId } });
      return { id, deleted: true };
    });
  }

  async linkChild(centerId: string, parentId: string, studentId: string, relation = 'OTHER') {
    const [parent, student] = await Promise.all([
      this.prisma.parent.findFirst({ where: { id: parentId, centerId } }),
      this.prisma.student.findFirst({ where: { id: studentId, centerId } }),
    ]);
    if (!parent || !student) throw new NotFoundException("Ota-ona yoki o'quvchi topilmadi");
    return this.prisma.parentStudent.upsert({
      where: { parentId_studentId: { parentId, studentId } },
      create: { parentId, studentId, relation: relation as never },
      update: { relation: relation as never },
    });
  }

  async unlinkChild(centerId: string, parentId: string, studentId: string) {
    const parent = await this.prisma.parent.findFirst({ where: { id: parentId, centerId } });
    if (!parent) throw new NotFoundException('Ota-ona topilmadi');
    return this.prisma.parentStudent.deleteMany({ where: { parentId, studentId } });
  }

  async myChildren(parentUserId: string) {
    const parent = await this.prisma.parent.findUnique({
      where: { userId: parentUserId },
      include: {
        children: {
          include: {
            student: {
              include: {
                user: true,
                groups: { include: { group: true } },
                transactions: { take: 5, orderBy: { createdAt: 'desc' } },
              },
            },
          },
        },
      },
    });
    if (!parent) throw new ForbiddenException("Ota-ona emassiz");
    return parent.children.map((link) => ({
      studentId: link.student.id,
      fullName: `${link.student.user.firstName} ${link.student.user.lastName}`,
      avatar: link.student.user.avatar,
      coinBalance: link.student.coinBalance,
      totalCoinsEarned: link.student.totalCoinsEarned,
      currentLevel: link.student.currentLevel,
      currentStreak: link.student.currentStreak,
      attendanceRate: 0, // attendance bo'limidan keladi
      groups: link.student.groups.map((g) => g.group.name),
      recentTransactions: link.student.transactions,
      relation: link.relation,
    }));
  }
}

@ApiTags('parents')
@ApiBearerAuth()
@Controller('parents')
class ParentsController {
  constructor(private readonly svc: ParentsService) {}

  @Get()
  @Roles(Role.CENTER_ADMIN)
  list(@CurrentUser() u: JwtPayload) {
    return this.svc.list(u.centerId ?? '');
  }

  @Post()
  @Roles(Role.CENTER_ADMIN)
  create(@Body() dto: CreateParentDto, @CurrentUser() u: JwtPayload) {
    return this.svc.create(u.centerId ?? '', dto);
  }

  @Get('my-children')
  @Roles(Role.PARENT)
  myChildren(@CurrentUser() u: JwtPayload) {
    return this.svc.myChildren(u.sub);
  }

  @Get(':id')
  @Roles(Role.CENTER_ADMIN)
  byId(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.byId(u.centerId ?? '', id);
  }

  @Patch(':id')
  @Roles(Role.CENTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: Partial<CreateParentDto>, @CurrentUser() u: JwtPayload) {
    return this.svc.update(u.centerId ?? '', id, dto);
  }

  @Delete(':id')
  @Roles(Role.CENTER_ADMIN)
  remove(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.remove(u.centerId ?? '', id);
  }

  @Post(':id/link-child')
  @Roles(Role.CENTER_ADMIN)
  link(@Param('id') id: string, @Body() dto: LinkChildDto, @CurrentUser() u: JwtPayload) {
    return this.svc.linkChild(u.centerId ?? '', id, dto.studentId, dto.relation ?? 'OTHER');
  }

  @Delete(':id/unlink-child/:studentId')
  @Roles(Role.CENTER_ADMIN)
  unlink(
    @Param('id') id: string,
    @Param('studentId') studentId: string,
    @CurrentUser() u: JwtPayload,
  ) {
    return this.svc.unlinkChild(u.centerId ?? '', id, studentId);
  }
}

@Module({ controllers: [ParentsController], providers: [ParentsService], exports: [ParentsService] })
export class ParentsModule {}
