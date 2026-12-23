# Smart Study Scanner

<img src="mobile/assets/brand/app-logo.png" alt="Smart Study Scanner logo" width="120" />

Ứng dụng Android giúp sinh viên lưu ảnh tài liệu học tập theo môn, nhận dạng chữ
bằng Google ML Kit trên thiết bị và tìm lại theo tiêu đề hoặc nội dung OCR.
Camera/Gallery, thư viện và Search hoạt động offline. Catalog môn mẫu lấy từ
backend của nhóm khi có mạng.

**CO3043 — Phát triển Ứng dụng Di động, HK261 · Nhóm L02_BaKoTuDu**

## Tải và cài ứng dụng

**v12 đã kiểm xong và được chủ dự án duyệt phát hành.** Bản `1.0.0 / 12`
có Search/Date trong Library, badge OCR xanh, feedback Subjects và icon tác vụ
theo UI P0/P1. Kiểm nâng cấp giữ dữ liệu và Copy standalone đã pass API 33/34;
Công xác nhận toàn bộ checklist v12 pass trên Redmi Note 11T Pro+ Android 14.
Xem [biên bản v12](mobile/docs/v12-ui-release-qa.md).

**[Tải APK 1.0.0 (12)](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/download/v1.0.0-build.12/Smart-Study-Scanner-1.0.0-12.apk)**
· [GitHub Release và checksum](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0-build.12)

1. Dùng thiết bị **Android 13 trở lên** có ABI ARM64, hoặc emulator x86_64.
2. Tải `Smart-Study-Scanner-1.0.0-12.apk` từ Release, mở file và cho phép cài từ
   nguồn tải nếu Android yêu cầu.
3. Mở **Smart Study Scanner**, tạo môn học hoặc dùng Uncategorized.
4. Chụp/chọn ảnh → Review → đặt tên/chọn môn → Save. Đợi trạng thái OCR hoàn tất,
   sau đó dùng Search để tìm từ khóa trong ảnh và mở Preview.

APK chạy độc lập với Metro và Expo Go. Cho phép camera khi muốn chụp, hoặc dùng
Gallery. Nếu nâng cấp báo certificate mismatch, dừng và liên hệ nhóm để bảo vệ
ảnh đang lưu.


## Thông tin ứng dụng

| APK v12 | Giá trị |
| --- | --- |
| Version / versionCode | `1.0.0` / `12` |
| Tên / package | `Smart Study Scanner` / `com.smartstudyscanner.mobile` |
| ABI | `arm64-v8a`, `x86_64` |
| Dung lượng | 100.631.909 byte |
| APK SHA-256 | `3778ecb6fffad43816d1fc0086d90c8548f138d34dd016ec9a0b3f6e80a45bc1` |
| Certificate SHA-256 | `5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924` |


## Setup để phát triển

```sh
git clone https://github.com/L02-BaKoTuDu/smart-study-scanner.git
cd smart-study-scanner/mobile
npm ci --include=dev
```

Dùng Node theo `mobile/package.json`, ưu tiên Node 22 từ 22.16.0 trở lên trong
nhánh 22.x. Copy `mobile/.env.example` sang `.env.local` nếu file chưa có, rồi
điền cấu hình công khai cần thiết. Project có module native OCR/camera riêng,
phát triển trên Android cần Android SDK/JDK và native build.

Từ thư mục `mobile/`, chạy các gate

```sh
npm run typecheck
npm run lint
npm run check:production
npm run test:ci
```

[Hướng dẫn mobile](mobile/README.md) có cấu hình Android, phát triển với Metro,
quy trình build standalone từ checkout mới và ký release. Backend phục vụ
Catalog đã deploy.

OCR vẫn có thể sai dấu/chữ trên ảnh khó; nhãn completed chỉ xác nhận xử lý xong.
Dữ liệu nằm local; Cloud Sync & Integrations hiện chỉ thông báo tính năng tương
lai. Hồ sơ kiểm thiết bị không thay thế kết quả user study hay audit Sentry mới.

## Kiến trúc và công nghệ hiện dùng

| Phần | Hiện thực |
| --- | --- |
| Mobile | Expo 58.1.3, React Native 0.88.2, React 19.3, TypeScript |
| Navigation / UI | Expo Router, React Native primitives, Reanimated/Gesture Handler |
| State / composition | Feature modules, Presentation/Domain/Data, explicit ports và manual DI |
| Dữ liệu local | Expo SQLite/FTS, private image files và lease |
| OCR / capture | Google ML Kit Latin bundled, Expo Camera, ImagePicker, ImageManipulator |
| Backend | Node.js 22, Express/TypeScript, MongoDB Atlas, Zod, Swagger/OpenAPI |
| Monitoring | Sentry manual JS logs với allowlist; tự bật từ release v11 |
| Test / automation | Jest, React Native Testing Library, GitHub Actions, hồ sơ kiểm Android |

## Cấu trúc và tài liệu

| Đường dẫn | Nội dung |
| --- | --- |
| [mobile/](mobile/) | Source app, native modules, scripts, tests, tài liệu kỹ thuật và HANDOFF |
| [backend/](backend/) | Express API, MongoDB, Swagger và tests |
| [docs/](docs/) | Tài liệu sản phẩm và API, gồm tài liệu lịch sử BTL1/2 |
| [design/](design/) | Tài liệu thiết kế |
| [landing-page/](landing-page/) | README tham chiếu phần landing, source deploy do thành viên phụ trách |
| [.github/workflows/](.github/workflows/) | Cấu hình CI Android/backend |

- [Landing page](https://smart-scanner-landing-page.vercel.app/)
- [Figma](https://www.figma.com/design/aD9g8VpG8jGVa3bfIyTlsV/bakotudu-smart-study-scanner?node-id=219-6926)
- [Behance](https://www.behance.net/gallery/258626553/Smart-Scanner)
- [Swagger production](https://smart-study-scanner.onrender.com/api-docs)
- [OpenAPI JSON](https://smart-study-scanner.onrender.com/api-docs.json)
- [Hướng dẫn kiểm API](docs/06-api-testing-guide.md)
- [GitHub Project](https://github.com/orgs/L02-BaKoTuDu/projects/1)
- [Checklist Redmi](mobile/docs/redmi-self-test.md)
- [AI Usage and Contribution Statement](AI_ASSISTANCE.md)
- [Wiki](https://github.com/L02-BaKoTuDu/smart-study-scanner/wiki)
- [Báo lỗi/feedback](https://github.com/L02-BaKoTuDu/smart-study-scanner/issues)


MIT License. Xem [LICENSE](LICENSE).
