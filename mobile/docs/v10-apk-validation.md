# APK v10 — logo và Settings

APK v10 đã được kiểm emulator và được Công xác nhận pass toàn bộ checklist
trên Redmi. Công đã cho phép phát hành APK trên GitHub Releases. Source v10
đang chờ duyệt commit/push.

## Định danh artifact

Gradle release, xác minh chữ ký, alignment và source map đã đạt.
File local `.verification/v10/Smart-Study-Scanner-1.0.0-10.apk` có 100.616.417 byte,
version `1.0.0`, versionCode `10`, package `com.smartstudyscanner.mobile`.
APK standalone, không debuggable, có ABI `arm64-v8a` và `x86_64`.

| Trường | Giá trị |
| --- | --- |
| APK SHA-256 | `57b297a65d1b425e996b020843c83ecdbee31849114d55f79c3f31d2b90c6025` |
| Certificate SHA-256 | `5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924` |

Mật khẩu/keystore nằm ngoài repo, không in hoặc đưa vào tài liệu.

## Ma trận kiểm thử

| Trường hợp | AVD | Trạng thái |
| --- | --- | --- |
| API33 clean | sss-v10-clean-api33 | Pass thư viện trống, OCR ảnh mới offline, Search/Preview/Back sau force-stop và Settings. |
| API33 v9 → v10 | m7-release-api33 | Pass cài đè cùng chữ ký, giữ ảnh và OCR. Search/Preview/Back trước và sau force-stop, Settings pass. |
| API34 clean | sss-v10-clean-api34 | Pass thư viện trống, Settings, OCR ảnh mới offline và Search/Preview/Back sau force-stop |
| API34 v9 → v10 | m7-release-upgrade-api34 | Pass cùng chữ ký, Settings, Search/Preview/Back trước và sau force-stop |

Baseline API33 có `M7Api33Upgrade`, ảnh Gallery và OCR tiếng Việt completed.
Kết quả tìm bằng `ngoai` và nội dung OCR trước/sau nâng cấp trùng nhau.
Baseline API34 có `M7Api34UpgradeCamera`, ảnh camera giả lập và `no_text`;
v10 tìm lại theo title, mở đúng ảnh và giữ nguyên trạng thái OCR.
AVD clean mới nằm trong `.verification/v10/avds`, không reset AVD M6/M7.
Tất cả ca cài dùng cùng SHA. Các AVD nâng cấp giữ nguyên app và dữ liệu trong
suốt quá trình cài đè. Bằng chứng cài đặt ở các file `*-install.json`;
ảnh Preview trước/sau và XML Settings có trong `.verification/v10/`.
Settings hiện logo trong app, Instructions và Privacy (mặc định Off). Hai
công tắc hiện thông báo giai đoạn tiếp theo và vẫn Off sau khi đóng thông báo.
Resource adaptive icon đã xác minh trong APK. Các lượt clean giữ nguyên lỗi
dấu `KỸ` → `KÝ` từ OCR.
Một số lần đọc UI API33 bị che bởi hộp thoại hệ thống hoặc thực hiện trước khi
app sẵn sàng. Chạy lại dùng GPU host và chờ giao diện xác nhận được kết quả.

## Source gate và build

Typecheck, lint, production guard pass; architecture 131 file, Jest 393/393
test / 52 suite. Thêm hai test cho guard workspace build/install.

Workspace v10 riêng để không ghi đè binary v9. Helpers hỗ trợ hai biến môi
trường tùy chọn, giới hạn dưới `mobile/.verification` và giữ ownership guards:

- `SCANNER_BUILD_WORKSPACE`: workspace build và install cùng artifact.
- `SCANNER_NATIVE_SEED_WORKSPACE`: seed native tương thích để clone.

Staging CMake của workspace tùy chọn có suffix riêng để không xung đột cache.
Các đường mặc định vẫn giữ nguyên cho checkout bình thường.

Build cũ gặp EPERM ở cache do chủ sở hữu Windows khác nhau. Seed mới dùng
dependency snapshot đã khóa từ thư mục tổ tiên, không cài lại package. Profile
prebuild chỉ ra vòng lặp `fdir.resolveSymlinks` với junction local; seed v10
không đặt junction đó trong bước prebuild. Không sửa dependency/node_modules.
Log và helper thực thi local nằm ở `.verification/v10/`.

Khi dùng workspace nhiều cấp, Metro lấy thư mục dependency từ đường dẫn gốc
của dự án. Lần build release đầu dùng đường dẫn tương đối của workspace mặc
định, nên task đóng gói JavaScript báo ENOENT. Sau khi sửa, Gradle tiếp tục từ
workspace đã chuẩn bị.

## Redmi

Mở file APK local trên Redmi để cài đè cùng certificate. Nếu báo mismatch thì
dừng để tránh phải gỡ app hoặc mất dữ liệu.
Chạy phần B và các ca hồi quy liên quan trong [checklist](redmi-self-test.md).
Công xác nhận đã tự kiểm toàn bộ checklist v10 trên Redmi Note 11T Pro+
Android14 và tất cả các ca pass, gồm icon, Settings và font lớn. Đây là kết quả
máy thật do Công báo lại. Bằng chứng emulator trong hồ sơ này do agent thu thập.

Release [v1.0.0-build.10](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0-build.10)
phân phối APK cùng SHA nêu trên. Tag trỏ tới nền M7 đã có trên remote vì source
v10 đang chờ Công duyệt push. Release notes nêu rõ trạng thái source này.

## Log Sentry của v9 đã phát hành

V9 dùng consent theo phiên và mặc định Off khi khởi động process. Người dùng vào
Library → Privacy & diagnostics → Allow diagnostics this session. Trong phiên
đang bật, các sự kiện kỹ thuật đã cho phép như lưu tài liệu, OCR, Search và Catalog
có thể xuất hiện trong Sentry khi có mạng và gửi thành công. Các thao tác trước
consent và log mất khi offline không được gửi bù. Payload loại trừ ảnh, OCR text,
title, nội dung truy vấn và đường dẫn cá nhân.

Để đối chiếu, mở Sentry Logs của `smart-study-scanner`, lọc release
`com.smartstudyscanner.mobile@1.0.0+9`, môi trường `evaluation` và khung giờ
người dùng test. Không có bằng chứng trong lượt kiểm này về log thực nhận từ
những người tham gia đã tải v9.
