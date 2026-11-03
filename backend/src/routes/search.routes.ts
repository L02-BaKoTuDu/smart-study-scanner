import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { searchSlides } from '../services/search.service';

const router = Router();

const searchQuerySchema = z.object({
  q: z.string().max(200).optional(),
  subject: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

/**
 * @swagger
 * /api/search:
 *   get:
 *     tags: [Search]
 *     summary: Tìm kiếm toàn văn trong nội dung OCR
 *     description: >
 *       Tìm kiếm không phân biệt hoa/thường trên `title`, `ocrText` và `keywords` của các slide.
 *       Kết quả trả về kèm `snippet` (đoạn văn bản chứa từ khoá), `matchedKeyword` và `bbox`
 *       để ứng dụng highlight đúng vùng chữ trên ảnh ở màn hình Viewer.
 *       Nhiều từ khoá được xử lý theo logic AND (slide phải chứa **tất cả** các từ).
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string, maxLength: 200 }
 *         description: Từ khoá cần tìm
 *         example: semaphore
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 *         description: Lọc theo tên hoặc mã môn học
 *         example: OS
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *     responses:
 *       200:
 *         description: Kết quả tìm kiếm
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     results:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/SearchHit'
 *                     meta:
 *                       type: object
 *                       properties:
 *                         total: { type: integer, example: 3 }
 *                         tookMs: { type: number, example: 3.4, description: 'Thời gian xử lý (ms)' }
 *                         query: { type: string, example: semaphore }
 *                         subject: { type: string, nullable: true, example: OS }
 *       400:
 *         description: Tham số không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/search',
  validate(searchQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { q, subject, limit } = req.query as unknown as z.infer<typeof searchQuerySchema>;
    res.json({ success: true, data: await searchSlides({ q, subject, limit }) });
  }),
);

export default router;
