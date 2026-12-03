# Danh sách triển khai: Nền tảng giao diện Camellia — V1

**Đầu vào:** [Đặc tả đã duyệt](spec.md) · [Kế hoạch đã duyệt](plan.md)  
**Trạng thái:** Đã triển khai và kiểm tra

## Mốc ban đầu

- [x] **T001 — Ghi nhận bản hiện tại.** Chạy `npm run build` và `npm run preview -- --host 127.0.0.1 --port 4173`. Chụp Crimson với Start mở trên wallpaper tĩnh ở 1440 px; ghi nhận ảnh ở 375 px, màu chữ/viền focus trên nền sáng và tối, các request asset và hiệu ứng hiện tại trên wallpaper động. Giữ nguyên `src/`.  
  **Kiểm:** Có ảnh, kích thước viewport, trạng thái theme và phép đo để so sánh lại (SC-001, SC-002, SC-005).

## P1/P2 — Kính rõ, theme nhất quán

- [x] **T002 — Đồng bộ Start và taskbar trên ba theme.** Sau T001, đưa màu kính, nền đặc, viền, bóng và focus vào `src/tokens.css`; dùng chúng trong `src/styles.css`. Giữ lớp blur của taskbar độc lập để Start vẫn thấy wallpaper, giữ ô tìm kiếm và nhãn đủ đục.  
  **Kiểm:** Đổi Crimson → Sakura → Midnight trong Settings khi có cửa sổ đang mở; tải lại để xác nhận theme/màu nhấn/hình nền được giữ. Chụp Start Crimson cùng điều kiện T001; mở Notepad bằng Enter và đóng Start bằng Escape, kiểm focus trở về nút mở. Thử tương phản trên nền sáng/tối (FR-001–FR-004, SC-001–SC-003).
- [x] **T003 — Hoàn thiện thanh tiêu đề cửa sổ.** Sau T002, áp dụng biến kính cho thanh tiêu đề trong `src/styles.css`, làm rõ cửa sổ đang hoạt động và giữ nền đặc vùng đọc, nhập. Giữ cấu trúc DOM, lớp cửa sổ và kích thước nút hiện tại.  
  **Kiểm:** Mở Notepad và Terminal, đổi focus, kéo, resize, thu nhỏ, khôi phục và phóng to. Đọc được tiêu đề và nội dung trên nền sáng/tối; ở 375 px, app vẫn mở toàn màn hình (FR-001–FR-004, SC-002–SC-003).
- [x] **T004 — Đồng bộ widget nhạc.** Sau T002, áp dụng cùng biến kính và focus trong `src/music-player.css`; giữ màu bìa làm điểm nhấn cho điều khiển, giữ riêng màu chữ dễ đọc.  
  **Kiểm:** Sign in vẫn phát nhạc; mở/thu gọn, phát/dừng và kéo widget được. Tải lại để xác nhận vị trí trên phải, kiểm tra bản mở cuộn được ở 320 px và bản mặc định không che shortcut (FR-001–FR-004, SC-002–SC-003).

**Điểm dừng:** Chạy build sau T002; sau T003/T004, so lại ảnh của bốn bề mặt để phát hiện lệch chất liệu hoặc bố cục trước khi kiểm toàn bộ.

## P3 — Hoạt động đầy đủ khi giảm hiệu ứng

- [x] **T005 — Xác minh nền đặc và giảm chuyển động.** Sau T003/T004, thử `prefers-reduced-transparency` khi môi trường cho phép và kiểm tra riêng nhánh không có blur. Thử `prefers-reduced-motion` và tắt Animations trong Settings theo hai lượt riêng. Chỉ sửa ba tệp CSS dự kiến nếu cần.  
  **Kiểm:** Cả bốn bề mặt vẫn dễ đọc, focus còn rõ; các nút và menu vẫn hoạt động, không cần hiệu ứng để xuất hiện (FR-003–FR-005, SC-002, SC-004).

## Nghiệm thu

- [x] **T006 — Đối chiếu với đặc tả.** Sau T005, kiểm Chromium và Firefox ở 320, 375, 768 và 1440 px. Chụp Start của cả ba theme; đo chữ thường **4,5:1**, chữ lớn và focus/chỉ báo **3:1** trên các nền đại diện. Đối chiếu request với T001; ghi lại mọi giật hoặc nháy có thể tái hiện trên wallpaper động.  
  **Kiểm:** Không tràn ngang, menu và đồng hồ dùng được, không thêm request tài nguyên giao diện; `npm run build` và `git diff --check` qua. Ghi bằng chứng hay giới hạn môi trường cho từng SC-001–SC-005.

## Kết quả kiểm tra

| Tiêu chí | Kết quả |
|---|---|
| SC-001 | Đã chụp Crimson trước/sau và cả ba theme sau thay đổi. Kiểm tra kính trực tiếp trên wallpaper Camellia tĩnh và khi video đang phát. |
| SC-002 | Mẫu chữ đo từ màu đã render và mô hình trộn nền đen/trắng có tỷ lệ thấp nhất **5,44:1 Crimson**, **6,24:1 Sakura**, **4,95:1 Midnight**. Hai màu của viền focus đạt ít nhất **8,55:1** với nhau. |
| SC-003 | Chromium và Firefox qua các kích thước 320, 375, 768, 1440 px; hai kích thước nhỏ trên Firefox dùng viewport iframe. Kiểm Enter/Escape và khôi phục focus trên cả hai trình duyệt. |
| SC-004 | Kiểm giảm chuyển động của hệ thống và tùy chọn Animations riêng trên Chromium. Kiểm nền đặc bằng cách kích hoạt quy tắc giảm trong suốt trong môi trường test; Firefox có blur nhưng không nhận media feature giảm trong suốt trong môi trường đã thử. |
| SC-005 | Build và kiểm tra diff thành công. Danh sách URL asset kiểm tra trước/sau không đổi. Đã kiểm tra Start với wallpaper động; chưa benchmark FPS trên thiết bị thật. |
