import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta: {
    correlationId: string;
    timestamp: string;
  };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    const http = context.switchToHttp();
    const response = http.getResponse<{ statusCode: number }>();

    return next.handle().pipe(
      map((data) => {
        const statusCode = response.statusCode ?? 200;

        // If the handler already returned an ApiResponse shape, pass it through
        if (data && typeof data === 'object' && 'success' in data && 'statusCode' in data) {
          return data as any;
        }

        return {
          success: true,
          statusCode,
          message: 'Success',
          data,
          meta: {
            correlationId: (context.switchToHttp().getRequest() as any).correlationId,
            timestamp: new Date().toISOString(),
          },
        };
      }),
    );
  }
}
