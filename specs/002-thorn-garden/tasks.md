# Việc triển khai: Thorn Garden

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Setup và nền tảng

- [ ] T001 (P0) Tạo nhánh, ghi kết quả baseline, kiểm kê màu và chụp mốc ba viewport.
- [ ] T002 (P1) Đổi token và meta tĩnh trong `src/tokens.css`, `index.html`.

## US1 — Shell và wallpaper

- [ ] T003 (P2) Thay wallpaper và cover, sinh WebP, thêm cánh hoa, xóa video/asset cũ; kiểm Network và reduced motion.
- [ ] T004 (P3) Hoàn thiện shell, font, màu icon, kính/fallback, focus. Đối chiếu icon khóa và ZZZ.
- [ ] T005 (P4) Đổi icon Explorer qua registry, kiểm bốn vị trí.

## US2 — Explorer

- [ ] T006 (P5) Đổi stylesheet và artwork, empty/loading/error và thẻ tải xuống.
- [ ] T007 (P6) Test rồi thêm sort theo cột, tooltip ngày và thông báo phạm vi trang; kiểm thử Drive API cũ.

## Hoàn thiện

- [ ] T008 (P8) Rà soát ứng dụng, lịch và các route phụ.
- [ ] T009 (P9) Cập nhật manifest, favicon và ảnh preview.
- [ ] T010 (P10) Thêm contrast check, cập nhật graph, nghiệm thu ảnh/trình duyệt và ghi sai khác cho PR.

Mỗi chặng kết thúc bằng lệnh kiểm trong [kế hoạch](plan.md#kiểm-tra-và-phát-hành) và một commit theo phạm vi chặng.
