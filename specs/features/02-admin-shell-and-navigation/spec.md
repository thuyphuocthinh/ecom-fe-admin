# Spec: Admin Shell Layout & Global Navigation

> **Decisions**:

## Overview

Xây dựng hệ thống khung giao diện toàn cục (Admin Shell Layout) và điều hướng chuẩn Enterprise UX cho ứng dụng quản trị Ecom:
Bao gồm thanh bên Sidebar thông minh có thể thu gọn (với phím tắt `[`), tự động lọc menu theo phân quyền động hạt nhân (Dynamic Navigation RBAC), thanh Header tích hợp Breadcrumbs động, hộp tìm kiếm lệnh Command Palette (`Ctrl + K`), hệ thống chuyển đổi chủ đề (Sáng / Tối / Hệ thống) và mật độ bảng (Comfortable / Compact).

## Feature Type

- [ ] Small bugfix (< 30 min) — commit message only, no spec needed
- [x] Simple UI / Logic feature — basic review
- [ ] Feature with API / business logic — + test review
- [ ] Sensitive feature (auth, payment, data export) — + security review
- [ ] Large refactor — + performance review

## User Stories

- Là một Quản trị viên, tôi muốn có một thanh bên hiển thị rõ các phân hệ (Dashboard, Đơn hàng, Sản phẩm, Danh mục, Kho, Khách hàng, Cài đặt) và có thể thu gọn bằng nút hoặc phím tắt `[` để mở rộng không gian hiển thị bảng dữ liệu.
- Là một Nhân sự quản trị chuyên biệt, tôi chỉ muốn nhìn thấy những menu mà tài khoản của tôi có quyền truy cập, các menu ngoài phạm vi quyền hạn phải được ẩn đi để không gây rối mắt hoặc nhầm lẫn.
- Là một Quản trị viên, tôi muốn nhấn `Ctrl + K` (hoặc `Cmd + K`) ở bất kỳ đâu để mở hộp tìm kiếm và nhảy nhanh đến trang mong muốn bằng bàn phím.
- Là một Quản trị viên, tôi muốn chuyển đổi giao diện Sáng / Tối và chế độ hiển thị bảng Gọn (Compact) / Thoải mái (Comfortable) và lựa chọn này được lưu lại trên máy của tôi.

## User Journey & Navigation Flow

```mermaid
flowchart TD
    User["Quản trị viên"] --> Shell["AdminLayout (Shell)"]
    Shell --> Sidebar["Sidebar Nav (Lọc theo permissions, Phím tắt '[')"]
    Shell --> Header["Top Header & Breadcrumbs"]
    Header --> CmdK["Command Palette ('Ctrl+K')"]
    Header --> ThemeSwitch["Theme & Density Switcher"]
    Sidebar --> NavRoute["Chuyển Route (React Router)"]
    CmdK --> NavRoute
```

## Component Architecture

```
src/
├── layouts/
│   ├── AdminLayout.tsx         ← Shell container (Sidebar + Header + Breadcrumbs + Outlet)
│   ├── Sidebar.tsx             ← Collapsible sidebar with navigation items & badges (dynamic permission filtering)
│   ├── Header.tsx              ← Top navbar with search trigger, theme switcher, breadcrumbs
│   ├── Breadcrumbs.tsx         ← Dynamic path indicators
│   └── CommandPalette.tsx      ← Ctrl+K modal for rapid keyboard navigation
├── context/
│   └── AdminUIContext.tsx      ← State: isCollapsed, theme, density, activeTab
└── components/
    └── ui/
        ├── Badge.tsx           ← Status badge primitive
        └── Popover.tsx         ← Flyout / Menu popover primitive
```

## Acceptance Criteria

### AC-1: Khung Shell & Điều hướng Sidebar
Given người dùng truy cập trang quản trị
When AdminLayout được render
Then Sidebar hiển thị đầy đủ các mục được phân quyền: Dashboard, Đơn hàng, Sản phẩm, Danh mục, Kho hàng, Khách hàng, Cài đặt kèm icon tương ứng và mục đang chọn có style active nổi bật; mục cuối tên là "Cài đặt" (không có mục con).
And chân Sidebar không có chỉ báo "API trực tuyến" (trước đây là chấm xanh gắn cứng, luôn báo trực tuyến dù backend có chạy hay không).

### AC-2: Thu gọn Sidebar & Phím tắt '['
Given người dùng đang ở giao diện Admin
When bấm nút toggle hoặc gõ phím `[` trên bàn phím
Then Sidebar chuyển đổi trạng thái giữa mở rộng (`w-60`) và thu gọn (`w-16`), ẩn/hiện nhãn văn bản và lưu trạng thái vào `localStorage`.

### AC-3: Command Palette (`Ctrl + K`)
Given người dùng nhấn tổ hợp phím `Ctrl+K` (hoặc `Cmd+K`) hoặc click vào ô tìm kiếm nhanh
When modal Command Palette mở ra
Then ô nhập (primitive `Input` của `@/components/ui`, không phải thẻ `<input>` thô) được tự động focus, người dùng có thể gõ từ khóa tìm trang và điều hướng bằng phím mũi tên `↑` `↓` và `Enter`.

### AC-4: Chuyển đổi Theme Sáng / Tối / Hệ thống
Given người dùng tương tác với nút chuyển đổi Theme
When chọn chế độ "dark" hoặc "light"
Then class `dark` được cập nhật trên thẻ `<html>`, màu sắc biến CSS thay đổi tức thì và giá trị được lưu vào `localStorage`.

### AC-5: Cấu hình Mật độ hiển thị Bảng (Density)
Given người dùng chọn chế độ mật độ dòng
When chọn "compact" hoặc "comfortable"
Then biến CSS `--row-y` thay đổi (6px cho compact, 10px cho comfortable) giúp tối ưu số dòng hiển thị trên một màn hình.

### AC-6: Badge của Sidebar là số thật từ backend
Given Sidebar đang hiển thị
Then mục "Đơn hàng" có badge là số đơn `CONFIRMED` đang chờ giao (từ `GET /admin/orders/counts`) và mục "Sản phẩm & SKU" có badge là tổng số sản phẩm (từ `GET /admin/catalog/products/counts`)
And số chưa biết (đang tải hoặc lỗi) hoặc bằng 0 thì không hiện badge
And hai số dùng chung query key với các trang tương ứng nên không gọi thêm khi trang đó đang mở.

### AC-7: Lọc Menu Điều Hướng Động Theo Quyền Hạt Nhân (Dynamic Navigation Filtering)
Given Quản trị viên đã đăng nhập với danh sách quyền cụ thể
When Sidebar thực hiện render cấu trúc menu
Then mỗi `NavItem` trong `NAV_GROUPS` kiểm tra thuộc tính `requiredPermission?: string | string[]`:
- Nếu `requiredPermission` không được khai báo: hiển thị mục menu (dành cho các mục chung như Dashboard).
- Nếu có khai báo: gọi `hasPermission(item.requiredPermission)` để xác định quyền hiển thị.
- Nếu người dùng không có quyền: loại bỏ mục menu đó khỏi danh sách hiển thị.
- Các `NavGroup` không còn bất kỳ item nào sau khi lọc sẽ tự động bị ẩn toàn bộ nhóm.

### AC-8: Mục Menu Quản Lý Vai Trò & Phân Quyền
Given Quản trị viên có quyền `roles:read` (hoặc là `SUPER_ADMIN`)
When Sidebar render nhóm menu "Hệ thống"
Then hiển thị mục menu **"Vai trò & Phân quyền"** (`id: "roles"`, `name: "Vai trò & Phân quyền"`, `to: "/roles"`, `iconName: "shield"`, `requiredPermission: "roles:read"`).
When Quản trị viên không có quyền `roles:read`
Then mục "Vai trò & Phân quyền" hoàn toàn không xuất hiện trên Sidebar.

### AC-9: Floating Trợ Lý Vận Hành AI Trong AdminLayout
Given Quản trị viên đã đăng nhập vào `AdminLayout`
When trang quản trị render
Then `AdminLayout` mount lazy `<AiAssistantWidget />` ở vị trí `fixed bottom-5 right-5` (overlay nổi không đẩy chiều cao `<main>` và không thêm icon AI lên `Header`); ẩn hoàn toàn nếu tài khoản không có bất kỳ quyền Ops AI nào (`orders:read`, `inventory:read`, `dashboard:read`).

## Technical Constraints

- Sử dụng `react-router` cho cơ chế định tuyến client-side.
- Không có số liệu gắn cứng và không có thẻ `<svg>` hay `<input>` thô trong component nghiệp vụ: badge đến từ `useSidebarBadges`, hộp tìm kiếm lệnh dùng `Input`.
- Bắt sự kiện phím tắt toàn cục an toàn (`keydown`), không can thiệp khi người dùng đang nhập liệu trong `<input>` hoặc `<textarea>`.
- Đảm bảo tính tiếp cận (Accessibility - a11y): các nút có nhãn `aria-label`, phím tắt `Esc` đóng modal, và focus trap khi mở Command Palette.
- Cơ chế lọc menu phải được memoize (`useMemo`) theo quyền của người dùng để tránh re-render Sidebar không cần thiết.

## Out of Scope

- Dữ liệu chi tiết từ server backend (sẽ được tích hợp trong các feature phân hệ tiếp theo).

## Open Questions

- Không còn câu hỏi tồn đọng.

## Changelog

<!-- Lines are appended by `speckit-ai done`. Do not edit by hand. -->
- 2026-10-16 · 02-admin-shell-and-navigation · Trang quản trị cần khung điều hướng thống nhất, chuẩn Enterprise UX như thiết kế tại ecom-admin.html: · review: code, test, security, performance · chi tiết: .history/2026-10-16-02-admin-shell-and-navigation
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
- 2026-11-16 · admin-dynamic-rbac · Hệ thống quản trị hiện tại đang kiểm tra quyền cứng nhắc (me.role === 'ADMIN') tại AuthContext, dẫn tới việc các tài ... · review: code, test, security, performance · chi tiết: .history/2026-11-16-admin-dynamic-rbac
- 2026-11-28 · admin-ai-assistant · Quản trị viên và nhân viên vận hành cần tra cứu nhanh đơn hàng chờ giao, cảnh báo tồn kho và KPI doanh thu ngay tại t... · review: code, test · chi tiết: .history/2026-11-28-admin-ai-assistant
