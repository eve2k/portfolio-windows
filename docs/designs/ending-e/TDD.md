# Ending E · Technical Design Document

**Trạng thái** · Đề xuất cho Phase 0. Tên API, đường dẫn mới, renderer và định dạng bản lưu sẽ được chốt trong spec từng capability.

## Điểm tích hợp đã kiểm tra trong Repomix

| Nguồn trong snapshot | Hành vi hiện có và điểm thiết kế |
| --- | --- |
| `src/main.jsx`, `src/simple-view.jsx` | Desktop và Simple View chung điểm vào. Duy trì đường hiển thị Simple View và để mã game ở nhánh tải theo nhu cầu của desktop. |
| `src/apps/registry.ts` | Registry khai báo app theo ID, loại, kích thước và component `React.lazy()`. Dùng một mục app kiểu `window` với import động. |
| `src/desktop-shell.jsx` | Shell tạo cửa sổ theo app đã mở và mount nội dung dưới `Suspense`. Component app nhận `request` và `openApp`. Kiểm tra chỗ truyền trạng thái vòng đời và nhạc trước khi quyết định sửa host. |
| `src/apps/terminal.jsx` | Lệnh `open` tra registry theo ID hoặc title rồi gọi `openApp(app.id)` với app cửa sổ. `open ending-e` sẽ dùng luồng hiện có nếu ID này được duyệt. |
| `src/window-manager.jsx`, `src/window-state.js`, `src/desktop-window.jsx` | Window manager có `focusedId` và trạng thái `open`, `minimizing`, `minimized`, `closing`. Cửa sổ thu nhỏ có thể giữ nội dung mount. Runtime cần theo trạng thái thực tế, kể cả khi animation đóng đang chạy. |
| `src/desktop-music.jsx` | `useMusicPlayer()` quản lý track desktop, fade, trạng thái phát và điều khiển. Spec audio cần xác nhận giao diện tạm nhường quyền phát và khôi phục, vì `toggle` hiện có là thao tác đảo trạng thái. |
| `src/preferences.jsx`, `src/data/i18n.ts` | Có ngôn ngữ VI/EN, tùy chọn animation và hiệu ứng âm thanh. Dùng các nguồn này qua hợp đồng hiện có và đọc reduced motion. |
| `api/_lib/community.js` | Tham khảo khi thiết kế V2. Luồng V1 dùng nội dung cứu viện cục bộ và không gọi API cộng đồng. |

## Ranh giới ứng dụng và runtime

- **Shell React** sở hữu launcher, vòng đời cửa sổ, menu, hội thoại, focus, lựa chọn kết thúc và khả năng thoát. Dùng HTML cho phần cần trợ năng. Có thể tái dùng Motion cho chuyển cảnh UI.
- **Runtime TypeScript** đề xuất sở hữu input, đồng hồ mô phỏng và bề mặt vẽ. Combat sở hữu đợt, thực thể, va chạm và kết quả. Renderer nhận trạng thái để vẽ. UI và âm thanh nhận các sự kiện có ý nghĩa như hết đợt, thất bại hoặc cứu viện, tránh đưa vị trí mọi viên đạn qua React.
- **Trạng thái lượt chơi** đề xuất là sẵn sàng → dẫn nhập → chiến đấu → cứu viện hoặc tiếp tục chiến đấu → kết thúc, với nhánh thất bại → thử lại hoặc thoát. Tạm dừng là trạng thái vòng đời phủ lên lượt đang chạy. Mô phỏng nên dùng bước thời gian đều, giới hạn số bước bù mỗi khung và đặt lại mốc thời gian khi tiếp tục.
- **Tọa độ** lấy vị trí con trỏ theo vùng hiển thị thực của arena rồi đổi sang hệ tọa độ mô phỏng, có tính đến resize, letterbox và mật độ pixel. Giữ góc trước đó khi con trỏ trùng tâm tàu. Kiểm tra ngắm 360° ở chế độ cửa sổ và maximize.

## Quy tắc vòng đời và quyền input

| Tình huống | Hành vi đề xuất |
| --- | --- |
| Mở app hoặc tải chậm | Hiện trạng thái tải, giữ lối đóng. Chỉ bắt đầu mô phỏng khi người dùng nhấn Bắt đầu. Lỗi tải có lối thử lại hoặc quay về desktop. |
| Arena đang chơi và có focus | Chỉ chặn phím được game dùng khi arena nhận điều khiển. Nút, ô nhập, Terminal và phím tắt ngoài game tiếp tục xử lý bình thường. |
| Chuyển cửa sổ, bắt đầu minimize, tab ẩn, mất pointer capture hoặc thoát fullscreen | Giải phóng input đang giữ ngay ở sự kiện phù hợp. Khi cửa sổ mất quyền chạy hoặc tab ẩn, tạm dừng simulation và audio game. Khôi phục cửa sổ đi qua menu Tiếp tục. |
| Đóng app hoặc rời desktop | Dừng mọi callback, bộ hẹn giờ và nguồn âm thanh. Gỡ listener và giải phóng tài nguyên vẽ. Bỏ qua kết quả tải của phiên đã đóng. Trả focus cho host theo vòng đời cửa sổ. |

## Âm thanh và tiến trình

- Dùng sự kiện gameplay cho các cue nền, chiến đấu, cứu viện, kết thúc và SFX. Web Audio API là ứng viên cho crossfade. Khởi tạo hoặc mở khóa phát từ thao tác người dùng. Cue thiếu tệp hoặc lỗi giải mã đi qua chế độ im lặng. Nhạc và điểm vào cue do chủ dự án cung cấp sau.
- Khi phiên chơi giành quyền âm thanh, ghi nhận ý định phát nhạc desktop rồi tạm dừng nhạc nền desktop. Trả quyền khi phiên kết thúc hoặc thoát. Chỉ đề nghị khôi phục nếu nhạc đã phát trước đó và lựa chọn sau cùng của người dùng còn phù hợp. Xử lý bắt đầu/đóng lặp lại và yêu cầu phát hoàn thành muộn để duy trì một nguồn nhạc nền.
- Nếu finale có bản lưu, dùng dữ liệu có phiên bản và được đặt tên riêng cho Ending E. MVP có thể dùng một bản ghi cục bộ nếu đủ cho nội dung lưu đã duyệt. Đường hy sinh chỉ xóa bản ghi cụ thể sau xác nhận. Thao tác lặp cho cùng kết quả, lỗi lưu trữ được hiển thị trung thực và game có thể chơi trong bộ nhớ. Settings, Notepad, Guestbook và lưu trữ chung của portfolio nằm ngoài quyền ghi/xóa của game.

## Quyết định rendering

| Ứng viên | Điều cần so sánh ở Phase 0 |
| --- | --- |
| Canvas 2D | Mốc so sánh ít phụ thuộc cho chữ, đạn và hạt. Đo chi phí khi chữ và hiệu ứng xuất hiện cùng lúc. |
| PixiJS | Ứng viên ưu tiên để đánh giá GPU, batching và hiệu ứng. Đo kích thước tải theo nhu cầu, thời gian mở app, chi phí text/filter, giảm chất lượng và phục hồi/lối thoát khi GPU lỗi. |
| Phaser | Đánh giá nếu scene và các hệ thống tích hợp giảm đủ công sức triển khai. Xác minh quyền kiểm soát loop, focus, audio và chi phí tải trong host hiện tại. |

Chọn renderer dựa trên cùng một cảnh đại diện, cùng mật độ đạn/chữ/hạt, cùng kích thước arena và DPR trên thiết bị mục tiêu. So sánh thời gian khung hình p95, kích thước chunk tải muộn, thời gian đến lúc chơi được và hành vi sau vòng lặp mở–đóng. Mốc tham khảo từng nêu là 60 FPS và bài tải khoảng 2.000 viên đạn, cần xác nhận theo thiết bị và thiết kế cuối. Bản này chưa có benchmark. Chỉ dựng thử nghiệm renderer khi được cấp phạm vi cho bước đó.

## Kiểm chứng khi triển khai được duyệt

| ID | Kiểm chứng |
| --- | --- |
| T1 | Mở desktop và `/?simple=1` từ cold load. Xác nhận đường truy cập và khả năng đọc portfolio, kiểm tra Network để xác nhận engine và tài nguyên game chỉ tải sau điểm vào đã duyệt. |
| T2 | Mở, thu nhỏ, đổi focus sang Terminal, ẩn tab, khôi phục và đóng. Xác minh input, mô phỏng, âm thanh và focus không bị kẹt. Lặp nhiều lần để tìm listener hoặc loop sót lại. |
| T3 | Kiểm tra hướng bắn ở các góc và resize, luồng thử lại, cứu viện, hai nhánh finale, vi/en và chế độ giảm hiệu ứng. Dùng logic xác định được cho kiểm thử va chạm và chuyển trạng thái. |
| T4 | Thử desktop đang phát hoặc đã dừng, tài nguyên nhạc thiếu, autoplay bị từ chối, đóng khi audio đang chuẩn bị. Kiểm tra hy sinh/hủy với bản lưu game và mẫu dữ liệu Settings/Notepad, cùng trường hợp bộ nhớ bị chặn. Kiểm tra dữ liệu portfolio còn nguyên. |
| T5 | Dùng `npm test`, `npm run build`, `npm run typecheck` và production preview theo nhánh đích. Snapshot cho thấy `typecheck` dùng `tsconfig.liquid-glass.json`. Plan cần có kiểm tra TypeScript bao phủ runtime mới và so sánh tải ban đầu với baseline trước khi tích hợp. |

Các phép kiểm chứng này là đầu vào cho spec và plan. Thứ tự và chủ sở hữu từng hợp đồng nằm trong [CAPABILITY_MAP.md](CAPABILITY_MAP.md).
