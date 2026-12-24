# M5 — Backend Catalog và Sentry Monitoring

Ngày thực hiện: 19/12/2026. Nhánh: `mobile/m5-catalog-monitoring`.
Base: `de2b7a2d09335e52e8a70850af58d1a475f36ce8` trên GitHub main, đã xác nhận
chứa commit M4 `85ce64d088f9208d6bec063bd7b74e6400e894c9` qua PR #19.
Chưa commit, push hoặc merge M5.

## Chức năng đã hiện thực

### PR-17 — Catalog nhập môn mẫu

- Từ Subjects chọn **Import sample subjects**, tải `GET /api/subjects` qua HTTPS.
  Public API không cần tài khoản. Lượt kiểm server thực trả HTTP 200, 4 môn.
  Không gửi ảnh, OCR, query hoặc dữ liệu người dùng lên backend.
- DTO thực là `{success:true,data:[...]}`, chưa có pagination. Chỉ nhận tối đa
  100 ứng viên; giới hạn chuỗi response 256.000 code unit trước parse. Mỗi mẫu
  phải có ObjectId hợp lệ, tên 1–120 ký tự Unicode sau chuẩn hóa, code 1–20,
  màu hex và mô tả tối đa 500. Không lấy slideCount/keywordCount làm count local.
  Adapter chưa hỗ trợ pagination tương lai; khi server đổi contract phải cập nhật.
  Giới hạn response hiện là sau khi fetch đọc body, không phải streaming byte cap.
- Chọn từng môn trước khi nhập. Loading/empty/offline/server/timeout/invalid-response,
  Retry và refresh có thông báo riêng. Refresh lỗi vẫn giữ danh sách và lựa chọn
  cũ; không cho nhập khi đang tải hoặc đang commit.
- HTTP có deadline 15 giây, hủy khi rời màn hình, chặn phản hồi cũ. Deadline vẫn
  kết thúc nếu transport/body double không phản hồi AbortSignal.
- Library sở hữu transaction nhập. Tạo UUID local, lưu provenance vào
  `catalog_origins` có sẵn; không cần migration hay thay backend.
  Trùng tên NFC/whitespace/case thì liên kết môn local, giữ nguyên metadata và
  revision. Nhập lại cùng origin không tạo thêm môn; giữ cả tên đã sửa local.
- Các writer dùng chung WriteCoordinator. Lỗi giữa lô rollback toàn bộ. Mất xác
  nhận COMMIT được đọc lại provenance dưới cùng writer lock: xác nhận đã commit
  thì trả thành công; không xác nhận được thì trả trạng thái uncertain, không
  phát nhầm telemetry thất bại chắc chắn. Retry cùng lựa chọn vẫn idempotent.
- `catalog.import_completed` chỉ phát sau nhập thêm môn local, imported_count là
  số môn mới, không phải số lựa chọn/origin. GET, nhập trùng và chỉ liên kết không
  phát success. Chỉ lỗi local chắc chắn thuộc danh sách cho phép mới phát failure.
  Monitoring lỗi không làm thay đổi kết quả nhập.

### PR-18 — Nền tảng Monitoring và kiểm soát payload

Giữ SDK đã khóa: React Native 8.28.1 / core 10.75.2, không cài thêm SDK.

- Giữ Telemetry/Noop/Fake và các observer Save/OCR/Search hiện có; thêm observer
  Catalog vào graph. Không đổi tên hay mở rộng 9 event đã duyệt.
- Thêm `privateLogTransport.ts` ở ranh giới sau SDK enrichment. Dựng lại envelope
  chỉ có manual log hợp lệ, timestamp, environment/release/SDK và bounded
  attributes; thay SDK trace bằng sentinel cố định (xem checkpoint bên dưới), bỏ user/device/scope, attachments,
  event/transaction/session và các loại envelope khác.
- Payload v2 yêu cầu `infer_ip:never`, `infer_user_agent:never`. Điều này không
  chứng minh chính sách lưu IP phía server; cần kiểm account thật.
- Dùng createTransport của SDK với buffer memory 16 request, HTTP timeout 10s,
  không persistent/offline/native queue. Không gửi credential/cookie, không
  custom header từ scope hoặc dữ liệu nghiệp vụ.
- Trong cấu hình manual Logs đã có điều kiện bật: `enableNative:false`,
  `sendClientReports:false`; các opt-out tracing/session/console/breadcrumb
  hiện có được giữ. Transport này chỉ dành cho usage logs, **không nghiệm thu
  native crash/diagnostic delivery**. Các hook diagnostic cũ được giữ nhưng
  envelope event không được chuyển qua transport usage này. Nếu cần kênh crash
  riêng phải audit và duyệt riêng trước khi bật.
- App hiện **vẫn Noop**: privacyReady=false, accountReady=false, wireVerified=false.
  Đây là gate của app thường; account/project hiện đã được kiểm trong profile riêng bên dưới.
  Thêm consent hoặc DSN không vượt được các gate này. Fake/automated không
  khởi tạo client Sentry.

Tham khảo giao thức: [Sentry Logs wire format](https://develop.sentry.dev/sdk/telemetry/logs/#wire-format),
[JS log filtering options](https://docs.sentry.io/platforms/javascript/configuration/options/#beforesendlog).
Khả năng cụ thể được đối chiếu source/types **SDK đã cài**, không lấy ví dụ của
SDK mới để mặc định áp dụng cho bản đang khóa.

## Bằng chứng kiểm thử Catalog — checkpoint trước khi có account

- TypeScript app + tests: exit 0.
- Targeted Catalog/HTTP/SQLite/UI/Sentry suites: **51/51**, 5 suite.
- Toàn bộ `test:ci`: **340/340**, **39 suite**, exit 0; architecture:
  **118 production files**, không có import cấm/cycle.
- Production preflight: exit 0.
- Lint: exit 0 với `--max-warnings=0`; loại hai scratch file đã có sẵn
  `bundle.js`, `labels.mjs` bằng ignore-pattern ở command, không đổi .gitignore.
- Test SDK dùng serializeEnvelope/createTransport thật, **request double cục bộ**,
  không init client thật hoặc gửi Sentry. Kết quả này chưa chứng minh enrichment
  thực trên Android, Sentry receipt, account policy hoặc dashboard/query.
- Full suite ban đầu trong sandbox lỗi EPERM ở temp/AppData Windows và bị ngắt;
  đã chạy lại ngoài sandbox và đạt 340/340. Không sửa test preflight để né quyền.

## Kiểm thử API34

- Thiết bị thực thi: `emulator-5554`, API34 x86_64, APK verification
  `com.smartstudyscanner.mobile.test`. SHA-256 APK đang cài và file build khớp:
  `73F996F886C80C5F30D93515DC9F9298BCB2C839004E4A3520938CFE8B251A8B`.
- B2: dùng APK native tương thích; không rebuild vì không đổi native/dependency.
  Native fingerprint `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`.
  Snapshot JS `.verification/m3-ui` khớp 137 file JS/TS trong src/app/test-support
  của checkpoint Catalog lúc đó, SHA-256 manifest nội dung:
  `1724e208eed437fc403fedfde3a966184bca80d37a4b3b92b2cd37bf5d8ed00d`.
- **EMU-022, phần chức năng API34:** GET HTTPS thật hiển thị 4 môn. Lượt đầu
  timeout và Retry sau đó thành công. Đã nhập 2 môn, có đúng 2 local subject /
  2 origin; lựa chọn có mẫu đã nhập chỉ thêm mẫu mới. Đổi tên môn thành
  `Local Algorithms`, chọn lại cả 2 origin và nhập lại: báo already available,
  vẫn 2 môn / 2 origin, giữ tên sửa. Local FakeTelemetry vẫn 2 success event
  (mỗi lần thêm 1 môn), nhập trùng không tăng event. Không gửi lên Sentry.
- Tắt mạng thật: airplane=1, wifi=0, data=0. Refresh API báo Offline nhưng giữ
  danh sách cũ. Force-stop/relaunch vào **tiến trình mới**, mở lại DB: 2 môn /
  2 origin còn nguyên; không tải lại từ server. Telemetry process mới = 0.
- **EMU-023, phần chức năng API34:** probe public local **5/5** khi offline:
  Save vào môn đã nhập, runner Placeholder ghi failed đúng sự thật, title
  Search tìm thấy, lease ảnh thành công, count môn = 1. Mở Preview thật hiển thị
  cùng title/môn/ảnh và OCR failed. UI Subjects có Computer Networks: 1 document,
  Local Algorithms: 0, Uncategorized: 0. Không claim recognized/no_text thực.
- UI stub Server / Timeout / InvalidResponse đã chạy riêng và có thông báo đúng.
  Sau cả ba: 2 môn / 2 origin / 1 document không đổi. Đây là **CatalogSource
  error fixtures rõ ràng**, không phải backend thực trả 503/JSON sai; HTTP
  status/JSON/transport lỗi được kiểm riêng bằng adapter tests.
- **Font 200%:** tải lại GET thật, kiểm header, mô tả xuống dòng, cuộn tới
  Operating Systems, chọn checkbox => Import selected (1), footer vẫn truy cập
  được trong safe area. Không nhập thêm mẫu. Đã sửa padding bottom của màn
  Catalog theo kết quả nhìn/thao tác trên emulator; affected presentation suite
  4/4 pass, sau đó full gate cuối 340/340 pass.
- Font đã khôi phục 1.0; radios khôi phục đúng ban đầu: airplane=1/wifi=0/data=0.
  App verification và Metro của lượt M5 đã dừng, DB fixture giữ lại. M5 dùng
  snapshot m3-ui có junction dependencies sẵn. Cache dependencies của
  `.verification/app` đã được đánh dấu cần chuẩn bị lại sau lượt copy bị ngắt;
  không dùng partial cache làm bằng chứng và không đổi dependency lock.
- Ảnh evidence local riêng ở Information: `m5-import.png`, `m5-offline.png`,
  `m5-font200.png`, đã được xem trực tiếp khi kiểm. Không đưa ảnh vào telemetry.
  Actual product screens/public ports được chạy trong host test riêng; **chưa
  thay cho smoke Router/normal-package/standalone candidate ở M6/M7**.

Phạm vi: APK verification tương thích, test-only host riêng, không phải APK
standalone final. Không đổi binding OCR: Placeholder trong app thường và host
Catalog; ML Kit thật vẫn chờ M7. Không dùng kết quả này làm bằng chứng API33,
thiết bị thật hoặc đánh giá participant.

## Checkpoint Sentry thực — 19/12/2026

### Tài khoản và quyền riêng tư

Công đã đăng nhập Chrome và cấu hình `.env.local`; không cần gửi thêm token.
Project kiểm thử riêng `smart-study-scanner`, ID `4512627430522880`, platform Expo.
Đã đọc Logs/Project Settings trên phiên Chrome được cấp phép. Không thay đổi billing,
khởi tạo trial, mở rộng quyền GitHub hay upload source map.

- Data Scrubber và default scrubbers đã bật. **Đã bật Prevent Storing IP Addresses**
  cho project và xác nhận lưu. Đây là thay đổi server duy nhất của lượt kiểm.
- Developer plan có Business trial sẵn, hết 02/01/2027; không phải nâng cấp do agent.
  Trang Usage ghi Logs 500 GB trong kỳ 19/12–18/01 (5 GB base + 495 GB gifted).
  Không suy ra gifted quota/trial là vĩnh viễn; cần kiểm lại trước buổi đánh giá.
- [Tài liệu Logs hiện tại](https://docs.sentry.io/product/logs/) nêu query window
  Developer 7 ngày, Team 14, Business 30. UI hiện cho chọn tới Last 30 days;
  chưa có dữ liệu cũ để chứng minh cửa sổ lịch sử thật. Không coi trial là quyền
  Business lâu dài. [Trang sản phẩm Logs](https://sentry.io/product/logs/) nêu
  retention 30 ngày trên các plan này. Retention và query window khác nhau;
  các trường `retention_days:0` trong export không chứng minh dữ liệu lưu vô hạn.

### Profile Android thật và ranh giới

Thêm `monitoring-verification/` và `scripts/monitoring-verification.mjs` để chạy
**SDK React Native JS thật**, riêng khỏi app thường và app `.test` dùng Fake.
Profile chỉ khởi tạo sau thao tác explicit; đối chiếu development mode, consent,
package, config, project, version và fingerprint/hash của APK đã build.

- API34 x86_64, emulator-5554; package `com.smartscannermonitoringaudit`, 1.0.0 (1).
- APK SHA-256 `209d37bd7620ac04eae0c46485b83baef27bd0164676a814a23d99c2606b807d`.
- Native fingerprint `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`.
- Gradle assembleDebug **BUILD SUCCESSFUL**, 17m51s, 368 task; dùng native seed
  đã xác minh tương thích, namespace riêng và Windows CMake helper hiện có.
  Không đổi dependency hay patch thư viện. Fresh Expo package-refactor trên
  Windows bị treo nên không dùng kết quả prebuild bị ngắt làm bằng chứng.
- `onReady.didCallNativeInit=false`; PackageList và 3 merged manifest không có
  native Sentry. `enableNative=false`, native nagger/client reports off.
  Không có crash/session/attachment/console/native-log channel trong profile này.
- SDK Logs cần release trong client options; profile lấy identity thực từ Gradle
  output-metadata/APK, dùng `com.smartscannermonitoringaudit@1.0.0+1`.
  Không lấy release giả từ test hay đoán từ tên branch.
- 141 file src/app/test-support/profile khớp byte với snapshot chạy Metro;
  SHA-256 manifest `a8d254a8524d15bf33bed19f47775b167ac924f1d7e7e6d463f3f473d0aa6592`.
  Đây là debug APK + JS qua Metro, **không phải signed standalone**.

### Lỗi tương thích đã phát hiện và sửa

Lượt gửi đầu HTTP 200 nhưng Sentry Stats báo **Invalid 2.2 kB, Accepted 0**.
Không lấy HTTP 200/flush=true làm bằng chứng nhận log. Đối chiếu
[schema Relay](https://github.com/getsentry/relay/blob/master/relay-event-schema/src/protocol/ourlog/mod.rs)
cho thấy `trace_id` là trường bắt buộc. Transport đã loại bỏ SDK trace nên payload
bị loại. Sửa bằng **sentinel cố định** `00000000000000000000000000000001`, dựng
mới tại transport, không giữ trace gốc. Đây chỉ là trường giao thức, không phải
user/document/session ID, không chứng minh có distributed trace và không dùng
trace UI để phân tích người dùng. Kiểm exact serialized body từ chối trace khác.

Payload giữ version2/infer_ip=never/infer_user_agent=never, chỉ event enum/numeric
đã duyệt + environment/release/SDK/timestamp + sentinel. Không gửi ảnh, OCR text,
title, query, subject, URI, raw exception, SDK/user/device identifier. HTTP không
cookie/credentials/custom business headers. Account IP prevention là lớp bổ sung;
không thể chứng minh provider không bao giờ xử lý IP mạng ở hạ tầng bằng app audit.

### Bốn pha thực thi

Mỗi pha dùng DB/ảnh fixture riêng, SQLite/files/Search/use case thật, không Fake
OCR/telemetry. Catalog online GET thật; pha offline dùng lại candidates công khai
đã đọc. Lỗi có chủ đích dùng trigger SQLite hoàn tác trong fixture. 17 kiểm tra
nghiệp vụ/pha: nhập 2 môn, duplicate/replay không thêm event, rollback lỗi,
Save ảnh tổng hợp, receipt replay, rollback Save lỗi, 3 Search có kết quả + 3
Search rỗng, exclusion refresh/stale, kiểm trạng thái pending và lease ảnh.
Không chạy engine nên không phát event OCR hoặc giả kết quả nhận dạng.

| Pha | Kiểm tra nghiệp vụ | Log tại transport | HTTP 2xx thật tới Sentry |
| --- | ---: | ---: | ---: |
| Local | 17/17 | 10 | 0; response 200 là capture cục bộ, ghi rõ LOCAL ONLY |
| Remote | 17/17 | 10 | 1 batch / 10 log |
| Reject | 17/17 | 10 | 0; request port ném lỗi có kiểm soát |
| Offline | 17/17 | 10 | 0; airplane1/wifi0/data0 thật |

`flush=true` ở Reject/Offline chỉ nghĩa buffer đã xử lý xong, không phải delivery.
Sau khi kết nối lại và refresh server, tổng vẫn **10 log**, không có resend từ
hai pha lỗi. Đây là quan sát trong cửa sổ kiểm, không phải bảo đảm exactly-once
hoặc không bao giờ mất/trùng. Transport dùng memory buffer16/timeout10s, không
persistent queue. Không hứa giữ log sau kill/crash/offline/rate limit.

### Receipt, export và các phép tính đã đối soát

Đã nhìn thấy 10 log trên Sentry Logs, mở chi tiết Search kiểm thuộc tính.
Export bằng UI **JSONL / All Columns / 10 (All)**; file đủ 10 dòng/10 ID server
khác nhau. Đối chiếu 10/10 mẫu gửi–nhận theo event, timestamp chính xác, severity
và từng attribute numeric/enum; cùng project, environment `monitoring-verification`,
release trên, UTC **[2026-12-19T15:42:55.466Z, 2026-12-19T15:42:58.203Z)**.
Đã kiểm tất cả key export: không user/device/IP/title/query/URI/content; provider
thêm row/project/org ID, payload size, observed timestamp và sample-rate metadata.
Client/server sample rate của cả 10 dòng = 1; không suy ra toàn bộ traffic tương lai.

| Event nhận thật | Số log | Ý nghĩa |
| --- | ---: | --- |
| document.saved | 1 | Save mới, source gallery |
| document.save_failed | 1 | database_unavailable do fault kiểm soát |
| search.performed | 6 | 3 kết quả=1, 3 kết quả=0; 3 global + 3 subject |
| catalog.import_completed | 1 | imported_count=2, không phải 2 log |
| catalog.import_failed | 1 | database_unavailable do fault kiểm soát |

Query UI đã chạy: `environment:monitoring-verification release:"com.smartscannermonitoringaudit@1.0.0+1" message:search.performed tags[result_count,number]:0`
trả **3 matches of 10 logs**. Tên custom numeric field phải có type;
`result_count:0` trần bị UI xem như string không hợp lệ. Không coi lần nhập sai là pass.
Dùng complete report export để tính trung bình/percentile (không khẳng định đã
kiểm các aggregate function P50/P95 của UI).

- Search duration n=6, đơn vị ms: 6.271500, 8.020900, 10.495100,
  10.856200, 11.111400, 17.964400.
- Mean **10.786583 ms**, nearest-rank P50 **10.495100 ms**, P95 **17.964400 ms**.
  Cách tính: sort, phần tử ceil(p*n); không tráo với thuật toán percentile của UI.
- Q=6, Q0=3 → no-result rate **50%**. S=1, Fs=1 → S/(S+Fs) **50%**.
  Mẫu nhỏ và cố tình tạo lỗi; **không phải chất lượng app hay task success của
  người dùng**. Search đo query/snippet trên fixture rất nhỏ/emulator, không
  phải end-to-end interaction/performance benchmark hoặc corpus300 của M2.
- OCR A/C/F/no_text/retry và crash-free sessions: **N/A**, chưa thu/không cấu hình.

Bằng chứng riêng trong Information (không Git): `m5-sentry-final-audit.json`,
`m5-sentry-received-all.jsonl`, `m5-sentry-reconciliation.json`,
`m5-reconcile.cjs`, `m5-sentry-source-manifest.json`. Có thể chạy lại
`node Information/m5-reconcile.cjs` từ repo root, chỉ đọc file local, không gửi log.
Các file local/remote-audit cũ là lịch sử lượt trước khi sửa, không dùng làm kết quả cuối.

### Gate và việc tiếp theo

| Gate | Kết luận hiện tại |
| --- | --- |
| AC-17.1–4 / EMU-022/023 | Đạt phần Catalog API34, xem checkpoint Catalog ở trên |
| AC-18.1 / EMU-024 non-OCR | Đạt controlled SDK Android: receipt 10 log thật |
| AC-18.2 | Đạt profile riêng JS-only/final-wire/server settings/failure isolation; normal signed APK/native crash/API33 chưa nghiệm thu |
| AC-18.3 | Đạt complete JSONL report reconciliation + numeric filter thực; retention/query/quota giới hạn được ghi rõ |
| AC-18.4 | Đạt regression: typecheck/lint/production guard exit0; **356 test / 40 suite**, architecture118 |
| Real OCR / app production/evaluation | Pending M7; không được tính bằng fixture pre-integration |
| Remote CI / student review | Pending, không tự coi là đã review |

**M5 đã đủ bằng chứng kiểm chứng non-OCR trong profile kiểm soát. App chính vẫn
Noop với cả ba gate false**. Không đổi global flag chỉ từ bằng chứng debug profile.
Khi chuẩn bị candidate M6/M7 cần cấu hình identity/release thật, audit chính đường
khởi tạo/transport/artifact đó và bật consent có kiểm soát; không copy hardcoded
project/package của audit vào app chính. Đặc biệt cần kiểm release thực được nạp
trong client options trước khi bật, vì hook hiện bỏ log thiếu release.

Công không cần làm thêm bước đăng nhập/token cho M5. Bước tiếp theo là review
diff M5 rồi commit/push khi có chỉ thị riêng; tiếp đó chuẩn bị M6 và bind ML Kit
ở M7 theo HANDOFF. API33/thiết bị thật, signed APK/Metro off, real OCR, study >=5
người ngoài nhóm, tài liệu/poster/landing/report và student review vẫn còn.
Chưa tự triển khai M6/M7 hoặc thao tác Git delivery trong lượt này.

Đã dừng app audit và Metro riêng; font1.0, airplane1/wifi0/data0 khôi phục đúng
ban đầu. Các APK, fixture DB và evidence giữ lại; không reset app khác hay sửa env,
.gitignore, data và scratch đã có. Lần gửi sai schema vẫn có thể hiện ở dropped
logs/stats của project kiểm thử; lọc theo release/window và không dùng biểu đồ
dropped tổng làm denominator người dùng. Không xóa dữ liệu server để che lượt lỗi.

## File chính

- `src/features/remote-catalog/`: contract, HTTP adapter, screen, factory/observer.
- `src/features/library/domain/catalog.ts`, `data/SqliteSubjectImporter.ts`:
  transaction/provenance/ack reconciliation.
- `app/catalog.tsx`, Subjects route/screen, `bootstrap/createApplication.ts`: DI/UI.
- `src/core/infrastructure/monitoring/privateLogTransport.ts`,
  `bootstrap/createEntryMonitoring.ts`: guarded final-envelope transport.
- `__tests__/{unit,integration,presentation}/`: HTTP/import/UI/privacy regression.
- `test-support/native/CatalogVerificationHost.tsx`: isolated API34 scenarios.
- `jest.config.js`: map core tới CJS **cùng bản khóa** trong Jest; production
  vẫn dùng export React Native của SDK qua Metro.
- `.env.example`: API base URL và consent; không có secret.

Giữ nguyên các file riêng có từ trước: .gitignore, data/, Information/, các scratch
file mobile. Không add/stage/commit/push. Independent student review còn Pending;
AI contribution đã được ghi trong AI_ASSISTANCE.md.
