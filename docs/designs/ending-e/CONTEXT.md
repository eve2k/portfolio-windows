# Ending E · Ngữ cảnh dự án

Ending E là một game bullet hell có cốt truyện, mở tự nguyện như một ứng dụng trong desktop của portfolio eve2k. Tên “Ending E” là tên làm việc. Workspace đích là `/home/eve/workspace/website/portfolio`. [HANDOFF.md](HANDOFF.md) là điểm vào cho phiên Codex tiếp theo.

## Quyết định đã chốt

| Chủ đề | Quyết định |
| --- | --- |
| Tích hợp | Dùng desktop của portfolio hiện có. Giữ hành vi và luồng truy cập Simple View tại `/?simple=1`. |
| Điều khiển | WASD di chuyển. Chuột xác định hướng ngắm và bắn 360°, độc lập với hướng di chuyển. |
| Trải nghiệm | Bullet hell 2D, đối thủ dạng văn bản/credits, giao diện lấy cảm hứng từ YoRHa, hội thoại, lựa chọn, cứu viện và kết thúc có lựa chọn. |
| Âm nhạc | Chủ dự án cung cấp nhạc sau. Thiết kế âm thanh thích ứng từ đầu. Trải nghiệm vẫn chạy khi thiếu nhạc. |
| Phạm vi | V1 dùng cứu viện và thông điệp biên soạn sẵn. Cứu viện giữa người chơi và thông điệp trực tuyến thuộc V2. |
| Quy trình | Graphify → Phase 0 → Specify → Plan → Tasks → Implement, theo các mốc duyệt của repo. Gói hiện tại dừng ở tài liệu thiết kế chuyển giao. |

## Căn cứ

- [Cuộc trò chuyện Phân tích video](chatgpt-conversation://6b1d0713-3fdc-83ec-a7fe-1e9c0051d349) ghi lại ý tưởng và quyết định sản phẩm. Luồng cảm xúc từ tư liệu được tóm tắt trong [VIDEO_ANALYSIS.md](VIDEO_ANALYSIS.md).
- `repomix-output.xml` là snapshot dùng để kiểm tra điểm gắn vào portfolio. Theo `package.json` và `README.md`, dự án dùng React 19, Vite 8, JavaScript/TypeScript, CSS/Tailwind 4, Motion và Vitest. Phần cộng đồng hiện có dùng Vercel Functions và Upstash Redis. Giao diện hỗ trợ tiếng Việt và tiếng Anh.
- Snapshot thể hiện desktop kiểu Windows và chủ đề Camellya/Thorn Garden, kể cả nhạc desktop. YoRHa là hướng mỹ thuật của game và retheme được thảo luận. Tình trạng retheme khi bắt đầu triển khai cần được xác nhận trên nhánh đích.
- Truy vấn Graphify chỉ đọc ở checkout `main` tại `12cb32c` đã định vị registry, window manager, nhạc desktop và Simple View. Các mô tả chi tiết trong [TDD.md](TDD.md) dựa trên snapshot. Phiên soạn tài liệu chưa kiểm thử hành vi runtime.

## Đề xuất cần duyệt ở Phase 0

ID ứng dụng `ending-e`, mức độ hiển thị của launcher, chế độ immersive, giữ chuột trái để bắn và Esc để tạm dừng, phạm vi thiết bị, cấu trúc chương, điều kiện kích hoạt cứu viện, ngữ nghĩa tiến trình ở finale và lựa chọn renderer. Các đề xuất cụ thể nằm trong [CONCEPT.md](CONCEPT.md), [GDD.md](GDD.md) và [TDD.md](TDD.md).
