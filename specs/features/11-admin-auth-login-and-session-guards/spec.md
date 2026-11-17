# Spec: Admin Authentication, Login & Session Guards

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration

## Overview

Phân hệ Xác thực & Bảo vệ Quản trị viên (`src/features/auth`) cung cấp quy trình bảo mật toàn diện cho Admin Portal: Giao diện trang Đăng nhập (`/login`) chuẩn thiết kế, xác thực form đăng nhập với Zod schema, bảo vệ toàn bộ tuyến đường quản trị thông qua `AuthGuard` / `ProtectedRoute`, phân quyền động theo vai trò và quyền hạt nhân (`roles: RoleSummary[]`, `permissions: string[]`) qua endpoint `GET /api/v1/admin/auth/me`, đồng bộ trạng thái người dùng qua `AuthContext`, tự động xử lý khi phiên đăng nhập hết hạn (`session.onExpired`), cung cấp hook `usePermission` và component `<RequirePermission>` kiểm soát quyền thao tác ở cấp độ component, và hiển thị thông tin profile kèm nút đăng xuất trên Header.

## Feature Type

- [x] Sensitive feature (auth, payment, data export) — + security review

## User Stories

- Là **Quản trị viên / Nhân sự nội bộ**, tôi muốn truy cập trang `/login` để đăng nhập bằng Email và Mật khẩu.
- Là **Quản trị viên**, tôi muốn form đăng nhập được kiểm tra định dạng email và mật khẩu tức thời bằng Zod trước khi gửi lên máy chủ.
- Là **Hệ thống**, tôi phải kiểm tra phân quyền sau khi đăng nhập: Cho phép mọi tài khoản quản trị nội bộ có vai trò hoặc quyền quản trị (`roles.length > 0 || permissions.length > 0`), từ chối khách hàng thông thường (`CUSTOMER`) và hiển thị thông báo lỗi: *"Tài khoản của bạn không có quyền truy cập trang quản trị."*
- Là **Quản trị viên**, tôi muốn khi đã đăng nhập thành công thì được chuyển hướng tự động về trang trước đó tôi cố truy cập (hoặc trang `/` Dashboard).
- Là **Hệ thống**, khi người dùng chưa đăng nhập cố tình truy cập vào các trang như `/orders`, `/products`, `/users`... hệ thống phải tự động chuyển hướng họ về `/login?redirect=...`.
- Là **Hệ thống**, khi người dùng không đủ quyền truy cập một màn hình cụ thể, hệ thống hiển thị trang 403 Forbidden thay vì để xảy ra lỗi API.
- Là **Quản trị viên**, tôi muốn các nút hành động (như Thêm/Sửa/Xóa) tự động ẩn hoặc vô hiệu hóa kèm tooltip giải thích nếu tài khoản của tôi không có quyền thực hiện.
- Là **Hệ thống**, khi token đăng nhập hết hạn hoàn toàn (`session.onExpired`), hệ thống phải xóa session, hiển thị thông báo toast: *"Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại"* và tự động điều hướng về `/login`.
- Là **Quản trị viên**, tôi muốn xem Họ tên, Email, Avatar và nhãn vai trò chính của chính mình trên thanh Header và có thể bấm nút "Đăng xuất" bất cứ lúc nào.

## Acceptance Criteria

### AC-1: Trang Đăng nhập (`/login`) & Form Xác thực Zod
Given người dùng chưa đăng nhập truy cập `/login`  
Then hiển thị trang đăng nhập độc lập (không chứa sidebar hay header của admin) với:
- Logo chữ `E` và tiêu đề "Ecom Quản trị"
- Trường nhập "Email quản trị" (`Input type="email"`)
- Trường nhập "Mật khẩu" (`Input type="password"`)
- Nút "Đăng nhập" (`Button variant="primary"`)  
When người dùng để trống hoặc nhập email sai định dạng  
Then hiển thị thông báo lỗi validation từ Zod schema  
When người dùng bấm Đăng nhập với dữ liệu hợp lệ  
Then nút bấm chuyển sang trạng thái loading *"Đang đăng nhập..."* và vô hiệu hóa form.

### AC-2: Kiểm tra Phân quyền Quản trị Động (Dynamic Admin Authorization)
Given Quản trị viên gửi form đăng nhập thành công  
When ứng dụng gọi API `GET /api/v1/admin/auth/me` để lấy hồ sơ người dùng  
Then hệ thống kiểm tra phân quyền nội bộ:
- Người dùng hợp lệ nếu có vai trò hoặc quyền quản trị (`user.roles.length > 0 || user.permissions.length > 0`).
- Nếu hợp lệ: Lưu token vào `session`, lưu profile dạng `AdminUser` (gồm `id`, `email`, `displayName`, `avatarUrl`, `roles: RoleSummary[]`, `permissions: string[]`) vào `AuthContext`, thông báo toast *"Đăng nhập thành công"*, và chuyển hướng vào trang quản trị.
- Nếu không có quyền quản trị (tài khoản chỉ là `CUSTOMER`): Hủy phiên, thông báo lỗi *"Tài khoản của bạn không có quyền truy cập vào cổng quản trị."* và giữ nguyên ở trang `/login`.

### AC-3: Bảo vệ Tuyến đường Quản trị (AuthGuard & ProtectedRoute)
Given khách vãng lai hoặc người chưa đăng nhập truy cập bất kỳ route nào thuộc layout quản trị (`/`, `/orders`, `/products`, `/users`, `/inventory`, `/settings`)  
Then `AuthGuard` phát hiện chưa có Access Token hợp lệ  
And tự động chuyển hướng người dùng về `/login?redirect={currentPath}`  
When Quản trị viên đã đăng nhập truy cập `/login`  
Then tự động chuyển hướng người dùng về `/` (Dashboard).

### AC-4: Tự động Bắt Sự kiện Hết hạn Phiên (Session Expiry Auto-Logout)
Given Quản trị viên đang thao tác trên hệ thống  
When token hết hạn và việc làm mới token thất bại (`session.notifyExpired`)  
Then `AuthContext` lắng nghe qua `session.onExpired`:
- Tự động xóa thông tin user trong bộ nhớ
- Hiển thị toast cảnh báo: *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."*
- Chuyển hướng người dùng về trang `/login`.

### AC-5: Menu Quản trị viên trên Header & Đăng xuất Chủ động
Given Quản trị viên đang ở trong hệ thống  
Then thanh Header hiển thị đúng Avatar chữ cái đầu của admin, tên, email và nhãn vai trò chính (lấy vai trò có cấp bậc cao nhất từ `user.roles`)  
When bấm vào menu tài khoản và chọn "Đăng xuất"  
Then xóa token trong `session`, xóa dữ liệu `AuthContext`, hiển thị toast *"Đã đăng xuất"*, và đưa người dùng về `/login`.

### AC-6: Quản lý Quyền Tập Trung qua Hook `usePermission`
Given Quản trị viên đã đăng nhập và có danh sách `roles` và `permissions` trong `AuthContext`  
When một component gọi hook `usePermission()`  
Then cung cấp các phương thức và cờ trạng thái:
- `isSuperAdmin`: boolean, trả về true nếu user có role `SUPER_ADMIN` (mặc định bypass toàn bộ quyền).
- `hasPermission(permission: string | string[])`: boolean, trả về true nếu user có quyền được chỉ định (hoặc có ít nhất 1 quyền nếu truyền mảng).
- `hasAllPermissions(permissions: string[])`: boolean, trả về true chỉ khi user sở hữu đầy đủ mọi quyền trong mảng.

### AC-7: Component `<RequirePermission>` Bảo Vệ Thao Tác (Action-Level Guard)
Given Quản trị viên đang xem một trang quản trị  
When một nút hành động được bọc bởi `<RequirePermission permission="catalog:create">`  
Then nếu `hasPermission('catalog:create') === true`: render nút bình thường.  
And nếu `hasPermission('catalog:create') === false`:
- Nếu `mode="hide"` (mặc định): ẩn hoàn toàn nút bấm.
- Nếu `mode="disable"`: vô hiệu hóa nút bấm (`disabled`, giảm opacity) và bọc `Tooltip` giải thích lý do (mặc định: *"Bạn không có quyền thực hiện thao tác này"*).

### AC-8: Route Permission Guard & Trang 403 Forbidden
Given Quản trị viên đã đăng nhập nhưng không có quyền `orders:read`  
When cố tình điều hướng vào URL `/orders`  
Then `<PermissionGuard permission="orders:read">` chặn render nội dung trang `OrdersPage`  
And hiển thị trang giao diện lỗi `Forbidden403Page` với thông điệp *"Bạn không có quyền truy cập phân hệ này"* kèm nút *"Quay về Trang chủ"*.

## Technical Constraints

- Cần mã hóa / lưu token an toàn trong session.
- Không để lộ secret hay credentials ra client.
- Endpoint `GET /api/v1/admin/auth/me` phải được tách biệt độc lập với `GET /api/v1/users/me` để không gây ảnh hưởng tới Storefront (`frontend/ecom-ui`).
- Loại bỏ hoàn toàn trường `role` đơn lẻ trong `AdminUser`, chỉ sử dụng `roles: RoleSummary[]` và `permissions: string[]`.

## Out of Scope

- Đăng ký tài khoản Admin từ giao diện public (phải qua seed hoặc CLI/backend).
- Dynamic permission override cho từng user cụ thể mà không thông qua Role (hệ thống tuân thủ RBAC thuần túy dựa trên Role Assignment).

## Open Questions

None.

## Changelog

- 2026-10-16 · baseline · Hoàn thành module Authentication, Login form và Session Guards.
- 2026-11-16 · admin-dynamic-rbac · Hệ thống quản trị hiện tại đang kiểm tra quyền cứng nhắc (me.role === 'ADMIN') tại AuthContext, dẫn tới việc các tài ... · review: code, test, security, performance · chi tiết: .history/2026-11-16-admin-dynamic-rbac
