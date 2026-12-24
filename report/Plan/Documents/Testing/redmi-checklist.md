# Checklist tự kiểm thử trên Redmi

## Bản cần tải và cách ghi kết quả

Thiết bị: Redmi Note 11T Pro+, Android 14. Không cần USB, ADB hoặc Metro.
Tải [APK 1.0.0 (9) từ Releases](https://github.com/L02-BaKoTuDu/smart-study-scanner/releases/tag/v1.0.0).
Chọn **Smart-Study-Scanner-1.0.0-9.apk**, không chọn Source code ZIP.

- APK SHA-256: `7a0978aa1af4ce6d487f53eae4e27973005fe7f5cbad81965dcadac2fb5705c5`.
- Certificate SHA-256: `5ec5c6ad17d3f19cb90e514a9b762f46ddc70aa3d46baabb4254cc5d450eb924`.
- Nếu Android báo xung đột chữ ký, **dừng, không gỡ app hoặc xóa dữ liệu**.
- Chuẩn bị 3–5 ảnh chữ Việt không riêng tư, một trang giấy và một ảnh trống.
  Chỉ xóa tài liệu thử có tiền tố `QA_`; không dùng tài liệu quan trọng cho ca lỗi.
- Đánh dấu từng ca sau khi thực hiện. Ca chưa làm hoặc không bắt được thời điểm
  phải ghi **Pending / chưa xác minh**, không coi là Pass.
- Mẫu ghi: `ID | Pass/Fail/Pending | ngày giờ | thao tác thực tế | kết quả/lỗi | ảnh/video nếu có`.
  Không đưa ảnh cá nhân, nội dung OCR riêng tư hoặc logs chưa ẩn danh vào Git.

**Phân biệt phiên bản:** APK v9 có 3 tab Library / Subjects / Search;
Privacy & diagnostics nằm trong Library. Logo riêng, tab Settings, Instructions
và hai công tắc tích hợp có trong APK v10 local. Phần A áp dụng cho v9. Phần B
dành cho v10, theo [định danh APK và hướng dẫn cài](v10-apk-validation.md).

## A. Kiểm trên APK v9 đang có trên Releases

### Cài đặt và lưu dữ liệu

- [ ] **R01 — Cài/mở:** tải đúng APK, cài rồi mở Smart Study Scanner. App mở
  độc lập, không hỏi kết nối Metro. Ghi version trong App info nếu máy hiển thị.
- [ ] **R02 — Nâng cấp:** nếu đã có app cùng certificate, cài đè bằng APK tải
  về. Kiểm ảnh/môn có sẵn vẫn còn. Nếu đây là cài mới, ghi N/A cho upgrade.
- [ ] **R03 — Môn học:** tạo `QA_Redmi`, thêm tài liệu vào môn; đổi tên môn,
  kiểm số lượng và danh sách đúng. Không xóa môn có dữ liệu thật.

### Camera, Gallery và OCR thật

- [ ] **R04 — Đủ sáng/lấy nét:** chụp trang chữ Việt, thử đưa gần rồi lùi về
  25–35 cm; ảnh Review và Preview đúng trang, chữ đủ rõ, không lỗi ảnh quá lớn.
- [ ] **R05 — Chụp ngang:** xoay máy ngang rồi chụp; kiểm chiều ảnh tại Review
  và Preview, rotate khi cần. Ghi chiều máy/ảnh thực tế.
- [ ] **R06 — Thiếu sáng:** giữ cùng trang và khoảng cách, chụp flash off rồi
  on; ghi flash có lóe và ảnh on có rõ/sáng hơn không. Bật lại ánh sáng sau test.
- [ ] **R07 — Gallery không cần camera:** vào Android App info → Permissions →
  Camera → Don't allow. Mở app, dùng Gallery để chọn và lưu ảnh. Gallery vẫn
  dùng được, yêu cầu Camera không chặn luồng này. Cấp lại quyền khi chụp tiếp.
- [ ] **R08 — OCR tiếng Việt offline:** bật chế độ máy bay, tắt Wi-Fi; lưu
  ảnh chữ Việt dưới tên `QA_Viet`. Đợi OCR, so nguyên văn với ảnh và ghi lỗi
  chữ/dấu/số thật. Không sửa kết quả để làm bằng chứng đạt. Ảnh vẫn mở được.
- [ ] **R09 — Ảnh trống/lỗi:** lưu ảnh trống, kiểm kết thúc với trạng thái phù
  hợp, không quay mãi. Nếu gặp failed, kiểm ảnh còn xem được và Retry chỉ khi
  được cung cấp. Không giả lập failed bằng cách phá dữ liệu app.
- [ ] **R10 — Batch:** chọn 3–5 ảnh có tên/dấu hiệu phân biệt, xem thứ tự,
  nhập vào `QA_Redmi`. Kiểm số ảnh, đúng ảnh/tiêu đề/môn, tiến trình kết thúc.
  Nếu có ảnh failed, ghi riêng và thử luồng retry mà không nhân đôi ảnh đã lưu.

### Search, Preview và quản lý

- [ ] **R11 — Tìm toàn cục:** tìm theo title và một từ thật có trong OCR;
  thử không dấu/có dấu, hai từ khóa và từ không tồn tại. Không tự giả định
  text OCR đúng; dùng từ đúng như kết quả thực tế để tách lỗi OCR khỏi Search.
- [ ] **R12 — Scope/bộ lọc:** mở tìm kiếm từ chi tiết môn; kiểm kết quả thuộc
  đúng môn. Thử lọc ngày/môn, Clear, mở Preview rồi Back: query/filter/scope còn.
- [ ] **R13 — Ký tự đặc biệt:** thử dấu câu và dấu nháy kép trong query;
  không crash/hiện lỗi SQL. Tìm kiếm là literal AND + prefix, không phải cú
  pháp tìm kiếm nâng cao. Ghi query và kết quả bằng fixture không riêng tư.
- [ ] **R14 — Copy/zoom:** Copy OCR text rồi dán vào ghi chú tạm, so nguyên văn;
  mở ảnh, pinch zoom/pan/thu nhỏ. Kiểm đúng ảnh, không cắt mất phần cần đọc.
- [ ] **R15 — Quản lý:** đổi tên, chuyển môn, xóa một tài liệu `QA_` đã xử lý;
  kiểm danh sách/số lượng và Search cập nhật, không tác động tài liệu khác.
- [ ] **R16 — Chữ lớn:** Android Settings → Display → Font size tăng tối đa
  (200% nếu có). Kiểm Library/Subjects/Search/Preview, nút Copy và thao tác
  tài liệu còn đọc/bấm được. Ghi mức thực tế rồi khôi phục cỡ chữ cũ.

### Khôi phục và ca khó

- [ ] **R17 — Force-stop:** lưu ảnh, đợi OCR xong, Android App info → Force
  stop → mở lại trong chế độ máy bay. Search và Preview vẫn đúng dữ liệu/ảnh.
- [ ] **R18 — Ngắt OCR:** nhập batch, khi còn Pending/Processing thì Home
  hoặc Force stop, mở lại. Kiểm phục hồi hữu hạn, không trùng tài liệu, không
  kẹt Processing. Ghi có thực sự ngắt khi OCR chưa xong hay không.
- [ ] **R19 — In-flight delete:** chỉ dùng ảnh `QA_Delete`, nhập batch và xóa
  tài liệu **khi còn Pending/Processing**. Sau khi worker có thời gian xử lý,
  tìm lại và restart: tài liệu không sống lại, app không crash. Nếu OCR xong
  trước khi xóa, ghi **chưa bắt được timing**, không ghi Pass in-flight delete.
- [ ] **R20 — Catalog:** **tắt chế độ máy bay, bật lại mạng**, mở Catalog từ
  Subjects, tải và nhập một môn mẫu. Kiểm nhập lại không gây bản sao ngoài dự
  kiến. Ghi rõ nếu backend cold start hoặc mạng lỗi; không coi timeout là OCR lỗi.

### Diagnostics (tùy chọn, tách khỏi dữ liệu riêng tư)

- [ ] **R21 — Mặc định tắt/từ chối:** mở process mới → Library → Privacy &
  diagnostics. Trạng thái Off; Keep off. Chụp/tìm vẫn chạy bình thường.
- [ ] **R22 — Đồng ý + online:** bật consent cho phiên, dùng một fixture `QA_`,
  ghi giờ và loại thao tác để Công đối chiếu dashboard. UI không thể tự chứng
  minh dashboard nhận log hoặc payload không rò rỉ; cần audit kỹ thuật riêng.
- [ ] **R23 — Offline/rút consent:** khi consent đang bật, ngắt mạng và thao
  tác; app không crash. Rút consent, mở process mới, kiểm Off. **Khôi phục mạng**.

## B. Kiểm APK v10 trên Redmi

- [ ] **S01:** launcher/App info có logo mới, tên đúng Smart Study Scanner.
- [ ] **S02:** có 4 tab Library / Subjects / Search / Settings; Library không
  còn nút Privacy. Settings → Privacy mở đúng màn, Back về Settings; consent
  vẫn mặc định Off cho process mới và rút được ngay.
- [ ] **S03:** Settings → Instructions for use, đọc/cuộn tới cuối, Back về
  Settings. Hướng dẫn đúng luồng camera/Gallery, OCR, Search, local storage.
- [ ] **S04:** cả hai công tắc Notion và Google Docs mặc định Off. Bấm từng
  công tắc nhiều lần: có thông báo giai đoạn tiếp theo, đóng thông báo vẫn Off.
  Đổi tab và restart vẫn Off; không yêu cầu tài khoản hay mở website dịch vụ.
- [ ] **S05:** Settings/Instructions/Privacy ở cỡ chữ lớn không mất nút hoặc
  nội dung; cuộn được. Android Back không dẫn về màn trống. Khôi phục font.
- [ ] **S06:** APK mới nâng cấp đúng certificate giữ nguyên dữ liệu v9; chạy
  lại R08, R10–R12 và R17. Ghi version/hash APK mới, không dùng SHA v9 thay thế.

## Gửi lại kết quả

Gửi tên APK/version, ngày giờ, Android/model và các ID Fail/Pending trước.
Với lỗi OCR, kèm ảnh thử và text nguyên bản khi được phép chia sẻ. Với crash,
ghi bước tái hiện và lần mở lại có giữ dữ liệu không. Không gửi mật khẩu,
keystore hoặc tài liệu riêng tư. Kết quả checklist kỹ thuật không thay thế
nghiên cứu ít nhất 5 người ngoài nhóm và phân tích metrics BTL3.
