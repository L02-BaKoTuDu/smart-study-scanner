# Smart Study Scanner — bàn giao hiện tại

## Base và phạm vi được giao

Main đã merge M6 qua PR #21: `4c3fb76a37d70d46bee7d2ebd70a384f341c16a5`,
chứa M6 `4c9d896`. Nhánh làm việc `mobile/m7-final-acceptance` từ main này.
Chủ task giao triển khai M7, code trước/test sau; **chưa stage/commit/push/merge**.
Giữ nguyên .gitignore, data/, Information/ và scratch riêng có từ trước.

Chủ task đã xác nhận: chưa có keystore cuối, chuẩn bị bản tích hợp nội bộ trước;
đã có người và lịch kiểm thử ngoài nhóm. Đây chưa phải kết quả nghiên cứu người dùng.

## Đọc trước khi tiếp tục

1. [AGENTS](AGENTS.md), [roadmap](tmp/plans/README.md), [PROGRESS](tmp/plans/PROGRESS.md).
2. [M7 monitoring và release QA](docs/m7-monitoring-release.md) — trạng thái mới
   nhất của Redmi, audit, APK ký và các gate. [M7 integration](docs/m7-integration.md)
   ghi phần tích hợp và bằng chứng v6 trước đó.
3. [Phase M6/M7](tmp/plans/phase-06-verification-release.md),
   [VERIFICATION](tmp/plans/VERIFICATION.md), [OCR contract](tmp/plans/ocr-handoff.md).
4. [M6 gate review](docs/m6-gate-review.md), [device checklist](docs/m6-physical-device-checklist.md)
   và [M5 audit](docs/m5-catalog-monitoring-verification.md) chỉ khi cần evidence tương ứng.

## Tiến độ sản phẩm

| Mốc | Phần đã có |
| --- | --- |
| M0–M1 | Shell, SQLite/FTS/migrations, private files/leases, Subjects, Camera/Gallery/review, durable Save/Preview. |
| M2–M3 | Worker tuần tự, CAS/recovery/Retry, Search offline/global/môn/filter, edit/move/delete/GC, zoom/clipboard/font200%. |
| M4 | Batch nhiều ảnh có thứ tự, receipt/persisted manifest, partial retry/restart/cancel, Preview và context môn. |
| M5 | Catalog backend thật, import idempotent; Sentry JS-only strict allowlist/final-envelope transport và audit non-OCR riêng. |
| M6 | Candidate Placeholder/Noop standalone, API33/API34 cùng m6.5, Redmi m6.4, storage/Save/Batch fault recovery, Search1000 và resource session có giới hạn rõ. |
| E-OCR | ML Kit Latin bundled16.0.1, adapter/factory và evidence riêng đã bàn giao. Không dùng benchmark CER/WER để tự công nhận quality >=80%. |
| M7 hiện tại | App chính dùng ML Kit thật; cleanup/reader lifetime và build provenance guards đã có.379test/47suite pass; APK m7.6 cùng SHA đã kiểm core offline API33/API34, xem checkpoint M7. Còn gate nghiệm thu cuối. |

## Ranh giới runtime hiện tại

- `createApplication.ts` dùng `createMlKitOcrModule(files)` từ public
  `features/ocr/module.ts`. Không có runtime/public engine toggle.
- Factory Placeholder chuyển sang `placeholder-module.ts` cho fixture lịch sử.
  Fake/test host/Placeholder không được có trong sourcemap bundle tích hợp.
- Engine dùng cùng lease của Library; graph dừng worker, đợi native/engine rồi mới
  giải phóng Capture/GC/write/DB. Không tự Retry toàn bộ lỗi Placeholder cũ.
- App monitoring hiện **session opt-in**, mặc định tắt mỗi process. Privacy &
  diagnostics cho phép bật/từ chối/rút consent. Audit v7 trên Redmi đã có receipt
  và đối chiếu dashboard thực; xem [checkpoint](docs/m7-monitoring-release.md).
  M5 audit vẫn là evidence lịch sử riêng.
- Backend chỉ Catalog public; local documents/OCR/Search offline-first.
  Auth/sync/cloud OCR vẫn ngoài MVP được duyệt.

## APK nội bộ và kiểm thử

Dùng [hướng dẫn M7](docs/m7-integration.md), không dùng helper M6 để build source
đã bind engine. Workspace `.verification/integrated`, version `1.0.0-m7.6`,
normal package, ARM64+x86_64, key debug nội bộ, banner integration/monitoring off.
Nó không phải APK cuối đã ký key nhóm hoặc nghiệm thu study/telemetry.

M6 APK5 lịch sử còn nguyên tại `.verification/m6-input/candidate-v5`,
SHA `4817f872e50bee62fd87b39386cfde94f99a15f38e0306d45b55a599b0a3f600`.
Không đổi các source-proof cũ để khiến source M7 có vẻ đã pass M6.
Install-r có kiểm cert/downgrade; tuyệt đối không uninstall/clear Redmi khi cert khác.

## Việc còn lại để nghiệm thu M7

1. Core Save→OCR/FTS→Search→Preview/offline/restart đã kiểm trên API33/API34;
   API34 còn no_text/Retry/Batch/font200% đã thực thi. Chốt real-engine native
   interruption/delete race/resource/Catalog-online và Redmi thật khi cắm lại USB.
2. Audit normal/evaluation release thực, consent/privacy/final-wire/account và
   receipt Sentry với OCR thật; giải thích denominator/offline/drop/sampling.
3. Chạy >=5 người ngoài nhóm theo [protocol](docs/m7-participant-protocol.md),
   thu dữ liệu thật, phân tích success/time/SUS, ưu tiên cải tiến và retest.
4. Nhóm chọn custodian/keystore, quản lý password riêng; ký và freeze đúng một
   APK cuối, cùng SHA chạy API33/API34/Metro off/upgrade cùng cert.
5. Report, A0 poster, landing/APK download/setup/feedback, AI Usage Statement;
   student review độc lập và remote CI còn Pending. Không tự publish hay Git delivery.

Các spec portable: [architecture](docs/architecture.md), [monitoring](docs/monitoring.md),
[features](docs/specifications/features.txt), [MVP](docs/specifications/mvp-scope.md).
Giữ nguyên Expo58.1.3/RN0.88.2/React19.3 và native fingerprint nếu không đổi inputs.
Kết quả app hiện tại, APK SHA và các hạn chế thực tế phải đọc checkpoint M7,
không suy ra từ tiêu chí/checklist hoặc số test lịch sử.

## Checkpoint tiếp nối M7 — đọc trước các thông tin APK v6 ở trên

Tên Android đã sửa thành **Smart Study Scanner** trong builder và APK; permission
camera thật trên Redmi hiển thị đúng tên. Custodian Nguyễn Thành Công đã sao lưu
release keystore ngoài repo; cert public:
`5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924`.

Audit v7 ký release, normal app/ML Kit trên Redmi: 3 log online thực nhận khớp
message/timestamp với dashboard export; 1 log offline bị drop, không crash.
Mặc định off không request; withdrawal chặn sự kiện mới. Wire payload đã kiểm
strict allowlist độc lập. Không suy ra received từ flush=true.

Ảnh camera đầu tiên lưu và mở Preview được nhưng OCR báo `unsupported_image`
vì 4640×3472 vượt 16 triệu pixel. Bản sửa chọn kích thước camera lớn nhất trong
giới hạn. Retest v8 trên Redmi đủ sáng và thiếu sáng (flash off/on) đều OCR xong.
Batch 2/2, tìm từ khóa OCR sau force-stop, mở đúng Preview và Catalog online đã
thực hiện. Lỗi dấu tiếng Việt được ghi lại với nguyên văn đầu ra. Ca xóa tài liệu
đang OCR còn thiếu bằng chứng đúng thời điểm. Full gate đạt 387 test / 51 suite.

APK ký release 1.0.0, versionCode 9 tại
`.verification/m7-release/candidate-v9/Smart-Study-Scanner-1.0.0-9.apk`,
SHA-256 `7a0978aa1af4ce6d487f53eae4e27973005fe7f5cbad81965dcadac2fb5705c5`.
API 33 và API 34 đã pass clean và upgrade cùng cert khi offline, bao gồm restart.
Ca API 34 upgrade dùng ảnh camera mô phỏng và giữ đúng trạng thái `no_text`.
Ca API 34 clean kiểm riêng OCR tiếng Việt và tìm theo nội dung.

Còn ca xóa đúng lúc OCR đang xử lý trên Redmi. Windows thấy USB Redmi nhưng ADB
không liệt kê máy sau khi cắm lại và khởi động lại server. Tham khảo chứng cứ và
danh sách lệnh Git dự kiến trong tài liệu M7 trước khi duyệt bàn giao.
Chỉ dùng các AVD QA mới, không reset AVD cũ. User đã tự gỡ M6 trên Redmi trước
clean install audit7; agent không uninstall/clear. Dữ liệu mới tiếp tục phải giữ.

Đọc docs/m7-monitoring-release.md để biết checkpoint mới nhất. Information chứa
private audit JSONL/dashboard export, không Git. No stage/commit/push/merge.
Các thành viên khác phụ trách course report/poster/landing/AI statement; agent
chỉ cập nhật tài liệu kỹ thuật. Study >=5 và independent review/CI không tự pass.
