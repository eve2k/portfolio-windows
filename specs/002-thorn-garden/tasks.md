# Việc triển khai: Thorn Garden

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Setup và nền tảng

- [x] T001 (P0) Tạo nhánh, ghi kết quả baseline, kiểm kê màu và chụp mốc ba viewport.
- [x] T002 (P1) Đổi token và meta tĩnh trong `src/tokens.css`, `index.html`.

## US1 — Shell và wallpaper

- [x] T003 (P2) Thay wallpaper và cover, sinh WebP, thêm cánh hoa, xóa video/asset cũ; kiểm Network và reduced motion.
- [x] T004 (P3) Hoàn thiện shell, font, màu icon, kính/fallback, focus. Đối chiếu icon khóa và ZZZ.
- [x] T005 (P4) Đổi icon Explorer qua registry, kiểm bốn vị trí.

## US2 — Explorer

- [x] T006 (P5) Đổi stylesheet và artwork, empty/loading/error và thẻ tải xuống.
- [x] T007 (P6) Test rồi thêm sort theo cột, tooltip ngày và thông báo phạm vi trang; kiểm thử Drive API cũ.

## Hoàn thiện

- [x] T008 (P8) Rà soát ứng dụng, lịch và các route phụ.
- [x] T009 (P9) Cập nhật manifest, favicon và ảnh preview.
- [x] T010 (P10) Thêm contrast check, cập nhật graph và chuẩn bị ảnh cùng nội dung PR.

Mỗi chặng kết thúc bằng lệnh kiểm trong [kế hoạch](plan.md#kiểm-tra-và-phát-hành) và một commit theo phạm vi chặng.

## Kết quả đối chiếu

- Baseline `c735e0b`: 22 test; typecheck, build và API check xanh. Build bật Explorer 15.145.075 byte.
- Thorn Garden: 28 test và 10 cặp tương phản đạt. Build bật Explorer 14.871.506 byte. Chromium lấy WebP 640w ở 390 px và 2560w ở 1920 px khi cache lạnh. LCP localhost trong một lượt: 972 → 988 ms. Mẫu renderer 5 giây không có long task, khoảng 0,57% CPU; chưa đo GPU hay thiết bị thật.
- 42 ảnh mỗi bản tại 1920×1080, 1366×768, 390×844. Vùng nội dung đại diện của ZZZ khớp pixel ở cả ba kích thước. SHA của artwork GitHub/Discord/ZZZ giữ nguyên; nền phía sau icon có thể đổi màu.
- Chromium kiểm phân trang, sort, preview, tải, lỗi/thử lại, khôi phục focus, forced colors và vùng chạm mô phỏng 44 px; Firefox 154 kiểm sort, preview và toolbar hẹp. Dữ liệu UI dùng fixture địa phương, không thay đổi Drive thật. Chưa thử Safari iOS, thiết bị cảm ứng thật hoặc trình đọc màn hình thật.
