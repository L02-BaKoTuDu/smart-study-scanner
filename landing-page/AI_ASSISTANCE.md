# AI Usage and Contribution Statement — Landing Page

**Smart Study Scanner (Landing Page) — CO3043, nhóm L02_BaKoTuDu.** Khai báo áp dụng
cho mã nguồn, giao diện và nội dung trong thư mục `landing-page/` (đồng bộ từ
`smart-scanner-landing` và triển khai trên Vercel), theo khung L0–L3 của môn học.

## 1. Công cụ và mức sử dụng

L0 là công việc độc lập; L1 là AI hỗ trợ; L2 là AI tạo một phần công việc với
đóng góp đáng kể của sinh viên; L3 là AI tạo phần lớn công việc. Mức sử dụng
được xác định theo từng hạng mục.

| Hạng mục                                                                                      | Công cụ            | Mức sử dụng | AI hỗ trợ                                                                                                                                                    | Sinh viên kiểm chứng                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------- | ------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dựng khung dự án & cấu hình build/deploy                                                      | Antigravity - Neon | L2          | Khởi tạo từ `create-next-app`, hỗ trợ cấu hình `next.config.ts`, Tailwind CSS 4 và triển khai Vercel.                                                        | Thiết lập repo, cấu hình deploy trên Vercel và xác nhận build production sạch.                                                                                                                     |
| Giao diện, layout & hiệu ứng (`src/components/*`, `globals.css`)                              | Antigravity - Neon | L3          | Chuyển bố cục từ thiết kế Figma sang 9 section Next.js/Tailwind, viết scroll animation (`IntersectionObserver`), carousel `UiShowcaseSection` và responsive. | Giám sát trực quan theo Figma trên desktop/mobile, rà soát PR/diff; chủ động thử nghiệm redesign ở PR #2 và revert về giao diện đạt yêu cầu hơn (`d0df379`) trong khi giữ lại assets và links mới. |
| Đồng bộ nội dung copy, màn hình app & liên kết (`public/assets/screens/`, `src/lib/links.ts`) | Antigravity - Neon | L2          | Rà soát, rút gọn câu chữ tiếng Anh theo luồng mobile mới và cập nhật đường dẫn assets.                                                                       | Xuất và chọn 10 màn hình sản phẩm từ thiết kế mới, kiểm tra tính khớp với tính năng thực tế của app và xác minh từng link ngoài (Figma, Behance, GitHub, Release APK).                             |
| Kiểm tra giao diện & tối ưu cơ bản                                                            | Antigravity - Neon | L1          | Gợi ý tối ưu `loading="lazy"`, `fetchPriority`, hỗ trợ `prefers-reduced-motion` và fallback khi trình duyệt không hỗ trợ `animation-timeline: view()`.       | Chạy `npm run lint`, `npm run build` và tự kiểm tra hiển thị, điều hướng anchor, CTA trên trình duyệt desktop/mobile và bản deploy thực tế.                                                        |

## 2. Đóng góp cốt lõi của sinh viên

- Trần Trọng Nghĩa phụ trách toàn bộ phần Landing Page: chọn stack Next.js 16 + Tailwind CSS 4, cấu trúc 9 section (`Navbar`, `Hero`, `Problem`, `Solution`, `How It Works`, `UI Showcase`, `Design Highlights`, `Explore`, `Footer`) và quản lý luồng PR/branch.
- Chốt thông điệp sản phẩm bám sát MVP thực tế (Capture & Batch Import, Parallel OCR, Search & Filter theo Subject/Date), tránh mô tả tính năng chưa có.
- Xuất, đặt tên lại bộ ảnh màn hình (`public/assets/screens/*.png`), đồng bộ logo thương hiệu (`public/app-logo.png`) và cấu hình các liên kết công khai trong `src/lib/links.ts`.
- Đánh giá trực tiếp phương án UI: sau khi thử nghiệm redesign ở PR #2, chủ động quyết định revert phần bố cục không phù hợp và chỉ giữ lại assets, favicon và liên kết đã cập nhật.
- Trực tiếp cấu hình triển khai và kiểm tra bản chạy thật tại `https://smart-scanner-landing-page.vercel.app/`, sau đó tích hợp mã nguồn vào thư mục `landing-page/` của repository nhóm.

## 3. Kiểm chứng và giới hạn

Mã nguồn có AI hỗ trợ được rà soát qua diff/PR trước khi merge; chất lượng kỹ
thuật được kiểm bằng `npm run lint`, `npm run build` và kiểm tra trực quan
responsive (mobile/tablet/desktop), hoạt ảnh giảm chuyển động (`prefers-reduced-motion`)
và toàn bộ CTA trên bản deploy Vercel. Giới hạn hiện tại: `landing-page/` là
trang giới thiệu tĩnh nên chưa có bộ unit/E2E test tự động; ảnh màn hình minh họa
được đồng bộ theo thiết kế Figma ở mốc sản phẩm tương ứng (và cần cập nhật
`PROTOTYPE_RELEASE_URL` khi nhóm phát hành bản APK mới).

## 4. Cam kết trách nhiệm

Thành viên phụ trách và nhóm chịu trách nhiệm hoàn toàn về tính đúng đắn, chất
lượng hiển thị, nội dung công bố và khả năng giải thích mọi quyết định thiết kế,
kỹ thuật của landing page.
