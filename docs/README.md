# docs/ — Tài liệu dự án

Thư mục này chứa **bản sao local** của các trang GitHub Wiki, dùng để:

1. **Backup** — phòng khi GitHub Wiki gặp sự cố
2. **Offline reference** — đọc khi không có mạng
3. **Git-tracked** — có history thay đổi, dễ review
4. **Mirror với Wiki** — sau khi sửa file ở đây, copy paste lên Wiki

## Quy ước đặt tên file

| Wiki page | File trong docs/ |
| --------- | ---------------- |
| Home | `home.md` (lowercase, dễ gõ) |
| 01-Project-Direction-and-Rationale | `01-project-direction.md` |
| 02-Research-Evidence-and-Decisions | `02-research-evidence.md` |
| 03-Business-Model-Canvas | `03-business-canvas.md` |
| 04-MVP-Scope-and-Implementation-Plan | `04-mvp-plan.md` |
| 05-API-Documentation (Swagger) | `05-api-documentation.md` |
| 06-API-Testing-Guide (không nằm trên Wiki) | `06-api-testing-guide.md` |

## Workflow

1. Sửa file ở `/wiki/*.md` (đã có sẵn ở root)
2. Copy xuống `/docs/*.md` (lowercase) cho Git tracking
3. Sau khi review → copy paste lên GitHub Wiki tab

> ⚠️ **Lưu ý:** GitHub Wiki **KHÔNG tự sync** với `/wiki/` folder. Hai nơi phải được cập nhật **song song**.

## Nội dung

- `01-project-direction.md` — Mục 1, 2 (Project Direction + Mobile Rationale)
- `02-research-evidence.md` — Mục 3, 4, 5, 6, 7 (Research + Decisions)
- `03-business-canvas.md` — Mục 8 (Business Model Canvas 3×3)
- `04-mvp-plan.md` — Mục 9, 10, 11, 12, 13 (MVP Scope + Plan)
- `05-api-documentation.md` — Tài liệu API (Swagger / OpenAPI 3.0) của backend
- `06-api-testing-guide.md` — **Hướng dẫn kiểm thử toàn bộ 16 operation** qua Swagger UI
  (kịch bản test, negative test, script tự động, checklist nghiệm thu, hướng dẫn chụp screenshot)

## Xem chi tiết

Mở từng file để đọc nội dung đầy đủ. Hoặc truy cập Wiki tại:
**https://github.com/L02-BaKoTuDu/smart-study-scanner/wiki**
