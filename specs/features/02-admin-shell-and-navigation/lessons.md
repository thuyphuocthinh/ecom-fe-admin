# Lessons: 02-admin-shell-and-navigation

> Lessons learned from earlier work on this feature, added by `speckit-ai done`. Read them before changing the feature.

## 2026-10-16 · 02-admin-shell-and-navigation

- Việc quản lý phím tắt `Escape` cho modal Command Palette ở cấp độ `window` giúp modal đóng đáng tin cậy hơn so với việc chỉ lắng nghe trên `input`, đáp ứng tốt cả trường hợp focus đang nằm trên backdrop hoặc các option.

## 2026-11-16 · admin-dynamic-rbac

- Việc kết hợp TanStack Query với Clean Architecture giúp loại bỏ hoàn toàn các React Anti-patterns (God Context, `useEffect` fetching thủ công, race conditions).
- Quản lý thông báo lỗi tập trung qua API interceptor (`ToastHost` + `api.onError`) giúp mã nguồn tại các hook và UI components cực kỳ gọn gàng, tuân thủ DRY và tránh tình trạng bắn thông báo trùng lặp.

## 2026-11-28 · admin-ai-assistant

- Trên Admin Portal hỗ trợ cả Dark mặc định lẫn Light mode, cần dùng hoàn toàn hệ CSS variables (`--bg`, `--surface`, `--line-strong`, `--accent`, `--bad-bg`) và `<StatusTabs />` / `<Button />` bản Enterprise để giữ sự đồng nhất với `Modal`, `CommandPalette` và các bảng quản trị.
