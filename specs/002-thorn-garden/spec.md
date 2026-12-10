# Đặc tả: Thorn Garden — V1

- **Feature Branch**: `feat/thorn-garden`
- **Created**: 2026-12-11
- **Input**: Kế hoạch Thorn Garden do chủ dự án cung cấp. Bản thay đổi tiếp nối [nền tảng giao diện](../001-visual-foundation/spec.md) và giữ nguyên [hợp đồng Explorer](../../docs/designs/drive-explorer.md).

## Kịch bản sử dụng và kiểm thử

### US1 — Vào desktop Thorn Garden (P1)

1. Tải trang, mở khóa và đăng nhập: người dùng thấy một giao diện gothic tối nhất quán, với ảnh tĩnh của KiriyumeBun và các bề mặt kính dễ đọc.
2. Mở Start, lịch, menu ngữ cảnh và cửa sổ: các thao tác, bố cục mobile, vùng chạm và focus vẫn dùng được.
3. Tắt Animations hoặc bật giảm chuyển động của hệ điều hành: không render cánh hoa; khi tab ẩn, cánh hoa đang chạy tạm dừng.
4. Mở Zenless Zone Zero: artwork và giao diện app vẫn nhận diện như baseline.

### US2 — Duyệt và sắp xếp tệp Explorer (P2)

1. Mở Explorer từ shortcut, Start hoặc taskbar: nhận ra icon thư mục riêng, khác Notepad. List, grid, preview, tải xuống, trạng thái rỗng/lỗi/loading dùng bộ màu mới.
2. Bấm tiêu đề tên, kích thước hoặc ngày sửa: tăng dần, giảm dần, rồi trả về thứ tự API. Ngày/kích thước thiếu nằm cuối trong nhóm; thư mục đứng trước tệp trong chế độ sắp xếp. Đổi thư mục đặt lại lựa chọn.
3. Khi còn trang kế, chỉ sắp xếp các mục đã tải và thông báo rõ. Tìm kiếm và chọn nhiều tiếp tục hoạt động trên thứ tự hiển thị.
4. Khi Drive cấp link tải, Explorer hiển thị tên tệp, nút bắt đầu tải và đóng thẻ. Khi Drive từ chối, Explorer giữ thông báo hiện có. File tải trực tiếp từ Google.

## Yêu cầu

- **FR-001:** Một theme tĩnh, không bộ chọn theme hay khóa lưu theme. Xóa asset, CSS, JS wallpaper động; không đổi dữ liệu Notes, preference hiện có, avatar hoặc nhạc.
- **FR-002:** Dùng bộ token Thorn Garden và font Cormorant Garamond tự lưu trữ có tiếng Việt. Icon Terminal/Notepad chỉ đổi màu; giữ icon ZZZ/GitHub/Discord và CSS của app ZZZ.
- **FR-003:** Duy trì song ngữ, bàn phím, focus, vùng chạm 44 px, vùng nhận biết trong forced colors và hai cách giảm chuyển động.
- **FR-004:** Không đổi API, quyền Drive, cơ chế phân trang hoặc giới hạn preview/download; không thêm dependency.
- **FR-005:** Đồng bộ manifest, favicon, ảnh chia sẻ và credit.

## Tiêu chí nghiệm thu

- **SC-001:** Có baseline và ảnh so sánh; không tải wallpaper cũ; desktop mở được trên các kích thước đã yêu cầu. So kích thước build, LCP và chi phí chuyển động với baseline.
- **SC-002:** Cặp chữ/nền đạt 4,5:1, viền điều khiển đạt 3:1; kiểm focus ở các bề mặt thực tế.
- **SC-003:** Sắp xếp ổn định trên dữ liệu đã tải; cột đang sắp xếp được báo qua `aria-sort`; download giữ trạng thái trung thực.
- **SC-004:** Tất cả lệnh kiểm tra của kế hoạch xanh và `graphify-out/` được cập nhật.

## Giả định và phạm vi hoãn

- Giữ bộ điều khiển âm thanh của trình duyệt (P7) và điều hướng bàn phím hiện có (P6.5). Không thêm Playwright.
- Hình gốc đã xác nhận quyền sử dụng; dùng bản trong `~/Pictures` để sinh WebP.
