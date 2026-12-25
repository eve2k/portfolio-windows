# Ending E · Game Design Document

**Trạng thái** · Bản thiết kế V1 để duyệt. Các mặc định ngoài WASD và chuột 360° cần được xác nhận ở Phase 0.

## Điều khiển và vòng lặp

| Thao tác | Hành vi |
| --- | --- |
| WASD | Di chuyển bốn hướng. Đề xuất chuẩn hóa tốc độ đi chéo và giới hạn tàu trong vùng chơi. |
| Chuột | Ngắm toàn vòng quanh tàu. Hướng bắn theo con trỏ trong mọi hướng di chuyển. |
| Giữ chuột trái | Đề xuất bắn lặp theo nhịp. Nhả chuột, mất focus hoặc tạm dừng thì ngừng bắn. |
| Esc và nút Tạm dừng | Đề xuất mở menu khi chơi. Có nút Tiếp tục và nút Thoát dùng được bằng bàn phím. Nếu Esc thoát fullscreen, lượt chơi ở trạng thái tạm dừng. |

Người chơi đọc tín hiệu báo trước, né đạn và bắn hạ các nhãn dữ liệu. Mục tiêu chữ có vùng va chạm nhìn thấy được. Đạn địch và đạn người chơi có hình thái riêng. Độ khó tăng theo tổ hợp mẫu đạn và áp lực không gian, với cửa né đủ rõ. VFX trúng đạn và tiêu diệt xác nhận kết quả mà vẫn giữ rõ vùng nguy hiểm.

## Nhịp một lượt chơi

| Phân đoạn | Nội dung và điều kiện chuyển |
| --- | --- |
| Khởi động | Kiểm tra hệ thống theo mỹ thuật game. Người chơi có thể bỏ qua hiệu ứng và nhấn Bắt đầu. |
| Dẫn nhập | Hội thoại ngắn giải thích mục tiêu phục hồi dữ liệu. Xác nhận để vào đợt luyện. |
| Chiến đấu đơn | Đợt đầu giới thiệu di chuyển, ngắm và bắn. Các đợt sau phối hợp nhãn mục tiêu và mẫu đạn đã học. |
| Thất bại | Dừng mô phỏng. Hiện thông điệp biên soạn sẵn và lựa chọn Thử lại hoặc Thoát. Đề xuất thử lại từ đầu đợt. Mốc thử lại và số lần thất bại cần cân bằng qua playtest. |
| Cứu viện | Khi đủ điều kiện, đề xuất cho người chơi chọn nhận hỗ trợ. Đồng minh xuất hiện bằng dấu hiệu thị giác, bắn yểm trợ và giúp vượt đợt cao trào. Lời nhắn V1 thuộc kịch bản. Điều kiện mở khóa và khả năng thắng một mình cần duyệt. |
| Kết thúc | Qua đợt cuối thì vào hội thoại kết. Giữ tiến trình là lựa chọn mặc định đề xuất. Hy sinh cần màn xác nhận nêu rõ dữ liệu Ending E bị tác động, với nút hủy dễ tiếp cận. Hiệu ứng cuối chạy sau khi kết quả thao tác đã rõ. |

## Giao diện và trợ năng

HUD hiển thị tình trạng tàu, mục tiêu đợt, dấu ngắm và thao tác tạm dừng. Menu, hội thoại và nút lựa chọn dùng giao diện HTML có thứ tự focus rõ ràng. Màu sắc đi kèm hình dạng hoặc chữ. Chế độ giảm hiệu ứng hạ bloom, glitch, chớp sáng, rung và chuyển động trang trí, giữ dấu hiệu báo đạn và va chạm. Dùng nội dung Việt/Anh theo lựa chọn ngôn ngữ của portfolio. Kết quả chiến đấu, cứu viện và lựa chọn cuối vẫn đọc được khi tắt tiếng.

## Tiêu chí để duyệt khi chơi thử

- **G1** · Di chuyển và bắn độc lập ở mọi góc. Sau khi chuyển focus hoặc tạm dừng, thao tác đang giữ được giải phóng.
- **G2** · Người chơi hiểu điều khiển từ đợt đầu, phân biệt hiểm họa với hiệu ứng và nhận ra vì sao lượt chơi kết thúc.
- **G3** · Đường chơi từ thất bại qua thử lại, nhận cứu viện và tới kết thúc có thể kiểm tra bằng kịch bản V1, kể cả khi không có nhạc.
- **G4** · Hủy lựa chọn hy sinh giữ bản lưu. Xác nhận chỉ tác động bản lưu Ending E. Mọi kết quả đều có lối về desktop.
- **G5** · Menu và lựa chọn dùng được bằng bàn phím. Chế độ giảm hiệu ứng giữ các dấu hiệu chiến đấu thiết yếu.

Các con số về HP, thời gian lượt chơi, số đợt, mật độ đạn và ngưỡng cứu viện là thông số cân bằng để chốt qua playtest. Xem [TDD.md](TDD.md) cho vòng đời và dữ liệu, [VIDEO_ANALYSIS.md](VIDEO_ANALYSIS.md) cho nguồn cảm hứng.
