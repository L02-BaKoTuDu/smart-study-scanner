# 06 — Hướng dẫn kiểm thử API (Swagger UI)

## 0. Thông tin nhanh


| Mục                        | Giá trị                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Base URL (production)**  | `https://smart-study-scanner.onrender.com`                                                                         |
| **Swagger UI (giao diện)** | `[https://smart-study-scanner.onrender.com/api-docs](https://smart-study-scanner.onrender.com/api-docs)`           |
| **Raw OpenAPI JSON**       | `[https://smart-study-scanner.onrender.com/api-docs.json](https://smart-study-scanner.onrender.com/api-docs.json)` |
| **Health check**           | `https://smart-study-scanner.onrender.com/api/health`                                                              |
| **Base URL (local)**       | `http://localhost:3000` (chạy `npm run dev` trong `backend/`)                                                      |
| **Version**                | `1.0.0`                                                                                                            |
| **Tổng operation**         | 16 (9 paths · 6 tags)                                                                                              |


> ⚠️ **Cold start:** Render free tier ngủ sau ~15' không có request. Lần mở đầu có thể mất
> **30–60 giây** → đừng hoảng nếu Swagger UI load chậm.

---



## 1. Chuẩn bị



### 1.1. Lấy API key (bắt buộc cho các endpoint ghi)

Trên Render, `API_KEY` được sinh tự động (`generateValue: true` trong `render.yaml`).

```
Render Dashboard → service "smart-study-scanner-api" → Environment → dòng API_KEY → Reveal
```

> 🔒 **Lưu ý:** API key là **bí mật**. Chỉ dùng để demo, **không chụp màn hình lộ key**,
> **không commit lên GitHub**, không gửi trong email/chat nhóm. Nếu lỡ lộ → đổi giá trị trong
> Render Dashboard → Save & Deploy.



### 1.2. Cách truyền API key


| Cách                   | Header                                                          | Ghi chú                            |
| ---------------------- | --------------------------------------------------------------- | ---------------------------------- |
| **Swagger UI**         | Bấm nút **Authorize** ở góc trên bên phải → dán key → Authorize | Cách khuyến nghị khi demo          |
| **curl**               | `-H "x-api-key: YOUR_KEY"`                                      | Header chuẩn                       |
| **curl (alt)**         | `-H "Authorization: Bearer YOUR_KEY"`                           | Backend cũng chấp nhận dạng Bearer |
| **Postman / Insomnia** | Header `x-api-key`                                              | Không cần dùng Bearer              |


> **Quy tắc bảo mật của API:**
>
> - Tất cả endpoint `GET` → **công khai**, không cần API key (để giáo viên test nhanh).
> - Tất cả endpoint `POST` **/** `PUT` **/** `DELETE` → **cần** API key **nếu** `API_KEY` đã được set.
> - Nếu `API_KEY` chưa được set (chạy local), các endpoint ghi **mở hoàn toàn** — thuận tiện cho dev.

---



## 2. Bắt đầu với Swagger UI

```
https://smart-study-scanner.onrender.com/api-docs
```

1. **Mở link** → Swagger UI hiển thị 6 tag: `Health`, `Subjects`, `Slides`, `Search`, `Keywords`, `Stats`.
2. **Bấm** `Authorize` (🔒 góc trên bên phải) → nhập API key → `Authorize` → `Close`.
  - Sau khi Authorize, các endpoint `POST/PUT/DELETE` hiện biểu tượng 🔓 (đã mở khoá).
  - `GET` vẫn dùng được dù không Authorize.
3. **Giải thích nhanh giao diện:**
  - `▾` — mở/đóng nhóm endpoint.
  - **Try it out** — bật chế độ nhập dữ liệu thật.
  - **Execute** — gửi request lên server.
  - **Responses** — kết quả trả về (status code + body).
4. **Mẹo hay:** bật `persistAuthorization` (đã cấu hình sẵn) → key được giữ khi F5, không phải nhập lại.

---



## 3. Bản đồ tổng quan 16 operation


| #   | Tag      | Method   | Path                          | Auth | Mục đích                          |
| --- | -------- | -------- | ----------------------------- | ---- | --------------------------------- |
| 1   | Health   | `GET`    | `/api/health`                 | 🌐   | Trạng thái service + DB           |
| 2   | Stats    | `GET`    | `/api/stats`                  | 🌐   | Thống kê thư viện                 |
| 3   | Subjects | `GET`    | `/api/subjects`               | 🌐   | Danh sách môn học                 |
| 4   | Subjects | `POST`   | `/api/subjects`               | 🔑   | Tạo môn học                       |
| 5   | Subjects | `GET`    | `/api/subjects/{id}`          | 🌐   | Chi tiết 1 môn học                |
| 6   | Subjects | `PUT`    | `/api/subjects/{id}`          | 🔑   | Cập nhật môn học                  |
| 7   | Subjects | `DELETE` | `/api/subjects/{id}`          | 🔑   | Xoá môn học (cascade)             |
| 8   | Slides   | `GET`    | `/api/slides`                 | 🌐   | Danh sách slide (+lọc/phân trang) |
| 9   | Slides   | `POST`   | `/api/slides`                 | 🔑   | Lưu slide đã OCR                  |
| 10  | Slides   | `GET`    | `/api/slides/{id}`            | 🌐   | Chi tiết 1 slide                  |
| 11  | Slides   | `PUT`    | `/api/slides/{id}`            | 🔑   | Cập nhật slide                    |
| 12  | Slides   | `DELETE` | `/api/slides/{id}`            | 🔑   | Xoá slide                         |
| 13  | Keywords | `GET`    | `/api/subjects/{id}/keywords` | 🌐   | Keyword rule của 1 môn            |
| 14  | Keywords | `POST`   | `/api/subjects/{id}/keywords` | 🔑   | Thêm keyword rule                 |
| 15  | Keywords | `DELETE` | `/api/keywords/{id}`          | 🔑   | Xoá keyword rule                  |
| 16  | Search   | `GET`    | `/api/search`                 | 🌐   | Tìm kiếm toàn văn OCR             |


🌐 = công khai · 🔑 = cần API key

---



## 4. Kịch bản test chi tiết

> **Quy ước:** `<BASE>` = `https://smart-study-scanner.onrender.com`
> `<KEY>` = API key lấy ở mục 1.1.



### 4.1. 🟢 Health — kiểm tra service sống

**TC-1.1 ·** `GET /api/health`

```bash
curl "$BASE/api/health"
```

**Kỳ vọng —** `200 OK`**:**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "db": "connected",
    "uptime": 35.7,
    "version": "1.0.0",
    "environment": "production",
    "timestamp": "2026-11-03T16:19:11.279Z"
  }
}
```


| Kiểm tra      | Kết quả mong đợi | Ý nghĩa                                        |
| ------------- | ---------------- | ---------------------------------------------- |
| `status`      | `"ok"`           | Service đang chạy                              |
| `db`          | `"connected"`    | MongoDB Atlas đã kết nối                       |
| `environment` | `"production"`   | Đúng cấu hình Render                           |
| `uptime`      | số > 0           | Container đã sống                              |
| HTTP code     | `200`            | Health check path của Render dùng endpoint này |


> 💡 Đây là endpoint nhanh nhất để chứng minh "API đang hoạt động" — nên bắt đầu demo ở đây.

---



### 4.2. 🟢 Stats — thống kê thư viện

**TC-2.1 ·** `GET /api/stats`

```bash
curl "$BASE/api/stats"
```

**Kỳ vọng —** `200 OK`**:**

```json
{
  "success": true,
  "data": {
    "totalSlides": 5,
    "totalSubjects": 4,
    "totalKeywords": 22,
    "indexSizeKB": 3.3,
    "bySubject": [
      { "subject": "Operating Systems", "code": "OS", "count": 2 },
      { "subject": "Database Systems", "code": "DBMS", "count": 2 },
      { "subject": "Computer Networks", "code": "NET", "count": 1 }
    ]
  }
}
```


| Kiểm tra        | Kỳ vọng                             |
| --------------- | ----------------------------------- |
| `totalSubjects` | `4` (OS, DBMS, NET, ALGO)           |
| `totalSlides`   | `5`                                 |
| `totalKeywords` | `22`                                |
| `indexSizeKB`   | số thực > 0                         |
| `bySubject`     | mảng, sắp xếp giảm dần theo `count` |


> 💡 Con số này khớp với badge *"42 indexed"* / *"42.8 KB local index"* trong prototype `index.html`
> — đây là dữ liệu thật từ Atlas, không phải số giả.

---



### 4.3. 🟡 Subjects — CRUD môn học



#### TC-3.1 · `GET /api/subjects` — danh sách

```bash
curl "$BASE/api/subjects"
```

**Kỳ vọng —** `200 OK`**:** mảng 4 môn, **sắp xếp theo** `name` **tăng dần**:


| #   | `name`            | `code` | `color`   | `slideCount` | `keywordCount` |
| --- | ----------------- | ------ | --------- | ------------ | -------------- |
| 1   | Algorithms & DS   | `ALGO` | `#8B5CF6` | 0            | 4              |
| 2   | Computer Networks | `NET`  | `#14B8A6` | 1            | 6              |
| 3   | Database Systems  | `DBMS` | `#0EA5E9` | 2            | 6              |
| 4   | Operating Systems | `OS`   | `#1A56DB` | 2            | 6              |


**Mỗi object có:** `id`, `name`, `code`, `color`, `description`, `slideCount`, `keywordCount`, `createdAt`.

> 📌 **GHI LẠI** `id` **của "Operating Systems"** (ví dụ `6ae9a44465b4355b7cf1da6f`) — dùng cho các test sau.



#### TC-3.2 · `POST /api/subjects` — tạo môn học (🔑)

```bash
curl -X POST "$BASE/api/subjects" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $KEY" \
  -d '{"name":"Distributed Systems","code":"DS","color":"#EF4444","description":"CS305 — Hệ phân tán"}'
```

**Kỳ vọng —** `201 Created`**:**

```json
{
  "success": true,
  "data": {
    "id": "<id-mới>",
    "name": "Distributed Systems",
    "code": "DS",
    "color": "#EF4444",
    "description": "CS305 — Hệ phân tán",
    "slideCount": 0,
    "keywordCount": 0,
    "createdAt": "..."
  }
}
```


| Kiểm tra                    | Kỳ vọng                                      |
| --------------------------- | -------------------------------------------- |
| HTTP code                   | `201` (không phải `200`)                     |
| `code`                      | **tự động UPPERCASE** — gửi `ds` → nhận `DS` |
| `color`                     | mặc định `#1A56DB` nếu không truyền          |
| `slideCount`/`keywordCount` | `0`                                          |


> 📌 **GHI LẠI** `id` **mới** → dùng cho TC-3.3, 3.4, 3.5 và test Keywords.



#### TC-3.3 · `POST /api/subjects` — trùng tên → `409`

Gửi lại đúng payload TC-3.2 (cùng `name`).

**Kỳ vọng —** `409 Conflict`**:**

```json
{ "success": false, "error": { "code": "CONFLICT", "message": "Môn học \"Distributed Systems\" đã tồn tại" } }
```

> Kiểm tra trùng dựa trên `name`, không phải `code`.



#### TC-3.4 · `PUT /api/subjects/{id}` — cập nhật (🔑)

```bash
curl -X PUT "$BASE/api/subjects/<ID_DS>" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $KEY" \
  -d '{"description":"CS305 — Hệ phân tán & đồng thuận","color":"#F59E0B"}'
```

**Kỳ vọng —** `200 OK`**:** object đã cập nhật; trường **không gửi** giữ nguyên; `code` vẫn `DS`.

> 💡 `PUT` dùng **partial update** — chỉ cần gửi field muốn đổi.



#### TC-3.5 · `GET /api/subjects/{id}` — chi tiết

```bash
curl "$BASE/api/subjects/<ID_DS>"
```

**Kỳ vọng —** `200 OK`**:** đúng object vừa update, kèm `slideCount` + `keywordCount` tính lại.

#### TC-3.6 · `DELETE /api/subjects/{id}` — xoá (🔑)

```bash
curl -X DELETE "$BASE/api/subjects/<ID_DS>" \
  -H "x-api-key: $KEY"
```

**Kỳ vọng —** `200 OK`**:**

```json
{ "success": true, "data": { "message": "Đã xoá môn học" } }
```

> ⚠️ **Cascade:** xoá môn học sẽ xoá **luôn** toàn bộ slide + keyword rule thuộc môn đó.
> **Không xoá nhầm các môn seed sẵn** (OS / DBMS / NET / ALGO) — chỉ xoá môn test do bạn tạo.

**Xác nhận đã xoá:**

```bash
curl "$BASE/api/subjects/<ID_DS>"   # → 404 NOT_FOUND
```

---



### 4.4. 🟡 Slides — CRUD ảnh bài giảng đã OCR



#### TC-4.1 · `GET /api/slides` — danh sách

```bash
curl "$BASE/api/slides"
```

**Kỳ vọng —** `200 OK`**:** mảng 5 slide, **sắp xếp** `capturedAt` **giảm dần** (mới nhất trước).
Mỗi slide có: `id`, `subjectId`, `subject` (object lồng: `id`/`name`/`code`/`color`), `title`,
`lecture`, `imageUrl`, `ocrText`, `keywords[]`, `bbox`, `confidence`, `capturedAt`, `createdAt`.

#### TC-4.2 · `GET /api/slides` — lọc theo môn học

Lọc được bằng **ObjectId**, **tên môn** hoặc **mã môn**:

```bash
curl "$BASE/api/slides?subject=OS"                    # theo mã
curl "$BASE/api/slides?subject=Operating%20Systems"  # theo tên (URL-encode)
curl "$BASE/api/slides?subject=6ae9a44465b4355b7cf1da6f"  # theo id
```

**Kỳ vọng —** `200 OK`**:** mỗi lọc trả về **2 slide** của môn Operating Systems.

#### TC-4.3 · `GET /api/slides` — phân trang

```bash
curl "$BASE/api/slides?limit=2&skip=0"   # trang 1: 2 slide
curl "$BASE/api/slides?limit=2&skip=2"   # trang 2: 2 slide (không trùng trang 1)
curl "$BASE/api/slides?limit=2&skip=4"   # trang 3: 1 slide
```


| Kiểm tra                       | Kỳ vọng               |
| ------------------------------ | --------------------- |
| `limit`                        | 1–200 (ngoài → `400`) |
| `skip`                         | ≥ 0 (ngoài → `400`)   |
| Không trùng lặp giữa các trang | ✅                     |




#### TC-4.4 · `POST /api/slides` — tạo slide (🔑)

```bash
curl -X POST "$BASE/api/slides" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $KEY" \
  -d '{
    "subjectId": "<ID_OS>",
    "title": "Distributed Lock using ZooKeeper",
    "lecture": "Lecture 12 — Consensus & Leader Election",
    "imageUrl": "https://cdn.smart-studyscanner.app/slides/ds-01.jpg",
    "ocrText": "ZooKeeper provides a hierarchical znode namespace for building distributed locks using ephemeral sequential nodes.",
    "keywords": ["zookeeper", "distributed lock", "consensus"],
    "bbox": "[100, 90, 320, 150]",
    "confidence": 97.2,
    "capturedAt": "2026-11-03T10:00:00.000Z"
  }'
```

**Kỳ vọng —** `201 Created`**:** object slide đầy đủ, `subject` được populate (có `name`/`code`/`color`).

> 📌 **GHI LẠI** `id` **slide mới** → dùng cho TC-4.6, 4.7, 4.8.
>
> 💡 Gửi `subjectId: null` (hoặc bỏ trường) → slide thuộc môn **"Uncategorized"**, `subject: null`.



#### TC-4.5 · `POST /api/slides` — `subjectId` không tồn tại → `400`

Gửi lại TC-4.4 với `"subjectId": "6ae9a44465b4355b7cf1dff"` (id không có trong DB).

**Kỳ vọng —** `400 Bad Request`**:**

```json
{ "success": false, "error": { "code": "BAD_REQUEST", "message": "Môn học với id \"...\" không tồn tại" } }
```



#### TC-4.6 · `GET /api/slides/{id}` — chi tiết

```bash
curl "$BASE/api/slides/<ID_SLIDE_MOI>"
```

**Kỳ vọng —** `200 OK`**:** đúng slide vừa tạo, `subject` đã populate.

#### TC-4.7 · `PUT /api/slides/{id}` — cập nhật (🔑)

```bash
curl -X PUT "$BASE/api/slides/<ID_SLIDE_MOI>" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $KEY" \
  -d '{"confidence":99.9,"keywords":["zookeeper","distributed lock","consensus","raft"]}'
```

**Kỳ vọng —** `200 OK`**:** `confidence` = `99.9`, `keywords` có 4 phần tử, các field khác giữ nguyên.

#### TC-4.8 · `DELETE /api/slides/{id}` — xoá (🔑)

```bash
curl -X DELETE "$BASE/api/slides/<ID_SLIDE_MOI>" -H "x-api-key: $KEY"
```

**Kỳ vọng —** `200 OK`**:** `{ "success": true, "data": { "message": "Đã xoá slide" } }`
→ `GET` lại id đó → `404 NOT_FOUND`.

---



### 4.5. 🟡 Keywords — rule auto-classification



#### TC-5.1 · `GET /api/subjects/{id}/keywords` — danh sách rule

```bash
curl "$BASE/api/subjects/<ID_OS>/keywords"
```

**Kỳ vọng —** `200 OK`**:** 6 rule của môn OS, **sắp xếp theo** `term` **tăng dần**:


| `term`             | `enabled` |
| ------------------ | --------- |
| `critical section` | `true`    |
| `deadlock`         | `true`    |
| `mutex`            | `true`    |
| `paging`           | `true`    |
| `semaphore`        | `true`    |
| `threads`          | `true`    |


Mỗi rule có: `id`, `subjectId`, `subjectName`, `term`, `enabled`, `createdAt`.

#### TC-5.2 · `POST /api/subjects/{id}/keywords` — thêm rule (🔑)

```bash
curl -X POST "$BASE/api/subjects/<ID_OS>/keywords" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $KEY" \
  -d '{"term":"Reader-Writer Lock"}'
```

**Kỳ vọng —** `201 Created`**:**

```json
{
  "success": true,
  "data": {
    "id": "<id-keyword>",
    "subjectId": "<ID_OS>",
    "subjectName": "Operating Systems",
    "term": "reader-writer lock",
    "enabled": true,
    "createdAt": "..."
  }
}
```

> 📌 **GHI LẠI** `id` **keyword** → dùng cho TC-5.4.
> 💡 `term` được **tự động lowercase + trim** → `Reader-Writer Lock` → `reader-writer lock`.



#### TC-5.3 · `POST` keyword trùng → `409`

Gửi lại TC-5.2 (cùng `term`).

**Kỳ vọng —** `409 Conflict`**:** `{ "code": "CONFLICT", "message": "Keyword \"reader-writer lock\" đã tồn tại cho môn học này" }`

> Trùng được xét **trong cùng một môn**. Cùng `term` ở môn khác → vẫn tạo được.



#### TC-5.4 · `DELETE /api/keywords/{id}` — xoá rule (🔑)

```bash
curl -X DELETE "$BASE/api/keywords/<ID_KEYWORD>" -H "x-api-key: $KEY"
```

**Kỳ vọng —** `200 OK`**:** `{ "success": true, "data": { "message": "Đã xoá keyword" } }`

---



### 4.6. 🟢 Search — tìm kiếm toàn văn OCR



#### TC-6.1 · `GET /api/search?q=semaphore` — tìm theo từ khoá

```bash
curl "$BASE/api/search?q=semaphore"
```

**Kỳ vọng —** `200 OK`**:**

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "6ae9a44465b4355b7cf1da73",
        "subjectId": "6ae9a44465b4355b7cf1da6f",
        "subject": { "id": "...", "name": "Operating Systems", "code": "OS", "color": "#1A56DB" },
        "title": "Process Synchronization & Mutex",
        "snippet": "…ace condition occurs when multiple threads access shared memory concurrently. A Semaphore S is an integer variable accessed solely through atomic wait(S) and signal(S) o…",
        "matchedKeyword": "semaphore",
        "keywords": ["semaphore", "mutex", "critical section", "wait()", "signal()", "race condition"],
        "bbox": "[124, 88, 310, 142]",
        "confidence": 99.4,
        "capturedAt": "..."
      }
    ],
    "meta": { "total": 1, "tookMs": 363, "query": "semaphore", "subject": null }
  }
}
```


| Kiểm tra         | Kỳ vọng                                            |
| ---------------- | -------------------------------------------------- |
| `snippet`        | đoạn text quanh từ khoá, có `…` ở 2 đầu nếu bị cắt |
| `matchedKeyword` | từ khoá đã match để app **highlight** trên ảnh     |
| `bbox`           | tọa độ vùng chữ `[x1, y1, x2, y2]`                 |
| `meta.total`     | số kết quả                                         |
| `meta.tookMs`    | thời gian xử lý (ms)                               |




#### TC-6.2 · Không phân biệt hoa/thường

```bash
curl "$BASE/api/search?q=SEMAPHORE"     # → cùng kết quả với q=semaphore
curl "$BASE/api/search?q=Semaphore"     # → cùng kết quả
```



#### TC-6.3 · Nhiều từ khoá → logic **AND**

```bash
curl "$BASE/api/search?q=semaphore%20mutex"   # slide phải chứa CẢ HAI
curl "$BASE/api/search?q=semaphore%20quantum"  # → 0 kết quả
```



#### TC-6.4 · Lọc theo môn học

```bash
curl "$BASE/api/search?q=semaphore&subject=OS"
```

**Kỳ vọng:** `meta.subject` = `"OS"`, kết quả chỉ thuộc môn OS.

#### TC-6.5 · Từ khoá không tồn tại → mảng rỗng (không phải lỗi)

```bash
curl "$BASE/api/search?q=xyzzykhongco"
```

**Kỳ vọng —** `200 OK`**:**

```json
{ "success": true, "data": { "results": [], "meta": { "total": 0, "tookMs": 175, "query": "xyzzykhongco", "subject": null } } }
```



#### TC-6.6 · Bỏ trống `q` → trả về tất cả slide (mới nhất trước)

```bash
curl "$BASE/api/search?limit=3"
```

**Kỳ vọng —** `200 OK`**:** `results` có tối đa 3 slide, `meta.query` = `""`.

#### TC-6.7 · Từ khoá có ký tự đặc biệt → không vỡ regex

```bash
curl "$BASE/api/search?q=b-tree"
curl "$BASE/api/search?q=2pl"
curl "$BASE/api/search?q=wait%28%29"     # wait()
```

**Kỳ vọng —** `200 OK`, **không** phải `500`. (Backend escape regex an toàn.)

---



## 5. 🧪 Negative testing — bảng lỗi đầy đủ


| #    | Method   | Path                          | Điều kiện                        | HTTP  | `error.code`   | Ghi chú                                        |
| ---- | -------- | ----------------------------- | -------------------------------- | ----- | -------------- | ---------------------------------------------- |
| N-1  | `POST`   | `/api/subjects`               | Thiếu API key                    | `401` | `UNAUTHORIZED` | "Thiếu hoặc sai header x-api-key"              |
| N-2  | `POST`   | `/api/subjects`               | API key sai                      | `401` | `UNAUTHORIZED` | So sánh chuỗi tuyệt đối                        |
| N-3  | `POST`   | `/api/subjects`               | Thiếu `code`                     | `400` | `BAD_REQUEST`  | `details` chỉ rõ field thiếu                   |
| N-4  | `POST`   | `/api/subjects`               | `name` < 2 ký tự                 | `400` | `BAD_REQUEST`  | "Tên môn học tối thiểu 2 ký tự"                |
| N-5  | `POST`   | `/api/subjects`               | `color` không phải hex           | `400` | `BAD_REQUEST`  | Cần định dạng `#RRGGBB`                        |
| N-6  | `POST`   | `/api/subjects`               | `name` trùng                     | `409` | `CONFLICT`     |                                                |
| N-7  | `GET`    | `/api/subjects/{id}`          | id không hợp lệ (`abc`)          | `404` | `NOT_FOUND`    | "Định dạng id không hợp lệ hoặc không tồn tại" |
| N-8  | `GET`    | `/api/subjects/{id}`          | id hợp lệ nhưng không có         | `404` | `NOT_FOUND`    |                                                |
| N-9  | `POST`   | `/api/slides`                 | Thiếu `title`                    | `400` | `BAD_REQUEST`  | "Tiêu đề là bắt buộc"                          |
| N-10 | `POST`   | `/api/slides`                 | `imageUrl` không phải URL        | `400` | `BAD_REQUEST`  |                                                |
| N-11 | `POST`   | `/api/slides`                 | `confidence` = 150               | `400` | `BAD_REQUEST`  | Phải trong `[0, 100]`                          |
| N-12 | `POST`   | `/api/slides`                 | `capturedAt` không phải ISO-8601 | `400` | `BAD_REQUEST`  |                                                |
| N-13 | `GET`    | `/api/slides`                 | `limit=0` hoặc `limit=999`       | `400` | `BAD_REQUEST`  | Giới hạn `[1, 200]`                            |
| N-14 | `GET`    | `/api/slides`                 | `skip=-1`                        | `400` | `BAD_REQUEST`  |                                                |
| N-15 | `POST`   | `/api/subjects/{id}/keywords` | `term` < 2 ký tự                 | `400` | `BAD_REQUEST`  |                                                |
| N-16 | `POST`   | `/api/subjects/{id}/keywords` | `term` trùng trong môn           | `409` | `CONFLICT`     |                                                |
| N-17 | `GET`    | `/api/subjects/{id}/keywords` | id môn không tồn tại             | `404` | `NOT_FOUND`    |                                                |
| N-18 | `DELETE` | `/api/keywords/{id}`          | id không tồn tại                 | `404` | `NOT_FOUND`    |                                                |
| N-19 | `GET`    | `/api/xyz`                    | Endpoint không có                | `404` | `NOT_FOUND`    | "Không tìm thấy endpoint GET /api/xyz"         |
| N-20 | `GET`    | `/api/search`                 | `q` > 200 ký tự                  | `400` | `BAD_REQUEST`  |                                                |




### 5.1. Format response lỗi (thống nhất)

```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Dữ liệu gửi lên không hợp lệ",
    "details": {
      "formErrors": [],
      "fieldErrors": { "name": ["Tên môn học tối thiểu 2 ký tự"] }
    }
  }
}
```

> `details` là output của `zod`'s `flattenError()` — luôn có 2 mảng `formErrors` và `fieldErrors`,
> giúp biết **chính xác field nào** sai và **vì sao**.
>
> ⚠️ **Thứ tự kiểm tra:** API kiểm tra **API key TRƯỚC**, validate dữ liệu **SAU**.
> Gửi body sai mà cũng thiếu API key → trả `401`, không phải `400`.



### 5.2. Bảng mã lỗi


| `code`             | HTTP  | Ý nghĩa                                                            |
| ------------------ | ----- | ------------------------------------------------------------------ |
| `BAD_REQUEST`      | `400` | Body/query/params không khớp schema Zod                            |
| `UNAUTHORIZED`     | `401` | Thiếu hoặc sai `x-api-key`                                         |
| `NOT_FOUND`        | `404` | Không tìm thấy resource / endpoint / id không hợp lệ               |
| `CONFLICT`         | `409` | Trùng `name` của môn học, hoặc trùng `term` keyword trong cùng môn |
| `VALIDATION_ERROR` | `400` | Lỗi validate của Mongoose schema                                   |
| `DUPLICATE_KEY`    | `409` | Vi phạm unique index ở tầng DB                                     |
| `INTERNAL_ERROR`   | `500` | Lỗi không lường trước (message bị ẩn ở production)                 |


---



## 6. Script test tự động



### 6.1. PowerShell (Windows)

```powershell
$BASE = "https://smart-study-scanner.onrender.com"
$KEY  = "<YOUR_API_KEY>"

function Call($method, $path, $body = $null) {
    $h = @{ "x-api-key" = $KEY }
    if ($body) { $h["Content-Type"] = "application/json" }
    try {
        $r = Invoke-WebRequest "$BASE$path" -Method $method -Headers $h `
             -Body ($body | ConvertTo-Json -Depth 5) -TimeoutSec 60 -UseBasicParsing
        [PSCustomObject]@{ Status = $r.StatusCode; Body = $r.Content }
    } catch {
        $code = $_.Exception.Response.StatusCode.value__
        $sr = New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())
        [PSCustomObject]@{ Status = $code; Body = $sr.ReadToEnd() }
    }
}

# 1. Health
Call GET "/api/health"

# 2. Stats
Call GET "/api/stats"

# 3. Danh sách môn + lấy id của Operating Systems
$subs = (Call GET "/api/subjects").Body | ConvertFrom-Json
$OS_ID = ($subs.data | Where-Object { $_.code -eq "OS" }).id

# 4. Tạo môn test
$new = (Call POST "/api/subjects" @{ name = "Test Subject"; code = "TST"; color = "#123456" }).Body | ConvertFrom-Json
$NEW_ID = $new.data.id

# 5. Cập nhật
Call PUT "/api/subjects/$NEW_ID" @{ description = "Môn test tạm" }

# 6. Tạo slide
$slide = (Call POST "/api/slides" @{ subjectId = $OS_ID; title = "Test Slide"; ocrText = "semaphore test content" }).Body | ConvertFrom-Json
$SLIDE_ID = $slide.data.id

# 7. Search
Call GET "/api/search?q=semaphore"

# 8. Thêm keyword
$kw = (Call POST "/api/subjects/$OS_ID/keywords" @{ term = "test-keyword" }).Body | ConvertFrom-Json
$KW_ID = $kw.data.id

# 9. Dọn dẹp (xoá cascade)
Call DELETE "/api/slides/$SLIDE_ID"
Call DELETE "/api/keywords/$KW_ID"
Call DELETE "/api/subjects/$NEW_ID"
```



### 6.2. bash / cURL

```bash
BASE="https://smart-study-scanner.onrender.com"
KEY="<YOUR_API_KEY>"

curl -s "$BASE/api/health"  | jq .
curl -s "$BASE/api/stats"   | jq .

# Lấy id môn Operating Systems
OS_ID=$(curl -s "$BASE/api/subjects" | jq -r '.data[] | select(.code=="OS") | .id')

# Tạo môn test
NEW=$(curl -s -X POST "$BASE/api/subjects" \
  -H "Content-Type: application/json" -H "x-api-key: $KEY" \
  -d '{"name":"Test Subject","code":"TST","color":"#123456"}')
NEW_ID=$(echo "$NEW" | jq -r '.data.id')

# Tạo slide rồi xoá
SLIDE=$(curl -s -X POST "$BASE/api/slides" \
  -H "Content-Type: application/json" -H "x-api-key: $KEY" \
  -d "{\"subjectId\":\"$OS_ID\",\"title\":\"Test Slide\",\"ocrText\":\"semaphore test\"}")
SLIDE_ID=$(echo "$SLIDE" | jq -r '.data.id')

curl -s "$BASE/api/search?q=semaphore" | jq '.data.meta'

curl -s -X DELETE "$BASE/api/slides/$SLIDE_ID" -H "x-api-key: $KEY"
curl -s -X DELETE "$BASE/api/subjects/$NEW_ID" -H "x-api-key: $KEY"
```



### 6.3. Postman

1. Tạo collection **Smart Study Scanner**.
2. Thêm **Collection → Variables**: `baseUrl` = `https://smart-study-scanner.onrender.com`, `apiKey` = `<key>`.
3. Thêm **Authorization** ở cấp collection: Type `API Key`, Key `x-api-key`, Value `{{apiKey}}`.
4. Tạo request mẫu, dùng `{{baseUrl}}/api/subjects`.
5. **Run Collection** để chạy hết → xem kết quả tổng hợp.

---



## 7. ✅ Checklist nghiệm thu



### 7.1. Chức năng đọc (không cần API key)

- [ ] `GET /api/health` → `200`, `db: "connected"`, `environment: "production"`
- [ ] `GET /api/stats` → `200`, có `totalSlides`, `totalSubjects`, `totalKeywords`, `bySubject`
- [ ] `GET /api/subjects` → `200`, 4 môn seed, sắp xếp A→Z, có `slideCount` + `keywordCount`
- [ ] `GET /api/subjects/{id}` → `200`, đúng object
- [ ] `GET /api/slides` → `200`, 5 slide, mới nhất trước
- [ ] `GET /api/slides?subject=OS` → `200`, lọc đúng 2 slide của OS
- [ ] `GET /api/slides?limit=2&skip=2` → `200`, phân trang không trùng lặp
- [ ] `GET /api/subjects/{id}/keywords` → `200`, 6 rule OS, sort A→Z
- [ ] `GET /api/search?q=semaphore` → `200`, có `snippet` + `matchedKeyword` + `bbox`
- [ ] `GET /api/search?q=SEMAPHORE` → kết quả **giống hệt** (không phân biệt hoa thường)
- [ ] `GET /api/search?q=xyzzykhongco` → `200`, `results: []` (không phải lỗi)



### 7.2. Chức năng ghi (cần API key)

- [ ] `POST /api/subjects` → `201`, `code` tự UPPERCASE
- [ ] `POST /api/subjects` (trùng tên) → `409 CONFLICT`
- [ ] `PUT /api/subjects/{id}` → `200`, chỉ đổi field được gửi
- [ ] `POST /api/slides` → `201`, `subject` được populate
- [ ] `POST /api/slides` (`subjectId` sai) → `400 BAD_REQUEST`
- [ ] `PUT /api/slides/{id}` → `200`
- [ ] `POST /api/subjects/{id}/keywords` → `201`, `term` tự lowercase
- [ ] `POST` keyword trùng → `409 CONFLICT`
- [ ] `DELETE /api/keywords/{id}` → `200`
- [ ] `DELETE /api/slides/{id}` → `200`
- [ ] `DELETE /api/subjects/{id}` → `200` + **cascade** xoá slide/keyword



### 7.3. Xử lý lỗi & bảo mật

- [ ] `POST` **không** API key → `401 UNAUTHORIZED`
- [ ] `POST` API key sai → `401 UNAUTHORIZED`
- [ ] `GET /api/subjects/abc` → `404` (không phải `500`)
- [ ] `GET /api/xyz` → `404 NOT_FOUND`
- [ ] `POST /api/subjects` thiếu `code` → `400` kèm `details`
- [ ] `GET /api/slides?limit=999` → `400`
- [ ] `GET /api/search?q=<201 ký tự>` → `400`



### 7.4. Tài liệu & Swagger

- [ ] `/api-docs` mở được, hiện 6 tag / 9 paths / 16 operations
- [ ] `/api-docs.json` trả về OpenAPI `3.0.0`, hợp lệ khi paste vào [editor.swagger.io](https://editor.swagger.io/)
- [ ] Mọi operation có `summary`, `description`, `tags`, `responses` với schema
- [ ] Schema `Subject`, `Slide`, `Keyword`, `SearchHit`, `Stats`, `Error` hiển thị đúng trong "Models"
- [ ] Nút **Authorize** hoạt động (nhập key → endpoint ghi bỏ ổ khoá)
- [ ] **Try it out** → **Execute** trả đúng status code như bảng trên



### 7.5. Chụp screenshot làm bằng chứng


| #    | Ảnh cần chụp                             | Nội dung                       |
| ---- | ---------------------------------------- | ------------------------------ |
| E-1  | Swagger UI tổng quan                     | Toàn màn hình, thấy 6 tag      |
| E-2  | Authorize                                | Dialog nhập API key (che key!) |
| E-3  | Try it out `GET /api/health`             | Status `200` + response body   |
| E-4  | Try it out `GET /api/subjects`           | Danh sách 4 môn                |
| E-5  | Try it out `GET /api/search?q=semaphore` | Kết quả + `snippet` highlight  |
| E-6  | Try it out `POST /api/subjects`          | Status `201` + object mới tạo  |
| E-7  | Try it out `GET /api/stats`              | Số liệu thống kê               |
| E-8  | `/api-docs.json` mở bằng JSON viewer     | OpenAPI spec                   |
| E-9  | Tab Network trong DevTools               | Headers/status thực tế         |
| E-10 | Một lỗi `400`/`401`                      | Minh hoạ validation & auth     |


> Lưu ý: **che API key** trong mọi screenshot (dùng `*`** hoặc crop).

---



## 8. Xử lý sự cố


| Triệu chứng                            | Nguyên nhân                                                 | Cách xử lý                                                           |
| -------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------- |
| Trang `/api-docs` trắng / load rất lâu | **Cold start** — Render free tier ngủ sau ~15'              | Chờ 30–60s rồi F5. Mở trước giờ demo ~5'                             |
| `401` khi gọi `POST`                   | Thiếu/sai API key                                           | Bấm **Authorize** trên Swagger, hoặc thêm header `x-api-key`         |
| `401` dù đã Authorize                  | Key trong Render đã đổi                                     | Render → Environment → Reveal `API_KEY` → Authorize lại              |
| `500 InternalError` khi search         | DB chưa sẵn sàng                                            | Thử lại sau vài giây; kiểm tra `GET /api/health` → `db: connected`   |
| `404` khi mở `/api/docs`               | Sai đường dẫn                                               | Đúng là `/api-docs` (có dấu gạch ngang), không phải `/api/docs`      |
| Swagger hiện `500` cho mọi request     | Container vừa restart                                       | Chờ vài giây, reload trang                                           |
| `400` khi truyền `subject` có dấu cách | Chưa URL-encode                                             | Dùng `%20`: `subject=Operating%20Systems`                            |
| Mất dữ liệu sau khi deploy             | Atlas free tier có thể bị xoá sau thời gian không hoạt động | Nạp lại bằng `npm run seed` (chạy local với `MONGODB_URI` trỏ Atlas) |




### 8.1. Nạp lại dữ liệu mẫu (khi Atlas bị xoá)

```bash
cd backend
# .env phải trỏ tới Atlas (MONGODB_URI)
npm run seed
```

Script seed tạo: **4 môn học** (OS, DBMS, NET, ALGO), **5 slide** có `ocrText` + `keywords` + `bbox` + `confidence`, **22 keyword rule**.

### 8.2. Chạy test ở local bị fail (nhưng CI vẫn xanh)


| Triệu chứng                                    | Nguyên nhân                                                                                               | Cách xử lý                                                                                                                                                                                    |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST` trả `401 Unauthorized` trong `npm test` | File `.env` local của bạn có `API_KEY=<khóa thật>` → `dotenv` nạp vào → `requireApiKey` chặn endpoint ghi | **Đã được sửa tự động** — `tests/globalSetup.ts` reset `API_KEY=''` / `NODE_ENV=test` trước khi test chạy. Nếu vẫn lỗi, kiểm tra bạn có đang chạy `npm test` từ đúng thư mục `backend/` không |
| Test chạy nhưng kết nối nhầm Atlas             | `MONGODB_URI` trong `.env` trỏ production                                                                 | Đã được sửa tự động — `globalSetup` ép `MONGODB_URI` về local và dùng MongoDB in-memory                                                                                                       |
| `npm audit` báo lỗi                            | —                                                                                                         | Không ảnh hưởng test. Lỗ hổng `glob` trong `swagger-jsdoc` đã được vá bằng `overrides` trong `package.json`                                                                                   |


> 💡 Nguyên tắc: **test không bao giờ được phụ thuộc vào** `.env` **của máy dev** — nếu không,
> sẽ xảy ra tình trạng "CI pass nhưng local fail" rất khó phát hiện.

---

