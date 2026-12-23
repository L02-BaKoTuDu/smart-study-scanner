# Smart Study Scanner — mobile v12

App Android đã tích hợp Camera/Gallery, quản lý môn và tài liệu, Batch Import,
OCR ML Kit thật, Search offline, Preview/Copy/Zoom, Catalog backend và Sentry
manual diagnostics tự bật từ release v11 (v9/v10 dùng consent theo phiên). M7 merge qua PR #22 vào main
`b1b9fba298039dd65e0f6e531d661895cd6f37c8`.

Thư mục này thuộc monorepo `L02-BaKoTuDu/smart-study-scanner`. Các lệnh dưới đây
chạy từ **`mobile/`**, trừ khi ghi rõ vị trí khác. Đọc
[HANDOFF](HANDOFF.md) để xem tiến độ và việc BTL3 cần hoàn thiện.

## 1. APK v12 và trạng thái phát hành

**v12 đã hoàn tất kiểm thử và được chủ dự án duyệt phát hành.** Công xác nhận
toàn bộ checklist v12 pass trên Redmi Note 11T Pro+ Android 14: nâng cấp giữ dữ
liệu, UI P0/P1, Copy offline và chữ 200%. Đây là kết quả máy thật do chủ dự án
trực tiếp kiểm; kết quả emulator được ghi riêng trong [biên bản v12](docs/v12-ui-release-qa.md).

APK local đã freeze tại `.verification/v12/Smart-Study-Scanner-1.0.0-12.apk`
trên máy custodian. Thư mục này không nằm trong Git; tải bản phân phối từ Release:

**[Tải Smart-Study-Scanner-1.0.0-12.apk](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/download/v1.0.0-build.12/Smart-Study-Scanner-1.0.0-12.apk)**
· [Release v1.0.0-build.12 và checksum](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0-build.12)

| Trường | Giá trị |
| --- | --- |
| Tên Android | **Smart Study Scanner** |
| Version / versionCode (v12 đã kiểm) | `1.0.0` / `12` |
| Package | `com.smartstudyscanner.mobile` |
| Dung lượng | 100.631.909 byte |
| ABI | `arm64-v8a`, `x86_64` |
| APK SHA-256 | `3778ecb6fffad43816d1fc0086d90c8548f138d34dd016ec9a0b3f6e80a45bc1` |
| Certificate SHA-256 | `5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924` |

APK đã kiểm trên Android 13/API 33 và Android 14/API 34. Manifest minSdk 24,
targetSdk 36, compileSdk 37. Phạm vi nghiệm thu và hướng dẫn dùng bản này là
Android 13+, trên ABI tương thích. APK có JS/assets bundled và non-debuggable,
hoạt động độc lập khi Metro tắt.

### Cài trực tiếp trên điện thoại

1. Tải APK v12 từ Release hoặc nhận đúng file từ custodian, mở file,
   cho phép cài từ nguồn tải nếu Android yêu cầu. Cài đè cùng chữ ký để giữ dữ liệu.
2. Mở Smart Study Scanner, tạo môn hoặc dùng Uncategorized.
3. Chụp/chọn ảnh → Review/crop/rotate nếu cần → Continue → đặt tên/chọn môn → Save.
4. Đợi trạng thái OCR thực tế; dùng Search documents/Date ngay trong Library,
   hoặc tab Search để tìm và mở Preview. Nhấn Search trên bàn phím để áp dụng từ khóa.
5. Batch Import cho phép chọn nhiều ảnh, kiểm thứ tự và lưu từng ảnh thành tài liệu.

Camera chỉ xin quyền khi chụp. Gallery dùng system picker. Người dùng vẫn lưu
và xem ảnh khi OCR pending/failed hoặc không có chữ. Core lưu ảnh/OCR/Search
hoạt động offline. Catalog môn mẫu cần mạng, không bắt buộc đăng nhập để dùng MVP.

### Tải và cài qua ADB trên Windows

Dùng bản v12 tải từ Release; kiểm SHA trước khi cài.

```powershell
$apk = Join-Path $env:TEMP 'Smart-Study-Scanner-1.0.0-12.apk'
Invoke-WebRequest -Uri 'https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/download/v1.0.0-build.12/Smart-Study-Scanner-1.0.0-12.apk' -OutFile $apk
$expected = '3778ecb6fffad43816d1fc0086d90c8548f138d34dd016ec9a0b3f6e80a45bc1'
if ((Get-FileHash -LiteralPath $apk -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected) {
  throw 'APK SHA-256 mismatch'
}
$adb = Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
& $adb devices -l
```

Bật USB debugging, mở khóa và xác nhận hộp thoại trên máy. Lấy đúng serial từ
`adb devices`, rồi thay giá trị mẫu trong lệnh sau.

```powershell
$deviceSerial = 'SERIAL_FROM_ADB_DEVICES'
& $adb -s $deviceSerial shell getprop ro.build.version.sdk
& $adb -s $deviceSerial shell getprop ro.product.cpu.abilist
& $adb -s $deviceSerial install -r $apk
if ($LASTEXITCODE -ne 0) { throw 'Install failed. Preserve the installed app and its data.' }
& $adb -s $deviceSerial shell am start -W -n com.smartstudyscanner.mobile/.MainActivity
```

`install -r` giữ dữ liệu khi Android chấp nhận bản nâng cấp cùng certificate.
Nếu báo `INSTALL_FAILED_UPDATE_INCOMPATIBLE`/certificate mismatch hoặc downgrade,
dừng và liên hệ custodian Nguyễn Thành Công. Không gỡ app/clear data để xử lý
lỗi chữ ký vì ảnh hiện tại nằm local. Bản M6/debug cũ có thể khác cert của v9.
Người dùng cài sạch chưa có package có thể cài bản Release trực tiếp.


Bản v11 thay chính sách diagnostics: tự bật khi mở app, không có nút bật/tắt.
Xem [hồ sơ v11](docs/v11-diagnostics-release.md); các kết quả Redmi và bốn ca QA
v10 bên dưới là bằng chứng lịch sử của v10, không tự chuyển thành kết quả v11.

## 2. Kiến trúc và phiên bản

| Thành phần | Hiện dùng |
| --- | --- |
| Expo | SDK 58, lock resolves `58.1.3` |
| React Native / React | `0.88.2` / `19.3.0` |
| TypeScript | `~6.0.3`, strict |
| Navigation / UI | Expo Router, RN primitives, Reanimated và Gesture Handler |
| Persistence | Expo SQLite/FTS, private files, immutable image refs và lease |
| OCR | Native module `ScannerOcr`, ML Kit Latin bundled `16.0.1` |
| Capture | Expo Camera/ImagePicker/ImageManipulator, native camera capability module |
| Monitoring | Sentry RN `8.28.1`, core `10.75.2`, manual JS logs, automatic từ v11 |
| Test | Jest/jest-expo, React Native Testing Library 14, architecture/production guards |

Presentation → Domain, Data → Domain. Feature modules công khai ports/factory,
bootstrap dùng manual DI. `createApplication.ts` bind `createMlKitOcrModule(files)`
với cùng image reader của Library. Worker và database kiểm attempt/revision để
chặn callback cũ. Ảnh, OCR và Search nằm trên máy. Backend tích hợp hiện tại là
Catalog public tại `https://smart-study-scanner.onrender.com`.

Chi tiết ở [architecture](docs/architecture.md), [monitoring](docs/monitoring.md),
[feature specs](docs/specifications/features.txt) và [MVP](docs/specifications/mvp-scope.md).

## 3. Setup từ checkout mới

### Prerequisites

- Node khớp `package.json`, ưu tiên **Node 22.16.0+ thuộc nhánh 22.x**, npm.
  Lockfile là nguồn phiên bản dependency.
- Windows local native build cần Android Studio/SDK, Platform Tools, SDK platform
  37, Build Tools 37.0.0, NDK 27.1.12297006, CMake 3.22.1 và JDK/toolchain Java 17
  phù hợp Gradle wrapper. Dùng wrapper được project sinh ra.
- Android device/emulator. Chọn API 33 hoặc API 34 để đối chiếu hồ sơ nghiệm thu.
- Mạng cho lần cài dependencies/Gradle và build seed ban đầu. Model Latin đã bundled
  trong APK, OCR không cần tải model khi dùng offline.

Từ root repo

```sh
cd mobile
npm ci --include=dev
```

PowerShell tạo env chỉ khi chưa có

```powershell
if (-not (Test-Path -LiteralPath .env.local)) {
  Copy-Item .env.example .env.local
}
```

| Cấu hình | Hành vi hiện tại |
| --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | URL Catalog trong dev; fallback là backend deploy của nhóm. Release helper hiện pin URL backend của nhóm. |
| `EXPO_PUBLIC_SENTRY_DSN` | Public DSN. Dev có thể để trống. Profile audit/release hiện cần DSN của project `smart-study-scanner` đã được helper duyệt, nhận từ người quản lý project. |
| `SCANNER_RELEASE_CUSTODY_FILE` | Đường dẫn tuyệt đối tới custody JSON ngoài repo, chỉ dùng khi ký bằng key của nhóm. |
| `SENTRY_AUTH_TOKEN` | Token riêng cho upload source maps nếu có workflow riêng được duyệt. Quy trình release local dưới đây tắt upload và không cần token. |

Các giá trị `EXPO_PUBLIC_*` có thể nằm trong bundle. Mật khẩu, key và token giữ
ngoài source. `EXPO_PUBLIC_MONITORING_CONSENT`/`EXPO_PUBLIC_APP_ENV` trong template
là cấu hình lịch sử; v11 tự bật diagnostics, target từ build
identity. Helper release đặt environment `evaluation` và pin project đã audit.

### Phát triển Android

```sh
npm run android
```

Expo tạo native output từ app config/plugins và chạy development build. Khi đã
có native dev build phù hợp, có thể chạy `npm start` để phục vụ Metro. App có
module native OCR/camera riêng nên Expo Go không chạy được toàn bộ luồng.
`app.config.js` baseline còn code 1, helper M7 đặt versionCode riêng cho artifact.
Monitoring release v11 lấy cấu hình build và tự bật khi mở app; automated/test build vẫn tắt.

## 4. Build standalone trên Windows

### Bản v12 đã kiểm

Bản đã kiểm ở `.verification/v12/Smart-Study-Scanner-1.0.0-12.apk`, SHA ở mục 1.
Tải APK từ Release để nhận đúng artifact đã kiểm. Build lại tạo artifact có
định danh riêng, cần ghi hash và kiểm trước khi phân phối.

### Bản tích hợp nội bộ từ checkout mới

Đặt đường dẫn JDK/SDK đang có trên máy, không đổi SDK để tránh lỗi đường dẫn.

```powershell
$env:JAVA_HOME = 'C:\path\to\jdk-17'
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'

# B1: tạo native seed tương thích, fingerprint và workspace do helper sở hữu.
node scripts/build-verification.mjs --build
if ($LASTEXITCODE -ne 0) { throw 'Native seed build failed' }

# B2: snapshot app chính với ML Kit, clone native seed rồi compile/verify.
node scripts/build-integrated.mjs --build --version-code 12 --abi arm64-v8a,x86_64 --profile internal
if ($LASTEXITCODE -ne 0) { throw 'Integrated internal build failed' }
```

Seed `.verification/app` là test host riêng. B2 đóng gói app chính từ source M7.
Profile `internal` dùng key debug và diagnostics off, phù hợp phát triển nội bộ.
Sử dụng emulator QA hoặc thiết bị chưa có bản ký release để tránh khác certificate.
Đây là code 12 với version nội bộ, khác bản ký release đã kiểm ở mục 1.

Kết quả app chính ở
`.verification/integrated/android/app/build/outputs/apk/release/app-release.apk`.
Identity/SHA/certificate/source proof ở `.verification/integrated/integrated-artifact.json`.
Helper đặt staging CMake/Ninja ngắn trên Windows. Nếu seed thiếu/sai fingerprint,
chạy lại B1 rồi B2. Không chạy `--clone-native` trong lúc một build đang dùng workspace.

### Build ký release bằng key nhóm

Custodian Nguyễn Thành Công giữ keystore, mật khẩu và custody JSON ngoài repo.
File JSON chứa các trường `custodian`, `alias`, `certificateSha256`, `keystore`,
`passwordFile`. Hai trường cuối là đường dẫn tới file riêng ngoài repo. Helper
đọc password từ file trong Gradle. Người khác nhận APK hoặc phối hợp custodian
để ký, không tạo key thay thế cho bản đang dùng.

Sau khi đã có seed B1, điền `.env.local` với DSN project đã duyệt và đặt đường dẫn
custody thực tế. Ví dụ build versionCode 12

```powershell
$env:SCANNER_RELEASE_CUSTODY_FILE = 'D:\PrivateReleaseKeys\smart-study-scanner\custody.json'
node scripts/build-integrated.mjs --build --version-code 12 --abi arm64-v8a,x86_64 --profile release
if ($LASTEXITCODE -ne 0) { throw 'Signed release build failed' }
node scripts/build-integrated.mjs --verify
if ($LASTEXITCODE -ne 0) { throw 'Release verification failed' }
```

Lệnh này tạo một bản build lại. Khi phát hành bản cập nhật sau v12, tăng
`--version-code`, giữ cùng key, ghi SHA/version/commit và retest. `--profile release`
hiện đặt version name `1.0.0`, cả hai ABI và bắt buộc certificate theo custody.
Đổi version name cần thay quy tắc build/validation tương ứng trong một thay đổi
được review. Hồ sơ v10 ghi quy trình local thực tế.

Nếu workspace đã chuẩn bị đúng source/native và chỉ cần incremental compile

```powershell
node scripts/build-integrated.mjs --prepare-only --version-code 12 --abi arm64-v8a,x86_64 --profile internal
node scripts/build-integrated.mjs --compile-prepared
node scripts/build-integrated.mjs --verify
```

Khi native inputs thay đổi, quay về B1/B2. Với release, dùng đúng `--profile release`,
DSN và custody như trên. `--verify` kiểm provenance, bundle, version/ABI, chữ ký,
alignment, tên app và SHA của artifact đang có.

Cài artifact vừa build bằng installer có kiểm certificate/version/API/ABI

```powershell
node scripts/install-integrated.mjs SERIAL_FROM_ADB_DEVICES
```

Installer này dùng APK và manifest trong `.verification/integrated`, không nhận
file APK download tùy ý. Với APK từ Release, dùng hướng dẫn ADB ở mục 1.

## 5. Chạy kiểm tra

```sh
npm run typecheck
npm run lint
npm run check:production
npm run test:ci
```

`test:ci` gồm architecture guard và Jest. Kết quả source v12 là **412 test / 54 suite
pass**, typecheck/lint/production guard pass, architecture 134 file. Trên
workspace có hai scratch cũ bị giữ lại, lượt lint đã kiểm dùng

```sh
npm run lint -- --ignore-pattern bundle.js --ignore-pattern labels.mjs
```

Checkout sạch dùng `npm run lint` bình thường. Test tự động dùng dependency được
kiểm soát, không khởi tạo telemetry thật. V12 đã pass **2/2 ca nâng cấp v11→v12**
trên API33/API34, cùng SHA, giữ tài liệu/ảnh/trạng thái OCR, Search/Preview và
force-stop/restart offline. Copy standalone đã đối chiếu nội dung dán với OCR
trên cả hai API. Đây là kiểm nâng cấp, không ghi thành ca clean install.
Công xác nhận toàn bộ checklist v12 pass trên Redmi; không thay thế hồ sơ user study.
Hồ sơ lịch sử còn có **4/4 ca v10**
clean/upgrade v9 → v10 trên API33/API34, cùng SHA, standalone/offline và restart.
API34 upgrade giữ ảnh camera `no_text`. Ca clean kiểm OCR tiếng Việt mới. CI config nằm
ở `../.github/workflows/android-ci.yml`, kết quả local không tự xác nhận remote CI.

## 6. Monitoring, dữ liệu và giới hạn

Từ v11, diagnostics tự bật khi mở app; **Settings → Privacy information** chỉ
giải thích dữ liệu thu thập, không có nút bật/tắt. Manual logs chỉ có tên sự
kiện, outcome, count và duration theo allowlist. Không gửi ảnh, OCR text, title,
query hay đường dẫn cá nhân. Offline logs có thể drop, không lưu queue bền vững.

Audit v7 đã đối chiếu 3 log online với JSONL/dashboard và kiểm offline/drop,
từ chối/rút consent. V8 đã có log OCR hoàn tất thực tế. Trước buổi thu metrics
v12, cần đối chiếu release `com.smartstudyscanner.mobile@1.0.0+12` trên đúng APK.
Lượt QA v12 chủ yếu offline, chưa có đối chiếu dashboard Sentry riêng cho v12.
Không suy ra crash-free users từ cấu hình manual logs hiện tại.

Giới hạn còn mở

- OCR có thể sai chữ/dấu, đã thấy `KỸ` → `KÝ`, giữ nguyên kết quả để đối chiếu.
  Chữ viết bảng, công thức, code và ảnh khó cần đánh giá theo loại dữ liệu.
- Camera chọn kích thước trong 16 triệu pixel đã retest đủ sáng/thiếu sáng trên
  Redmi Android14 bằng v8. Gallery ảnh vượt giới hạn engine vẫn có thể OCR failed,
  ảnh đã lưu vẫn xem được.
- Công xác nhận tự kiểm toàn bộ checklist v12 trên Redmi Note 11T Pro+
  Android14 và tất cả ca pass. Xem [validation v12](docs/v12-ui-release-qa.md).
  [Validation v10](docs/v10-apk-validation.md) giữ làm hồ sơ lịch sử.
- Login/sync/cloud OCR thuộc hướng sau. Dữ liệu local cần được người dùng giữ
  khi thay máy hoặc gỡ app.
- BTL3 còn user test ít nhất 5 người ngoài nhóm, phân tích usage, report, poster,
  landing và tổng hợp khai báo AI vào report. Các ngưỡng UX/chất lượng
  trong kế hoạch cần số liệu thật để kết luận.

## 7. Tài liệu và hỗ trợ

### Cải tiến v10

- Logo riêng tại `assets/brand/app-logo.png`, dùng trong Settings và Expo
  launcher/adaptive icon. Đây là ảnh gốc tạo bằng công cụ image generation;
  ý tưởng là sách mở trong khung scan, màu xanh theo design tokens.
- Bốn tab: Library, Subjects, Search, **Settings**. Privacy chuyển khỏi Library
  vào Settings; route `/privacy` giữ nguyên và nút Back trở về Settings khi mở
  từ Settings. Route `/instructions` chứa hướng dẫn sử dụng và lưu dữ liệu local.
- Settings → **Cloud Sync & Integrations** gồm **Auto-sync notes to Notion**
  và **Google Docs Lecture Transcripts**, giữ Off. Bấm công tắc hiển thị thông
  báo giai đoạn tiếp theo; không lưu trạng thái On, không OAuth/request/upload.
- [Checklist Redmi](docs/redmi-self-test.md) tách ca v9 và ca APK cải tiến.
  [Hồ sơ APK v10](docs/v10-apk-validation.md) ghi version, SHA và
  kết quả QA riêng cho Settings/logo.
- Vì app config và icon native thay đổi, cần rebuild native seed trước khi
  build tích hợp, tăng versionCode lên ít nhất 10 và kiểm logo trên launcher,
  Settings/font lớn cùng nâng cấp giữ dữ liệu. Native fingerprint đã bao gồm
  thư mục `assets/brand` để tránh tái sử dụng icon cũ khi ảnh logo thay đổi.
  Giữ bản v9 và checksum đã công bố; APK build lại có SHA riêng.

Lượt kiểm source sau cải tiến: **393/393 test, 52 suite**, architecture 131 file,
typecheck, lint và production guard pass. Lint chỉ loại trừ hai scratch cũ
`bundle.js`, `labels.mjs`.
Xem hồ sơ APK v10 để đối chiếu kiểm runtime trên emulator và các ca dành cho Redmi.

- [M7 monitoring/release](docs/m7-monitoring-release.md) ghi kết quả hiện tại.
- [Bàn giao cải tiến sau M7](docs/post-m7-feedback.md) ghi diff, kiểm thử và trạng thái Project.
- [M7 integration](docs/m7-integration.md) có checkpoint candidate cũ, đọc cùng
  kết quả mới trong hồ sơ release.
- [Protocol user test](docs/m7-participant-protocol.md), [backend](../backend/README.md),
  [API guide](../docs/06-api-testing-guide.md), [báo lỗi/feedback](https://github.com/L02-BaKoTuDu/smart-study-scanner/issues).
- [AGENTS](AGENTS.md) hướng dẫn agent theo kiến trúc, [project skills](.agents/README.md)
  ghi nguồn và cách dùng skills. [AI_ASSISTANCE](../AI_ASSISTANCE.md) ở root
  khai báo các đóng góp AI và cách kiểm chứng.

Ảnh/XML và install metadata đầy đủ đang ở `.verification/`, audit JSONL ở
`Information/` tại máy custodian. Chia sẻ bản đã ẩn danh theo quyền của nhóm.
Keystore, password, token, APK và dữ liệu cá nhân không đưa vào source Git.

## UI v12 — P0/P1

- Library có Search documents và Date lọc toàn bộ dữ liệu, không chỉ trang đầu;
  giữ ngữ cảnh khi mở Preview/quay lại, hỗ trợ Apply/Cancel/Clear dates.
- OCR completed có dấu tích và chữ xanh; các trạng thái khác giữ nhãn phù hợp.
- Subjects có loading/empty/error và Subject saved sau khi tạo/đổi tên thật;
  Uncategorized vẫn giữ tài liệu chưa phân môn.
- Subject Documents có lối vào tìm trong môn; Search và Preview thống nhất icon
  kính lúp/môn/lịch, Zoom/Edit/Copy và dấu tích khi Copy thành công.
- SVG mới là hình tương đương do dự án tạo theo Figma, không phải exact export.
  Xem [phạm vi và nguồn asset](docs/ui-icon-update.md).

V12 đã pass API33/API34 và checklist Redmi do Công xác nhận. Xem
[biên bản v12](docs/v12-ui-release-qa.md) để lấy SHA và phạm vi bằng chứng.
V12 được chủ dự án duyệt phát hành; source đang bàn giao trên nhánh
`codex/mobile-ui-icons`, chờ nhóm review và merge PR.
