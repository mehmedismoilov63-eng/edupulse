import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import type { Request } from 'express';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { JwtPayload } from '../decorators/current-user.decorator';

/**
 * Audit interceptor — har bir non-GET so'rovni audit_logs jadvaliga yozadi.
 * TZ §6.7 (RBAC + audit) va §11.5 (tranzaksiya append-only) bo'yicha.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Audit');

  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request & { user?: JwtPayload }>();
    const user = req.user;
    const method = req.method;

    if (method === 'GET' || !user) {
      return next.handle();
    }

    const route = (req as Request & { route?: { path?: string } }).route?.path ?? req.path;
    const action = `${method} ${route}`;
    const entity = route.split('/').filter(Boolean)[1] ?? 'unknown';

    return next.handle().pipe(
      tap({
        next: (response) => {
          void this.write(user, action, entity, req.ip ?? null, req.headers['user-agent'] ?? null, response);
        },
      }),
    );
  }

  private async write(
    user: JwtPayload,
    action: string,
    entity: string,
    ip: string | null,
    userAgent: string | null,
    response: unknown,
  ): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: user.sub,
          centerId: user.centerId,
          action,
          entity,
          ip,
          userAgent,
          newValue: (response && typeof response === 'object' ? (response as Prisma.InputJsonValue) : Prisma.JsonNull),
        },
      });
    } catch (e) {
      this.logger.warn(`AuditLog write failed: ${(e as Error).message}`);
    }
  }
}
