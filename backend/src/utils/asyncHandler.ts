import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Bọc handler bất đồng bộ để lỗi được chuyển tiếp cho errorHandler.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
