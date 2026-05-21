import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DEFAULT_LEVELS, DEFAULT_BADGES } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreateCenterPayload {
  name: string;
  slug: string;
  phone?: string;
  email?: string;
  address?: string;
  plan?: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  // Admin ma'lumotlari (avtomatik yaratiladi)
  adminPhone: string;
  adminEmail?: string;
  adminPassword?: string;
  adminFirstName: string;
  adminLastName: string;
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('998')) return '+' + digits;
  if (digits.length === 9) return '+998' + digits;
  return digits.startsWith('+') ? digits : '+' + digits;
}

export interface UpdateCenterPayload {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  maxCoinPerGive?: number;
  dailyCoinLimit?: number;
  coinName?: string;
  storeEnabled?: boolean;
}

@Injectable()
export class CentersService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.center.findMany({
      include: {
        _count: { select: { students: true, teachers: true, groups: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const center = await this.prisma.center.findUnique({
      where: { id },
      include: {
        _count: { select: { students: true, teachers: true, groups: true } },
        users: {
          where: { role: 'CENTER_ADMIN' },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            avatar: true,
            lastLoginAt: true,
            createdAt: true,
          },
          take: 5,
        },
      },
    });
    if (!center) throw new NotFoundException('Markaz topilmadi');

    const [topStudents, recentGroups, totalCoins] = await Promise.all([
      this.prisma.student.findMany({
        where: { centerId: id },
        orderBy: { totalCoinsEarned: 'desc' },
        take: 5,
        include: { user: { select: { firstName: true, lastName: true, avatar: true } } },
      }),
      this.prisma.group.findMany({
        where: { centerId: id, isActive: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { _count: { select: { students: { where: { leftAt: null } } } } },
      }),
      this.prisma.coinTransaction.aggregate({
        where: { centerId: id, amount: { gt: 0 } },
        _sum: { amount: true },
      }),
    ]);

    return {
      ...center,
      _extras: {
        topStudents: topStudents.map((s) => ({
          id: s.id,
          fullName: `${s.user.firstName} ${s.user.lastName}`,
          avatar: s.user.avatar,
          coinBalance: s.coinBalance,
          totalCoinsEarned: s.totalCoinsEarned,
          currentLevel: s.currentLevel,
        })),
        recentGroups: recentGroups.map((g) => ({
          id: g.id,
          name: g.name,
          color: g.color,
          studentsCount: g._count.students,
          createdAt: g.createdAt,
        })),
        totalCoinsGiven: totalCoins._sum.amount ?? 0,
      },
    };
  }

  myCenter(centerId: string | null) {
    if (!centerId) return null;
    return this.prisma.center.findUnique({ where: { id: centerId } });
  }

  /**
   * Yangi markaz + admin foydalanuvchi + default level/badge config
   * TZ §7.2 — Markaz yaratish jarayoni.
   */
  async create(dto: CreateCenterPayload) {
    const adminPhone = normalizePhone(dto.adminPhone);

    // Slug + phone (va email) noyob bo'lishi kerak
    const [existingSlug, existingPhone, existingEmail] = await Promise.all([
      this.prisma.center.findUnique({ where: { slug: dto.slug } }),
      this.prisma.user.findFirst({ where: { phone: adminPhone } }),
      dto.adminEmail ? this.prisma.user.findUnique({ where: { email: dto.adminEmail } }) : Promise.resolve(null),
    ]);
    if (existingSlug) throw new ConflictException("Bu slug allaqachon band");
    if (existingPhone) throw new ConflictException("Bu telefon raqam allaqachon ro'yxatdan o'tgan");
    if (existingEmail) throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");

    if (!/^[a-z][a-z0-9-]{2,30}$/.test(dto.slug)) {
      throw new BadRequestException(
        "Slug 3-31 belgi, faqat lower-case lotin + tire (-) bo'lishi kerak",
      );
    }

    const password = await bcrypt.hash(dto.adminPassword ?? 'changeme123', 12);

    const center = await this.prisma.$transaction(async (tx) => {
      // 1. Markaz yaratish
      const newCenter = await tx.center.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          phone: dto.phone ?? null,
          email: dto.email ?? null,
          address: dto.address ?? null,
          plan: (dto.plan ?? 'STARTER') as never,
          status: 'TRIAL' as never,
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      });

      // 2. Default levellar (DEFAULT_LEVELS dan)
      for (const lvl of DEFAULT_LEVELS) {
        await tx.levelConfig.create({
          data: {
            centerId: newCenter.id,
            level: lvl.level,
            name: lvl.name,
            minCoins: lvl.minCoins,
            color: lvl.color,
            icon: lvl.icon,
          },
        });
      }

      // 3. Default badge'lar
      for (const b of DEFAULT_BADGES) {
        await tx.badgeDefinition.create({
          data: {
            centerId: newCenter.id,
            code: b.code,
            name: b.name,
            description: b.name,
            icon: b.icon,
            category: b.category,
            conditionType: b.conditionType,
            conditionValue: b.conditionValue,
          },
        });
      }

      // 4. Admin User
      await tx.user.create({
        data: {
          phone: adminPhone,
          email: dto.adminEmail ?? null,
          password,
          firstName: dto.adminFirstName,
          lastName: dto.adminLastName,
          role: 'CENTER_ADMIN',
          centerId: newCenter.id,
          emailVerified: false,
        },
      });

      return newCenter;
    });

    return {
      ...center,
      _adminCredentials: {
        phone: adminPhone,
        email: dto.adminEmail ?? null,
        temporaryPassword: dto.adminPassword ?? 'changeme123',
        note: 'Iltimos, admin parolni o\'zgartirishini so\'rang',
      },
    };
  }

  async updateOwn(centerId: string, dto: UpdateCenterPayload) {
    const c = await this.prisma.center.findUnique({ where: { id: centerId } });
    if (!c) throw new NotFoundException('Markaz topilmadi');
    return this.prisma.center.update({
      where: { id: centerId },
      data: dto as never,
    });
  }

  async setStatus(id: string, status: 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'BLOCKED' | 'ARCHIVED') {
    const c = await this.prisma.center.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('Markaz topilmadi');
    return this.prisma.center.update({ where: { id }, data: { status: status as never } });
  }

  async setPlan(id: string, plan: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE') {
    const c = await this.prisma.center.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('Markaz topilmadi');
    return this.prisma.center.update({ where: { id }, data: { plan: plan as never } });
  }
}
