# Kế hoạch kỹ thuật: Nền tảng giao diện Camellia — V1

**Đặc tả:** [spec.md](spec.md) · **Trạng thái:** Đã duyệt

## Tóm tắt

Dùng một bộ biến CSS cho ba theme và áp dụng vào bốn bề mặt đã duyệt. Giữ Start là nơi thấy rõ chất kính nhất. Thanh tiêu đề cửa sổ và widget dùng lớp phủ đậm hơn; đằng sau vùng đọc, nhập và tìm kiếm luôn có màu đủ chắc để độ tương phản không phụ thuộc wallpaper.

## Bối cảnh kỹ thuật

- React 19, Vite 8, CSS. Settings hiện chọn theme qua `data-theme` và tắt hiệu ứng qua `data-animations`. Giữ cách lưu hiện tại, kể cả tên theme, màu nhấn và tùy chọn đã lưu.
- Bản Crimson hiện làm mờ taskbar ở pseudo-element để Start nhìn xuyên xuống desktop. Giữ cách đặt lớp này, bỏ phần selector lặp theo Crimson sau khi cả ba theme dùng chung quy tắc.
- Các điểm sửa dự kiến: `src/tokens.css`, `src/styles.css`, `src/music-player.css`. Kiểm tra hành vi qua `src/desktop-shell.jsx`, `src/desktop-window.jsx` và Settings; không cần sửa các component để đồng bộ chất liệu.
- Workspace đã có mẫu Constitution nhưng chưa có nguyên tắc được điền riêng. Dùng ranh giới của đặc tả đã duyệt: không thêm dependency, asset tải qua mạng, API trình duyệt mới hoặc thay đổi dữ liệu. Không cần tài liệu data model hay API contract cho thay đổi CSS.

## Thứ tự thực hiện

| Chặng | Thực hiện | Điểm kiểm tra trước khi đi tiếp |
|---|---|---|
| **1. Chụp mốc, đồng bộ Start/taskbar** | Chụp bản hiện tại trước khi sửa; lưu kết quả màu chữ/focus trên nền Camellia và nền sáng/tối. Chuyển màu kính, màu đặc thay thế, viền sáng và bóng vào `tokens.css`; đưa Start/taskbar lên bộ biến chung. Giữ bố cục và đặc tính kính đã có ở Crimson. | Mở Start trên cả ba theme; so ảnh Crimson trước/sau, kiểm tra chữ, hover/active và fallback nền đặc. Dừng điều chỉnh chất liệu ở đây nếu kính quá đục hoặc khó đọc. |
| **2. Cửa sổ** | Áp dụng kính tiết chế cho thanh tiêu đề, phân biệt đang hoạt động và không hoạt động. Nếu nền đặc của khung chặn hiệu ứng, giữ nền đặc ở vùng nội dung và chỉ để phần thanh tiêu đề nhìn xuyên. Giữ nguyên khung, resize, trạng thái minimize/maximize và thông số chuyển động hiện có. | Mở hai app, đổi focus, kéo, resize và maximize/restore. Xác nhận nội dung Notepad/Terminal không bị trong theo thanh tiêu đề; màn hình nhỏ vẫn mở app toàn màn hình. |
| **3. Widget nhạc** | Áp dụng cùng màu viền và chất kính trên cả chế độ thu gọn lẫn mở rộng. Giữ tên bài và điều khiển trên nền đủ rõ; dùng màu bìa làm nhấn ở phần điều khiển, không dùng nó làm màu chữ. | Phát/dừng, mở/thu, kéo rồi tải lại và kiểm tra vị trí mặc định. Tại 320 px kiểm tra shortcut không bị che và widget mở vẫn cuộn được. |
| **4. Kiểm nghiệm chung** | Đo độ tương phản, kiểm bàn phím, các chế độ giảm hiệu ứng và chụp ảnh nghiệm thu. Kiểm tra Chromium và Firefox, ghi rõ trường hợp môi trường không mô phỏng được. | Đối chiếu từng mục SC-001–SC-005 trong đặc tả; chạy build, kiểm diff và xác nhận không thêm request asset do giao diện. |

Chặng 1 cung cấp biến chung. Sau đó chặng 2 và 3 độc lập về hành vi; làm lần lượt để có thể so kiểu kính giữa các bề mặt trước khi nghiệm thu.

## Cách xác minh

1. Chạy `npm run build`, sau đó `npm run preview -- --host 127.0.0.1 --port 4173`. Lấy ảnh tại cùng kích thước và trạng thái cửa sổ để so sánh; giữ wallpaper tĩnh khi cần đo lại đúng một vùng. Với video đang phát, kiểm tra thêm ở các khung sáng và tối.
2. Đo trên màu hiển thị sau khi các lớp nền chồng lên nhau, ưu tiên Start Search, tên app, giờ, chữ thanh tiêu đề và thông tin bài nhạc. Ngưỡng **4,5:1** cho chữ thường, **3:1** cho chữ lớn và chỉ báo focus/điều khiển cần nhận biết. Nếu không đạt, tăng độ đục ngay sau vùng chữ thay vì làm đục cả bề mặt.
3. Mở Start, tìm `Notepad`, nhấn Enter; mở lại rồi Escape và kiểm tra trả focus. Kiểm ứng dụng đang mở khi đổi theme và tải lại để xác nhận lưu đúng tùy chọn. Chạy tại **320, 375, 768 và 1440 px**, kiểm tràn ngang và vị trí đồng hồ.
4. Thử giảm độ trong suốt hoặc tắt hỗ trợ `backdrop-filter` trong môi trường kiểm thử để xác nhận nền đặc. Thử riêng `prefers-reduced-motion` và tùy chọn Animations; kiểm tra lớp kính không che focus và không cần animation để hiển thị.
5. Kiểm tải mạng trên bản production với các luồng giống mốc trước; không thêm font, hình hay bộ lọc tải ngoài. Chạy `git diff --check` và ghi lại mọi giật/nháy lặp lại được khi mở Start hoặc kéo cửa sổ trên wallpaper động.

## Rủi ro và cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| Kính nhìn phẳng do nền đặc hoặc lớp làm mờ lồng nhau | Giữ lớp lấy mẫu riêng cho taskbar, không phủ một nền đục phía sau toàn bộ thanh tiêu đề. Xác minh bằng ảnh render, không chỉ bằng giá trị CSS. |
| Chữ hoặc focus biến mất trên hình nền sáng/tối | Bảo vệ vùng chữ bằng lớp nền ổn định; kiểm cả hai cực và dùng viền focus đủ tương phản với nền kề. |
| Hiệu ứng chậm hoặc render khác giữa trình duyệt | Giới hạn vùng blur và bán kính; không chuyển động độ mờ. Dùng nền đặc mặc định, chỉ bật kính khi đủ điều kiện. |
| Thay CSS làm đổi bố cục mobile hoặc thứ tự lớp | Không đổi DOM và quy tắc định vị; đo lại menu, taskbar, widget và các cửa sổ tại các kích thước đã nêu. |

**Danh sách triển khai:** [tasks.md](tasks.md), với từng việc gắn tiêu chí nghiệm thu và phép kiểm.
