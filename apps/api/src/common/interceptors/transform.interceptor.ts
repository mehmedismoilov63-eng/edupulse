import { CallHandler, ExecutionContext, Injectable, NestInterceptor, StreamableFile } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Envelope<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
  message?: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Envelope<T> | T> {
  intercept(_ctx: ExecutionContext, next: CallHandler<T>): Observable<Envelope<T> | T> {
    return next.handle().pipe(
      map((data) => {
        // Skip wrapping for binary/stream responses
        if (
          data instanceof StreamableFile ||
          Buffer.isBuffer(data) ||
          (data && typeof data === 'object' && 'getStream' in (data as object))
        ) {
          return data;
        }
        // Allow controllers to return { data, meta, message } shape directly
        if (data && typeof data === 'object' && 'meta' in (data as object) && 'data' in (data as object)) {
          const d = data as unknown as { data: T; meta?: Record<string, unknown>; message?: string };
          return { success: true, ...d };
        }
        return { success: true, data };
      }),
    );
  }
}
