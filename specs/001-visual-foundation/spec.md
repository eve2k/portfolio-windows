# Đặc tả: Nền tảng giao diện Camellia — V1

**Phạm vi:** [`visual-foundation`](../capability-map.md) · **Trạng thái:** Đã duyệt

## Mục tiêu

Khách truy cập nhận ra chất kính ngay khi vào desktop và vẫn đọc, tìm, mở ứng dụng dễ dàng. Hiện Liquid Glass chỉ có ở taskbar và Start của Crimson; đổi theme hoặc mở cửa sổ làm mất sự nhất quán về chất liệu. V1 thống nhất ngôn ngữ thị giác, giữ cách vận hành quen thuộc kiểu Windows 11.

## Hướng thiết kế

- **Crimson:** kính hồng rượu, viền bắt sáng lấy từ cánh hoa Camellia, chữ mận đậm. **Sakura:** kính hồng sáng, nhẹ và ít bão hòa hơn. **Midnight:** kính xanh tím khói với chữ sáng. Giữ màu nhấn người dùng đã chọn.
- **Phân cấp:** Start là bề mặt kính dễ nhận ra nhất. Taskbar thấp, nổi gần đáy và giữ cụm thao tác ở giữa. Thanh tiêu đề cửa sổ và khung nhạc dùng cùng chất liệu với độ trong tiết chế hơn. Nền sau nội dung đọc, nhập và tìm kiếm đủ đục; không đặt chữ trực tiếp trên vùng video biến đổi mạnh.
- **Chữ:** giữ Segoe UI/system UI cho điều khiển, monospace cho Terminal; dùng kích thước và độ đậm để phân cấp, không thêm font hoặc nhãn trang trí.

```text
┌──────────────────── desktop ────────────────────┐
│ shortcut       cửa sổ: thanh kính       nhạc    │
│                nội dung: nền đọc                │
│                     Start                       │
│          [ Start · Search · app ]      giờ      │
└─────────────────────────────────────────────────┘
```

## Kịch bản sử dụng

### P1 — Nhận ra chất kính mà vẫn đọc được

Khi vào desktop và mở Start, người dùng thấy rõ màu hình nền đi qua phần kính trống, viền sáng và chiều sâu ở mép. Các nhãn, ô tìm kiếm và nút giữ được độ tương phản trên wallpaper Camellia tĩnh, động và ảnh tải lên có mảng rất sáng hoặc rất tối.

### P2 — Đổi theme mà không mất tùy chọn

Khi đổi giữa Crimson, Sakura và Midnight trong Settings, bề mặt và chữ cập nhật ngay. Sau khi tải lại, theme, màu nhấn và tùy chọn hình nền đã lưu vẫn được giữ. Cửa sổ đang mở không bị đóng chỉ vì đổi theme.

### P3 — Dùng được khi giảm hiệu ứng

Khi điều khiển bằng bàn phím, focus luôn nhìn thấy. Khi hệ điều hành yêu cầu giảm độ trong suốt hoặc trình duyệt không hỗ trợ hiệu ứng mờ, các bề mặt có nền đặc dễ đọc. Khi bật giảm chuyển động hoặc tắt Animations trong Settings, các chuyển động trang trí dừng; luồng điều khiển vẫn hoạt động.

## Yêu cầu

- **FR-001:** Dùng chung quy tắc màu, viền, bóng, bề mặt và focus cho taskbar, Start, thanh tiêu đề cửa sổ và widget nhạc ở cả ba theme. Hiệu ứng kính phải thấy được trên Chromium với wallpaper Camellia; nội dung ứng dụng vẫn có nền đọc riêng.
- **FR-002:** Giữ vị trí và kích thước tương tác hiện tại: taskbar căn giữa, đồng hồ bên phải, widget nhạc mặc định góc trên bên phải. Từ chiều rộng 320 px, menu nằm trong viewport và widget mặc định không che shortcut.
- **FR-003:** Giữ focus rõ ràng ở Start, Search, điều khiển cửa sổ và widget; giữ thứ tự Tab, mở kết quả bằng Enter và đóng Start bằng Escape.
- **FR-004:** Dùng các tùy chọn hiện có cho theme, màu nhấn và chuyển động. Giữ vòng loading tối giản, nhạc tự phát sau Sign in theo hành vi hiện tại và không đổi dữ liệu Notepad.
- **FR-005:** Dùng nền đặc khi không hỗ trợ kính hoặc khi bật giảm độ trong suốt. Không bắt buộc một trình duyệt hoặc GPU cụ thể để đọc và thao tác.

## Tiêu chí nghiệm thu

- **SC-001:** Có ảnh đối chiếu trước/sau của Start ở Crimson và ảnh sau thay đổi của cả ba theme. Trên ảnh hoặc video Camellia, nền kính và phần đọc đục phân biệt được bằng mắt; ảnh sáng/tối cực đoan không làm mất nhãn.
- **SC-002:** Chữ thường trong các bề mặt sửa đạt tương phản **4,5:1**; chữ lớn, viền focus và chỉ báo điều khiển cần nhận biết đạt **3:1** trên nền kề. Đo trên vùng chữ/nút và tại các mẫu nền sáng, tối; không dùng một điểm thuận lợi để đại diện cả hình nền động.
- **SC-003:** Ở **320, 375, 768 và 1440 px**, không có tràn ngang toàn trang; Start, đồng hồ và các nút chính dùng được. Mở Start → nhập `Notepad` → Enter mở đúng app; mở lại → Escape đóng Start và trả focus về nút đã mở.
- **SC-004:** Kiểm tra Chromium và thêm một trình duyệt khác (ưu tiên Firefox có sẵn); kiểm tra nền đặc bằng cách giả lập giảm độ trong suốt hoặc loại hỗ trợ blur, và kiểm tra riêng cả cài đặt Animations lẫn giảm chuyển động của hệ điều hành.
- **SC-005:** `npm run build` và `git diff --check` chạy thành công. Thay đổi giao diện không thêm yêu cầu mạng cho font, hình hoặc bộ lọc; ghi lại mọi vấn đề hiệu năng tái hiện được khi mở menu trên wallpaper động.

## Bối cảnh kỹ thuật và kiểm thử

- **Stack:** React 19, Vite 8, CSS; tùy chọn hiện lưu ở trình duyệt. Không cần phụ thuộc runtime, khóa lưu trữ hay thiết lập build mới.
- **Vị trí:** `src/tokens.css` cho biến giao diện theo theme; `src/styles.css` và `src/music-player.css` cho bề mặt sử dụng. Kiểm tra thao tác qua các điểm vào hiện có ở `src/desktop-shell.jsx` và Settings.
- **Quy ước:** tái sử dụng tên thành phần và biến CSS; tránh sao chép cùng một quy tắc cho nhiều theme. Ví dụ về cách dùng biến hiện có:

  ```css
  .start-search {
    background: var(--panel-raised);
    color: var(--panel-muted);
  }
  ```

- **Lệnh:** `npm run dev -- --host 127.0.0.1` để xem bản dev; `npm run build` và `npm run preview -- --host 127.0.0.1` để kiểm bản production; `git diff --check` để kiểm diff. Repo hiện không có lệnh test/lint riêng; dùng kiểm thử luồng thực tế trên trình duyệt và kiểm tra ảnh.

## Ranh giới

- **Luôn làm:** giữ chức năng và dữ liệu đã có, kiểm tra bàn phím và mobile, đối chiếu bản render với tiêu chí trước khi đánh dấu hoàn thành.
- **Hỏi trước:** thêm dependency, font tải ngoài, theme mới hoặc thay đổi mặc định đã lưu.
- **Không làm trong V1:** thêm Snap, đổi luồng Loading/Lock/Sign in, thiết kế lại nội dung ứng dụng và Simple View, thêm âm báo, đổi favicon hoặc đưa trở lại các mục đã bỏ khỏi Start. Các phần đã có trong bản đồ sẽ được đặc tả riêng.

## Giả định và câu hỏi mở

Đây là portfolio web cho trình duyệt hiện đại; ưu tiên nhận ra chất kính và đọc rõ, không yêu cầu mô phỏng hiệu ứng khúc xạ quang học của hệ điều hành. Không có câu hỏi chặn: nếu hướng này được duyệt, dùng phạm vi và tiêu chí trên để lập kế hoạch kỹ thuật.
