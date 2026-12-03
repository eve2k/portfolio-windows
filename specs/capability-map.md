# Nâng cấp UI/UX portfolio — phạm vi đã duyệt

Mục tiêu: giữ cách dùng desktop kiểu Windows 11 và cá tính Camellia, đồng thời giúp khách dễ tìm nội dung, mở ứng dụng và điều khiển bằng chuột, bàn phím hoặc cảm ứng.

| Phạm vi | Trách nhiệm | Phụ thuộc |
|---|---|---|
| [`visual-foundation`](001-visual-foundation/spec.md) | Chuẩn hóa ba theme Crimson, Sakura, Midnight: màu chữ, bề mặt kính, nền đặc thay thế, viền, focus và chuyển động. | — |
| `desktop-shell` | Rà luồng Loading → Lock → Sign in, shortcut, Start/Search, taskbar và lịch. Giữ lối vào nhanh cho khách chỉ muốn xem nội dung. | `visual-foundation` |
| `window-interactions` | Làm rõ cửa sổ đang hoạt động, thao tác mở/thu nhỏ/khôi phục, hỗ trợ bàn phím, Snap trái/phải và hành vi toàn màn hình trên mobile. | `desktop-shell` |
| `app-experience` | Làm rõ thứ tự nội dung và trạng thái trong Settings, Notepad, Terminal và widget nhạc. Giữ dữ liệu đã lưu, thao tác chỉnh sửa và tùy chọn phát nhạc hiện tại. | `window-interactions` |
| `simple-portfolio` | Rà cấu trúc và khả năng đọc của `/?simple=1` trên mobile và desktop; làm nổi bật dự án, kỹ năng và liên hệ bằng nội dung đã có. | `visual-foundation` |
| `system-audio` | Thêm âm báo ngắn cho vào desktop, mở app và Snap; công tắc riêng trong Settings, mặc định tắt. | `window-interactions`, `app-experience` |

**Thứ tự đề xuất:** `visual-foundation` → `desktop-shell` và `simple-portfolio` → `window-interactions` → `app-experience` → `system-audio`.

**Hướng thị giác để duyệt:** Kính Liquid Glass là điểm nhấn ở taskbar, Start và các thanh điều khiển; phần đọc/nhập trong cửa sổ dùng nền chắc hơn. Bảng màu Crimson lấy từ wallpaper Camellia: nền mận `#211317`, mực rượu `#321F26`, hồng cánh hoa `#ED7897`, điểm nhấn rượu đỏ `#A43D58` và nền chữ hồng ngà `#FFF8F7`. Giữ Segoe UI/system UI cho phần điều khiển và chữ monospace cho Terminal. Không thêm logo, chữ hay nút vào vòng loading.

**Quy trình:** mỗi mục sẽ có tiêu chí kiểm chứng riêng trước khi lập kế hoạch kỹ thuật và sửa code. Kiểm tra chung trên hình nền tĩnh/động, cả ba theme, viewport từ 320 px, bàn phím và chế độ giảm chuyển động. Giữ About Me là `Hello World` và không đưa CV hay các mục đã bỏ trở lại Start.
