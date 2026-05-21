import {
  BadRequestException, Controller, Injectable, Logger, Module, NotFoundException,
  Param, ParseFilePipeBuilder, Post, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import * as crypto from 'node:crypto';
import * as path from 'node:path';
import * as fs from 'node:fs/promises';
import sharp from 'sharp';
import { Role } from '@edupulse/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../../common/decorators/current-user.decorator';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED = /^image\/(jpeg|png|webp)$/;

@Injectable()
class UploadsService {
  private readonly logger = new Logger('Uploads');

  constructor(private readonly prisma: PrismaService) {
    void this.ensureDir();
  }

  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<{ url: string }> {
    const buffer = await sharp(file.buffer).resize(200, 200, { fit: 'cover' }).webp({ quality: 80 }).toBuffer();
    const filename = `${userId}-${Date.now()}.webp`;
    const filepath = path.join(UPLOAD_DIR, 'avatars', filename);
    await fs.mkdir(path.dirname(filepath), { recursive: true });
    await fs.writeFile(filepath, buffer);

    const url = `/uploads/avatars/${filename}`;
    await this.prisma.user.update({ where: { id: userId }, data: { avatar: url } });
    this.logger.log(`🖼 Avatar uploaded: ${url}`);
    return { url };
  }

  async uploadCenterLogo(centerId: string, file: Express.Multer.File): Promise<{ url: string }> {
    const center = await this.prisma.center.findUnique({ where: { id: centerId } });
    if (!center) throw new NotFoundException('Markaz topilmadi');
    const buffer = await sharp(file.buffer).resize(400, 400, { fit: 'inside' }).webp({ quality: 85 }).toBuffer();
    const filename = `${centerId}-${Date.now()}.webp`;
    const filepath = path.join(UPLOAD_DIR, 'logos', filename);
    await fs.mkdir(path.dirname(filepath), { recursive: true });
    await fs.writeFile(filepath, buffer);
    const url = `/uploads/logos/${filename}`;
    await this.prisma.center.update({ where: { id: centerId }, data: { logo: url } });
    return { url };
  }

  async uploadProductImage(productId: string, file: Express.Multer.File): Promise<{ url: string }> {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Mahsulot topilmadi');
    const buffer = await sharp(file.buffer).resize(800, 800, { fit: 'inside' }).webp({ quality: 85 }).toBuffer();
    const filename = `${productId}-${crypto.randomBytes(4).toString('hex')}.webp`;
    const filepath = path.join(UPLOAD_DIR, 'products', filename);
    await fs.mkdir(path.dirname(filepath), { recursive: true });
    await fs.writeFile(filepath, buffer);
    const url = `/uploads/products/${filename}`;
    await this.prisma.product.update({
      where: { id: productId },
      data: { images: [...(product.images ?? []), url] },
    });
    return { url };
  }

  private async ensureDir(): Promise<void> {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  }
}

const fileValidation = new ParseFilePipeBuilder()
  .addFileTypeValidator({ fileType: ALLOWED })
  .addMaxSizeValidator({ maxSize: MAX_SIZE })
  .build({ fileIsRequired: true });

@ApiTags('uploads')
@ApiBearerAuth()
@Controller('uploads')
class UploadsController {
  constructor(private readonly svc: UploadsService) {}

  @Post('avatar')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('file'))
  uploadAvatar(
    @UploadedFile(fileValidation) file: Express.Multer.File,
    @CurrentUser() user: JwtPayload,
  ) {
    if (!file) throw new BadRequestException('Fayl kerak');
    return this.svc.uploadAvatar(user.sub, file);
  }

  @Post('center/:id/logo')
  @Roles(Role.CENTER_ADMIN, Role.SUPERADMIN)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadCenterLogo(
    @Param('id') id: string,
    @UploadedFile(fileValidation) file: Express.Multer.File,
  ) {
    return this.svc.uploadCenterLogo(id, file);
  }

  @Post('product/:id/image')
  @Roles(Role.CENTER_ADMIN)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadProductImage(
    @Param('id') id: string,
    @UploadedFile(fileValidation) file: Express.Multer.File,
  ) {
    return this.svc.uploadProductImage(id, file);
  }
}

@Module({ controllers: [UploadsController], providers: [UploadsService], exports: [UploadsService] })
export class UploadsModule {}
