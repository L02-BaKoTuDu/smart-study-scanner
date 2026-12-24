# Usability Survey – Smart Study Scanner

## 1. Survey Overview

- **Product:** Smart Study Scanner
- **Method:** Qualitative User Feedback
- **Total Feedback Records:** 4
- **Objective:** Đánh giá trải nghiệm sử dụng, mức độ hữu ích của sản phẩm, xác định các usability issues và cơ hội cải tiến.

## 2. Positive Feedback

| ID | Category | Feedback |
|---|---|---|
| PF-01 | Usefulness | Ứng dụng đáp ứng tốt nhu cầu lưu trữ tài liệu cục bộ. |
| PF-02 | Ease of Use | Luồng chụp và lưu ảnh tương đối gọn, dễ làm quen. |
| PF-03 | Offline Functionality | Tính năng tìm kiếm offline mang lại trải nghiệm thuận tiện. |

## 3. User Feedback Records

### UF-01 – Continuous Camera Capture

- **Feature:** Document Creation
- **User Flow:** Library → + Document → Take a photo
- **Category:** Usability / Workflow Efficiency
- **Current Behavior:** Ứng dụng hỗ trợ chọn nhiều ảnh từ Gallery nhưng chưa hỗ trợ chụp liên tiếp nhiều ảnh bằng Camera.
- **User Pain Point:** Người dùng phải lặp lại toàn bộ quy trình chụp, review, lưu và quay lại màn hình trước cho từng ảnh. Điều này gây bất tiện khi chụp nhiều slide liên tiếp trên giảng đường.
- **Suggested Improvement:** Bổ sung nút “Lưu & Chụp tiếp” hoặc chế độ chụp nhiều ảnh trong cùng một phiên.
- **Proposed Priority:** High

### UF-02 – Search Interaction

- **Feature:** Document Search
- **User Flow:** Search / Library → Search documents
- **Category:** Usability / Interaction Design
- **Current Behavior:** Kết quả tìm kiếm chỉ được cập nhật sau khi người dùng nhấn Enter/Search trên bàn phím. Nút xóa nhanh không xuất hiện khi đang nhập từ khóa chưa được submit.
- **User Pain Point:** Thao tác tìm kiếm thiếu tính trực quan và yêu cầu thêm bước tương tác.
- **Suggested Improvement:**
  - Hỗ trợ Real-time Search.
  - Hoặc bổ sung nút Search rõ ràng bên cạnh ô nhập.
  - Hiển thị nút Clear ngay khi ô nhập có ký tự.
- **Proposed Priority:** High

### UF-03 – Cloud Synchronization and Export

- **Feature:** Document Management
- **Category:** Feature Request / Cross-device Experience
- **Current Behavior:** Ứng dụng đáp ứng tốt nhu cầu lưu trữ cục bộ.
- **User Expectation:** Có thể quản lý và truy cập tài liệu thuận tiện trên nhiều thiết bị.
- **Suggested Improvement:**
  - Hỗ trợ Cloud Synchronization.
  - Hỗ trợ xuất ghi chú sang Notion hoặc Google Docs.
- **Proposed Priority:** Low – Future Development

### UF-04 – Branding and Settings

- **Feature:** Application Navigation and Visual Identity
- **Category:** UI/UX / Discoverability
- **Current Behavior:** Luồng chụp, lưu ảnh và tìm kiếm offline tương đối gọn, dễ sử dụng.
- **User Expectation:** Ứng dụng có nhận diện thương hiệu rõ ràng hơn và cung cấp hướng dẫn sử dụng dễ tiếp cận.
- **Suggested Improvement:**
  - Thiết kế logo riêng cho ứng dụng.
  - Bổ sung Settings Tab.
  - Cung cấp User Guide trong Settings.
- **Proposed Priority:** Medium

## 4. Consolidated Improvement Backlog

| ID | Improvement | Source | Priority |
|---|---|---|---|
| IMP-01 | Support continuous camera capture | UF-01 | High |
| IMP-02 | Improve search interaction | UF-02 | High |
| IMP-03 | Display clear button while typing | UF-02 | High |
| IMP-04 | Design application logo | UF-04 | Medium |
| IMP-05 | Add dedicated Settings tab | UF-04 | Medium |
| IMP-06 | Provide in-app user guide | UF-04 | Medium |
| IMP-07 | Support cloud synchronization | UF-03 | Low |
| IMP-08 | Support Notion / Google Docs export | UF-03 | Low |

## 5. Preliminary Findings

### Product Strengths

Ứng dụng bước đầu đáp ứng nhu cầu lưu trữ tài liệu học tập cục bộ. Luồng chụp, lưu ảnh và tìm kiếm offline nhận được phản hồi tích cực về tính đơn giản và khả năng làm quen.

### Identified Usability Issues

Hai vấn đề usability chính được ghi nhận:

- Quy trình chụp nhiều ảnh liên tiếp yêu cầu quá nhiều thao tác lặp lại.
- Cơ chế tìm kiếm chưa cung cấp phản hồi tức thời hoặc affordance đủ rõ ràng.

Các vấn đề này có thể làm giảm hiệu quả sử dụng trong môi trường học tập thực tế.

### Future Development Opportunities

Người dùng thể hiện nhu cầu mở rộng sản phẩm theo hướng quản lý tài liệu đa thiết bị, tích hợp dịch vụ bên ngoài, cải thiện nhận diện thương hiệu và khả năng tiếp cận hướng dẫn sử dụng.

## 6. Evaluation Limitations

- Dữ liệu hiện tại chủ yếu là qualitative feedback.
- Chưa có đủ dữ liệu định lượng về Task Completion Rate, Task Completion Time hoặc User Satisfaction Score.
- Số lượng feedback records không đồng nghĩa với số lượng người tham gia độc lập.
- Các mức độ ưu tiên là đề xuất ban đầu và cần được xác nhận bởi nhóm phát triển.