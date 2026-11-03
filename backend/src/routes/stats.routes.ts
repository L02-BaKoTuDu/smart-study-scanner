import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getStats } from '../services/search.service';

const router = Router();

/**
 * @swagger
 * /api/stats:
 *   get:
 *     tags: [Stats]
 *     summary: Thống kê thư viện dữ liệu
 *     description: >
 *       Tổng hợp số slide, số môn học, số keyword rule, dung lượng index ước tính và
 *       phân bố slide theo từng môn. Cung cấp số liệu cho badge "42 indexed" và
 *       "42.8 KB local index" ở màn hình Knowledge Hub.
 *     responses:
 *       200:
 *         description: Số liệu thống kê
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Stats'
 *       500:
 *         description: Lỗi máy chủ nội bộ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: await getStats() });
  }),
);

export default router;
