# Idea: Admin Customer Accounts & Account Suspension Guard

> **Depends-on**: `01-admin-setup-and-testing`, `02-admin-shell-and-navigation`
> **Affects**:

## Problem

Quản trị viên cần kiểm soát danh sách người dùng trong hệ thống:
- Nhận diện các tài khoản có hành vi gian lận (đặt đơn ảo, spam) và khóa tài khoản (`SUSPEND`).
- Khi khóa, toàn bộ phiên đăng nhập (sessions) và refresh tokens của người dùng đó phải bị thu hồi ngay lập tức.
- Cho phép mở khóa tài khoản (`REINSTATE`) khi xử lý xong tranh chấp.
- **Ràng buộc an toàn cốt lõi (Domain Guard):** Admin không thể tự khóa chính mình hoặc khóa tài khoản Admin khác (Backend trả `403 Forbidden` / `ADMIN_CANNOT_BE_SUSPENDED`). Giao diện phải tự động ẩn/disable nút khóa đối với tài khoản Admin.

## Rough Scope

1. **Bảng Danh sách Người dùng (Users Table):**
   - Tab phân loại: `Tất cả`, `Khách hàng (CUSTOMER)`, `Quản trị (ADMIN)`, `Bị khóa (SUSPENDED)` kèm số lượng.
   - Tìm kiếm theo Tên, Email, Số điện thoại.
   - Hiển thị: Avatar chữ cái đầu, Tên & Email, Role badge, Số điện thoại, Trạng thái (ACTIVE / SUSPENDED), Ngày tạo tài khoản.
2. **Khóa tài khoản (`POST /admin/users/:id/suspend`):**
   - Mở Dialog xác nhận cảnh báo tài khoản sẽ bị đăng xuất toàn bộ phiên.
   - Sau khi xác nhận: gọi API backend, cập nhật trạng thái trên UI thành `SUSPENDED`, hiển thị thông báo Toast.
3. **Mở khóa tài khoản (`POST /admin/users/:id/reinstate`):**
   - Nút `Mở khóa` cho phép người dùng đăng nhập lại bình thường.
4. **Admin Protection UI Guard:**
   - Đối với tài khoản có `role: 'ADMIN'`, hiển thị nhãn "Không thể khóa Admin" thay vì nút bấm hành động.

## Testing & Quality Strategy

- **User list test (`UsersPage.spec.tsx`):**
  - Verify render danh sách khách hàng và quản trị viên.
  - Test lọc theo tab SUSPENDED chỉ hiện các tài khoản bị khóa.
- **Admin protection test:**
  - Verify không có nút "Khóa tài khoản" trên các dòng có role ADMIN.
- **Suspend / Reinstate test:**
  - Test bấm khóa khách hàng CUSTOMER -> modal xác nhận hiện ra -> confirm -> gọi API `/admin/users/:id/suspend`.
  - Test bấm mở khóa -> gọi API `/admin/users/:id/reinstate`.

## Out of Scope

- Chỉnh sửa mật khẩu hoặc thông tin cá nhân của người dùng từ phía Admin (để đảm bảo quyền riêng tư).
