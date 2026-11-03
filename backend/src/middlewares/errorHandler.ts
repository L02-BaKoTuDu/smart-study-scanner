import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import { logger } from '../config/logger';

/**
 * Xử lý lỗi tập trung: trả JSON thống nhất cho mọi lỗi.
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
    return;
  }

  // Lỗi từ Mongoose: document không hợp lệ
  const anyErr = err as { name?: string; code?: number; keyValue?: unknown; message?: string };
  if (anyErr?.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: anyErr.message ?? 'Dữ liệu không hợp lệ' },
    });
    return;
  }

  // Trùng key (unique index)
  if (anyErr?.code === 11000) {
    res.status(409).json({
      success: false,
      error: { code: 'DUPLICATE_KEY', message: 'Giá trị đã tồn tại', details: anyErr.keyValue },
    });
    return;
  }

  // ObjectId không hợp lệ (ví dụ /api/slides/abc) → 404 thay vì 500.
  if (anyErr?.name === 'CastError') {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Định dạng id không hợp lệ hoặc không tồn tại' },
    });
    return;
  }

  logger.error('Lỗi không xử lý được', { message: anyErr?.message, stack: (err as Error)?.stack });
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: env.isProd ? 'Đã xảy ra lỗi máy chủ' : String(anyErr?.message ?? err),
    },
  });
}
