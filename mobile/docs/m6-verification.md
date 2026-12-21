# M6 — bằng chứng candidate và trạng thái kiểm thử

Đang thực hiện trên `mobile/m6-preintegration-apk`, từ main `2496c80` đã chứa
M5/PR #20 (`7e23d4c`). Công yêu cầu **chưa stage, commit, push hay merge**.
File này ghi bằng chứng M6; [m6-preparation](m6-preparation.md) là kế hoạch ban
đầu trước khi M5 được merge. Không dùng số liệu M5 làm kết quả mới của M6.

**Artifact mới nhất: m6.5/code5**,SHA256
`4817f872e50bee62fd87b39386cfde94f99a15f38e0306d45b55a599b0a3f600`.
Build11m43s,100118389bytes,haiABI;source119/lock/source map như m6.4. Cùng APK
đã qua update4→5/standalone titleSearch/PreviewBack trên API33 vàAPI34,Metrooff.
Active Batch receipt2/2 giữ nguyên trên API33;native fault/restart probes đã chốt.
Xem [gate review](m6-gate-review.md) để biết phạm vi kết luận sẵn sàng M7,
identity và giới hạn. Những mục bên dưới giữ bằng chứng theo phiên bản lịch sử.

**Mốc trước đó: m6.4/code4.** QA normal Router tìm thấy Back to
Subjects sau Batch từ Library dùng global history và quay về Library, giữ màn
chi tiết trong tab Subjects. Route đã sửa sang `dismissTo('/subjects')`, hai
regression pass và **đúng chuỗi Library→Batch→Done→môn→Back đã pass trên APK4**,
về Subjects index có lối vào Catalog. Bằng chứng m6.3 bên dưới giữ riêng theo
artifact, không gán thành kết quả exact APK4.

| APK bàn giao | Kết quả thực |
| --- | --- |
| Version/package | 1.0.0-m6.4 / code4 / com.smartstudyscanner.mobile |
| ABI/SDK | arm64-v8a + x86_64;min24/target36/compile37 |
| Bytes/SHA256 | 100.118.389 / ac393f4afa391a216d43a9d07baa395e427abacc819dbd995d650345923dc55c |
| Source map SHA256 | abfef7ec1e987fbb47e8c27ec5af46ebcd3e477c6850dd4aff910b9dd1a3b13b |
| Cert | fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c;Android debug key nội bộ |
| Build | exit0,16m07s;119executed/502up-to-date;không clean |
| Artifact guard | Signature/16KiB alignment/JS+assets/source map/launcher/package/version/ABI pass;non-debuggable |
| Composition | Placeholder unavailable / monitoring Noop;không phải production MVP |
| Bản giữ riêng | .verification/m6-input/candidate-v4/app-release.apk,manifest và source marker cùng thư mục |

API34 code3→4 install-r cùng cert,không uninstall/clear,cold Statusok3700ms;
M6BaselineDoc còn nguyên. Batch1fixture có base title bắt buộc đã lưu và xác
nhận parent-back fix ở trên. Bước đầu bỏ trống title bị validation chặn,không
tạo document;điền title hợp lệ rồi mới import. Đây là negative UI case,không
phải lỗi validation. Phiên USB trước đã dùng APK4;artifact bàn giao mới nhất là APK5 ở đầu báo cáo.

## Phạm vi đã hiện thực

- Candidate giữ normal Router/package và Placeholder OCR, monitoring Noop.
  Có nhãn PRE-INTEGRATION / OCR UNAVAILABLE; không giả văn bản nhận dạng.
- Helper build local, kiểm metadata/chữ ký/alignment/bundled JS/source map và
  manifest nguồn; từ chối entry test/audit/Fake hoặc composition engine thật.
- Installer chọn serial tường minh, kiểm API/ABI/certificate/version, backup
  base APK và chỉ install-r. Không clear data/uninstall/downgrade.
- Sampler session 30 phút có duration/sample/completed/error thực; chưa chạy
  đủ thì không xem là đạt. Đây không phải đo native OCR/crash-free sessions.
- Probe riêng trong `.test`: SQLite/FTS/Search/snippet thực với 1.000 tài liệu
  và 10.486.000 byte text tổng hợp; không dùng engine/telemetry hay DB app thường.
- Tối ưu nhánh ASCII trong folding, giữ hành vi Unicode và bản đồ offset UTF-16;
  không thay SQL/FTS/migration/OcrEngine. Có test so với thuật toán trước.
- [Checklist Redmi](m6-physical-device-checklist.md) và
  [protocol người dùng ngoài nhóm](m7-participant-protocol.md) đã chuẩn bị.

## Artifact baseline thực đã build

| Thuộc tính | Kết quả thực |
| --- | --- |
| Version | 1.0.0-m6.2 / code 2 |
| Package | com.smartstudyscanner.mobile |
| ABI | **Chỉ x86_64**; không dùng để cài điện thoại ARM64 |
| SDK | min 24 / target 36; compile 37 theo toolchain đã có |
| APK | 58.795.345 byte |
| SHA-256 | c5e5bdb97c8eaefdcdabce4f168cd21f86a26f276f087271fc97307b59e8cb58 |
| Certificate SHA-256 | fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c |
| Build | assembleRelease exit 0; incremental retry thành công trong 44m03s |
| Kiểm file | aapt, apksigner, zipalign 16 KiB, embedded JS, source map: pass |
| Signing | Android debug template key nội bộ; APK non-debuggable; không phải final signing |
| Engine / monitoring | Placeholder unavailable / Noop |

Baseline được giữ ở `.verification/m6-input/candidate-v2/`, gồm APK, manifest
artifact và marker nguồn. Source map SHA-256:
`c14ba2e2b847fa206f77ce848c24ba4a8901907c7fe5eeb7187a2b575f9f021c`.
Snapshot này được tạo trước tối ưu folding; **không phải APK chứa toàn bộ diff
mới nhất**. Không suy ra runtime pass từ metadata/build pass.

## APK cập nhật để kiểm Redmi

`1.0.0-m6.3` / code 3 đã **build và verify thành công**, gồm cả
`arm64-v8a,x86_64`, source mới có nhánh folding ASCII. Gradle exit 0,
38m41s, 198 task executed / 423 up-to-date; không clean/reinstall dependency.

- APK: **100.118.365 byte**, SHA-256
  `6c1a989d4ba313562d217dc17e6d885f2d304973267783a14efcd021af78dc59`.
- Package/certificate/SDK/signing/engine/monitoring như bảng baseline;
  launcher thực `com.smartstudyscanner.mobile.MainActivity`.
- aapt/apksigner/zipalign16KiB/bundled JS/source map và guard launcher mới: pass.
  Source map SHA-256
  `37eea128cc92b2cea55e8c8782d72531280bb3ed29e20181c0ad3dabc4c95498`.
- Native fingerprint nguồn
  `d6c946030a258983be821dff6d9a681aa0662e6a100b2d49572a910d9047f404`;
  lock SHA-256 `14a15383757ee2f4c7c856658629874325469534195a055bf68ea82d2b1cc5f2`.
- Bản giữ riêng: `.verification/m6-input/candidate-v3/app-release.apk`, kèm
  candidate-artifact.json và candidate-owner.json. Installer dùng bản cùng SHA ở
  `.verification/candidate/android/app/build/outputs/apk/release/app-release.apk`.

Đây là APK có ABI phù hợp dự kiến cho Redmi; **chưa chạy trên điện thoại ARM64**.
Không gọi artifact hai ABI này là universal cho cả armeabi-v7a/x86, cũng không
gọi debug template key là final signing. M6 chưa bind ML Kit.

## Kết quả kiểm mã nguồn

Gate đầu trong quá trình coding: typecheck/lint/check:production exit 0,
362 tests / 42 suites pass; architecture 119 files. Sau đó có thay đổi folding
và bổ sung test nên không dùng gate này làm kết quả cuối cho toàn bộ diff.

Typecheck và lint mới nhất exit 0. Lint dùng `--max-warnings=0` và hai loại trừ
qua CLI cho scratch có sẵn `bundle.js`, `labels.mjs`; không sửa các scratch này.
Production preflight mới nhất pass. Full Jest sau sửa route **371 tests / 44 suites pass**,
exit 0; architecture 119 production files. Lần chạy trong sandbox bị EPERM ở
realpath trước khi vào suite, đã chạy lại với quyền phù hợp. Không thay logic
test để che lỗi; profile full gate dùng testTimeout 30000 ms, tổng 165,807 giây.

## Đo Search và điều kiện đo

Đã hoàn thành lượt đo lại trên Android API34 x86_64, debug `.test`, Hermes/Metro,
fixture riêng, **không có Gradle/AVD thứ hai đang chạy trong lượt đo lại**. Chuẩn
bị lại B2 snapshot từ toàn bộ src/app/test-support hiện tại; tái dùng native
container tương thích, không rebuild APK debug. Lấy 30 warm query
với page 30 hit, text mỗi tài liệu 10.486 byte ASCII; first query là lần đầu sau
khởi tạo probe, **không phải lần đầu sau cài mới thiết bị**. Reopen là đóng/mở
connection DB, **không phải restart process**.

| Chỉ số | Kết quả quan sát |
| --- | --- |
| Documents / text bytes | 1.000 / 10.486.000 |
| First query + snippet | 629,2 ms |
| Warm mean / p50 / p95 | 265,1 / 263,6 / 349,5 ms |
| DB reopen query | 263,2 ms |
| Functional result | Mỗi query trả 30 hit; probe hoàn thành |
| Latency target <1 giây | **Đạt trong lượt probe này**; first/reopen và cả30 warm mẫu <1 giây |

Timing không chứa ghi file tiến độ bên trong query; các bản diagnostic trước đó
có I/O không được dùng làm số liệu query thuần. Không lấy kết quả chậm khi host
quá tải làm kết luận mọi thiết bị, cũng không bỏ qua lượt đó. Lượt trước trong
lúc build có first6912,7ms, warmmean6242,4ms/p503842,8ms/p9522441,7ms,
reopen12660,4ms: **không đạt trong điều kiện đó**, giữ riêng tại
Information/M6_MEASUREMENTS_UNDER_BUILD. Không suy ra chênh lệch hai lượt hoàn
toàn do tối ưu code vì điều kiện host khác nhau. Đây là fixture Search,
không phải CER/WER, chất lượng OCR, thời gian người dùng hay dữ liệu participant.

CPU-only comparison cùng runtime, 5 mẫu trên cùng 10.486 ký tự: median thuật
toán cũ 149,5 ms, nhánh ASCII mới 5,9 ms ở lượt idle; phép so sánh xác nhận folded output
và độ dài offset map, còn test regression đối chiếu toàn bộ map. Kết quả này
chỉ nói về hàm folding trong điều kiện đo, **không phải mức tăng tốc end-to-end**.
SQL được giữ nguyên: thử host query plan không cho lợi ích, không phải bằng
chứng hiệu năng SQLite trên Android.

Raw JSON cục bộ trong Information: m6-search-stress.json,
m6-fold-comparison.json và status tương ứng. Không commit corpus/ảnh/DB/JSON raw.

## Matrix cần chốt

| Phần M6 | Trạng thái hiện tại / giới hạn |
| --- | --- |
| Build standalone x86_64 + artifact guards | Pass với snapshot m6.2 nêu trên |
| Build standalone arm64+x86_64 source mới | Pass m6.5, exact SHA ở đầu báo cáo;guard/signature/bundle/map pass |
| Normal Router / Save-title Search-Preview / restart, Metro off | API34 pass subset fixture mô tả dưới; không có OCR thật |
| Upgrade giữ fixture, cùng certificate | API34 code2→3 và4→5 giữ dữ liệu;API33 code4→5 giữ activeBatchreceipt2/2/ảnh/titleindex;gate review có kết quả mới |
| API33 cùng SHA với API34 | Exactm6.5 install-r/coldstart/titleSearch/PreviewBack/Metrooff pass trên cả hai API;regression rộng hơn giữ theo identitym6.3/4 |
| 30 phút resource/foreground-background | m6.3 complete1800849ms/31mẫu/6Home-resume/1PID;resource path không đổi,không gán thành session exactm6.4/5 |
| Native fault/recovery có kiểm soát | Current-source .test API33 storage8/8,Save7/7,restart3/3 mỗi probe,BatchStorageFull→restart→retry2/2;host targettests30/30;không realdiskfill/releasefaultswitch |
| Stress Search 1.000 docs/10MiB | Functional + declared debug query latency pass ở lượt idle; giữ riêng lượt under-build failed |
| Redmi Android14 camera/optics/ARM64 | m6.4 physical flows đã kiểm;bốn gap autofocus/landscape/lowlightflash/deniedGallery chốt bên dưới;không phải chất lượng OCR |
| >=5 participant ngoài nhóm | Protocol chuẩn bị; chưa tuyển/thu kết quả trong task này |
| OCR thật/Sentry normal/final signing/production Gate F/G | M7, chưa thực hiện trong M6 |
| Remote CI / independent student review | Pending |

API33 image Google APIs x86_64 revision17 đã kiểm archive 1.707.857.511 byte,
SHA1 `2b96f5bd5c79bfe1cc645e70b3e630b5755d9711` khớp catalog Google. AVD
`m6-api33`, port 5560, dữ liệu owned `.verification/avd-api33`. Đã thấy adb device
khi boot; chưa tính đó là ca app pass. Dừng AVD này trong lúc build để giảm RAM,
giữ nguyên API34 AVD/dữ liệu cũ; không wipe.

## Vấn đề build đã xử lý

- Java DNS tải locked AAR: JVM-only hosts file được resolve bằng Windows DNS,
  gồm hostname redirect quan sát được; giữ HTTPS/TLS verification nguyên vẹn.
  Không sửa system hosts, không hạ SDK/dependency hoặc dùng nguồn AAR khác.
- Ninja Windows path >260: staging app target chuyển riêng sang repo `tmp/c6`
  có ownership marker; giữ staging/cache library cũ. Retry release đã pass.
  Không patch node_modules hay clean toàn bộ Gradle.
- Backup APK app cũ 106 MB hết hạn 120 giây trên host đang build: lần đó dừng
  trước install. Tăng giới hạn riêng transfer/install lên 600 giây; retry backup,
  kiểm certificate và install-r code1→2 thành công, không uninstall/clear data.
- Intent launcher chung không resolve dù app có MainActivity; Android trả lỗi
  trong stdout nhưng exit 0. Helper/sampler chuyển explicit MainActivity và
  kiểm Status ok; artifact guard yêu cầu đúng launcher từ aapt. Baseline đã
  cold-start Status ok, normal Library và nhãn candidate hiển thị khi Metro tắt.
  Library ban đầu không có tài liệu; chưa dùng đó để khẳng định giữ fixture ảnh.
- Photo Picker hệ thống hiện “Media isn't responding” khi host còn compile.
  Chọn Wait, tạm dừng UI để không gán ca này là pass. Cần kiểm lại sau build;
  Sau build, Picker đã mở/chọn ảnh/Review/Save bình thường. Không quy hết ANR
  thành lỗi app; đồng thời giữ ghi nhận điều kiện RAM thấp thay vì xóa lịch sử.
- Host từng chỉ còn khoảng498MiB RAM khi build + hai VM. Dừng riêng VM m6-api33
  được tạo cho task, không wipe hoặc dừng VM API34 cũ. Chuẩn bị Metro maxWorkers2
  cho lần prepare kế tiếp; không cần rebuild APK chỉ vì giới hạn worker build.
  JVM cảnh báo metaspace512MiB ở cuối build nhưng build vẫn exit0; không tắt
  cảnh báo để giả đạt hoặc thay dependency. Chạy device/build theo tài nguyên thực.

## API34 normal candidate đã kiểm

1. Baseline code2: tạo môn M6Baseline, chọn ảnh chữ Việt tổng hợp có sẵn ở
   test-support/fixtures/ocr/vietnamese.png qua Photo Picker, Review đúng ảnh,
   lưu M6BaselineDoc vào môn đó. Placeholder báo unavailable trên Save và
   persisted OCR failed ở Preview; không có recognized text giả.
2. Installer kiểm certificate và install-r lên code3: cold launcher Status ok,
   2635ms. Metro port8081 không listening ở thời điểm đó. Library giữ đúng
   title/môn/trạng thái; mở Preview vẫn đúng ba dòng chữ trong ảnh fixture.
3. Title query M6Baseline tìm được tài liệu dù OCR failed; mở đúng Preview và
   Back bằng nút có nhãn hiện tại “Back to documents” trở về Search, giữ query
   và kết quả. Automation ban đầu tìm nhãn “Back to search” không tồn tại;
   sửa selector theo UI thật, không sửa ứng dụng để làm automation pass.
4. Restart thực bằng force-stop/start process mới vẫn còn tài liệu. Font200%
   đã kiểm Library, Search input/kết quả/filter wrapping và Preview cuộn xuống
   Retry đầy đủ; không tiêu thụ Retry vì engine vẫn Placeholder. Khôi phục font1.0.
5. Cùng APK hoàn tất session từ16:26 đến16:56UTC, **1800849ms,31mẫu,6 lần
   Home/resume,cùng PID20609**. PSS85428→90195KiB,đỉnh90968KiB (83,4→88,1MiB,
   đỉnh88,8MiB). Metro/.test đã dừng. Corpus normal **1 tài liệu/1 môn**,
   khác corpus1000 text-only của probe .test. Không gộp thành OCR30 phút hay
   suy ra leak-free/crash-free tổng quát. Có khoảng boot API33 đồng thời trên host.

Screenshot và XML baseline/update/font nằm ở ignored .verification/m6-input.
Screenshot hỗ trợ đối chiếu ảnh; kết luận persistence dựa thêm install/version,
normal UI Save/open/query/restart thật, không chỉ một ảnh chụp tĩnh.

## API33 normal candidate m6.3 đã kiểm

- AVD m6-api33/serial5560: boot_completed1, actualAPI33,ABI x86_64. Installer
  fresh install cùng SHA với API34,previousVersion null,code3,cold Status ok5073ms.
- Radios airplane1/wifi0/data0,Metro off: Library/Picker/Gallery/Review/Save,
  crop full-frame và xoay90° (ảnh thực đã xem),xoay về0°;tạo môn inline giữ draft.
  M6Api33Doc/M6Api33 lưu và Preview đúng ảnh Việt;Placeholder OCRfailed đúng nghĩa.
- Title query/PreviewBack giữ query,force-stop/start process mới vẫn đúng môn/
  tài liệu/ảnh. Không dùng minSdk hoặc API34 làm bằng chứng cho các ca này.
- Camera permission denial về feedback an toàn,Gallery vẫn dùng được. Sau đó
  grant while-using-app qua permission dialog thật,CameraX preview/capture/Retake
  hoạt động với sensor emulated. Đóng đúng draft camera chưa lưu qua confirm.
  Đây không chứng minh camera optics/refocus/flash/điều kiện giảng đường.
- Batch native Picker2 ảnh Anh/Việt: trong lượt này return order theo Recent,
  khác thứ tự bấm. App yêu cầu review thứ tự;Move down được dùng để đặt English
  trước. Import2/2Saved;Preview1English/2Vietnamese đã xem;OCRfailed riêng biệt.
  Restart giữ đủ3document và hồi phục receipt2/2,không nhập lại/nhân đôi.
- Sau Done từ Library, QA gặp lỗi Back-to-Subjects mô tả ở đầu báo cáo. Đây là
  finding thật của normal Router; native regression đã chốt trên m6.4 bên dưới.
- SystemUI có popup treo ở boot đầu,tái xuất hiện sauWait;CloseApp qua dialog
  hệ thống hồi phục. dumpsys activity lastanr ghi “no ANR has occurred since boot”.
  Ghi cả quan sát và giới hạn chẩn đoán;không suy ra app crash hoặc nguyên nhân.
  Các flow sau hồi phục đã chạy được. AVD được tắt mềm để build bản sửa route;
  dữ liệu và radios gốc0/1/1 giữ lại,font setting ban đầu null (default).

## Kiểm bổ sung trên exact m6.4

- Cả API34 và API33 đã cập nhật code3→4 qua install-r, cùng SHA256 `ac393f4a…dc55c`
  và certificate nêu ở đầu báo cáo; không clear/uninstall. API34 cold start3700ms,
  API33 lần cài cold start5216ms. Không suy ra chất lượng OCR từ các lượt mở app.
- API34: đúng chuỗi Library→Batch một ảnh→Done→môn→Back to Subjects đã về index,
  thấy Import sample subjects. Fixture cũ M6BaselineDoc vẫn còn; fixture mới
  M6RouteProof 1 được lưu đúng một lần sau khi điền title hợp lệ.
- API34 Catalog thật: offline báo không kết nối; online lần đầu timeout có
  feedback, Retry tải được danh sách; nhập Algorithms & Data Structures thành
  công, nhập lại báo đã có. Khôi phục offline vẫn thấy môn trong local Subjects.
  HTTP200 từ công cụ host chỉ là chẩn đoán bổ sung sau ca UI, không thay ca app.
- API33 offline/Metro off: cold-start lại vẫn thấy M6Api33Doc và hai tài liệu
  M6Api33Batch. Preview Batch 1 được xem thực và đúng ảnh English. Title query
  M6Api33 trả đủ ba tài liệu; mở Preview rồi Back giữ nguyên query. Mở môn ba
  tài liệu rồi Back to Subjects trở về index có lối vào Catalog. Không chạy lại
  toàn bộ camera/crop/Batch/200% trên exact4; các ca đó giữ identity m6.3 ở trên.
- API33 lại hiện popup System UI isn't responding trong phiên chốt; đóng đúng
  thông báo hệ thống rồi cold-start app thành công2260ms. Ghi nhận sự cố emulator,
  chưa đủ bằng chứng quy nguyên nhân cho app hay khẳng định không còn ANR.
- Đã khôi phục API34 airplane/wifi/data=1/0/0,font1.0; API33=0/1/1,font setting
  null/default. Cả hai AVD đã tắt mềm, userdata giữ nguyên; Metro đã dừng.
  Phiên USB không cần chạy hai AVD hoặc build đồng thời trên host ít RAM.

## Redmi USB21/12 — kết quả một phần

adb xác nhận model22041216UC/xagapro,Android14/API34/ARM64. Exact m6.4 ở đầu
báo cáo verify và cài mới thành công(previousVersion null);cold launcher Statusok
879ms,normal Library trống và candidate banner hiển thị. PHY-01Passed;PHY-11N/A
vì chưa có baseline app cũ trên máy. Camera permission dialog thật đã mở,nhưng
adb chuyển offline trước khi xác nhận Deny/feedback,không tính ca đó pass.
Các ca physical còn lại Pending/blocked USB. Không thay mạng/font/rotation;
giá trị gốc0/0/0,1.0,accelerometer0/userrotation0. Không xóa dữ liệu/cài lại.

## Redmi USB21/12 — tiếp tục và kết thúc lượt kiểm

- Sau reconnect đúng transport,app m6.4 chạy lại trên ARM64 mà không cài lại.
  Gallery ảnh người dùng đã chọn:rotate90°,crop width95%,apply,xoay về0°;
  inline Subject creation giữdraft,title;Save→Preview đúng ảnh. Không đưa nội
  dung ảnh/tên riêng vào báo cáo tracked hoặc telemetry.
- Offline airplane1/wifi0/data0:force-stop/start giữ dữ liệu;title query sau
  **submit Search/Enter** trả đúng kết quả,PreviewBack giữquery. Nhập text mới
  chỉ là draft,không tự query;automation đã sửa cách submit theo contract.
- Native Picker2ảnh chữ tổng hợp,review/reorder,2/2Saved;Preview1English và
  2Vietnamese đã xem. Restart thực cold275ms giữ documents,Resume khôi phục
  receipt2/2 không nhập lại;Done→môn3docs,scoped Search trả đúng2Batch/Back
  giữquery/scope;parentBack về Subjects index. Batch nháp mới Remove2→1 và
  Cancel đúng nháp chưa lưu,không xóa ảnh gốc hay documents.
- Font200%:thay system setting gây Activity recreation về Library;đã vào lại
  Search,submit query và kiểm filter wrapping/kết quả;Preview cuộn đến Retry.
  Công xác nhận pinch/zoom mượt khi thao tác trực tiếp;không đo FPS.
- Catalog:offline feedback,Wi-Fi mạng đã lưu tải danh sách thật,import1môn,
  import lại báo already available;về local thấy một môn đã nhập khi tắt mạng.
- Permission:targeted CAMERA revoke để setup,sau đó OSdialogDeny→feedback an
  toàn;người dùng cấp lại quyền,livecamera/capture/Retake hoạt động. Công xác
  nhận flash lóe. Lượt camera tiếp được chụp,lưu và Preview nguồnCamera đúng
  ảnh/chiều dọc;đã giữ tên/môn do Công nhập. Không suy ra quality OCR/lowlight.
- Có lần hierarchy không đọc được và UI do người dùng chuyển bước giữa các
  lần đọc;agent dừng selector cũ,reconnect/đọc lại,không thao tác mù hoặc suy ra
  app crash. Raw evidence riêng trong ignored .verification/m6-input.
- Kết thúc:restart cold258ms giữ5documents(cũ+fixture+camera);radios0/0/0,
  font1.0,accelerometer0/userrotation0 đúng gốc;CAMERAgranted. Không app edits,
  rebuild/full-test rerun hoặc Git delivery. Gate371/44 giữ nguyên cho source.

**Chưa toàn bộ physical gate:** refocus riêng,landscape capture,controlled
lowlight flash và Picker trong denied-state vẫn Partial theo checklist. Các ca
đã chạy không được gán thành >=5participant hay final real-engine evidence.

## Redmi — chốt bốn gap physical trên exact m6.4

- PHY-05: OSdialogDeny→Gallery→native Picker→ảnh fixture tổng hợp→Review hoạt
  động. dumpsys ghi CAMERAgranted=false tại cả Picker và Review. Đóng đúng
  draft fixture chưa lưu;qua dialog cấp lại while-using-app,camera hoạt động.
- PHY-02: Công đưa máy gần10cm rồi lùi25–35cm,giữ2–3giây,xác nhận tự nét rõ
  lại tốt. Agent Captureflashoff→Review có chữ đọc được,Retake hoạt động.
  Đây là native autofocus mặc định,không phải tính năng tap-to-focus riêng.
- PHY-03: Công xác nhận đang cầm máy ngang90°,agent Capture;Review khung ngang,
  chữ đúng chiều trước mọi thao tácRotate. Lưu ảnh mới,mởPreview rồi kiểm lại
  sau process restart vẫn đúng ảnh/hướng. UI app giữ portrait theo config.
- PHY-04: Công chuyển ánh sáng yếu hơn,cùng trang,agent flashoffCapture→Review,
  Retake→kiểmlabelFlashon→Capture→Review. Chủ máy xác nhận flash lóe,chữ rõ hơn.
  Ảnhon sáng hơn ở một số vùng,khung có dịch nhẹ và tay che mép trang;không đo
  lux/SNR hoặc phần trăm cải thiện,không suy ra chất lượng OCR hay mọi điều kiện.
  Ảnhflashon đượcSave và Preview sau restart đúng;không lỗi trong ca quan sát.
- Restart cuối cold245ms,giữ7documents(5cũ+2ảnhtestmới);agent mở lại cả hai
  ảnh mới và xem đúng Preview. Originalradios0/0/0,font1.0,rotation0/0 giữ nguyên;
  CAMERAgranted trở lại,appcode4. Không sourceedit/build/stage/commit/push.
  Raw ảnh/XML chỉ trong ignored output;không có ảnh/nội dung cá nhân ở docs.

Bốn physical gap chuyển Passed cho các ca nêu trên;những đoạn Partial trước
đó là checkpoint lịch sử. Không thay các gate fault/storage/CI/studentreview/
production engine/monitoring/participant/signing còn thiếu bằng kết quả này.

## Tiếp tục

Các gate kỹ thuật M6 trong phạm vi local đã chốt theo [gate review](m6-gate-review.md).
Fault injection dùng DB .test riêng/cùng production sources,không phải công tắc
trên exact release. Giữ riêng host tests/native probes/normal APK và identity
Redmi m6.4/resource m6.3;không suy ra realOCR/quality/participant từ chúng.
M7 có thể bắt đầu phần tích hợp khi Công giao;final monitoring/privacy,engine
thật,quality,participant,signing/exact final APK,CI/student review vẫn cần làm.
Không tự commit/push/merge hay bật binding M7 từ kết luận rà soát này.
