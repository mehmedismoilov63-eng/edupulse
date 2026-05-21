import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const sessions = await this.prisma.session.findMany({
      where: { userId, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    return sessions.map((s) => ({
      id: s.id,
      device: s.device,
      ip: s.ip,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      // Tokenni qaytarmaymiz (xavfsizlik)
    }));
  }

  async revoke(userId: string, sessionId: string) {
    const session = await this.prisma.session.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new NotFoundException('Sessiya topilmadi');
    await this.prisma.session.delete({ where: { id: sessionId } });
    return { revoked: true };
  }

  async revokeAll(userId: string, exceptRefreshToken?: string) {
    const result = await this.prisma.session.deleteMany({
      where: {
        userId,
        ...(exceptRefreshToken ? { refreshToken: { not: exceptRefreshToken } } : {}),
      },
    });
    return { revoked: result.count };
  }

  /** Verify session belongs to user (for refresh-token rotation) */
  async assertOwn(sessionId: string, userId: string) {
    const session = await this.prisma.session.findUnique({ where: { id: sessionId } });
    if (!session || session.userId !== userId) {
      throw new ForbiddenException('Bu sessiya sizga tegishli emas');
    }
    return session;
  }
}
