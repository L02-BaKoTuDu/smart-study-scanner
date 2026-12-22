# M7 — bản tích hợp nội bộ và các gate cuối

## Phạm vi hiện tại

M6 đã merge PR #21, base `4c3fb76a37d70d46bee7d2ebd70a384f341c16a5`.
M7 làm trên `mobile/m7-final-acceptance`, chưa stage/commit/push/merge.
Chủ task xác nhận **chưa có keystore cuối: chuẩn bị bản tích hợp nội bộ trước**;
nhóm đã có người và lịch kiểm thử ngoài nhóm, chưa có kết quả thu được.

## Thay đổi ứng dụng

- Bootstrap dùng `createMlKitOcrModule(files)` với cùng `PrivateImageFiles` của
  Library/Capture. Latin bundled 16.0.1, không tải model lúc chạy, không thêm SDK.
- Factory worker độc lập engine; public `ocr/module.ts` chỉ xuất factory thật và
  worker. Placeholder còn cho fixture lịch sử, không nằm trong bundle M7.
- Không có lựa chọn engine bằng env, màn hình hay runtime toggle. Fake chỉ ở test.
- Khi graph đóng: bỏ listener → dừng/đợi worker → dispose engine → đóng Capture →
  GC → đợi write coordinator → đóng SQLite. Các lần dispose đồng thời đợi cùng
  một promise; lỗi một bước không bỏ qua tài nguyên còn lại; lỗi trả ra không lộ path.
- Nếu startup thất bại sau khi tạo engine, engine cũng được dispose. Native đang
  chạy giữ lease đến khi hoàn tất; worker hủy hợp tác, không áp callback đã hủy.
- Không tự requeue các tài liệu failed của M6 khi upgrade. Người dùng chọn Retry
  hoặc lưu ảnh mới. Không sửa receipt, ID, lịch sử hay tự nhận lỗi cũ là thành công.

## Build và cài bản nội bộ

Từ thư mục `mobile`, dùng JDK/Android SDK đã cài:

```powershell
$env:JAVA_HOME='C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
node scripts/build-integrated.mjs --clone-native --version-code 6 --abi arm64-v8a,x86_64
node scripts/build-integrated.mjs --compile-prepared
node scripts/build-integrated.mjs --verify
node scripts/install-integrated.mjs <serial-từ-adb-devices>
```

Không chạy lại `--clone-native` khi chỉ cần build incremental; nó chuẩn bị lại
native workspace thuộc helper. Seed `.verification/app` phải có fingerprint
tương thích; sai fingerprint thì dừng, cần build native mới theo B1. Không hạ SDK.

Workspace riêng `.verification/integrated`, short CMake staging riêng `tmp/c7`
và `.verification/m7cxx`. Artifact/manifest nằm trong workspace ignored.
Không thay workspace/candidate snapshot M6. Helper M6 từ chối prepare source M7.
Hai helper dùng chung quy trình build/verify và installer kiểm certificate,
API/ABI, phiên bản, SHA, boot completion; chỉ `install -r`, không uninstall/clear.
Nếu cert không khớp, giữ nguyên app/dữ liệu và dừng.

Tên phiên bản `1.0.0-m7.6`, normal package, JS/assets bundled, release không
debuggable nhưng ký **Android debug key nội bộ**, Sentry **Noop**. Banner
`INTEGRATION / ML KIT OCR` ghi rõ monitoring off/final acceptance pending.
Source-map guard bắt buộc factory+adapter thật và loại Placeholder/Fake/test host.
Manifest có base commit, source-file hashes, source-manifest/lock/native/APK/map/
certificate identity. Base commit không đại diện các thay đổi chưa commit;
đối chiếu manifest source để biết chính xác nội dung build. Build proof ràng buộc
marker/APK/map; verifier còn so hash `sourcesContent` của các file app được bundle
với snapshot. Prepare lại nhưng chưa build không đủ điều kiện verify/install.
Router app root/project root và Metro cache version được pin theo workspace để
không dùng route cache của workspace M6 qua node_modules junction dùng chung.

## Kiểm trên APK tích hợp

Dùng ảnh fixture không riêng tư; không xóa library hiện có. Tắt Metro và bỏ adb
reverse. Trước mỗi ca ghi API, version, SHA và trạng thái mạng.

| Ca | Thao tác và kết quả cần quan sát |
| --- | --- |
| INT-01 | Cài/upgrade cùng cert, mở offline lần đầu, Gallery ảnh Anh/Việt, Save → OCR completed → Preview có chữ thật. Không dùng title trùng từ khóa kiểm. |
| INT-02 | Search bằng từ chỉ trong OCR → đúng ảnh; Preview/Back còn query/filter/scope. Force-stop/mở lại, chữ/index/ảnh vẫn đúng. |
| INT-03 | Lưu ảnh trắng → no_text thực, vẫn Preview/search theo title; không tạo chữ giả. |
| INT-04 | Retry một tài liệu failed từ M6 trên engine thật; không chạy trùng, callback cũ không ghi đè. Nếu không có fixture failed, giữ Pending, không sửa DB normal. |
| INT-05 | Save/Batch nhiều ảnh, chuyển background/resume/restart, cuối cùng mỗi receipt vẫn một document/ảnh đúng và OCR outcome thật. |
| INT-06 | Xóa document quanh thời điểm OCR; không hồi sinh document/FTS, app tiếp tục dùng được. Nếu timing không bắt được, ghi giới hạn và đối chiếu controlled race test. |
| INT-07 | Catalog có mạng, mất mạng không ảnh hưởng core offline. Không xóa môn/dữ liệu thật để tạo lỗi. |
| INT-08 | Redmi ARM64: camera thật → Save → text → Search → cùng Preview; pinching/font200% giữ kết quả M6 nhưng kiểm lại màn có OCR dài. |

Ghi kết quả thực tế ở phần checkpoint bên dưới; checklist này không phải bằng
chứng đã pass. Native fault/CAS tests M6 được giữ đúng profile, không gán cho APK này.

## Những gate còn phải chốt sau bản nội bộ

1. **Monitoring trên đường app thật:** normal bootstrap hiện vẫn ba gate false.
   M5 audit là profile riêng; không bật chỉ vì `.env.local` có DSN. Cần identity
   release/dist thực, final-wire allowlist và receipt/account đối chiếu trên đúng
   artifact với OCR thật, consent và môi trường evaluation. Fake/automated không
   được khởi tạo client thật. Không dùng bản Noop để kết luận có số liệu Sentry.
2. **Người dùng thật:** nhóm đã có người/lịch. Chốt SUS wording, corpus, nhiệm vụ,
   timeout và thứ tự đối chứng; dùng [protocol](m7-participant-protocol.md). Thu
   consent và dữ liệu riêng ngoài Git. Pilot nội bộ và kiểm kỹ thuật không thay
   >=5 người ngoài nhóm; phải có cải tiến và retest từ quan sát thực.
3. **Engine quality:** báo cáo E-OCR/KAN-7 vẫn có giới hạn; không lấy số lần OCR
   completed hoặc CER/WER làm bằng chứng đạt tiêu chí chất lượng thường >=80%.
4. **Signing:** Công/nhóm chọn custodian và keystore, lưu/password riêng. Không
   gửi key/password vào chat/Git. Cert khác debug key cần kế hoạch giữ dữ liệu;
   không tự gỡ app Redmi để cài được.
5. **Freeze cuối:** build một SHA cuối, ký key nhóm, chạy API33 và API34 cùng SHA,
   clean fixture install trên môi trường riêng + upgrade cùng cert, Metro off,
   offline core + backend + telemetry. Bản m7.6 không thay gate APK cuối.
6. **Bàn giao bài tập:** kết quả thực vào report/poster/landing/APK download và
   AI disclosure; remote CI và review sinh viên độc lập còn Pending.

## Checkpoint thực thi

APK nội bộ đã build/verify và kiểm core offline thực trên API33/API34. Chưa ghi
pass user study, telemetry, tất cả hard-case native hoặc final signing.

Build native đầu: Gradle thành công25m57s/621tasks, nhưng guard bundle **từ chối**:
Router context còn tham chiếu workspace candidate/M6, chứa Placeholder và không có
adapter ML Kit. Không cài APK này. Đã pin root/cache/name riêng, thêm so sánh nội
dung source-map và build incremental snapshot UI mới. Không coi Gradle exit0
là build tích hợp đạt khi provenance guard chưa pass.

Verifier hash ban đầu còn nhầm suffix `index.ts` của dependency; đã sửa so khớp
project-relative path chính xác và có regression test. Lượt compile/verify cuối
thành công1m39s,621tasks/40executed/581up-to-date. App source không đổi sau freeze.

| Identity | Giá trị |
| --- | --- |
| Version/package | 1.0.0-m7.6 / code6 / com.smartstudyscanner.mobile |
| APK SHA-256 | `7cc576fe208f6757e69bf7697bd5043a3c3d20140fd4e52ff7394f187365797d` |
| Bytes/ABI | 100127653 / arm64-v8a,x86_64 |
| Source-map SHA-256 | `cdb583a2139c318d7ced037534e03d8233a16905cd00d53a9a8470ef31875eb5` |
| Certificate SHA-256 | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` |
| Metadata | min24/target36/compile37; bundled JS; non-debuggable; aligned/signature verified |
| Signing/monitoring | Android debug internal-only / Noop; finalProductionAccepted=false |

Stable snapshot `.verification/m7-input/candidate-v6/` có APK/owner/artifact/build
proof, đã đối chiếu SHA. Source snapshot122files và lock khớp root;29doclinks pass,
index rỗng. Đây là self-review của agent, không phải review sinh viên độc lập.

Full gate trên source cuối: typecheck/lint/architecture122/production exit0;
**379/379tests,47/47suites,57.177s**. Lint loại riêng scratch cũ bundle.js/labels.mjs.
Lượt targeted trước đó chạy cùng build+AVD có55pass/1Searchtimeout5s; full gate khi
host rảnh chạy lại ca này pass, không đổi timeout/assertion. Không từ một timeout
suy ra chắc chắn nguyên nhân; chưa thấy lỗi tái hiện trong full regression cuối.

### API34 — normal standalone, same SHA6, offline

- Upgrade5→6/cùng cert,2tài liệu M6 còn nguyên; không uninstall/reset. Radios
  ban đầu và lúc nhận dạng1/0/0,font1.0,không adb reverse/Metro.
- Gallery fixture Anh → Save M7Api34En → queued → completed, text thật3dòng.
  Copy có feedback; query12345(chỉ trong ảnh,không title) tìm đúng Preview;
  Back giữ query. Force-stop/reopen vẫn tìm được và ảnh Preview đúng fixture.
- M6BaselineDoc cũ giữ title/môn/ảnh,explicit Retry failed→queued→completed.
  Tài liệu failed khác không bị tự Retry toàn bộ khi upgrade.
- Fixture trắng M7Api34Blank → processing→no_text/No text found,Preview và
  action Try OCR again còn dùng được. Không tạo chữ thay thế.
- Batch2ảnh Anh/Việt →2/2saved,bothOCRcompleted;force-stop/reopen receipt2/2,
  mở từng item thấy nội dung đúng loại ảnh. Android Picker trả thứ tự Anh rồi
  Việt,dù thứ tự tap khác;đã kiểm item thực,không suy ra từ tap order.
- Searchngoai tìm OCR ngoại tuyến của M7Batch2,snippet giữ dấu. Font200% gây
  Android configuration recreation về Library; mở lại Preview Việt,cuộn tới
  Copy/fulltext được;đã khôi phụcfont1.0. Không tuyên bố giữ route qua OS recreation.
- AVD dừng mềm sau kiểm,6docs(2cũ+4fixturemới) được giữ. Không có kết quả
  real-engine interruption/delete race/resource30min/Catalog-online hay máy
  thật mới trong những quan sát này. Race/fault test M6/controlled vẫn riêng.
- Raw XML/screenshots nằm `.verification/m7-input/api34-*`,chỉ ảnhfixture.
  Đây là functional integration,không benchmarkaccuracy/study/production signing.

### API33 — đúng SHA6, Android13, offline

- Upgrade5→6/cùng cert;5tài liệu M6 còn nguyên. Chuyển baseline0/1/1 sang1/0/0
  trước lần OCR,không adb reverse/Metro. SavefixtureVi với titleM7Api33Vi →
  queued→completed,text thật. Queryngoai chỉ ở nội dung ảnh tìm đúng Preview,
  snippet giữ dấu;Back giữ query.
- Force-stop/reopen,tìm lại ngoai mở đúng ảnhVi/text;ảnh đối chiếu được xem trực
  tiếp. Không dùng API34/minSdk để suy ra API33 pass.
- ReceiptM6Upgrade4 vẫn2/2,saved/failureOCR cũ giữ nguyên,không nhấnDone hay
  chạy lại batch cũ. Library6docs=5cũ+1fixturemới;không uninstall/clear.
- Đã khôi phục radios0/1/1,fontnull/default không đổi và dừng mềm AVD. Không
  có Redmi kết nối trong lượt này. XML/ảnh `.verification/m7-input/api33-*`.
- Quan sát chất lượng cụ thể: ảnh ghi KỸ nhưng OCR trả KÝ trên fixtureVi;app
  giữ nguyên text của engine. Đây là lỗi dấu quan sát được,không phải benchmark
  hay bằng chứng đạt/không đạt toàn bộ targetordinary>=80%.

### Kết luận phạm vi

Bản tích hợp nội bộ sẵn cho kiểm usability/core trên thiết bị tương thích; phải
ghi đúng identity và Noop khi thu. M7 **chưa nghiệm thu toàn bộ**: normal Sentry
audit,real-engine interruption/delete race/resource-session,Catalog-online trên
đúng artifact,Redmi engine thật,study+improvement/retest,quality disposition,
keystore/final exact APK,CI/student review còn Pending. M6/controlled evidence
được giữ riêng,không đổi nhãn thành kết quả runtime M7.
