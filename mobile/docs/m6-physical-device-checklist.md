# M6 — checklist máy thật cho phiên tiếp theo

Thiết bị Công đã xác nhận: **Xiaomi Redmi Note 11T Pro+, Android 14**.
Phiên USB21/12/2026 đã đọc adb: model22041216UC/xagapro,Android14/API34,
ARM64. Đã cài mới m6.4,cold-start thành công và nối lại adb sau transport offline.
Đã chạy Gallery/rotate/crop/Save/Batch/offline Search/restart/font200%;chi tiết
và các phần còn thiếu ở matrix. Không dùng một subset làm toàn bộ gate pass.

## Công chuẩn bị khi bắt đầu phiên sau

1. Dùng cáp có truyền dữ liệu, mở khóa điện thoại và cắm vào máy tính.
2. Nếu chưa bật: Developer options → USB debugging. Tự xác nhận hộp thoại RSA
   trên điện thoại sau khi kiểm tra đây là máy tính của mình.
3. Giữ điện thoại mở khóa khi cài/chạy kiểm thử; xác nhận hộp thoại cài đặt của
   Xiaomi nếu có. Không cần tắt bảo vệ hệ thống, MIUI optimization hoặc đăng
   nhập tài khoản mới theo suy đoán. Nếu bị chặn, ghi nguyên trạng và xử lý theo
   thông báo thực tế, không tự gỡ ứng dụng đang có.
4. Chuẩn bị một trang chữ Anh/Việt không có dữ liệu cá nhân, ánh sáng bình
   thường và một vị trí tối hơn để kiểm flash nếu phần cứng hỗ trợ.

## Agent kiểm trước khi cài

Chạy từ `E:\HK261\Mobile\BTL\mobile`; dùng Android SDK đã có, không cài lại SDK.
Không tự chọn thiết bị đầu tiên khi đồng thời có emulator và điện thoại.

```powershell
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$adbM6 = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
& $adbM6 devices -l
```

Lấy serial thật ở trạng thái `device`, rồi đọc model, API và ABI bằng serial đó.
`unauthorized` cần Công xác nhận trên điện thoại; `offline` hoặc không thấy thiết
bị thì kiểm cáp/cổng/driver. Không đoán serial hoặc ép cài lên thiết bị khác.

```powershell
# Thay chuỗi dưới bằng serial đã đọc ở bước trên.
$serialM6 = 'ACTUAL_USB_SERIAL'
& $adbM6 -s $serialM6 shell getprop ro.product.model
& $adbM6 -s $serialM6 shell getprop ro.build.version.release
& $adbM6 -s $serialM6 shell getprop ro.build.version.sdk
& $adbM6 -s $serialM6 shell getprop ro.product.cpu.abilist
node scripts/build-candidate.mjs --verify
```

Không prepare/clone/build lại nếu source và artifact bàn giao không đổi; APK
đã được giữ riêng để phiên USB chỉ cần verify/install. Dùng phiên bản/SHA mới
nhất ghi trong báo cáo M6, tránh cài baseline cũ còn giữ để đối chiếu.

Chỉ cài khi manifest/kiểm APK thực xác nhận ABI tương thích với điện thoại
(dự kiến arm64-v8a), đúng package, version và SHA. **APK x86_64-only m6.2 không
phải APK cho Redmi.** Phiên bản hai ABI, SHA, đường dẫn artifact và giới hạn
đọc ở [báo cáo M6](m6-verification.md).
Không lấy `candidate-owner.json` của snapshot chuẩn bị làm bằng chứng APK đã
chứa ARM64; phải có `candidate-artifact.json` tương ứng và verify thành công.

```powershell
node scripts/install-candidate.mjs $serialM6
```

Installer kiểm APK, API/ABI, certificate của app đang có, backup base APK và
versionCode, rồi dùng `adb install -r`. **Không uninstall, clear data hay downgrade.**
Nếu certificate khác, dừng và báo Công; không xóa app để làm test pass.
Nếu điện thoại chưa có app thì đây là lần cài mới, không ghi là kiểm upgrade.
Không tự dùng final signing key; đây là bản nội bộ debug-key-signed.

## Matrix thực hiện trên máy thật

Trước tiên ghi lại thiết lập mạng/font và trạng thái ứng dụng. Chỉ dùng tài liệu
tổng hợp/được đồng ý; giữ dữ liệu của Công. Dừng Metro và xác nhận app tự mở
được bằng JS/assets trong APK. Ghi ảnh/chú thích theo từng ca, tránh chụp thông
báo hoặc dữ liệu cá nhân khác trên điện thoại.

| Ca | Thao tác và điều cần xác nhận | Kết quả thực cập nhật21/12 |
| --- | --- | --- |
| PHY-01 | Đúng APK SHA/version/API/ABI; cold start normal Router, thấy nhãn PRE-INTEGRATION | Passed21/12: m6.4/cold879ms,clean install,API34/ARM64 |
| PHY-02 | Cho phép camera, xem live preview, lấy nét lại, chụp, retake | Passed ca quan sát: gần10cm→xa25–35cm,Công xác nhận autofocus rõ lại;Capture/Review/Retake thực;không có tap-to-focus riêng |
| PHY-03 | Kiểm camera portrait/landscape, xoay ảnh/crop; Preview đúng hướng và ảnh đã lưu | Passed: portrait trước đó;Công cầm ngang90°,Capture/Review/Save/restart/Preview đúng chiều,không cần Rotate;crop95%/rotate đã kiểm |
| PHY-04 | Flash trong điều kiện tối hơn nếu hỗ trợ; không crash khi đổi chế độ | Passed ca thiếu sáng quan sát: cùng trang flashoff/on,Capture/Retake/Save/restart;Công xác nhận flash lóe/chữ rõ hơn;không đo lux/chất lượng OCR |
| PHY-05 | Từ chối quyền camera rồi vào lại; feedback và đường khôi phục đúng; Gallery/local vẫn dùng được | Passed: OSdialogDeny→GalleryPicker→fixtureReview trong khi CAMERAgranted=false;đóng đúng nháp,cấp lại qua dialog,Camera hoạt động |
| PHY-06 | Photo Picker chọn một ảnh và nhiều ảnh; bỏ/sắp thứ tự rồi lưu, kiểm ảnh từng mục | Passed: single+Batch2,reorder,đúngPreview;Remove2→1 và Cancel chỉ nháp riêng |
| PHY-07 | Save → ảnh còn Preview được; Placeholder báo unavailable/failed đúng nghĩa; tìm theo title | Passed: M6RedmiDoc + Batch1/2,Search submit đúng title |
| PHY-08 | Đóng/mở app thành process mới, offline; dữ liệu/ảnh/scope tìm kiếm còn đúng | Passed subset: offline restart giữdoc/Batchreceipt2of2;scopedquery/PreviewBack giữ context;cuối phiên5doc còn nguyên |
| PHY-09 | Pinch zoom ảnh, thao tác Back, bàn phím; font 200%, không che nút quan trọng | Passed subset: font2.0Library/Search/Preview scroll Retry,keyboard/Back;Công thao tác pinch xác nhận mượt,không đo FPS |
| PHY-10 | Có mạng: Catalog thật/chọn nhập/chống trùng; offline không chặn Library | Passed: offline feedback,Wi-Fi real GET/import1/chống trùng,môn local còn khi offline |
| PHY-11 | Nếu có baseline cùng certificate: install-r bản tăng version, kiểm fixture trước/sau | N/A ở phiên21/12: trước cài không có package |

Placeholder **không trả văn bản OCR thật**. Copy kết quả OCR thật, chất lượng
nhận dạng, tốc độ engine, telemetry real OCR và đánh giá người dùng phải chạy
lại trong M7 với binding ML Kit. Không tạo text giả trong app thường để lấp ca.
Android 14 trên Redmi cũng không thay bằng chứng Android 13/API33.

## Kết thúc phiên

Phiên21/12 đã kết thúc kiểm tự động với radios0/0/0,font1.0,
accelerometer_rotation0/user_rotation0 như ban đầu;camera granted trở lại.
Giữ5tài liệu và ảnh fixture gốc. Raw ảnh/XML chỉ ở output ignored;không đưa ảnh
camera/tiêu đề/môn cá nhân vào telemetry hay docs tracked. Chưa commit/push.
Lượt chốt tiếp đã giữ7tài liệu(5cũ+2fixturecamera mới);nguồnảnh ngang/flash
được xem lại sau restart. Refocus/thiếu sáng có thao tác và xác nhận trực tiếp
của Công kết hợp agent kiểm UI/ảnh;không phải user study độc lập hoặc phép đo
quang học. Bốn gap physical đã chốt trong các ca quan sát này. Toàn bộ M6/M7
vẫn phụ thuộc các gate khác trong báo cáo M6,không tự suy ra hoàn tất sản phẩm.

- Ghi Passed/Failed/Blocked/Not Applicable cho từng ca, artifact và điều kiện.
  Camera quang học/flash không được đánh dấu Passed từ emulator.
- Khôi phục thiết lập mạng/font đã thay; không tự gỡ app hoặc xóa tài liệu.
  Hỏi chủ thiết bị nếu muốn xóa fixture đã tạo; mặc định giữ để đối chiếu.
- Lưu dữ liệu raw/screenshot có thể riêng tư vào Information hoặc output ignored.
  Docs tracked chỉ chứa tổng hợp không riêng tư. Cập nhật HANDOFF/PROGRESS.
- Chưa commit/push nếu Công chưa giao. Không tự bật Sentry normal app hoặc bind
  ML Kit trong khi kiểm M6.

Tin nhắn bắt đầu phiên sau có thể dùng: “Tôi đã cắm Redmi, hãy đọc HANDOFF,
docs/m6-verification.md và docs/m6-physical-device-checklist.md, kiểm adb và chạy
các ca máy thật còn Pending. Giữ dữ liệu, chưa commit/push.”
