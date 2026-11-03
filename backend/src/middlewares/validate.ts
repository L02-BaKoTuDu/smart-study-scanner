import type { NextFunction, Request, Response } from 'express';
import { flattenError, ZodSchema } from 'zod';
import { ApiError } from '../utils/ApiError';

type Source = 'body' | 'query' | 'params';

/**
 * Validate req.body / req.query / req.params theo schema Zod.
 * Dữ liệu đã validate được ghi đè lại vào req để handler dùng trực tiếp.
 */
export function validate(schema: ZodSchema, source: Source = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(ApiError.badRequest('Dữ liệu gửi lên không hợp lệ', flattenError(result.error)));
      return;
    }

    // req.query / req.params là getter read-only ở Express 5 → gán qua defineProperty.
    Object.defineProperty(req, source, { value: result.data, writable: true, configurable: true });
    next();
  };
}
