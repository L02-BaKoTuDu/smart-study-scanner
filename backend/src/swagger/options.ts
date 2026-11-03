import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env';

/**
 * Định nghĩa OpenAPI 3.0 cho Smart Study Scanner API.
 *
 * - `servers` tự động trỏ về domain production khi biến môi trường SERVER_URL được set
 *   (Render set biến này sau khi deploy) → Swagger UI hiển thị đúng server thật.
 * - `apis` là glob pattern cho các file route có chú thích `@swagger`.
 */
const productionUrl = env.SERVER_URL || 'https://smart-study-scanner.onrender.com';

export const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Study Scanner API',
      version: '1.0.0',
      description: [
        'REST API cho **Smart Study Scanner** — ứng dụng di động biến ảnh chụp bài giảng',
        '(slide, bảng trắng) thành **Searchable Notes** có thể tra cứu bằng từ khoá.',
        '',
        '### Phạm vi API',
        '- **Health** — kiểm tra trạng thái dịch vụ (public, dùng để "Try it out").',
        '- **Subjects** — quản lý môn học, dùng làm nhóm phân loại ảnh bài giảng.',
        '- **Slides** — lưu metadata ảnh bài giảng đã OCR (title, ocrText, keywords, bbox, confidence).',
        '- **Search** — tìm kiếm toàn văn trên nội dung OCR, trả về snippet highlight.',
        '- **Keywords** — keyword rule theo môn học (auto-classification engine).',
        '- **Stats** — thống kê thư viện: số slide, số môn, dung lượng index.',
        '',
        '### Quy ước',
        '- Mọi response dùng envelope `{ success, data }` hoặc `{ success, error }`.',
        '- Các endpoint `GET` là công khai. Endpoint ghi (`POST`/`PUT`/`DELETE`) được bảo vệ',
        '  bằng header `x-api-key` **khi** biến môi trường `API_KEY` được cấu hình trên server.',
        '- Dữ liệu đầu vào được validate bằng Zod; lỗi trả về `400` kèm chi tiết field.',
      ].join('\n'),
      contact: {
        name: 'L02_BaKoTuDu — CO3043 HK261',
        url: 'https://github.com/L02-BaKoTuDu/smart-study-scanner',
      },
      license: { name: 'MIT' },
    },
    servers: [
      {
        url: productionUrl,
        description: 'Production server (Render)',
      },
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Local development',
      },
    ],
    tags: [
      { name: 'Health', description: 'Kiểm tra trạng thái dịch vụ' },
      { name: 'Subjects', description: 'Quản lý môn học' },
      { name: 'Slides', description: 'Quản lý ảnh bài giảng đã OCR' },
      { name: 'Search', description: 'Tìm kiếm toàn văn trên nội dung OCR' },
      { name: 'Keywords', description: 'Keyword rule cho auto-classification' },
      { name: 'Stats', description: 'Thống kê thư viện dữ liệu' },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API key cho endpoint ghi (POST/PUT/DELETE). Bỏ trống ở local nếu API_KEY chưa được set.',
        },
      },
      schemas: {
        Subject: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '652f1c2a9b1e4c0012a3b4c5' },
            name: { type: 'string', example: 'Operating Systems' },
            code: { type: 'string', example: 'OS' },
            color: { type: 'string', example: '#1A56DB' },
            description: { type: 'string', example: 'CS301 — Hệ điều hành' },
            slideCount: { type: 'integer', example: 18 },
            keywordCount: { type: 'integer', example: 6 },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Slide: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '652f1c2a9b1e4c0012a3b4c6' },
            subjectId: { type: 'string', nullable: true },
            subject: {
              type: 'object',
              nullable: true,
              properties: {
                id: { type: 'string' },
                name: { type: 'string', example: 'Operating Systems' },
                code: { type: 'string', example: 'OS' },
                color: { type: 'string', example: '#1A56DB' },
              },
            },
            title: { type: 'string', example: 'Process Synchronization & Mutex' },
            lecture: { type: 'string', example: 'Lecture 08: Critical Sections & Binary Semaphores' },
            imageUrl: { type: 'string', example: 'https://cdn.smart-studyscanner.app/slides/os-01.jpg' },
            ocrText: {
              type: 'string',
              example:
                'CS301: Process Synchronization. Race condition occurs when multiple threads access shared memory concurrently...',
            },
            keywords: {
              type: 'array',
              items: { type: 'string' },
              example: ['semaphore', 'mutex', 'critical section'],
            },
            bbox: { type: 'string', example: '[124, 88, 310, 142]' },
            confidence: { type: 'number', example: 99.4 },
            capturedAt: { type: 'string', format: 'date-time' },
          },
        },
        Keyword: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            subjectId: { type: 'string' },
            subjectName: { type: 'string', example: 'Operating Systems' },
            term: { type: 'string', example: 'semaphore' },
            enabled: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SearchHit: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            subject: { type: 'object', nullable: true },
            title: { type: 'string' },
            snippet: { type: 'string', description: 'Đoạn văn bản OCR chứa từ khoá, có dấu … nếu bị cắt.' },
            matchedKeyword: { type: 'string', example: 'semaphore' },
            keywords: { type: 'array', items: { type: 'string' } },
            bbox: { type: 'string', example: '[124, 88, 310, 142]' },
            confidence: { type: 'number' },
          },
        },
        Stats: {
          type: 'object',
          properties: {
            totalSlides: { type: 'integer', example: 42 },
            totalSubjects: { type: 'integer', example: 4 },
            totalKeywords: { type: 'integer', example: 15 },
            indexSizeKB: { type: 'number', example: 42.8 },
            bySubject: { type: 'array', items: { type: 'object' } },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string', example: 'NOT_FOUND' },
                message: { type: 'string', example: 'Không tìm thấy slide với id "xxx"' },
                details: { type: 'object', nullable: true },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};
