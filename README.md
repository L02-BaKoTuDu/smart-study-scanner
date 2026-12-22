# Smart Study Scanner

<img src="mobile/assets/brand/app-logo.png" alt="Smart Study Scanner logo" width="120" />

Ứng dụng Android giúp sinh viên lưu ảnh tài liệu học tập theo môn, nhận dạng chữ
bằng Google ML Kit trên thiết bị và tìm lại theo tiêu đề hoặc nội dung OCR.
Camera/Gallery, thư viện và Search hoạt động offline. Catalog môn mẫu lấy từ
backend của nhóm khi có mạng.

**CO3043 — Phát triển Ứng dụng Di động, HK261 · Nhóm L02_BaKoTuDu**

## Tải và cài ứng dụng

**[Tải APK 1.0.0 (10)](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/download/v1.0.0-build.10/Smart-Study-Scanner-1.0.0-10.apk)**
· [GitHub Release và checksum](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0-build.10)

1. Dùng thiết bị **Android 13 trở lên** có ABI ARM64, hoặc emulator x86_64.
2. Tải `Smart-Study-Scanner-1.0.0-10.apk` từ Release, mở file và cho phép cài từ
   nguồn tải nếu Android yêu cầu.
3. Mở **Smart Study Scanner**, tạo môn học hoặc dùng Uncategorized.
4. Chụp/chọn ảnh → Review → đặt tên/chọn môn → Save. Đợi trạng thái OCR hoàn tất,
   sau đó dùng Search để tìm từ khóa trong ảnh và mở Preview.

APK chạy độc lập với Metro và Expo Go. Cho phép camera khi muốn chụp, hoặc dùng
Gallery. Nếu nâng cấp báo certificate mismatch, dừng và liên hệ nhóm để bảo vệ
ảnh đang lưu.


## Thông tin ứng dụng

| Thông tin APK | Giá trị |
| --- | --- |
| Version / versionCode | `1.0.0` / `10` |
| Tên / package | `Smart Study Scanner` / `com.smartstudyscanner.mobile` |
| ABI | `arm64-v8a`, `x86_64` |
| Dung lượng | 100.616.417 byte |
| APK SHA-256 | `57b297a65d1b425e996b020843c83ecdbee31849114d55f79c3f31d2b90c6025` |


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
## Kiến trúc và công nghệ hiện dùng

| Phần | Hiện thực |
| --- | --- |
| Mobile | Expo 58.1.3, React Native 0.88.2, React 19.3, TypeScript |
| Navigation / UI | Expo Router, React Native primitives, Reanimated/Gesture Handler |
| State / composition | Feature modules, Presentation/Domain/Data, explicit ports và manual DI |
| Dữ liệu local | Expo SQLite/FTS, private image files và lease |
| OCR / capture | Google ML Kit Latin bundled, Expo Camera, ImagePicker, ImageManipulator |
| Backend | Node.js 22, Express/TypeScript, MongoDB Atlas, Zod, Swagger/OpenAPI |
| Monitoring | Sentry manual JS logs với session consent và allowlist |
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
- [AI Usage and Contribution Statement](mobile/AI_ASSISTANCE.md)
- [Wiki](https://github.com/L02-BaKoTuDu/smart-study-scanner/wiki)
- [Báo lỗi/feedback](https://github.com/L02-BaKoTuDu/smart-study-scanner/issues)


MIT License. Xem [LICENSE](LICENSE).
