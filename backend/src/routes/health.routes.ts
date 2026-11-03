import { Router } from 'express';
import { isDatabaseConnected } from '../config/db';
import { env } from '../config/env';

const router = Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     tags: [Health]
 *     summary: Kiểm tra trạng thái dịch vụ
 *     description: >
 *       Endpoint công khai dùng để kiểm tra backend đang chạy và kết nối MongoDB còn sống hay không.
 *       Đây là endpoint được dùng để kiểm thử nhanh nhất trên Swagger UI (nút "Try it out").
 *       Đồng thời là Health Check Path cấu hình trên Render.
 *     responses:
 *       200:
 *         description: Dịch vụ hoạt động bình thường
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     status: { type: string, example: ok }
 *                     db: { type: string, example: connected }
 *                     uptime: { type: number, example: 128.4 }
 *                     version: { type: string, example: 1.0.0 }
 *                     environment: { type: string, example: production }
 *                     timestamp: { type: string, format: date-time }
 *       500:
 *         description: Lỗi máy chủ nội bộ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      db: isDatabaseConnected() ? 'connected' : 'disconnected',
      uptime: Number(process.uptime().toFixed(1)),
      version: '1.0.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
