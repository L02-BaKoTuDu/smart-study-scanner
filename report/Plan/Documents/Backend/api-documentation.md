# 05 — API Documentation (Swagger / OpenAPI 3.0)

> *Trang này là bản tài liệu API được commit vào repo (Git-tracked), dùng để tham chiếu offline và để review.
> **Không sửa `wiki/05-API-Documentation.md`** theo yêu cầu — nếu cần đồng bộ lên GitHub Wiki thì copy nội dung từ file này.*
>
> 📖 **Muốn kiểm thử API?** Xem [`06-api-testing-guide.md`](./06-api-testing-guide.md) — hướng dẫn từng bước
> test toàn bộ 16 operation, kèm negative test, script tự động và checklist nghiệm thu.

---

## 1. Tổng quan

Backend của **Smart Study Scanner** được xây dựng bằng **Express.js + TypeScript + MongoDB Atlas**, với tài liệu API sinh tự động theo chuẩn **OpenAPI 3.0** thông qua `swagger-jsdoc` (chú thích `@swagger` ngay trong file route) và hiển thị bằng **Swagger UI**.

| Mục | Địa chỉ |
| --- | -------- |
| **Swagger UI (giao diện tương tác)** | `https://smart-study-scanner.onrender.com/api-docs` |
| **Raw OpenAPI JSON** | `https://smart-study-scanner.onrender.com/api-docs.json` |
| **Health check** | `https://smart-study-scanner.onrender.com/api/health` |

> Bản spec được sinh động từ source code → **tài liệu luôn khớp với hành vi thật** của API. Có test contract (`tests/integration/swagger.contract.test.ts`) kiểm tra điều này mỗi lần CI chạy.

### Công nghệ tài liệu

| Thành phần | Phiên bản | Vai trò |
| ---------- | --------- | ------- |
| `swagger-jsdoc` | 6.3 | Đọc chú thích `@swagger` trong `src/routes/*.ts` → sinh OpenAPI spec |
| `swagger-ui-express` | 5.0 | Phục vụ giao diện Swagger UI tại `/api-docs` |
| `zod` | 4.6 | Validate request → schema `400` khớp với mô tả trong spec |

---

## 2. Quy ước chung

### 2.1. Envelope response

Mọi response đều bọc trong envelope, giúp client (mobile app) xử lý thống nhất:

```jsonc
// Thành công
{
  "success": true,
  "data": { /* ... */ }
}

// Lỗi
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy slide với id \"xxx\"",
    "details": null
  }
}
```

### 2.2. Mã lỗi HTTP

| Code | Ý nghĩa | Khi nào xảy ra |
| ---- | ------- | -------------- |
| `200` | Thành công | GET / PUT / DELETE thành công |
| `201` | Đã tạo | POST tạo mới bản ghi |
| `400` | Dữ liệu không hợp lệ | Zod validation fail (chi tiết field trong `error.details`) |
| `401` | Thiếu / sai API key | Endpoint ghi mà không có header `x-api-key` hợp lệ |
| `404` | Không tìm thấy | Resource không tồn tại, hoặc route không khớp |
| `409` | Xung đột | Trùng unique key (ví dụ tạo môn học trùng `name`) |
| `500` | Lỗi máy chủ | Lỗi ngoài dự kiến (đã được bọc bởi error handler) |

### 2.3. Xác thực

- Endpoint **`GET`** là công khai — không cần key.
- Endpoint **`POST` / `PUT` / `DELETE`** được bảo vệ bằng header `x-api-key` **khi** biến môi trường `API_KEY` được cấu hình trên server.
  - Nếu `API_KEY` chưa được set (môi trường local), các endpoint ghi sẽ mở — tiện cho dev, nhưng **phải set `API_KEY` khi deploy production**.
- Trong Swagger UI: bấm **Authorize** → nhập API key → key sẽ được giữ (`persistAuthorization`) cho các request sau.

### 2.4. Payload

- Body tối đa `2mb` (`express.json({ limit: '2mb' })`).
- `limit` của `/api/slides` và `/api/search` nằm trong khoảng `1..100` (mặc định `20`).

---

## 3. Danh sách endpoint

### Tổng quan nhanh

| # | Method | Path | Tag | Auth | Mô tả |
| - | ------ | ---- | --- | ---- | ----- |
| 1 | `GET` | `/api/health` | Health | — | Kiểm tra trạng thái dịch vụ + kết nối DB |
| 2 | `GET` | `/api/subjects` | Subjects | — | Danh sách môn học |
| 3 | `POST` | `/api/subjects` | Subjects | 🔑 | Tạo môn học mới |
| 4 | `GET` | `/api/subjects/{id}` | Subjects | — | Chi tiết một môn học |
| 5 | `PUT` | `/api/subjects/{id}` | Subjects | 🔑 | Cập nhật môn học |
| 6 | `DELETE` | `/api/subjects/{id}` | Subjects | 🔑 | Xoá môn học (cascade slide + keyword) |
| 7 | `GET` | `/api/slides` | Slides | — | Danh sách ảnh bài giảng đã OCR |
| 8 | `POST` | `/api/slides` | Slides | 🔑 | Lưu ảnh bài giảng đã OCR |
| 9 | `GET` | `/api/slides/{id}` | Slides | — | Chi tiết một ảnh bài giảng |
| 10 | `PUT` | `/api/slides/{id}` | Slides | 🔑 | Cập nhật ảnh bài giảng |
| 11 | `DELETE` | `/api/slides/{id}` | Slides | 🔑 | Xoá ảnh bài giảng |
| 12 | `GET` | `/api/search` | Search | — | Tìm kiếm toàn văn trong nội dung OCR |
| 13 | `GET` | `/api/subjects/{id}/keywords` | Keywords | — | Keyword rule của một môn học |
| 14 | `POST` | `/api/subjects/{id}/keywords` | Keywords | 🔑 | Thêm keyword rule |
| 15 | `DELETE` | `/api/keywords/{id}` | Keywords | 🔑 | Xoá keyword rule |
| 16 | `GET` | `/api/stats` | Stats | — | Thống kê thư viện dữ liệu |

🔑 = yêu cầu header `x-api-key`.

---

## 4. Chi tiết endpoint

### 4.1. Health

#### `GET /api/health`

Kiểm tra backend còn sống và kết nối MongoDB còn hợp lệ hay không. Đây cũng là **Health Check Path** cấu hình trên Render.

**Response `200`**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "db": "connected",
    "uptime": 128.4,
    "version": "1.0.0",
    "environment": "production",
    "timestamp": "2026-11-03T10:00:00.000Z"
  }
}
```

---

### 4.2. Subjects — quản lý môn học

Môn học là **nhóm phân loại** ảnh bài giảng, tương ứng với lưới thẻ trong màn hình "Knowledge Hub" của prototype.

#### `GET /api/subjects`

Trả về toàn bộ môn học kèm `slideCount` và `keywordCount`.

```json
{
  "success": true,
  "data": [
    {
      "id": "652f1c2a9b1e4c0012a3b4c5",
      "name": "Operating Systems",
      "code": "OS",
      "color": "#1A56DB",
      "description": "CS301 — Hệ điều hành",
      "slideCount": 18,
      "keywordCount": 6,
      "createdAt": "2026-10-05T08:00:00.000Z"
    }
  ]
}
```

#### `POST /api/subjects` 🔑

**Request body**

| Field | Type | Required | Ràng buộc |
| ----- | ---- | -------- | --------- |
| `name` | string | ✅ | 2–120 ký tự, duy nhất |
| `code` | string | ✅ | 1–20 ký tự |
| `color` | string | ❌ | Hex `#RRGGBB` |
| `description` | string | ❌ | ≤ 500 ký tự |

```bash
curl -X POST https://<your-domain>/api/subjects \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{"name":"Operating Systems","code":"OS","color":"#1A56DB","description":"CS301 — Hệ điều hành"}'
```

Trả `201` với object môn học vừa tạo. Trùng `name` → `409`.

#### `GET /api/subjects/{id}`

Trả chi tiết một môn học. `{id}` là MongoDB ObjectId 24 ký tự hex.

#### `PUT /api/subjects/{id}` 🔑

Cập nhật một phần (partial update) — chỉ gửi field muốn đổi. Trả `200` với môn học sau khi cập nhật.

#### `DELETE /api/subjects/{id}` 🔑

Xoá môn học và **cascade** xoá toàn bộ slide + keyword rule thuộc môn đó.

```json
{ "success": true, "data": { "message": "Đã xoá môn học" } }
```

---

### 4.3. Slides — ảnh bài giảng đã OCR

Slide là **metadata của một ảnh chụp bài giảng** đã qua OCR on-device (Google ML Kit) ở phía mobile, rồi đẩy lên backend.

#### `GET /api/slides`

**Query parameters**

| Param | Type | Mô tả |
| ----- | ---- | ----- |
| `subject` | string | Lọc theo **ObjectId**, **tên môn học** hoặc **mã môn** (ví dụ `OS`) |
| `limit` | integer | Số bản ghi tối đa (1–100, mặc định 20) |
| `skip` | integer | Bỏ qua N bản ghi đầu (phân trang) |

```bash
curl "https://<your-domain>/api/slides?subject=OS&limit=10"
```

**Response `200`**

```json
{
  "success": true,
  "data": [
    {
      "id": "652f1c2a9b1e4c0012a3b4c6",
      "subjectId": "652f1c2a9b1e4c0012a3b4c5",
      "subject": {
        "id": "652f1c2a9b1e4c0012a3b4c5",
        "name": "Operating Systems",
        "code": "OS",
        "color": "#1A56DB"
      },
      "title": "Process Synchronization & Mutex",
      "lecture": "Lecture 08: Critical Sections & Binary Semaphores",
      "imageUrl": "https://cdn.smart-studyscanner.app/slides/os-01.jpg",
      "ocrText": "CS301: Process Synchronization. Race condition occurs when multiple threads access shared memory concurrently...",
      "keywords": ["semaphore", "mutex", "critical section"],
      "bbox": "[124, 88, 310, 142]",
      "confidence": 99.4,
      "capturedAt": "2026-10-28T09:15:00.000Z"
    }
  ]
}
```

#### `POST /api/slides` 🔑

Lưu một ảnh bài giảng đã OCR.

| Field | Type | Required | Ghi chú |
| ----- | ---- | -------- | ------- |
| `title` | string | ✅ | Tên slide |
| `subjectId` | string | ❌ | ObjectId môn học (có thể để null, sẽ auto-classify) |
| `lecture` | string | ❌ | Nhãn buổi học |
| `imageUrl` | string | ❌ | URL ảnh trên CDN |
| `ocrText` | string | ❌ | Toàn bộ text OCR |
| `keywords` | string[] | ❌ | Từ khoá trích từ slide |
| `bbox` | string | ❌ | Toạ độ vùng chữ, dạng `"[124, 88, 310, 142]"` |
| `confidence` | number | ❌ | Độ tin cậy OCR (0–100) |
| `capturedAt` | string | ❌ | ISO date-time |

Trả `201` với slide vừa tạo.

#### `GET /api/slides/{id}` · `PUT /api/slides/{id}` 🔑 · `DELETE /api/slides/{id}` 🔑

CRUD cơ bản cho một slide. `PUT` nhận body partial-update giống `POST`.

---

### 4.4. Search — tìm kiếm toàn văn

#### `GET /api/search`

Tìm kiếm **không phân biệt hoa/thường** trên `title`, `ocrText` và `keywords`.
Nhiều từ khoá được xử lý theo logic **AND** (slide phải chứa *tất cả* các từ).
Tìm kiếm **không phân biệt dấu tiếng Việt** (`semaphore` vẫn khớp `semaphore`/`semafor`).

**Query parameters**

| Param | Type | Mô tả |
| ----- | ---- | ----- |
| `q` | string | Từ khoá cần tìm (≤ 200 ký tự) |
| `subject` | string | Lọc theo tên hoặc mã môn học |
| `limit` | integer | Số kết quả tối đa (1–100, mặc định 20) |

**Response `200`**

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "652f1c2a9b1e4c0012a3b4c6",
        "subject": {
          "id": "652f1c2a9b1e4c0012a3b4c5",
          "name": "Operating Systems",
          "code": "OS"
        },
        "title": "Process Synchronization & Mutex",
        "snippet": "…Binary Semaphore is used to control access to a semaphore…",
        "matchedKeyword": "semaphore",
        "keywords": ["semaphore", "mutex"],
        "bbox": "[124, 88, 310, 142]",
        "confidence": 99.4
      }
    ],
    "meta": { "total": 3, "tookMs": 3.4, "query": "semaphore", "subject": "OS" }
  }
}
```

> `snippet` là đoạn văn bản chứa từ khoá (có dấu `…` nếu bị cắt) — dùng để highlight đúng vùng chữ trên ảnh ở màn hình Viewer.

---

### 4.5. Keywords — quy tắc tự động phân loại

Keyword rule là danh sách từ khoá đặc trưng của từng môn học, dùng cho **auto-classification**: slide mới chụp sẽ được gán tự động vào môn học phù hợp nhất dựa trên các từ khoá này.

#### `GET /api/subjects/{id}/keywords`

```json
{
  "success": true,
  "data": [
    {
      "id": "652f1c2a9b1e4c0012a3b4d0",
      "subjectId": "652f1c2a9b1e4c0012a3b4c5",
      "subjectName": "Operating Systems",
      "term": "semaphore",
      "enabled": true,
      "createdAt": "2026-10-05T08:00:00.000Z"
    }
  ]
}
```

#### `POST /api/subjects/{id}/keywords` 🔑

**Request body**

| Field | Type | Required | Ràng buộc |
| ----- | ---- | -------- | --------- |
| `term` | string | ✅ | 1–60 ký tự, duy nhất trong môn |
| `enabled` | boolean | ❌ | Mặc định `true` |

Trả `201`. Trùng `term` trong cùng môn → `409`.

#### `DELETE /api/keywords/{id}` 🔑

Xoá một keyword rule. Trả `200` kèm message.

---

### 4.6. Stats — thống kê thư viện

#### `GET /api/stats`

```json
{
  "success": true,
  "data": {
    "totalSlides": 42,
    "totalSubjects": 4,
    "totalKeywords": 15,
    "indexSizeKB": 42.8,
    "bySubject": [
      { "name": "Operating Systems", "code": "OS", "count": 18, "color": "#1A56DB" }
    ]
  }
}
```

---

## 5. Schema dùng chung

Định nghĩa trong `src/swagger/options.ts` → `components.schemas`, có thể xem trực tiếp ở mục **Schemas** trên Swagger UI.

| Schema | Mô tả |
| ------ | ----- |
| `Subject` | Môn học: `id`, `name`, `code`, `color`, `description`, `slideCount`, `keywordCount`, `createdAt` |
| `Slide` | Ảnh bài giảng: `id`, `subjectId`, `subject` (populate), `title`, `lecture`, `imageUrl`, `ocrText`, `keywords`, `bbox`, `confidence`, `capturedAt` |
| `Keyword` | Keyword rule: `id`, `subjectId`, `subjectName`, `term`, `enabled`, `createdAt` |
| `SearchHit` | Kết quả tìm kiếm: `id`, `subject`, `title`, `snippet`, `matchedKeyword`, `keywords`, `bbox`, `confidence` |
| `Stats` | Thống kê: `totalSlides`, `totalSubjects`, `totalKeywords`, `indexSizeKB`, `bySubject` |
| `Error` | Envelope lỗi: `success`, `error.{code,message,details}` |

**Security scheme**

| Name | Type | In | Header |
| ---- | ---- | -- | ------ |
| `ApiKeyAuth` | `apiKey` | `header` | `x-api-key` |

---

## 6. Cách chạy local

```bash
cd backend
npm install
cp .env.example .env        # điền MONGODB_URI của bạn
npm run dev                 # http://localhost:3000/api-docs
```

Các lệnh khác:

```bash
npm run typecheck            # tsc --noEmit
npm test                     # jest --coverage
npm run seed                 # nạp dữ liệu mẫu (4 môn, 5 slide, 22 keyword)
```

### Biến môi trường

| Biến | Bắt buộc | Mặc định | Mô tả |
| ---- | --------- | --------- | ----- |
| `NODE_ENV` | ❌ | `development` | `development` \| `production` \| `test` |
| `PORT` | ❌ | `3000` | Cổng HTTP |
| `MONGODB_URI` | ✅ | — | Connection string MongoDB Atlas |
| `API_KEY` | ❌ | *(trống)* | Bật xác thực cho endpoint ghi khi có giá trị |
| `CORS_ORIGIN` | ❌ | `*` | Danh sách origin được phép, ngăn cách bằng `,` |
| `LOG_LEVEL` | ❌ | `info` | `debug` \| `info` \| `warn` \| `error` \| `silent` |
| `SERVER_URL` | ❌ | — | URL production, dùng cho `servers` trong Swagger UI |

---

## 7. Kiểm thử & CI

| Bộ test | Phạm vi |
| ------- | ------ |
| `tests/unit/text.test.ts` | Chuẩn hoá tiếng Việt, snippet builder, escape regex |
| `tests/integration/api.test.ts` | CRUD subject/slide/keyword, search, stats, health, phân quyền API key |
| `tests/integration/swagger.contract.test.ts` | **Contract test**: đảm bảo spec khớp hành vi thật |

CI (`.github/workflows/backend.yml`) chạy: `npm ci --include=dev` → `typecheck` → `build` → `test --coverage` → upload artifact → trigger deploy Render (auto deploy) → cron ping giữ server không bị cold-start.

> **Lưu ý khi deploy lên Render — build phải cài `devDependencies`:**
>
> Render đặt `NODE_ENV=production` → `npm ci` mặc định **bỏ qua `devDependencies`** → không có `typescript` và `@types/*`
> → `tsc` fail với hàng loạt lỗi **giả** (không phải lỗi logic):
>
> ```
> error TS7016: Could not find a declaration file for module 'express'   (và cors/morgan/swagger-*)
> error TS2591: Cannot find name 'process' / 'path'
> error TS2584: Cannot find name 'console'
> error TS2304: Cannot find name 'setTimeout'
> error TS2339: Property 'captureStackTrace' does not exist on type 'ErrorConstructor'
> error TS2740: Type '{ serverSelectionTimeoutMS; maxPoolSize }' is missing properties from 'ConnectOptions'
> ```
>
> Dự án này dùng **3 lớp bảo vệ** nên build thành công với **mọi** build command
> (`npm ci`, `npm ci ; npm run build`, `npm ci --omit=dev && npm run build`, …):
>
> | Lớp | Cách | Tác dụng |
> | --- | --- | --- |
> | 1 | `backend/.npmrc` có `include=dev` | `devDependencies` luôn được cài kể cả khi `NODE_ENV=production` |
> | 2 | `typescript` + `@types/*` nằng trong **`dependencies`** | Kể cả `npm ci --omit=dev` vẫn có `tsc` và type |
> | 3 | `buildCommand: npm ci --include=dev && npm run build` | Tường minh trong `render.yaml` |
>
> Ngoài ra `tsconfig.json` dùng `module: node16` (tương thích cả TS 5.x và 7.x, vẫn xuất CommonJS) và
> `backend/.node-version` = **22** để Render + GitHub Actions luôn build trên cùng một phiên bản Node LTS.

---

## 8. Ghi chú bảo mật

- **Không bao giờ commit `.env`** — file đã nằm trong `.gitignore`; chỉ commit `.env.example`.
- Connection string Atlas chứa username/password — dùng **biến môi trường** trên Render (`MONGODB_URI`), không hard-code trong source.
- Nên bật **IP Access List** trên Atlas (Render có outbound IP động → dùng `0.0.0.0/0` nếu bắt buộc, kèm mật khẩu mạnh).
- Đặt `API_KEY` khá dài và ngẫu nhiên trên production.
- Endpoint `DELETE /api/subjects/{id}` **cascade** — cân nhắc chỉ dùng trong môi trường demo.

---

## 9. Liên kết

- Mã nguồn route: `backend/src/routes/`
- Định nghĩa schema + server: `backend/src/swagger/options.ts`
- Hạ tầng deploy: `backend/render.yaml`
- Tài liệu kỹ thuật khác: [`docs/README.md`](./README.md)
