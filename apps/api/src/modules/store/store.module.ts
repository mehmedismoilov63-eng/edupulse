import {
  BadRequestException, Body, Controller, Delete, Get, Injectable, Module,
  NotFoundException, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsHexColor, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Role, TransactionType } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

class CreateProductDto {
  @ApiProperty() @IsString() @MaxLength(200) name!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(2000) description?: string;
  @ApiProperty({ minimum: 1 }) @IsInt() @Min(1) price!: number;
  @ApiProperty({ minimum: 0 }) @IsInt() @Min(0) stock!: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() category?: string;
  @ApiProperty({ required: false, type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true }) @ArrayMaxSize(5)
  images?: string[];
}

class UpdateProductDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsInt() @Min(1) price?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsInt() @Min(0) stock?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() category?: string;
}

class PurchaseDto {
  @ApiProperty() @IsString() productId!: string;
  @ApiProperty({ required: false, default: 1 }) @IsOptional() @IsInt() @Min(1) @Max(10) quantity?: number;
}

class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['NEW', 'CONFIRMED', 'DELIVERED', 'CANCELLED'] })
  @IsIn(['NEW', 'CONFIRMED', 'DELIVERED', 'CANCELLED'])
  status!: 'NEW' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED';
  @ApiProperty({ required: false }) @IsOptional() @IsString() note?: string;
}

@Injectable()
class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  listProducts(centerId: string, category?: string) {
    return this.prisma.product.findMany({
      where: { centerId, isActive: true, ...(category ? { category } : {}) },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createProduct(centerId: string, dto: CreateProductDto) {
    return this.prisma.product.create({
      data: { ...dto, centerId, images: dto.images ?? [] },
    });
  }

  async updateProduct(centerId: string, id: string, dto: UpdateProductDto) {
    const p = await this.prisma.product.findFirst({ where: { id, centerId } });
    if (!p) throw new NotFoundException('Mahsulot topilmadi');
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  async removeProduct(centerId: string, id: string) {
    const p = await this.prisma.product.findFirst({ where: { id, centerId } });
    if (!p) throw new NotFoundException('Mahsulot topilmadi');
    return this.prisma.product.update({ where: { id }, data: { isActive: false } });
  }

  async purchase(studentUserId: string, productId: string, quantity = 1) {
    const student = await this.prisma.student.findUnique({ where: { userId: studentUserId } });
    if (!student) throw new NotFoundException("O'quvchi topilmadi");
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isActive) throw new NotFoundException('Mahsulot topilmadi');
    if (product.stock < quantity) throw new BadRequestException("Stokda yetarli emas");

    const total = product.price * quantity;
    if (student.coinBalance < total) {
      throw new BadRequestException(`Balans yetarli emas (${student.coinBalance} / ${total})`);
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Stok kamaytirish
      await tx.product.update({ where: { id: productId }, data: { stock: { decrement: quantity } } });
      // 2. Balansdan yechish + tranzaksiya
      const updated = await tx.student.update({
        where: { id: student.id },
        data: { coinBalance: { decrement: total } },
      });
      await tx.coinTransaction.create({
        data: {
          centerId: student.centerId,
          studentId: student.id,
          type: TransactionType.STORE_PURCHASE as never,
          amount: -total,
          balanceAfter: updated.coinBalance,
          note: `Sotib oldi: ${product.name} x${quantity}`,
          referenceType: 'product',
          referenceId: product.id,
        },
      });
      // 3. Buyurtma yaratish
      return tx.order.create({
        data: {
          studentId: student.id,
          productId: product.id,
          quantity,
          totalCoins: total,
          status: 'NEW' as never,
        },
      });
    });
  }

  listOrders(centerId: string, status?: string) {
    return this.prisma.order.findMany({
      where: {
        student: { centerId },
        ...(status ? { status: status as never } : {}),
      },
      include: { student: { include: { user: true } }, product: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  myOrders(studentUserId: string) {
    return this.prisma.order.findMany({
      where: { student: { userId: studentUserId } },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateOrderStatus(orderId: string, status: 'NEW' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED', note?: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: { student: true, product: true } });
    if (!order) throw new NotFoundException('Buyurtma topilmadi');

    // CANCELLED bo'lsa — coin qaytarish
    if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
      await this.prisma.$transaction(async (tx) => {
        await tx.product.update({ where: { id: order.productId }, data: { stock: { increment: order.quantity } } });
        const refunded = await tx.student.update({
          where: { id: order.studentId },
          data: { coinBalance: { increment: order.totalCoins } },
        });
        await tx.coinTransaction.create({
          data: {
            centerId: order.student.centerId,
            studentId: order.student.id,
            type: TransactionType.ADMIN_ADJUSTMENT as never,
            amount: order.totalCoins,
            balanceAfter: refunded.coinBalance,
            note: `Buyurtma bekor: ${order.product.name}`,
            referenceType: 'order',
            referenceId: order.id,
          },
        });
      });
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: status as never,
        cancelNote: status === 'CANCELLED' ? (note ?? null) : null,
        deliveredAt: status === 'DELIVERED' ? new Date() : null,
        cancelledAt: status === 'CANCELLED' ? new Date() : null,
      },
    });
  }
}

@ApiTags('store')
@ApiBearerAuth()
@Controller('store')
class StoreController {
  constructor(private readonly svc: StoreService) {}

  @Get('products')
  products(@CurrentUser() u: JwtPayload, @Query('category') category?: string) {
    return this.svc.listProducts(u.centerId ?? '', category);
  }

  @Post('products')
  @Roles(Role.CENTER_ADMIN)
  createProduct(@Body() dto: CreateProductDto, @CurrentUser() u: JwtPayload) {
    return this.svc.createProduct(u.centerId ?? '', dto);
  }

  @Patch('products/:id')
  @Roles(Role.CENTER_ADMIN)
  updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto, @CurrentUser() u: JwtPayload) {
    return this.svc.updateProduct(u.centerId ?? '', id, dto);
  }

  @Delete('products/:id')
  @Roles(Role.CENTER_ADMIN)
  removeProduct(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.svc.removeProduct(u.centerId ?? '', id);
  }

  @Post('purchase')
  @Roles(Role.STUDENT)
  purchase(@Body() dto: PurchaseDto, @CurrentUser() u: JwtPayload) {
    return this.svc.purchase(u.sub, dto.productId, dto.quantity ?? 1);
  }

  @Get('orders')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  orders(@CurrentUser() u: JwtPayload, @Query('status') status?: string) {
    return this.svc.listOrders(u.centerId ?? '', status);
  }

  @Get('my-orders')
  @Roles(Role.STUDENT)
  myOrders(@CurrentUser() u: JwtPayload) {
    return this.svc.myOrders(u.sub);
  }

  @Patch('orders/:id/status')
  @Roles(Role.CENTER_ADMIN, Role.TEACHER)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.svc.updateOrderStatus(id, dto.status, dto.note);
  }
}

void IsHexColor; // unused import safe

@Module({ controllers: [StoreController], providers: [StoreService] })
export class StoreModule {}
