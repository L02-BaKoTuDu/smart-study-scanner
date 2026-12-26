# Bằng chứng Sentry phục vụ báo cáo — snapshot 24/12/2026

## 1. Kết luận có thể sử dụng

Đã kiểm trực tiếp Sentry Logs của project **smart-study-scanner**, xuất đủ
**223/223 log** trong phạm vi **7D / All Envs**, và đối chiếu riêng bộ lọc
`release:com.smartstudyscanner.mobile@1.0.0+12 environment:evaluation`:
dashboard hiển thị **32 matches of 223 logs**, trùng 32 dòng v12 trong export.
Đây là bằng chứng server thực nhận log, vượt ra ngoài việc chỉ cấu hình SDK.

Tập dữ liệu gồm audit, kiểm thử và hoạt động chưa xác định nguồn. **Không gọi
223 log là 223 người dùng, 223 phiên hoặc 223 lượt hoàn thành tác vụ.** Chưa có
cơ sở tách đầy đủ hoạt động của người ngoài nhóm khỏi QA/custodian.

## 2. Nguồn, phạm vi và khả năng đối chiếu

- Quan sát trực tiếp Chrome đang đăng nhập Sentry ngày 24/12/2026; chỉ đọc,
  lọc và tải export, không sửa cấu hình project hoặc phát sinh event thử mới.
- Export UI: JSONL, All Columns, Number of rows **223 (All)**. Nếu giữ mặc định
  100 dòng sẽ thiếu dữ liệu; số 223 đã đối chiếu với dashboard trước export.
- Project ID: `4512627430522880`; khoảng 7 ngày là bộ lọc tương đối tại lúc chụp,
  **không phải mọi log từ đầu dự án**. Mở lại URL vào ngày khác có thể đổi số.
- Thời gian event thực tế trong file, chuẩn hóa UTC:
  **19/12/2026 15:42:56.608 → 24/12/2026 02:12:26.338**.
  Đây là min/max event nhận được, không phải hai biên chính xác của cửa sổ 7D.
  Screenshot không hiện múi giờ nên dùng UTC từ export khi viết bảng thời gian.
- Bản JSONL thô giữ riêng ngoài bộ report; bảng CSV đã chiếu qua allowlist
  kỹ thuật tại [received-events.sanitized.csv](../../Evidence/Monitoring/received-events.sanitized.csv).
  ID log, trace, organization ID và enrichment không được chép vào CSV.
- [Provenance](../../Evidence/Monitoring/projection-provenance.json) ghi hash bản
  thô và bản CSV, các cột giữ/bỏ. [Script phân tích](../../Evidence/Monitoring/summarize_sentry_export.py)
  có thể tái tạo số liệu khi custodian cung cấp file riêng. Người viết report
  chỉ cần các nguồn trong `report/Plan/`, không cần quyền Sentry hoặc file thô.

## 3. Phân tách release và môi trường

| Nhóm release | Log nhận được | Bối cảnh và cách dùng |
| --- | ---: | --- |
| `com.smartscannermonitoringaudit@1.0.0+1` | 10 | Host audit riêng; không phải app người dùng |
| `com.smartstudyscanner.mobile@1.0.0-m7.7+7` | 3 | Audit tích hợp M7 v7, phạm vi nhỏ |
| `com.smartstudyscanner.mobile@1.0.0-m7.8+8` | 15 | Kiểm tích hợp v8 |
| `com.smartstudyscanner.mobile@1.0.0+9` | 66 | Release v9; chưa phân loại người dùng/QA |
| `com.smartstudyscanner.mobile@1.0.0+11` | 97 | Release v11 tự bật diagnostics; chưa phân loại người dùng/QA |
| `com.smartstudyscanner.mobile@1.0.0+12` | 32 | Release v12; đã đối chiếu bộ lọc dashboard |
| **Tổng** | **223** | Tập trộn nhiều release |

Môi trường: **213 `evaluation`**, **10 `monitoring-verification`**. Tối thiểu
28 log thuộc ba release audit riêng; 195 log còn lại **không được mặc định là
log người dùng ngoài nhóm**. Release cũng không định danh thiết bị hoặc người.
Chi tiết số sự kiện theo release nằm ở
[counts-by-release.csv](../../Evidence/Monitoring/counts-by-release.csv).

## 4. Sự kiện tương tác và độ tin cậy quan sát được

| Sự kiện | Toàn snapshot | Riêng v12 | Ý nghĩa giới hạn |
| --- | ---: | ---: | --- |
| `document.saved` | 60 | 9 | Ghi nhận sau khi lưu thành công; không đếm người duy nhất |
| `document.save_failed` | 1 | 0 | Lỗi `database_unavailable` trong host audit riêng |
| `ocr.started` | 64 | 9 | Lần bắt đầu gọi engine được ghi nhận |
| `ocr.completed` | 63 | 9 | Kết quả đã được chấp nhận ghi terminal; không đo độ đúng chữ |
| `ocr.failed` | 1 | 0 | `unsupported_image` ở audit7, không phải lỗi v12 trong snapshot |
| `ocr.retried` | 0 | 0 | Không thấy log; không kết luận người dùng không retry |
| `search.performed` | 31 | 5 | Query có từ khóa, thành công, còn hiện hành; gồm cả 0 kết quả |
| `catalog.import_completed` | 2 | 0 | Nhập môn mẫu; số log khác tổng số môn đã nhập |
| `catalog.import_failed` | 1 | 0 | `database_unavailable` trong audit riêng |

Trong 63 log OCR completed có **56 recognized** và **7 no_text**; v12 có
9 recognized. `recognized` chỉ có nghĩa text không rỗng. Không dùng 56/63 hoặc
9/9 làm CER/WER, độ chính xác tiếng Việt hay tỷ lệ nghiệm thu OCR ≥80%.

Tổng 64 started bằng 63 completed + 1 failed **không chứng minh** ghép được
64 cặp attempt hoặc tỷ lệ thành công. Transport không gửi document/attempt ID;
trace sentinel cố định không được dùng để ghép session/attempt. Hủy, xóa,
callback stale, offline/drop và biên cửa sổ có thể làm thiếu terminal event.

## 5. Duration đo được — số mô tả, không phải SLA

| Release / loại log | n | Median (ms) | p95 nearest-rank (ms) | Max (ms) |
| --- | ---: | ---: | ---: | ---: |
| v11 / `ocr.completed` | 30 | 373,59 | 489,19 | 498,00 |
| v12 / `ocr.completed` | 9 | 1.250,72 | 2.818,82 | 2.818,82 |
| v11 / `search.performed` | 10 | 34,60 | 527,95 | 527,95 |
| v12 / `search.performed` | 5 | 49,90 | 86,27 | 86,27 |

Nguồn đầy đủ: [recorded-durations.csv](../../Evidence/Monitoring/recorded-durations.csv).
Median theo định nghĩa thống kê thông thường; p95 lấy phần tử thứ
`ceil(0.95 × n)` trong dãy tăng dần. Với n=5 hoặc n=9, p95 trùng max nên không
trình bày như ước lượng tail latency ổn định của toàn bộ người dùng.

Theo observer của source app, OCR duration bắt đầu ngay trước invocation
engine và kết thúc sau acknowledgement terminal commit được chấp nhận; có
phần nhận dạng và ghi nhận kết quả, không phải chỉ thời gian native ML Kit.
Search duration đo thực thi use case được chấp nhận; không bao gồm người dùng
gõ query hoặc thời gian render đầy đủ màn hình. Đây không phải thời gian upload
log hoặc độ trễ server Sentry. Export không phân loại thiết bị/độ khó ảnh, nên
**không kết luận v12 chậm hơn v11 do thay đổi UI** từ hai median này.

## 6. Bằng chứng hình và privacy

- [Tổng quan 223 log](../../Images/Monitoring/sentry-7d-overview.png): project,
  khoảng 7D và tổng log; có mở một log OCR để thấy thuộc tính.
- [Bộ lọc v12 và chi tiết OCR](../../Images/Monitoring/sentry-v12-received-ocr.png):
  32/223 matches, release 1.0.0 (12), environment evaluation, `mlkit_latin`,
  outcome recognized và duration **833,384 ms** ở log ngày 24/12 02:12:26.338.
- Hai ảnh là capture UI thực tế, không dựng lại số liệu; chụp fullscreen để
  không đưa bookmark/profile trình duyệt vào report. Không chứa DSN/token,
  ảnh tài liệu, query OCR hoặc định danh người dùng. Trace hiển thị là sentinel
  giao thức cố định; không phải mã theo dõi một người dùng.
- Các cột sự kiện sau chiếu chỉ có enums, số đếm/duration, thời điểm và release.
  Quan sát một export không thay thế audit mọi payload/endpoint. Timestamp và
  release vẫn là metadata hoạt động; không gọi CSV là dữ liệu nhân khẩu ẩn danh.
- Thông số sampling/retention do export bổ sung không được dùng để chứng minh
  tỷ lệ nhận 100% hoặc thời hạn lưu thực tế của tài khoản.

## 7. Chính sách diagnostics cần viết đúng theo phiên bản

Tài liệu snapshot cũ mô tả v9/v10 consent theo phiên. **Từ v11, gồm v12,
diagnostics tự bật khi mở app**, Privacy information là phần giải thích, không
có switch. Không có event `app.started` mới; mở app một mình không bảo đảm có
log. Cần thao tác nằm trong allowlist và kết nối để có cơ hội nhận được log.

Nguồn triển khai/policy mới được chép nguyên bản tại
[v11-diagnostics-release.md](v11-diagnostics-release.md). Các kiểm consent-off,
withdraw và JSONL reconciliation audit7 giữ nguyên ý nghĩa lịch sử, không phải
chính sách v12. Offline logs có thể drop; không có queue bền vững để tự gửi bù.
Sentry manual logs không tương đương tự động thu mọi lỗi native hay crash-free users.

## 8. Gợi ý chèn vào report và việc nhóm cần bổ sung

Phần **6.4**: mục tiêu, 9 event allowlist, chính sách theo version, data minimization.
Phần **6.5**: dùng bảng phân release, bảng event và duration với n rõ ràng;
chọn ảnh v12 làm bằng chứng server receipt. **Appendix F**: link CSV/JSON,
hash/provenance, query và phương pháp thống kê. Chưa viết LaTeX thay nhóm.

Đoạn tóm tắt có thể biên tập để đưa vào báo cáo:

> Tại snapshot kiểm tra ngày 24/12/2026, dashboard Sentry của Smart Study Scanner
> ghi nhận 223 log thuộc sáu release trong phạm vi truy vấn bảy ngày. Bộ lọc
> riêng release v12 và environment evaluation cho 32 log, đối chiếu trùng với
> dữ liệu export, gồm 9 sự kiện lưu tài liệu, 9 bắt đầu OCR, 9 hoàn tất OCR và
> 5 tìm kiếm. Các thuộc tính cho phép quan sát kết quả thao tác và duration mà
> không cần gửi nội dung OCR. Do dữ liệu trộn kiểm thử và hoạt động chưa xác
> định nguồn, kết quả xác nhận cơ chế logging vận hành nhưng không đại diện
> cho tỷ lệ thành công, số người dùng hoặc độ chính xác OCR của toàn bộ sản phẩm.

Nhóm cần ghép thêm hồ sơ ≥5 người ngoài nhóm và thời gian/bản app dùng trong
buổi test nếu muốn phân tích riêng cohort thực nghiệm. Không thêm user/attempt
ID hoặc bật tracing mới chỉ để làm đẹp số liệu trong nhiệm vụ báo cáo này.
Không có số nền client attempted/sent/dropped cho snapshot nên chưa tính
delivery rate, DAU, conversion, crash-free rate hoặc các tương quan cá nhân.
