# M6 — Chuẩn bị kiểm thử tổng thể và APK pre-integration

Ngày chuẩn bị: 19/12/2026. Đây là checklist triển khai tiếp theo sau bàn giao M5,
**chưa phải kết quả kiểm thử M6**. Tham chiếu [phase 6](../tmp/plans/phase-06-verification-release.md),
[verification](../tmp/plans/VERIFICATION.md), [HANDOFF](../HANDOFF.md).

Cập nhật triển khai: M5 đã merge PR #20, main `2496c80`. M6 đang làm trên
`mobile/m6-preintegration-apk`; trạng thái thực xem [báo cáo M6](m6-verification.md)
và [checklist Redmi cho phiên sau](m6-physical-device-checklist.md). Các dòng
“chưa build/chưa có helper/chưa merge” bên dưới là bối cảnh ngày chuẩn bị,
không phải tình trạng triển khai mới nhất. Chưa stage/commit/push M6.

## Điểm xuất phát

- M5 trên `mobile/m5-catalog-monitoring`, base `de2b7a2d09335e52e8a70850af58d1a475f36ce8`.
  Chưa stage/commit/push. Công duyệt lệnh delivery trước; Công tự tạo PR và merge.
- Catalog: HTTPS GET thật, chọn nhập vào SQLite local, provenance/idempotency,
  giữ sửa local, offline/restart. M5 đã kiểm API34 và 200% font.
- Sentry: riêng profile audit SDK thật, 10 received Logs + complete JSONL
  reconciliation, local/remote/reject/offline mỗi pha17 kiểm tra nghiệp vụ.
  [Bằng chứng M5](m5-catalog-monitoring-verification.md) phân biệt dữ liệu tổng hợp.
- M5 baseline cuối: typecheck/lint/test:ci/check:production pass,
  **356 test / 40 suite**, architecture118. Lượt review chỉ tái dùng kết quả này
  vì code không đổi; không gán nó thành kết quả M6 mới chạy.
- App thường: `com.smartstudyscanner.mobile`, version1.0.0/code1, Placeholder OCR,
  monitoring Noop. Factory ML Kit PR-16 đã có nhưng binding app chính chờ M7.
  Lockfile `mobile/package-lock.json` đã được Git theo dõi; không cần cài lại SDK.

## Kiểm kê môi trường khi chuẩn bị

| Hạng mục | Quan sát thực | Cần làm trong M6 |
| --- | --- | --- |
| Thiết bị kết nối | adb chỉ thấy emulator-5554; AVD ocr-bench cấu hình API34 x86_64 | Kiểm lại API/ABI/boot khi chạy; bố trí API33 riêng |
| API33 | Chưa thấy thiết bị kết nối hoặc AVD API33 trong danh sách AVD hiện có | Dùng máy API33 được cấp phép hoặc chuẩn bị emulator API33 khi triển khai; không tính API34/minSdk là bằng chứng |
| Máy Android thật | Chưa có thiết bị kết nối | Công/Nguyên bố trí để kiểm camera/refocus/flash/rotation/arm64; emulator không chứng minh quang học |
| Build local | Có build-verification.mjs, monitoring-verification.mjs; chưa có standalone release helper | Hiện thực helper riêng có guard, không dùng APK test/audit làm candidate |
| Lệnh build:apk | package.json gọi EAS cloud | Không dùng cho kế hoạch build local hiện tại |
| Signing | Native seed template có release dùng signingConfigs.debug | Quy định custodian/key/certificate/version; không gọi đó là signing final |
| CMake/Ninja Windows | Helper short staging hiện có, đã build audit thành công | Tái dùng cách cấu hình đó; build incremental, không patch thư viện/clean tùy tiện |
| Bằng chứng M5 | Audit APK debug/JS qua Metro, package khác app chính | Không lấy làm bằng chứng standalone/normal Router/API33 |

## Trình tự thực hiện

### 1. Chốt M5 và chuẩn bị branch

1. Sau khi Công duyệt: kiểm lại diff, stage allowlist M5 và tài liệu chuẩn bị,
   kiểm staged diff, commit đúng nội dung đã duyệt, kiểm không Co-authored-by,
   push `mobile/m5-catalog-monitoring`. Không tự tạo/merge PR.
2. Công tạo PR vào main, xem thay đổi và merge.
3. Khi Công thông báo merge, kiểm main mới nhất theo quyền được giao, xác nhận
   commit M5 thực sự có trong main. Tạo `mobile/m6-preintegration-apk` từ main đó.
   Giữ nguyên data/Information/.gitignore/scratch; không reset hoặc stash cả cây.
4. Không chuyển branch/build M6 trong cây M5 chưa bàn giao. Chưa thực hiện
   fetch/pull/create-branch trong lượt chuẩn bị này.

### 2. Chốt cấu hình candidate trước khi build

1. Đọc entry/bootstrap, app config/plugins, lock/native fingerprint và release
   guards. Giữ compile/target/New Architecture theo SDK đã khóa.
2. Tách rõ ba loại artifact: verification .test (Fake), audit Sentry riêng,
   candidate app thường (Placeholder). Candidate không có host test/audit hoặc
   public engine toggle; không khởi tạo SDK từ `.env.local` audit bằng nhầm profile.
3. Tạo profile local rõ ràng cho candidate, whitelist env cần thiết; build không
   tự nạp DSN/consent/mode `monitoring-verification` hoặc upload source map.
   Giữ Noop cho M6 candidate; cấu hình evaluation/production thật chỉ sau audit
   đường chạy của artifact đó. Kiểm `Constants.extra.automatedBuild` thực:
   không để cờ CI chỉ phục vụ build bị hiểu nhầm là cấu hình evaluation sau này.
4. Thêm dấu hiệu build **PRE-INTEGRATION / OCR UNAVAILABLE** nhìn thấy được và
   manifest ngoài APK ghi rõ identity/engine/monitoring. Không đổi ý nghĩa dữ liệu
   OCR: Placeholder trả Unavailable, không giả recognized/no_text.
5. Thống nhất versionName/versionCode của baseline và bản update. Xác định người
   giữ signing key và đường dẫn local/secret input; không đưa key/password vào
   Git, chat, EXPO_PUBLIC hoặc log build. Có thể dùng debug-signed candidate
   nội bộ nếu cần, nhưng phải ghi rõ và không phát hành như final signed APK.

### 3. Hiện thực công cụ standalone local và kiểm âm

1. Helper mới phải kiểm đúng workspace/package/entry/lock/fingerprint; output nằm
   trong thư mục ignored được sở hữu. Không mutate/đè seed audit hoặc dữ liệu app.
2. Prepare CNG một lần khi cần, áp dụng Windows short CMake staging theo helper
   hiện tại. Tái dùng dependencies và Gradle cache; không hạ target SDK để né lỗi.
3. Build local với JS/assets/Hermes được bundle. Dùng ABI x86_64 cho emulator và
   arm64-v8a cho máy thật theo thiết bị đã chọn; ghi actual ABI, không gọi x86_64
   artifact là universal. Chưa chốt lệnh helper cụ thể khi chưa hiện thực helper.
4. Kiểm output-metadata/aapt/apksigner/zipalign/SHA, embedded JS/assets, package,
   version/min/target/ABI/certificate/debuggable. Không chỉ dựa vào tên file release.
5. Kiểm âm preflight: từ chối artifact .test/audit, entry sai, Fake, runtime toggle,
   thiếu bundled JS hoặc signing identity. M6 cho phép Placeholder có nhãn;
   final M7 phải từ chối cả Placeholder. Guard hiện tại mới là source/config
   preflight, chưa thay cho kiểm nội dung APK hoặc metadata thực.

### 4. Regression app thường trên API34

Chạy code trước, test sau mỗi thay đổi hợp lý; full gate một lần khi chốt milestone.
Không lặp lại native build nếu chỉ sửa JS và binary tương thích, nhưng standalone
thay đổi JS thì phải bundle/build lại để artifact chứa đúng code được kiểm.

- Normal Router: cold start, Library, Subjects, Camera/Gallery, Review/crop/rotate,
  Save/Preview. Save ảnh còn xem được khi OCR Unavailable; title Search còn hoạt động.
- Search global/scoped, subject/date filters, Clear, sort/pagination, dấu câu/
  ngoặc kép, phản hồi cũ, Preview-Back giữ ngữ cảnh; đừng dùng Fake để chứng minh
  normal engine đã nhận dạng chữ.
- Subject create/rename/delete, document edit/move/delete, lease/cleanup/restart.
- Batch: picker thứ tự/remove, confirm nhiều ảnh, partial failure/retry/cancel,
  force-stop/restart/receipt và cùng ảnh Preview. Fault chỉ trong fixture kiểm soát.
- Catalog: live GET/chọn nhập/duplicate, local rename giữ nguyên, restart offline,
  backend-unavailable không chặn local. Stub lỗi phải ghi rõ khác server thật.
- Font200%, nội dung dài/keyboard/safe area/touch targets và permission denial.
- Tắt Metro thật rồi cold start/force-stop/relaunch candidate để chứng minh
  standalone. Không uninstall hoặc xóa DB app có dữ liệu của người dùng.

### 5. Hard-case và thiết bị

- Chuẩn bị corpus synthetic rõ nguồn theo EMU-026 (mục tiêu1.000 document/
  10 MB OCR text). Nếu seed completed text để kiểm Search, ghi rõ fixture DB,
  không phải output Placeholder/ML Kit và không đưa lên telemetry.
- Đo cold/warm query+snippet n/avg/P50/P95, memory/CPU/DB/files với fixture/device
  định danh; báo mẫu thực, không suy ra thời gian truy hồi của người dùng.
- Session30 phút cho foreground/background/restart/serial work và tăng trưởng
  tài nguyên; Placeholder không chứng minh native OCR stability/performance.
- API33: cùng candidate SHA chạy bộ flow phù hợp, độc lập API34. Nếu chưa có
  thiết bị, đánh dấu Blocked cho gate tương ứng và tiếp tục phần độc lập.
- Máy thật: camera/refocus/retake/rotation/crop/flash có hỗ trợ, permission và ABI.
  Real OCR/readability/quality cuối cùng vẫn M7. Không giả lập ảnh camera thành
  bằng chứng môi trường giảng đường thật.

### 6. Upgrade, evidence và bàn giao candidate

1. Lấy baseline và update có cùng certificate, versionCode hợp lệ. Tạo fixture
   subjects/documents/images/receipts/index, kiểm trước/sau `adb install -r`.
   Signature mismatch phải báo; không uninstall âm thầm để làm install pass.
2. Ghi commit/dirty-source manifest, lock hash, native fingerprint, APK SHA,
   version/cert/ABI/min/target, device serial/API và engine/mode/monitoring.
3. Lưu evidence local vào Information hoặc output ignored; đưa summary kỹ thuật
   không private vào docs/PROGRESS. Không commit APK/key/participant data/env.
4. Full typecheck/lint/test:ci/check:production cùng kiểm artifact và matrix
   candidate. Failure bắt buộc chưa xử lý thì không tuyên bố M6 đạt.
5. Chốt riêng các điều kiện M7: bind factory ML Kit thật, native B1 khi cần,
   Sentry normal/evaluation release và final-wire, exact final signed artifact
   trên API33+API34/Metro off, >=5 participant ngoài nhóm và phân tích/cải thiện.

## Matrix kết quả cần điền khi chạy

Tất cả hiện **Not Run cho M6**; kết quả cũ chỉ là regression baseline.

| Case gốc | Phần M6 candidate | Phần giữ lại M7 |
| --- | --- | --- |
| EMU-025 | Normal Router/local journeys/offline/backend unavailable | Production OCR end-to-end/Gate F |
| EMU-026 | Fixture Search/hard-case/resources/30-minute applicable flows | Real-engine processing/resources |
| EMU-027 | API33 candidate install/local flows | Real OCR production API33 |
| EMU-028 | Physical acquisition/controls/ABI nếu có thiết bị | Real OCR quality/readability |
| EMU-029/030 | Standalone candidate same-SHA API34/API33 | Exact final signed production APK |
| EMU-031 | Same-certificate candidate baseline→update | Final production upgrade |
| EMU-032 | Metadata/bundle/signature/identity/negative guards | Production real-engine final freeze |

Không tick hoàn thành nguyên các case production/PR-19–21 chỉ từ phần M6.
Không thực hiện study thay người thật hoặc tạo số liệu participant tổng hợp.

## Phân công cần chuẩn bị

- Codex: hiện thực helper/guards/nhãn candidate, regression và sửa lỗi, build local,
  emulator/device được cấp quyền, evidence/manifest/tài liệu. Chỉ bắt đầu triển khai
  M6 khi task owner giao sau khi M5 đã được tích hợp.
- Công/Nguyên: review M5, tạo PR/merge; chọn Android API33/máy thật và người giữ
  signing key; bố trí >=5 người ngoài nhóm và consent/lịch test cho M7.
- Thành viên phụ trách báo cáo/design: chuẩn bị poster A0, landing APK/install/
  feedback, report và AI disclosure từ bằng chứng thật. Chưa có link APK final
  thì dùng trạng thái đang chuẩn bị, không công bố artifact audit/Placeholder là final.

Bước đầu sau khi mở task M6: xác nhận main chứa M5, branch riêng, chốt profile/
signing/version/thiết bị, rồi triển khai helper và negative guards. Chưa chạy build,
tạo key, cài SDK/AVD hoặc thay đổi app trong lượt chuẩn bị này.
