# AI Usage and Contribution Statement

**Smart Study Scanner — CO3043, nhóm L02_BaKoTuDu.** Khai báo áp dụng cho mã
nguồn và tài liệu trong repository đến phiên bản v11, theo khung L0–L3 của môn học.

## 1. Công cụ và mức sử dụng

L0 là công việc độc lập; L1 là AI hỗ trợ; L2 là AI tạo một phần công việc với
đóng góp đáng kể của sinh viên; L3 là AI tạo phần lớn công việc. Mức sử dụng
được xác định theo từng hạng mục.

| Hạng mục | Công cụ | Mức sử dụng | AI hỗ trợ | Sinh viên kiểm chứng |
| --- | --- | --- | --- | --- |
| Kiến trúc và lập trình mobile | Codex, Claude Code | L3 đối với phần mã được AI tạo | Đề xuất phương án, soạn mã, refactor và hỗ trợ tích hợp các tính năng. | Nhóm chốt MVP, kiến trúc và contract; rà soát diff/PR và nghiệm thu luồng sử dụng. |
| Backend/API | Claude Code | L2 | Sinh và sửa một phần mã backend/API. | Công phụ trách hiện thực, tích hợp, rà soát và kiểm thử qua Swagger. |
| Kiểm thử tự động và thiết bị | Codex, Claude Code | L3 cho test/script; L1 cho hướng dẫn kiểm thiết bị | Soạn unit/integration test, script build và hỗ trợ chạy kiểm thử. | Nhóm đối chiếu kết quả API33/34; Công trực tiếp kiểm toàn bộ checklist v10 trên Redmi. |
| Tài liệu, README và UI asset | ChatGPT/Codex, OpenAI image generation | L2 cho README đã biên tập; L3 cho bản nháp và logo AI tạo | Soạn tài liệu nháp, hướng dẫn và tạo logo theo yêu cầu. | Nhóm biên tập nội dung, chọn phương án phù hợp và kiểm giao diện trên thiết bị. |

## 2. Đóng góp cốt lõi của sinh viên

- Quyết định MVP OCR offline, phạm vi backend và contract tích hợp giữa các thành phần.
- Nguyên bàn giao bản app ban đầu; Công phụ trách backend/Swagger và điều phối tích hợp.
- Rà soát diff, duyệt và merge PR; thiết lập môi trường/Sentry, phối hợp đối chiếu log và consent.
- Công giữ vai trò custodian, quản lý và sao lưu keystore, phê duyệt ký và phát hành APK.
- Công tự kiểm toàn bộ checklist v10 trên Redmi Note 11T Pro+ Android14 và xác nhận các ca đạt.
- Thu thập, chọn lọc feedback để quyết định cải tiến; biên tập README và phân công hoàn thiện báo cáo, poster, landing page.

## 3. Kiểm chứng và giới hạn

Mã nguồn và tài liệu có AI hỗ trợ được nhóm rà soát qua diff/PR; mã nguồn được
kiểm bằng test, lint và build gate, còn APK được xác minh trên emulator và máy thật.
Minh chứng v10 gồm 393 test/52 suite, 4 ca cài sạch hoặc nâng cấp trên API33/34
và checklist Redmi do Công thực hiện. Lỗi nhận dạng dấu tiếng Việt của ML Kit
trên một số ảnh được ghi nhận nguyên trạng trong kết quả kiểm thử.

## 4. Cam kết trách nhiệm

Nhóm chịu trách nhiệm hoàn toàn về tính đúng đắn, chất lượng và khả năng giải
thích các quyết định kỹ thuật của sản phẩm cuối.

Bổ sung v11: Codex hỗ trợ sửa luồng diagnostics tự bật, thông tin privacy, test
và script phát hành (L3); nhóm quyết định chính sách thu thập phục vụ đánh giá.
Kết quả kiểm v10 ở trên giữ nguyên phạm vi, gate v11 ghi tại `mobile/docs/v11-diagnostics-release.md`.
