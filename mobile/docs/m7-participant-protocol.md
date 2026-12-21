# Protocol chuẩn bị đánh giá với người dùng ngoài nhóm

Trạng thái: **biểu mẫu chuẩn bị, chưa có người tham gia hay kết quả**. M6 chỉ
chuẩn bị quy trình; chạy đánh giá nghiệm thu khi M7 đã có OCR thật, bản APK
định danh và kiểm tra privacy/monitoring tương ứng. Công/Nguyên phụ trách tuyển
ít nhất 5 người ngoài nhóm và ghi nhận đồng ý tham gia. Không thay người thật
bằng agent hoặc dữ liệu giả lập.

## Trước buổi kiểm thử

1. Chọn 5–10 người ngoài nhóm; giải thích mục tiêu, thời lượng khoảng 20–30 phút,
   quyền bỏ qua câu hỏi hoặc dừng bất kỳ lúc nào. Việc tham gia tự nguyện.
2. Dùng mã P01…P10 trong dữ liệu phân tích. Không thu họ tên, tài khoản hay ảnh
   cá nhân nếu không cần. Để riêng thông tin liên hệ do người phụ trách giữ.
3. Ghi phiên bản, APK SHA-256, model/Android, engine, môi trường và cấu hình
   monitoring. Chỉ bật thu thập đã được kiểm privacy trên đúng artifact.
4. Chuẩn bị ảnh/tài liệu học tập có quyền sử dụng, môn học và đáp án tìm kiếm.
   Dùng cùng corpus cho hai phương pháp. Không gửi nội dung ảnh, OCR, truy vấn,
   tiêu đề hay định danh cá nhân vào telemetry.
5. Thử protocol trước với thành viên nhóm; đánh dấu pilot nội bộ và loại khỏi
   kết quả người ngoài nhóm. Kiểm đồng hồ, biểu mẫu, hướng dẫn và quyền thiết bị.

## Lời giới thiệu và đồng ý

“Nhóm đang đánh giá ứng dụng quét và tìm lại tài liệu học tập. Chúng tôi đánh giá
ứng dụng, không đánh giá khả năng của bạn. Bạn có thể dừng bất kỳ lúc nào. Nhóm
ghi thời gian, hoàn thành nhiệm vụ và phản hồi dưới mã ẩn danh. Ứng dụng chỉ gửi
những sự kiện kỹ thuật đã mô tả; nội dung tài liệu không nằm trong telemetry.
Bạn có đồng ý tham gia không?”

Ghi ngày, mã người tham gia, đồng ý/không đồng ý. Xin đồng ý riêng nếu muốn ghi
màn hình/âm thanh; mặc định không ghi. Chốt nơi lưu và thời hạn xóa trước buổi
test. Không đưa dữ liệu thô vào Git hoặc báo cáo công khai.

## Nhiệm vụ và cách điều phối

Đọc mục tiêu, tránh hướng dẫn bấm từng nút. Ghi mọi trợ giúp. Có thể cho một
nhiệm vụ làm quen không tính điểm. Dừng mỗi nhiệm vụ khi hoàn thành, người dùng
bỏ cuộc hoặc hết thời gian tối đa được chốt trước (ví dụ 180 giây).

| Mã | Mục tiêu | Điều kiện hoàn thành quan sát được |
| --- | --- | --- |
| T1 | Tạo môn và quét một trang | Ảnh được lưu đúng môn, Preview đúng ảnh, OCR thật kết thúc với trạng thái thực |
| T2 | Nhập nhiều ảnh | Chọn/thay thứ tự/bỏ ảnh, lưu đúng số và kiểm được ảnh từng mục |
| T3 | Tìm tài liệu bằng một từ trong nội dung | Tìm ra đúng tài liệu và mở đúng Preview |
| T4 | Tìm trong một môn với bộ lọc | Kết quả đúng scope; quay lại từ Preview còn ngữ cảnh |
| T5 | Sửa/chuyển tài liệu | Tiêu đề/môn mới được lưu, mở lại vẫn đúng |
| T6 | Tìm lại khi offline và sau mở lại app | Tài liệu/ảnh và dữ liệu đã lưu còn dùng được |
| T7 | Nhập môn từ Catalog nếu có mạng | Phân biệt môn server/local; không tạo bản sao khi nhập lại |

Đối chứng thời gian truy hồi: mỗi người làm cùng loại nhiệm vụ bằng cách hiện
tại và bằng app, với các bộ mục tương đương. Đảo thứ tự phương pháp giữa các
người để giảm hiệu ứng học. Chốt điểm bắt đầu/kết thúc và tập nhiệm vụ trước
khi thu. Không chỉ so sánh những lượt app thành công với toàn bộ lượt đối chứng.

## Biểu mẫu thô, mỗi dòng là một lượt nhiệm vụ

Các trường: participantCode, taskCode, method, corpusVersion, order, startedAt,
durationSeconds, success, assistanceCount, failureCategory, observation,
retestOf. Trường observation là ghi chú nghiên cứu lưu riêng có kiểm soát,
không phải trường telemetry. Không điền số giả vào biểu mẫu.

Sau các nhiệm vụ: thu SUS bằng đúng bộ 10 câu và thang 1–5 đã chọn từ một nguồn
chuẩn, giữ nguyên chiều câu hỏi; ghi nhận khó khăn và ba cải tiến mong muốn.
Tài liệu này chưa cung cấp bản dịch SUS đã được thẩm định. Nhóm cần chọn nguồn
và thống nhất bản dùng trước buổi thu chính thức.

## Phân tích và đưa vào báo cáo

- Success rate = số lượt hoàn thành / số lượt hợp lệ được giao; ghi rõ n, loại
  bỏ và lý do. Ngưỡng tham chiếu trong kế hoạch: ≥80% cho truy hồi.
- Time reduction = (thời gian đối chứng − thời gian app) / thời gian đối chứng.
  Báo số cặp hợp lệ, trung vị và khoảng biến thiên; mục tiêu ≥50% đi kèm điều
  kiện thành công không giảm. Báo riêng lượt thất bại/hết giờ và cách xử lý.
- SUS: câu lẻ trừ 1, câu chẵn lấy 5 trừ điểm, cộng rồi nhân 2,5 cho mỗi người;
  báo n và trung bình (mục tiêu tham chiếu ≥70), không gọi là phần trăm hài lòng.
- Technical query latency là phép đo riêng; không dùng nó thay thời gian người
  dùng hoàn thành việc tìm. Mục tiêu query <1 giây phải có thiết bị/corpus/phạm
  vi đo và số mẫu thực.
- Monitoring: cùng release/environment/time range, mẫu số minh bạch, tách
  success/no_text/failure và số liệu tổng hợp khỏi người tham gia; giải thích
  offline/drop/late/sampling/quota/retention. Không khẳng định crash-free khi
  auto sessions chưa cấu hình.
- Gom vấn đề theo mức độ, chọn ít nhất một cải tiến có bằng chứng và kiểm lại.
  Ghi rõ lượt retest, thay đổi APK và ảnh hưởng so sánh. Liên kết issue/kết quả
  tổng hợp trong báo cáo; dữ liệu cá nhân và consent vẫn ở nơi riêng.

Mục tiêu là tiêu chí để đối chiếu, **không phải kết quả đã đạt**. Kết luận cần
nêu cỡ mẫu nhỏ, thiết bị/corpus cụ thể và phần chưa kiểm; không suy rộng ra toàn
bộ sinh viên hoặc mọi điều kiện lớp học.
