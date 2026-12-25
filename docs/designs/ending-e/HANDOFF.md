# Ending E · Chuyển giao cho Codex

Mở phiên tiếp nhận ở `/home/eve/workspace/website/portfolio`. ZIP giải nén từ gốc repo sẽ tạo `docs/designs/ending-e/`. Bộ tài liệu là đầu vào Phase 0. Chủ dự án đã chốt ý tưởng và điều khiển. Kiến trúc, bản đồ capability và các mặc định còn mở cần được duyệt trước khi triển khai.

## Đọc theo thứ tự

1. [CONTEXT.md](CONTEXT.md) cho quyết định đã chốt, nguồn và trạng thái snapshot.
2. [VIDEO_ANALYSIS.md](VIDEO_ANALYSIS.md) và [CONCEPT.md](CONCEPT.md) cho nhịp tham chiếu và hành trình riêng của eve2k.
3. [GDD.md](GDD.md) và [TDD.md](TDD.md) cho hành vi, các hợp đồng kỹ thuật đề xuất và tiêu chí kiểm chứng.
4. [CAPABILITY_MAP.md](CAPABILITY_MAP.md) cho danh sách mô-đun, phụ thuộc và thứ tự.

## Phiên tiếp nhận và cổng duyệt

1. Đọc `AGENTS.md` của checkout đích và kiểm tra nhánh, trạng thái làm việc. Nếu `graphify-out/graph.json` có mặt, bắt đầu tra kiến trúc bằng `graphify query` trước khi tìm kiếm hay đọc nguồn. Có thể bắt đầu với `graphify query "appRegistry, WindowManager, useMusicPlayer và Simple View liên kết thế nào?"`. Dùng `graphify path` hoặc `graphify explain` khi cần thu hẹp. Đối chiếu các file mà graph định vị với bảng điểm tích hợp trong TDD.
2. Thực hiện **Phase 0** cho feature nhiều capability. Xác nhận nhánh đã retheme hay còn Camellya, các ràng buộc bundle và vòng đời cửa sổ. Ghi lựa chọn renderer hoặc phạm vi thử renderer cần duyệt. Trình chủ dự án bản đồ capability, phạm vi V1 và các quyết định còn mở. Chờ duyệt bản đồ trước khi viết spec từng mô-đun.
3. Dùng **Specify → Plan → Tasks → Implement** theo tích hợp Spec Kit khả dụng trong phiên đích. Snapshot có `.opencode/commands/` và `.specify/workflows/speckit/workflow.yml`. Đối chiếu `.agents/skills/spec-driven-development/SKILL.md`, hướng dẫn và đường dẫn artifact ở nhánh đích. Dùng ID trong capability map để truy vết spec, tiêu chí và task. Dừng sau mỗi mốc để chủ dự án duyệt theo quy trình của repo, đặc biệt duyệt spec trước plan, duyệt plan trước tasks và duyệt tasks trước implement.
4. Khi có quyền triển khai, dùng tiêu chí G1–G5 và T1–T5 để kiểm chứng. Sau thay đổi code, cập nhật graph theo `AGENTS.md` hiện hành, trong snapshot là `graphify update .`.

## Các câu hỏi cần chốt

- Launcher xuất hiện ở desktop, Start hay dưới dạng bí mật có gợi ý? Game phát hành cùng retheme hay trong theme hiện tại?
- Có dùng mặc định giữ chuột trái để bắn, Esc để dừng và immersive khi bắt đầu? Thiết bị và trình duyệt nào thuộc V1?
- Mốc thử lại, điều kiện mời cứu viện, khả năng thắng một mình và phạm vi dữ liệu Ending E được phép hy sinh là gì?
- Cần renderer nào sau đối chiếu chi phí và cảnh đại diện? Chủ dự án có thể giao nhạc sau, cùng thông tin về vị trí cue và quyền dùng tài nguyên.

## Điều kiện bàn giao

Tài liệu đã đối chiếu cuộc trò chuyện, bản `repomix-output.xml` và truy vấn Graphify chỉ đọc để định vị kiến trúc. Mã nguồn, dependency, cấu hình, workflow và dữ liệu portfolio nằm ngoài phạm vi của gói. Nhánh đích vẫn cần kiểm tra runtime và hiệu năng ở giai đoạn được duyệt. Nếu có lại video gốc, có thể bổ sung timestamp vào [VIDEO_ANALYSIS.md](VIDEO_ANALYSIS.md) mà vẫn giữ quyết định sản phẩm đã chốt.
