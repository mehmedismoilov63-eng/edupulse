import { ArgumentsHost, Catch, HttpException, Logger } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

/**
 * Sentry integratsiyasi uchun stub.
 * Production'da:
 *   import * as Sentry from '@sentry/node';
 *   Sentry.init({ dsn: process.env.SENTRY_DSN });
 *
 * Bu interceptor 5xx xatolarni Sentry'ga yuboradi.
 */
@Catch()
export class SentryAwareHttpExceptionFilter extends HttpExceptionFilter {
  private readonly sentryLogger = new Logger('SentryFilter');

  override catch(exception: unknown, host: ArgumentsHost): void {
    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    if (status >= 500 && process.env.SENTRY_DSN) {
      // Production'da haqiqiy Sentry chaqirig'i:
      // Sentry.captureException(exception);
      this.sentryLogger.error(
        `[Sentry stub] Would report to ${process.env.SENTRY_DSN}: ${(exception as Error).message}`,
      );
    }

    super.catch(exception, host);
  }
}
