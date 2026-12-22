# Cải tiến từ phản hồi sau M7

## Phạm vi source đã thực hiện

- Tạo logo gốc sách trong khung scan, PNG RGBA 1254 × 1254, màu xanh theo
  theme. Asset nằm ở `assets/brand/app-logo.png`; prompt/provenance ở
  `assets/brand/README.md`. Expo icon/adaptive foreground và Settings dùng logo.
- Bổ sung tab Settings, chuyển lối vào Privacy & diagnostics khỏi Library.
  Consent/allowlist/transport Sentry không đổi. `/privacy` giữ tương thích route.
- Instructions for use hướng dẫn Capture/Gallery, Review/Save, batch, OCR,
  Search, quản lý, Zoom/Copy, Catalog và giới hạn dữ liệu local.
- Cloud Sync & Integrations có đúng hai công tắc theo phản hồi. Mỗi lần thử
  bật đều hiện thông báo giai đoạn tiếp theo và giữ Off. Không có auth,
  lưu consent tích hợp, export, request hoặc đồng bộ dữ liệu mới.
- Native fingerprint tính thêm `assets/brand` để thay logo không tái dùng
  native seed cũ. Không thêm dependency; giữ kiến trúc feature/UI hiện tại.
- Root README, mobile README và checklist `docs/redmi-self-test.md` đã cập nhật.

## Kiểm tra thực tế đã chạy

| Gate | Kết quả |
| --- | --- |
| Typecheck | exit 0 |
| Lint | exit 0, chỉ bỏ qua scratch `bundle.js`/`labels.mjs` đã có |
| Architecture | 131 production file, không vi phạm/cycle |
| Production guard | exit 0 |
| Jest full suite | 391/391 test, 52/52 suite |
| Diff whitespace check | pass |

4 test mới kiểm điều hướng Settings/Instructions, thông báo của từng công tắc,
giữ Off sau thao tác lặp và mở lại, nội dung hướng dẫn bảo quản dữ liệu.
Test Privacy tiếp tục kiểm consent mặc định Off, opt-in và withdrawal.
Lần chạy test đầu gặp lỗi hoisting tên mock, đã sửa và full suite chạy lại pass.
Jest cần chạy ngoài sandbox do EPERM realpath của Windows.

Source này đã đóng gói thành APK local versionCode 10, ký cùng release
certificate với v9. Xem [định danh và kết quả QA v10](v10-apk-validation.md).

## GitHub Project

[Project nhóm](https://github.com/orgs/L02-BaKoTuDu/projects/1) đã được điền
17 draft card vào board sẵn có, không tạo issue trùng hay tự gán thành viên:

Đã cập nhật short description và README của chính Project để nhóm hiểu các
trạng thái, đường tải v9 và giới hạn bằng chứng. Không đổi quyền truy cập.

- **Done (9):** M0–M1, M2, M3, M4, M5, E-OCR/PR-16, M6, phạm vi code/QA M7,
  và Release v1.0.0/APK v9. Done không đồng nghĩa mọi gate BTL3 đã nghiệm thu.
- **In review (1):** cải tiến logo/Settings/Instructions đang chờ Công duyệt.
- **Ready (5):** self-test v9 trên Redmi; hồ sơ ≥5 người/metrics; sản phẩm BTL3
  do thành viên khác phụ trách; QA APK tiếp theo; independent review/remote CI.
- **Backlog (2):** tích hợp Notion và Google Docs giai đoạn sau.

Không bịa assignee, deadline, kết quả người dùng hay CI. Phản hồi đã có không
tự chứng minh đủ 5 người ngoài nhóm. API credential thiếu Projects scope;
thao tác board được thực hiện qua Chrome đã đăng nhập. Bằng chứng local tại
`.verification/project-feedback/board-after.txt`.

## Bàn giao và bước tiếp theo

Checkpoint v10 đã cập nhật trong [hồ sơ phát hành](v10-apk-validation.md).
Công xác nhận toàn bộ checklist trên Redmi pass, APK đã đăng trên Releases.
Khai báo AI hiện nằm ở [root repository](../../AI_ASSISTANCE.md).

Source đang chờ Công duyệt commit/push sau khi sửa README. Danh sách 29 đường
dẫn và lệnh Git nằm tại `.verification/v10/git-review-v10.md`. Thay đổi cũ trong
HANDOFF được để riêng cho lượt bàn giao này. `.gitignore`, `data/`, `Information/`
và scratch cũ giữ nguyên. Nhóm tiếp tục tổng hợp hồ sơ người dùng, metrics và
các sản phẩm report/poster/landing để nộp BTL3.
