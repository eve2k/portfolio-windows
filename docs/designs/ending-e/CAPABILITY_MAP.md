# Ending E · Capability Map

**Trạng thái** · Bản Phase 0 để chủ dự án duyệt. Mỗi ID là đơn vị chọn spec và lập kế hoạch. “Phụ thuộc” chỉ mô-đun cung cấp hợp đồng cho mô-đun trên hàng đó. Hợp đồng được ghi trong spec của bên cung cấp sau khi duyệt bản đồ.

| Module ID | Trách nhiệm và hợp đồng | Phụ thuộc | Kết quả kiểm tra độc lập |
| --- | --- | --- | --- |
| `ending-e-shell` | Điểm vào desktop, tải muộn, focus/vòng đời cửa sổ, khung UI và lối thoát. Cung cấp trạng thái host và quyền điều khiển. | — | Mở và đóng app từ host. Simple View giữ nguyên và không tải game. |
| `ending-e-runtime` | Vòng lặp, tọa độ arena, input, bề mặt vẽ và dọn tài nguyên. Cung cấp input và bước mô phỏng cho hệ thống game. | `ending-e-shell` | Tạm dừng đúng vòng đời. WASD, ngắm 360° và resize cho kết quả ổn định. |
| `ending-e-combat` | Tàu người chơi, đạn, đợt credits, va chạm và kết quả đợt. Cung cấp sự kiện chiến đấu và điểm gắn đồng minh. | `ending-e-runtime` | Chạy được một đợt có thắng, thua và thử lại. |
| `ending-e-vfx` | Glow, bloom, hạt, glitch, nổ và chế độ giảm hiệu ứng. Đọc các sự kiện chiến đấu để vẽ hiệu ứng tương ứng. | `ending-e-runtime`, `ending-e-combat` | Giảm hiệu ứng vẫn đọc được đạn và tín hiệu va chạm. |
| `ending-e-narrative` | Nội dung VI/EN, hội thoại, nhịp truyện và lựa chọn. Cung cấp các phân đoạn và tín hiệu chuyển cảnh. | `ending-e-shell` | Có thể đi qua và thoát các đoạn bằng UI độc lập với mô phỏng. |
| `ending-e-rescue` | Kịch bản cứu viện cục bộ, lời nhắn và đơn vị hỗ trợ. Kết hợp điều kiện chiến đấu với lời mời trong cốt truyện. | `ending-e-combat`, `ending-e-narrative` | Có đường chơi nhận hỗ trợ. Lời nhắn vẫn hiện khi offline. |
| `ending-e-audio` | Quản lý cue phát, chuyển nhạc, SFX và phối hợp với nhạc desktop. Adapter của app chuyển sự kiện các hệ thống thành cue. | `ending-e-runtime`, `ending-e-narrative` | Không có nhạc vẫn vào và thoát game được. Nhạc desktop và nhạc game không phát chồng. |
| `ending-e-finale` | Kết thúc, lựa chọn và quyền sửa bản lưu game. Cung cấp kết quả giữ hoặc hy sinh tiến trình cho UI. | `ending-e-rescue`, `ending-e-narrative` | Giữ/hủy giữ bản lưu. Xác nhận chỉ xóa bản lưu Ending E. |

## Thứ tự đề xuất

1. Shell cung cấp điểm vào và vòng đời app.
2. Runtime và Narrative xác lập gameplay cơ sở và cấu trúc nội dung.
3. Combat hoàn thành một đợt mẫu. Audio có thể kiểm chứng bằng cue và chế độ im lặng.
4. VFX và Rescue dùng hợp đồng từ Combat.
5. Finale hoàn thành hành trình V1. Kiểm chứng toàn tuyến theo [GDD.md](GDD.md) và [TDD.md](TDD.md).

Mối phụ thuộc trực tiếp từ VFX tới Combat là đề xuất bổ sung so với bản đồ trong chat, để Combat sở hữu sự kiện va chạm và VFX chỉ trình bày. Các cue audio được kết nối tại app, cho phép kiểm thử Audio với cue mẫu. Community Rescue là phần mở rộng V2, cần spec riêng cho consent, kiểm duyệt, quyền riêng tư và dữ liệu trước khi tích hợp.

Xem [HANDOFF.md](HANDOFF.md) để chuyển từ bản đồ đã duyệt sang Spec Kit.
