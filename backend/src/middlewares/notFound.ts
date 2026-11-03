import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

/** 404 cho mọi route không khớp. */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Không tìm thấy endpoint ${req.method} ${req.originalUrl}`));
}
