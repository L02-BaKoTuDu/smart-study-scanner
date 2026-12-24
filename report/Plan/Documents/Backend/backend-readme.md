# backend/ — Express.js + MongoDB API (Smart Study Scanner)

Backend REST API của **Smart Study Scanner**, xây dựng bằng **Express.js + TypeScript + MongoDB Atlas**, có **Swagger UI** tại `/api-docs`.

> Tài liệu API đầy đủ (OpenAPI 3.0): [`../docs/05-api-documentation.md`](../docs/05-api-documentation.md)

---

## 🚀 Quick start

```bash
cd backend
npm install
cp .env.example .env        # điền MONGODB_URI (và API_KEY nếu muốn khóa endpoint ghi)
npm run dev                 # http://localhost:3000
```

| URL | Mô tả |
| --- | ----- |
| `http://localhost:3000/api-docs` | **Swagger UI** — tài liệu tương tác, có nút "Try it out" |
| `http://localhost:3000/api-docs.json` | Raw OpenAPI 3.0 spec (import vào Postman / Insomnia / validator) |
| `http://localhost:3000/api/health` | Health check (kèm trạng thái kết nối MongoDB) |

Các lệnh khác:

```bash
npm run typecheck            # tsc --noEmit
npm test                     # jest --coverage (44 test)
npm run seed                 # nạp dữ liệu mẫu khớp prototype
npm run build && npm start   # build production rồi chạy
```

---

## 🛠 Tech Stack

| Layer | Tech |
| ----- | ---- |
| Runtime | Node.js 22 LTS |
| Framework | Express.js 4 |
| Language | TypeScript 5.9 (CommonJS → ES2022, `module: node16`) |
| Database | MongoDB Atlas (Free tier) |
| ODM | Mongoose 9 |
| Validation | Zod 4 |
| Docs | swagger-jsdoc 6 + swagger-ui-express 5 |
| Security | Helmet + CORS + API key (`x-api-key`) |
| Logging | Morgan + logger tuỳ biến |
| Testing | Jest 30 + Supertest + mongodb-memory-server |
| Deploy | Render (Web Service, `render.yaml`) + GitHub Actions |

---

## 📁 Cấu trúc

```
backend/
├── src/
│   ├── index.ts              ← Entry point + graceful shutdown
│   ├── app.ts                ← Express app, mount /api-docs + /api
│   ├── seed.ts               ← Script nạp dữ liệu mẫu
│   │
│   ├── config/
│   │   ├── env.ts            ← Parse & validate biến môi trường
│   │   ├── db.ts             ← Kết nối Mongoose
│   │   └── logger.ts
│   │
│   ├── models/               ← Mongoose schemas
│   │   ├── Subject.model.ts
│   │   ├── Slide.model.ts
│   │   └── Keyword.model.ts
│   │
│   ├── routes/               ← Express routes (kèm chú thích @swagger)
│   │   ├── health.routes.ts
│   │   ├── subjects.routes.ts
│   │   ├── slides.routes.ts
│   │   ├── search.routes.ts
│   │   ├── keywords.routes.ts
│   │   ├── stats.routes.ts
│   │   └── index.ts
│   │
│   ├── services/             ← Business logic
│   │   ├── subject.service.ts
│   │   ├── slide.service.ts
│   │   ├── search.service.ts
│   │   └── keyword.service.ts
│   │
│   ├── middlewares/
│   │   ├── validate.ts       ← Zod validation
│   │   ├── requireApiKey.ts
│   │   ├── notFound.ts
│   │   └── errorHandler.ts
│   │
│   ├── swagger/options.ts    ← OpenAPI root spec + schemas
│   └── utils/                ← ApiError, asyncHandler, text helpers
│
├── tests/
│   ├── unit/text.test.ts
│   ├── integration/api.test.ts
│   ├── integration/swagger.contract.test.ts
│   ├── setup.ts
│   └── globalSetup.ts
│
├── .env.example
├── .npmrc                   ← include=dev (bảo đảm npm ci cài devDependencies trên Render)
├── .node-version            ← 22 (Render + GitHub Actions cùng pin Node version)
├── render.yaml               ← IaC cho Render
├── tsconfig.json
├── jest.config.js
└── package.json
```

---

## 🔌 API Endpoints

Tổng cộng **16 operation / 9 path**. Xem chi tiết ở [`docs/05-api-documentation.md`](../docs/05-api-documentation.md).

### Health
- `GET /api/health` — Trạng thái dịch vụ + kết nối DB

### Subjects
- `GET /api/subjects` — Danh sách môn học
- `POST /api/subjects` 🔑 — Tạo môn học
- `GET /api/subjects/:id` — Chi tiết môn học
- `PUT /api/subjects/:id` 🔑 — Cập nhật môn học
- `DELETE /api/subjects/:id` 🔑 — Xoá môn học (cascade slide + keyword)

### Slides
- `GET /api/slides` — Danh sách slide (lọc `?subject=OS&limit=&skip=`)
- `POST /api/slides` 🔑 — Lưu slide đã OCR
- `GET /api/slides/:id` — Chi tiết slide
- `PUT /api/slides/:id` 🔑 — Cập nhật slide
- `DELETE /api/slides/:id` 🔑 — Xoá slide

### Search
- `GET /api/search?q=&subject=&limit=` — Tìm kiếm toàn văn trên OCR text

### Keywords
- `GET /api/subjects/:id/keywords` — Keyword rule của môn
- `POST /api/subjects/:id/keywords` 🔑 — Thêm keyword rule
- `DELETE /api/keywords/:id` 🔑 — Xoá keyword rule

### Stats
- `GET /api/stats` — Thống kê thư viện dữ liệu

🔑 = yêu cầu header `x-api-key` (chỉ bắt buộc khi `API_KEY` được set trên server).

---

## 🔐 Biến môi trường

Tạo `.env` (**KHÔNG commit** — đã nằm trong `.gitignore`):

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/smart-study-scanner
API_KEY=your-api-key
CORS_ORIGIN=*
LOG_LEVEL=info
SERVER_URL=https://smart-study-scanner.onrender.com
```

| Biến | Bắt buộc | Mô tả |
| ---- | --------- | ----- |
| `MONGODB_URI` | ✅ | Connection string MongoDB Atlas |
| `API_KEY` | ❌ | Bật auth cho endpoint ghi khi có giá trị |
| `CORS_ORIGIN` | ❌ | Danh sách origin cho phép, ngăn cách bằng `,` |
| `LOG_LEVEL` | ❌ | `debug` \| `info` \| `warn` \| `error` \| `silent` |
| `SERVER_URL` | ❌ | URL production hiển thị trong Swagger UI |

---

## 🧪 Testing

```bash
npm test
```

| Bộ test | Phạm vi |
| ------- | ------ |
| `tests/unit/text.test.ts` | Chuẩn hoá tiếng Việt, snippet builder, escape regex |
| `tests/integration/api.test.ts` | CRUD subject/slide/keyword, search, stats, health, phân quyền API key |
| `tests/integration/swagger.contract.test.ts` | Contract test: spec Swagger phải khớp hành vi thật |

> **Lưu ý kỹ thuật:**
>
> 1. MongoDB Driver v7 nạp adapter `os` bằng dynamic `import()`, bị Jest sandbox nuốt lỗi → client metadata rỗng → mongod từ chối handshake
>    (`Missing required sub-document 'driver'`). Vì vậy `tests/setup.ts` truyền tường minh `runtimeAdapters: { os }`.
> 2. `maxWorkers: 1` trong `jest.config.js` — `mongodb-memory-server` được chia sẻ cho mọi worker, `afterEach` xoá collection nên chạy song song sẽ xoá dữ liệu chéo.
> 3. `forceExit: true` — `mongodb-memory-server` giữ handle của tiến trình `mongod` con, Jest không tự thoát (hay gặp trên Windows).
> 4. `tests/globalSetup.ts` **cô lập môi trường test** (`API_KEY=''`, `NODE_ENV=test`, `MONGODB_URI` trỏ local).
>    Lý do: `src/config/env.ts` gọi `dotenv.config()` khi được import → nếu máy dev có `.env` với
>    `API_KEY=<khóa thật>` thì mọi endpoint ghi trả `401` → test fail **ở local nhưng vẫn xanh ở CI**
>    (CI không có `.env`). Set biến trong `globalSetup` là cách chắc chắn nhất vì `dotenv` không ghi đè
>    biến đã tồn tại.

---

## 🚀 Deploy lên Render

1. Push code lên GitHub.
2. Render Dashboard → **New → Web Service** → chọn repo → chọn **Docker/Node** theo `render.yaml`.
3. Thêm env vars: `MONGODB_URI`, `API_KEY`, `NODE_ENV=production`, `SERVER_URL`.
4. Health check path: `/api/health`.

Hoặc dùng **Blueprint**: Render tự đọc `backend/render.yaml` khi bấm "Apply".

CI/CD (`.github/workflows/backend.yml`) sẽ chạy typecheck + build + test, rồi trigger deploy và ping giữ server khỏi cold-start.

### ⚠️ Vì sao `buildCommand` phải cài `devDependencies`?

Render set `NODE_ENV=production` → `npm ci` mặc định **bỏ qua `devDependencies`** → không có `typescript` và `@types/*` →
`tsc` fail với hàng loạt lỗi **giả** (không phải lỗi logic code):

```
error TS7016: Could not find a declaration file for module 'express'   (và cors/morgan/swagger-*)
error TS2591: Cannot find name 'process' / 'path'
error TS2584: Cannot find name 'console'
error TS2304: Cannot find name 'setTimeout'
error TS2339: Property 'captureStackTrace' does not exist on type 'ErrorConstructor'
error TS2740: Type '{ serverSelectionTimeoutMS; maxPoolSize }' is missing properties from 'ConnectOptions'
```

> **Lưu ý:** Render có thể dùng build command **mặc định** (`npm ci ; npm run build`) thay vì giá trị trong
> `render.yaml` — nên không thể dựa vào Dashboard. Dự án này dùng **3 lớp bảo vệ**:
>
> | Lớp | Cách | Tác dụng |
> | --- | --- | --- |
> | 1 | `backend/.npmrc` có `include=dev` | `devDependencies` luôn được cài kể cả khi `NODE_ENV=production` |
> | 2 | `typescript` + `@types/*` nằm trong **`dependencies`** | Kể cả `npm ci --omit=dev` vẫn có `tsc` và type |
> | 3 | `buildCommand: npm ci --include=dev && npm run build` | Tường minh trong `render.yaml` |
>
> → Build thành công với **mọi** biến thể: `npm ci`, `npm ci ; npm run build`, `npm ci --omit=dev && npm run build`.

### ⚠️ Vì sao `tsconfig.json` dùng `module: node16`?

TypeScript 7 **đã bỏ** `moduleResolution: node10` (tức `node`/`node10`/`classic`). Config `node16`:
- Hoạt động trên **cả TypeScript 5.x và 7.x** (đã verify cả hai).
- Vẫn xuất **CommonJS** (vì `package.json` có `"type": "commonjs"`) → output JS y hệt config cũ.

### 📌 Node version

`backend/.node-version` = **22** (LTS) — Render và GitHub Actions đều đọc file này nên luôn build trên
cùng một phiên bản Node. `package.json` cũng khai báo `"engines": { "node": "22.x" }`.
`@types/node` được pin theo `^22` để khớp runtime.

---

## 📚 Tài liệu tham khảo

- [Tài liệu API đầy đủ](../docs/05-api-documentation.md)
- [Express.js Docs](https://expressjs.com/)
- [Mongoose Docs](https://mongoosejs.com/docs/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [OpenAPI Specification](https://spec.openapis.org/oas/v3.0.0)
- [Swagger UI](https://swagger.io/tools/swagger-ui/)
