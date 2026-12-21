# M6 — rà soát gate và điều kiện sang M7

Ngày rà soát: 21/12/2026. Branch `mobile/m6-preintegration-apk`, base main
`2496c80`. Chưa stage, commit, push hoặc merge. Đây là kiểm bản pre-integration
Placeholder/Noop, không phải nghiệm thu production PR-19–21/Gate F/G.

**Kết luận:** các gate kỹ thuật M6 trong phạm vi local đã chốt với các giới hạn
bằng chứng bên dưới; có thể bắt đầu phần tích hợp M7 khi Công giao. Chưa bắt
đầu M7 trong lượt này. Review sinh viên/CI và các đầu vào nghiệm thu do nhóm
phụ trách vẫn Pending; không dùng kết luận kỹ thuật để thay những trách nhiệm đó.

## Bằng chứng giữ nguyên

| Gate | Kết quả và phạm vi |
| --- | --- |
| Mã nguồn | Full gate đã chạy: typecheck/lint/production pass; 371 test/44 suite, architecture119. Không chạy lại nguyên bộ khi app source không đổi. |
| Rà recovery có mục tiêu | Lượt mới: storage-schema/library-save/batch-import, 30/30 test, 3 suite, exit0. Host SQLite thật; file/fault doubles theo từng test, không gọi là Android runtime. |
| Nguồn probe/candidate | 119 file production khớp marker; probe dùng cùng `src/`. Lock và native fingerprint không đổi. |
| Candidate m6.4 | Hai ABI arm64-v8a/x86_64; cùng APK trên API33/34, guards/signature/bundle/alignment pass; debug key nội bộ. |
| Redmi | Các ca PHY-01..10 đã có kết quả theo checklist; autofocus/landscape/low-light flash/denied Gallery đã chốt trong điều kiện quan sát. PHY-11 N/A do cài mới. |
| Search tải lớn | 1.000 document/10.486.000 byte text synthetic, 30 warm mẫu; first629,2/p50263,6/p95349,5/reopen263,2ms ở lượt idle; giữ riêng lượt dưới tải build không đạt. |
| Session | m6.3: 30phút00,849giây,31mẫu/6Home-resume/1PID, PSS83,4→88,1MiB. Resource path không đổi, không gán thành session exact m6.4/m6.5 hoặc native OCR. |
| Catalog/Noop | GET/import/chống trùng/local offline đã kiểm; normal monitoring vẫn Noop. Audit Sentry M5 là bằng chứng riêng, chưa có activation production. |

## Kết quả chốt bổ sung

| Gate bổ sung | Kết quả thực |
| --- | --- |
| Native storage API33 | 8/8; SQLite/files thật, WAL/FK/FTS, rollback, migration lỗi có backup và file không tồn tại. DB verification riêng. |
| Native public Save API33 | 7/7; public command thật, trigger rollback và mất ACK có kiểm soát, giữ draft/compensate orphan/reconcile receipt. |
| Restart process thật | Storage3/3, Save3/3; probe read-only/replay sau force-stop, không reseed để tạo pass. |
| Native Batch fault/recovery | StorageFull được tiêm sau commit đầu;1/2Saved+1failed. Restart giữ partial;Retry remaining→2/2Saved;Done về môn đúng2documents,không duplicate. OCR ở host này là Fake,không phải chất lượng nhận dạng. |
| App update4→5 API33 | Matched certificate/install-r thành công,cold5053ms. Active Batch receipt2/2 giữ nguyên;Preview ảnh tổng hợp đọc được. Batch cũ đã Done không dùng làm baseline. |
| Standalone m6.5 API33 | Metro dừng/reverse gỡ,cold1775ms;queryM6Upgrade4 trả đúng2tài liệu,PreviewBack giữquery. |
| Standalone m6.5 API34 | CùngSHA,install-r4→5/cold1642ms;airplane1/wifi0/data0,Metrooff,giữ2doc/môn/ảnh cũ;titleSearch→đúngPreview→Back giữquery. |

Các fault có chủ đích chỉ tồn tại trong `.test`;không fill bộ nhớ hay làm hỏng
DB của app thường. Native binary verification SHA
`73f996f886c80c5f30d93515dc9f9298bcb2c839004e4a3520938cfe8b251a8b`,
fingerprint `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`;
B2 dùng snapshot mới và cùng `src/` với candidate. Đây không phải exact release
fault injection. Các public adapters/transactions được kiểm bằng runtime thật
và targeted tests;normal candidate kiểm persistence/upgrade/UI riêng.

### Artifact cập nhật

- m6.5/code5,100.118.389byte,arm64-v8a+x86_64,min24/target36/compile37.
- SHA256 `4817f872e50bee62fd87b39386cfde94f99a15f38e0306d45b55a599b0a3f600`.
- Source map `abfef7ec1e987fbb47e8c27ec5af46ebcd3e477c6850dd4aff910b9dd1a3b13b`;
  certificate `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`.
- Build exit0,11m43s,119executed/502up-to-date. Snapshot giữ ở
  `.verification/m6-input/candidate-v5/`;m6.4 giữ riêng. Cùng119source/lock,
  chỉ tăng version candidate để kiểm update;không đổi engine/monitoring/schema.
- Installer bổ sung chặn `sys.boot_completed !=1` trước verify/install.
  Syntax/scoped lint và7/7guard tests pass. Không cần rebuild APK cho helperhost.
- AVD API33 có lượt boot chưa ổn/Package Manager không sẵn và popup SystemUI
  treo. Sau boot riêng87663ms,boot_completed1 và đóng đúng dialog,update/flow
  chạy được. Giữ ghi nhận,không tự quy thành app crash hay bỏ qua thất bại.

Các kiểm có fault dùng composition được kiểm soát theo quy định fixture;
không bổ sung fault hook vào APK release để ép “exact release fault injection”.
Mã production giữa probe/candidate đã được đối chiếu hash. Đây là cách chốt
phần recovery của M6;không tuyên bố đã thực hiện hết mọi lỗi hệ thống trên
release hoặc thử làm đầy bộ nhớ thật. Các luồng bình thường/persistence được
kiểm riêng trên APK thường. M4 proof còn được giữ cho các nhánh không thay đổi.

Kết thúc lượt:Metro đã dừng,reverse8081 đã gỡ,cả hai AVD tắt mềm,userdata giữ
nguyên. Redmi không bị thao tác thêm trong lượt rà gate này;vẫn giữ7doc từ ca
máy thật. API33 hiện có5normalfixture và DBverification tách riêng;API34 giữ2doc.

## Thứ tự triển khai M7 được đề xuất

1. Review/ghi nhận packet E-OCR đã bàn giao;bind factory trong graph,lifetime,
   error mapping và image lease. Chỉ triển khai khi Công giao phạm vi M7.
2. Build tích hợp một lần khi native/config cần đổi;kiểm functional offline trên
   API34/API33/Redmi. Không dùng benchmark KAN-7 để tự đánh dấu target80% đạt.
3. Chốt normal monitoring/consent/release/privacy/final-wire trên đúng artifact.
4. Nhóm review độc lập và tuyển người tham gia;chốt key custody trước khi freeze
   bản beta để tránh đổi certificate muộn. Candidate đang ký debug: installer
   phải dừng nếu certificate khác,không tự gỡ app Redmi để vượt lỗi. Dùng AVD
   fixture riêng/phương án dữ liệu được chủ máy chấp thuận cho signing final.
5. Thu kết quả >=5người ngoài nhóm,cải thiện/retest,freeze/kiểm exact final APK,
   cập nhật report/landing/poster. Git delivery vẫn cần chỉ thị riêng của Công.

## Điều kiện và phạm vi M7

- Factory `createMlKitOcrModule(images)` đã có. M7 cần review packet E-OCR và
  nối vào graph thật, cùng reader/lease/lifetime hiện có; không viết engine mới.
- Kiểm Save→OCR/FTS→Search→đúng Preview, offline lần đầu, no_text/failure/Retry,
  restart/delete và telemetry với engine thật. Bản Placeholder không đáp ứng.
- Sentry normal/evaluation cần release/environment/consent, allowlist/final-wire,
  receipt và đối chiếu mất dữ liệu/sampling trên đúng artifact. Không dùng audit
  `.test` hoặc event Fake làm kết quả người dùng.
- Công/nhóm chốt người giữ key, nơi lưu/password riêng, certificate/version và
  quy trình ký cuối. Không in secret vào log/Git/EXPO_PUBLIC. Candidate helper
  hiện buộc debug key; không dùng nó để tuyên bố đã ký production.
- Công/Nguyên tuyển >=5 người ngoài nhóm, consent, corpus/task/SUS đã thống nhất;
  [protocol](m7-participant-protocol.md) mới là biểu mẫu, chưa có study kết quả.
- Freeze một APK cuối và kiểm đúng SHA trên API33/API34, clean fixture install
  và upgrade cùng certificate, Metro off; cập nhật báo cáo/poster/landing bằng
  bằng chứng thật. Không upload/phát hành trong phạm vi rà soát này.

Remote CI và review người độc lập vẫn Pending. Đó không phải kết quả agent có
thể tự chứng nhận bằng self-review. Chủ task chưa cho Git delivery; không tự
đổi branch, commit, merge hoặc bắt đầu binding M7 ở lượt này.
