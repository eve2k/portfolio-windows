# Kế hoạch triển khai: Thorn Garden

**Branch**: `feat/thorn-garden` | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

## Tóm tắt

Thay màu và wallpaper trên shell hiện có. Explorer dùng cùng token nhưng giữ ranh giới với API Drive; sắp xếp phía trình duyệt. Kiểm chứng theo từng commit với ảnh baseline.

## Bối cảnh kỹ thuật

React 19, Vite 8, CSS thường và Tailwind 4 cho UI/Terminal; Vitest, TypeScript cho Liquid Glass, Pillow cho asset. Hai ngôn ngữ, breakpoint desktop/mobile 767 px, không thêm runtime dependency hoặc thay đổi lưu trữ. Giữ LCP trong 10% của baseline, giảm kích thước bản build và kiểm tra phần chi phí do cánh hoa.

## Constitution Check

`.specify/memory/constitution.md` còn nguyên placeholder, không có điều khoản áp dụng. Đặc tả 001 là tài liệu lịch sử; theme switch, widget nhạc và wallpaper tùy chỉnh trong đó đã được bỏ trước thay đổi này. Giữ các chuẩn đọc, focus, fallback và chuyển động của 001.

## Cấu trúc và trình tự

| Chặng | File và thay đổi | Kiểm chứng |
|---|---|---|
| P0 | `specs/002-thorn-garden/`; chụp bản hiện tại, kiểm màu `src/styles.css`, app CSS và component | 22 test, typecheck, build, API; ảnh Chromium và kích thước build |
| P1 | `src/tokens.css`, meta tĩnh trong `index.html` | Đổi giá trị tại `:root`; không bỏ tên biến cũ; còn đọc được giữa các commit |
| P2 | `src/main.jsx`, `src/personalization.jsx`, `src/components/petals.jsx`, `src/styles.css`, `src/data/content.ts`, `index.html`, `scripts/prepare-images.py`, `public/wallpapers/`, `CREDITS.md` | Sinh WebP 640/1024/1600/2560, dọn tham chiếu trước khi xóa video/ảnh cũ, kiểm boot và hai cách giảm chuyển động |
| P3 | `src/styles.css`, `src/apps/app-icon.jsx` nếu màu nằm trong SVG, `src/components/ui/glass-surface.tsx`, `public/fonts/`, `CREDITS.md` | Đổi bề mặt/viền/focus; font Latin + Việt, hình icon khóa; so kính ZZZ với baseline |
| P4 | `src/apps/app-icon.jsx`, `src/apps/registry.ts`, `src/styles.css` | SVG phẳng không ID; nhìn rõ ở bốn vị trí |
| P5 | `src/apps/drive.css`, `src/apps/drive.jsx` | Palette, glyph, shimmer/empty/error, thẻ tải đúng quyền; kiểm cả list/grid và viewport nhỏ |
| P6 | `src/apps/drive.jsx`, `src/apps/drive-sort.js`, `src/apps/drive.css`, `src/data/i18n.ts`, `tests/drive-sort.test.js` | Sort ba trạng thái và ARIA, mục thiếu cuối, ổn định, phân trang và chọn nhiều; tooltip ngày |
| P8 | `src/styles.css`, CSS nội bộ app liên quan ngoài ZZZ nếu cần | Rà Notepad/Guestbook/Terminal/lịch/Simple View/Terminal Demo; kiểm ZZZ trên cùng viewport |
| P9 | `index.html`, `public/site.webmanifest`, `scripts/prepare-images.py`, các favicon và preview | Đồng bộ màu meta và chạy lại bộ sinh ảnh |
| P10 | `scripts/check-contrast.mjs`, `package.json`, hook sẵn có, `graphify-out/` | Kiểm contrast từ token; so ảnh và chạy ma trận trình duyệt theo môi trường |

## Kiểm tra và phát hành

Mỗi chặng chạy `npm test`, `npm run typecheck`, `VITE_DRIVE_ENABLED=true npm run build`, `npm run check:api` và `git diff --check`. P10 chạy thêm `npm run check:contrast` và `graphify update .`. Kiểm tra 1920×1080, 1366×768, 820×1180 và 390×844; kiểm Windows controls, tiếng Việt/Anh, giờ 12/24, auto-hide, forced colors, giảm chuyển động, các trạng thái Explorer và thao tác bằng chuột, bàn phím, cảm ứng. Ưu tiên Chromium và Firefox; ghi rõ nếu thiếu Safari iOS hoặc thiết bị thật.

## Sai khác đã thấy so với snapshot

- Base `c735e0b` có token rose cho shell và palette navy riêng trong Explorer; không có hạ tầng đổi theme để gỡ.
- `useState` trong `personalization.jsx` còn phục vụ `useReducedMotion`, nên vẫn cần sau khi bỏ video.
- `aria-sort` đặt trên `columnheader` bao quanh nút, không đặt trên nút.
- P7 và P6.5 không thuộc phần triển khai bắt buộc.
