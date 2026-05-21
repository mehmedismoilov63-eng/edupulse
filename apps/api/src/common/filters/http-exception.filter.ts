import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpException');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload =
      exception instanceof HttpException ? exception.getResponse() : { message: 'Ichki server xatosi' };

    const message = typeof payload === 'string' ? payload : (payload as { message?: string }).message ?? 'Xato';
    const code =
      status === 400 ? 'VALIDATION_ERROR' :
      status === 401 ? 'UNAUTHORIZED' :
      status === 403 ? 'FORBIDDEN' :
      status === 404 ? 'NOT_FOUND' :
      status === 409 ? 'CONFLICT' :
      status === 429 ? 'TOO_MANY_REQUESTS' :
      'INTERNAL_ERROR';

    if (status >= 500) {
      this.logger.error(`${request.method} ${request.url} → ${status}`, (exception as Error).stack);
    }

    response.status(status).json({
      success: false,
      error: {
        code,
        message: Array.isArray(message) ? message.join('; ') : message,
        details: typeof payload === 'object' ? (payload as Record<string, unknown>).errors : undefined,
      },
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
