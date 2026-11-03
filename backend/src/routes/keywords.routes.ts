import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireApiKey } from '../middlewares/requireApiKey';
import { asyncHandler } from '../utils/asyncHandler';
import { addKeyword, deleteKeyword, listKeywords } from '../services/keyword.service';

const router = Router();

const subjectParamSchema = z.object({ id: z.string().min(1) });
const idParamSchema = z.object({ id: z.string().min(1) });
const createKeywordSchema = z.object({
  term: z.string().min(2, 'Từ khoá tối thiểu 2 ký tự').max(100),
});

/**
 * @swagger
 * /api/subjects/{id}/keywords:
 *   get:
 *     tags: [Keywords]
 *     summary: Danh sách keyword rule của một môn học
 *     description: >
 *       Keyword rule là "trigger" dùng để auto-route ảnh bài giảng vào đúng môn học.
 *       Mỗi rule là một từ khoá; slide có chứa từ khoá đó sẽ được gán tự động.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ObjectId của môn học
 *     responses:
 *       200:
 *         description: Danh sách keyword
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Keyword'
 *       404:
 *         description: Không tìm thấy môn học
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/subjects/:id/keywords',
  validate(subjectParamSchema, 'params'),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await listKeywords(req.params.id) });
  }),
);

/**
 * @swagger
 * /api/subjects/{id}/keywords:
 *   post:
 *     tags: [Keywords]
 *     summary: Thêm keyword rule cho môn học
 *     description: >
 *       Thêm một từ khoá trigger. Từ khoá được lưu dạng lowercase và không được trùng trong cùng môn.
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ObjectId của môn học
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [term]
 *             properties:
 *               term: { type: string, example: critical section }
 *     responses:
 *       201:
 *         description: Thêm thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Keyword'
 *       400:
 *         description: Dữ liệu không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Thiếu hoặc sai API key
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Không tìm thấy môn học
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Keyword đã tồn tại trong môn học này
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/subjects/:id/keywords',
  requireApiKey,
  validate(subjectParamSchema, 'params'),
  validate(createKeywordSchema, 'body'),
  asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await addKeyword(req.params.id, req.body.term) });
  }),
);

/**
 * @swagger
 * /api/keywords/{id}:
 *   delete:
 *     tags: [Keywords]
 *     summary: Xoá keyword rule
 *     description: >
 *       Xoá một keyword rule khỏi môn học. Rule bị xoá sẽ không còn tự động gán ảnh bài giảng
 *       vào môn tương ứng. Slide đã được gán trước đó **không bị thay đổi**.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Xoá thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     message: { type: string, example: Đã xoá keyword }
 *       404:
 *         description: Không tìm thấy keyword
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  '/keywords/:id',
  requireApiKey,
  validate(idParamSchema, 'params'),
  asyncHandler(async (req, res) => {
    await deleteKeyword(req.params.id);
    res.json({ success: true, data: { message: 'Đã xoá keyword' } });
  }),
);

export default router;
