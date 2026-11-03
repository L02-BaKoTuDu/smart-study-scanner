import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate';
import { requireApiKey } from '../middlewares/requireApiKey';
import { asyncHandler } from '../utils/asyncHandler';
import {
  createSlide,
  deleteSlide,
  getSlideById,
  listSlides,
  updateSlide,
} from '../services/slide.service';

const router = Router();

const idParamSchema = z.object({ id: z.string().min(1) });

const listQuerySchema = z.object({
  subject: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

const createSlideSchema = z.object({
  subjectId: z.string().nullable().optional(),
  title: z.string().min(1, 'Tiêu đề là bắt buộc').max(300),
  lecture: z.string().max(300).optional(),
  imageUrl: z.string().url('imageUrl phải là URL hợp lệ').or(z.literal('')).optional(),
  ocrText: z.string().max(20000).optional(),
  keywords: z.array(z.string().max(100)).max(50).optional(),
  bbox: z.string().max(100).optional(),
  confidence: z.number().min(0).max(100).optional(),
  capturedAt: z.string().datetime('capturedAt phải là chuỗi ISO-8601').optional(),
});

const updateSlideSchema = createSlideSchema.partial();

/**
 * @swagger
 * /api/slides:
 *   get:
 *     tags: [Slides]
 *     summary: Danh sách ảnh bài giảng đã OCR
 *     description: >
 *       Trả về danh sách slide mới nhất. Có thể lọc theo môn học (`subject`) — nhận cả tên
 *       môn lẫn mã môn (ví dụ `Operating Systems` hoặc `OS`).
 *     parameters:
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 *         description: Lọc theo tên hoặc mã môn học
 *         example: OS
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 200, default: 50 }
 *       - in: query
 *         name: skip
 *         schema: { type: integer, minimum: 0, default: 0 }
 *     responses:
 *       200:
 *         description: Danh sách slide
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Slide'
 *       400:
 *         description: Tham số không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/slides',
  validate(listQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { subject, limit, skip } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const data = await listSlides({
      subjectId: subject,
      limit,
      skip,
    });
    res.json({ success: true, data });
  }),
);

/**
 * @swagger
 * /api/slides:
 *   post:
 *     tags: [Slides]
 *     summary: Lưu ảnh bài giảng đã OCR
 *     description: >
 *       Tạo bản ghi slide mới sau khi ứng dụng chụp ảnh và chạy OCR on-device (Google ML Kit).
 *       Payload gồm metadata (tiêu đề, buổi học, URL ảnh), văn bản OCR và từ khoá đã nhận diện.
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               subjectId:
 *                 type: string
 *                 nullable: true
 *                 description: ObjectId của môn học (null = Uncategorized)
 *               title: { type: string, example: 'Process Synchronization & Mutex' }
 *               lecture: { type: string, example: 'Lecture 08 — Critical Sections & Binary Semaphores' }
 *               imageUrl: { type: string, example: 'https://cdn.smart-studyscanner.app/slides/os-01.jpg' }
 *               ocrText:
 *                 type: string
 *                 example: 'CS301: Process Synchronization. A Semaphore S is an integer variable accessed solely through atomic wait(S) and signal(S)...'
 *               keywords:
 *                 type: array
 *                 items: { type: string }
 *                 example: ['semaphore', 'mutex', 'critical section']
 *               bbox: { type: string, example: '[124, 88, 310,  142]' }
 *               confidence: { type: number, example: 99.4 }
 *               capturedAt: { type: string, format: date-time }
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
 *                   $ref: '#/components/schemas/Slide'
 *       400:
 *         description: Dữ liệu không hợp lệ hoặc môn học không tồn tại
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
 */
router.post(
  '/slides',
  requireApiKey,
  validate(createSlideSchema, 'body'),
  asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await createSlide(req.body) });
  }),
);

/**
 * @swagger
 * /api/slides/{id}:
 *   get:
 *     tags: [Slides]
 *     summary: Chi tiết một ảnh bài giảng
 *     description: Payload cho màn hình Viewer — ảnh gốc, văn bản OCR, bbox từ khoá và độ tin cậy.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Thông tin slide
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Slide'
 *       404:
 *         description: Không tìm thấy slide
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/slides/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await getSlideById(req.params.id) });
  }),
);

/**
 * @swagger
 * /api/slides/{id}:
 *   put:
 *     tags: [Slides]
 *     summary: Cập nhật ảnh bài giảng
 *     description: Dùng để gán lại môn học, sửa văn bản OCR thủ công hoặc cập nhật bbox.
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
 *               subjectId: { type: string, nullable: true }
 *               title: { type: string }
 *               lecture: { type: string }
 *               imageUrl: { type: string }
 *               ocrText: { type: string }
 *               keywords: { type: array, items: { type: string } }
 *               bbox: { type: string }
 *               confidence: { type: number }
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
 *                   $ref: '#/components/schemas/Slide'
 *       400:
 *         description: Dữ liệu không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Không tìm thấy slide
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  '/slides/:id',
  requireApiKey,
  validate(idParamSchema, 'params'),
  validate(updateSlideSchema, 'body'),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await updateSlide(req.params.id, req.body) });
  }),
);

/**
 * @swagger
 * /api/slides/{id}:
 *   delete:
 *     tags: [Slides]
 *     summary: Xoá ảnh bài giảng
 *     description: >
 *       Xoá vĩnh viễn một slide khỏi thư viện. Endpoint này **không cascade** — chỉ xoá đúng
 *       một bản ghi slide, không ảnh hưởng tới môn học hay các slide khác.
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
 *                     message: { type: string, example: 'Đã xoá slide' }
 *       404:
 *         description: Không tìm thấy slide
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  '/slides/:id',
  requireApiKey,
  validate(idParamSchema, 'params'),
  asyncHandler(async (req, res) => {
    await deleteSlide(req.params.id);
    res.json({ success: true, data: { message: 'Đã xoá slide' } });
  }),
);

export default router;
