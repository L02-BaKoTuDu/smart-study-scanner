import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireApiKey } from '../middlewares/requireApiKey';
import { asyncHandler } from '../utils/asyncHandler';
import {
  createSubject,
  deleteSubject,
  getSubjectById,
  listSubjects,
  updateSubject,
} from '../services/subject.service';

const router = Router();

const idParamSchema = z.object({ id: z.string().min(1) });

const createSubjectSchema = z.object({
  name: z.string().min(2, 'Tên môn học tối thiểu 2 ký tự').max(120),
  code: z.string().min(1, 'Mã môn học là bắt buộc').max(20),
  color: z.string().regex(/^#([0-9a-fA-F]{6})$/, 'Màu phải ở định dạng hex #RRGGBB').optional(),
  description: z.string().max(500).optional(),
});

const updateSubjectSchema = createSubjectSchema.partial();

/**
 * @swagger
 * /api/subjects:
 *   get:
 *     tags: [Subjects]
 *     summary: Danh sách môn học
 *     description: >
 *       Trả về toàn bộ môn học kèm số slide và số keyword rule đang gắn với mỗi môn.
 *       Dùng cho màn hình "Knowledge Hub" — lưới thẻ môn học trong prototype.
 *     responses:
 *       200:
 *         description: Danh sách môn học
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Subject'
 *       500:
 *         description: Lỗi máy chủ nội bộ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/subjects',
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: await listSubjects() });
  }),
);

/**
 * @swagger
 * /api/subjects:
 *   post:
 *     tags: [Subjects]
 *     summary: Tạo môn học mới
 *     description: Tạo một môn học dùng để phân loại ảnh bài giảng.
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, code]
 *             properties:
 *               name: { type: string, example: Operating Systems }
 *               code: { type: string, example: OS }
 *               color: { type: string, example: '#1A56DB' }
 *               description: { type: string, example: 'CS301 — Hệ điều hành' }
 *     responses:
 *       201:
 *         description: Tạo thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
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
 *       409:
 *         description: Tên môn học đã tồn tại
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/subjects',
  requireApiKey,
  validate(createSubjectSchema, 'body'),
  asyncHandler(async (req, res) => {
    const subject = await createSubject(req.body);
    res.status(201).json({ success: true, data: subject });
  }),
);

/**
 * @swagger
 * /api/subjects/{id}:
 *   get:
 *     tags: [Subjects]
 *     summary: Chi tiết một môn học
 *     description: >
 *       Trả về thông tin một môn học kèm `slideCount` (số ảnh bài giảng thuộc môn) và
 *       `keywordCount` (số keyword rule đang gắn) — hai con số này được tính lại tại thời điểm
 *       gọi nên luôn chính xác. Dùng cho màn hình chi tiết môn học.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ObjectId của môn học
 *     responses:
 *       200:
 *         description: Thông tin môn học
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
 *       404:
 *         description: Không tìm thấy môn học
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/subjects/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await getSubjectById(req.params.id) });
  }),
);

/**
 * @swagger
 * /api/subjects/{id}:
 *   put:
 *     tags: [Subjects]
 *     summary: Cập nhật môn học
 *     description: >
 *       Cập nhật **một phần** (partial update) — chỉ cần gửi các field muốn thay đổi,
 *       các field còn lại giữ nguyên. `code` tự động chuyển UPPERCASE. Nếu đổi `name` sang
 *       một tên đã tồn tại thì trả `409 CONFLICT`.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, example: Operating Systems }
 *               code: { type: string, example: OS }
 *               color: { type: string, example: '#1A56DB' }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
 *       400:
 *         description: Dữ liệu không hợp lệ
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
 */
router.put(
  '/subjects/:id',
  requireApiKey,
  validate(idParamSchema, 'params'),
  validate(updateSubjectSchema, 'body'),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await updateSubject(req.params.id, req.body) });
  }),
);

/**
 * @swagger
 * /api/subjects/{id}:
 *   delete:
 *     tags: [Subjects]
 *     summary: Xoá môn học (kèm slide & keyword)
 *     description: Xoá môn học và **cascade** xoá toàn bộ slide + keyword rule thuộc môn đó.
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
 *                     message: { type: string, example: Đã xoá môn học }
 *       404:
 *         description: Không tìm thấy môn học
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  '/subjects/:id',
  requireApiKey,
  validate(idParamSchema, 'params'),
  asyncHandler(async (req, res) => {
    await deleteSubject(req.params.id);
    res.json({ success: true, data: { message: 'Đã xoá môn học' } });
  }),
);

export default router;
