import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

/**
 * Bảo vệ các endpoint ghi (POST/PUT/DELETE) bằng API key.
 *
 * - Nếu `API_KEY` chưa được cấu hình → endpoint mở (tiện cho demo/Swagger "Try it out").
 * - Nếu đã cấu hình → client phải gửi header `x-api-key` đúng mới được phép.
 * - Endpoint đọc (GET) luôn công khai để giáo viên có thể kiểm thử nhanh.
 */
export function requireApiKey(req: Request, _res: Response, next: NextFunction): void {
  if (!env.API_KEY) {
    next();
    return;
  }

  const provided = req.header('x-api-key') ?? req.header('authorization')?.replace(/^Bearer\s+/i, '');

  if (!provided || provided !== env.API_KEY) {
    next(ApiError.unauthorized('Thiếu hoặc sai header x-api-key'));
    return;
  }

  next();
}
