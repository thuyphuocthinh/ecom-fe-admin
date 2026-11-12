# Spec: Admin Authentication, Login & Session Guards

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/users/me`

## Overview

Phân hệ Xác thực & Bảo vệ Quản trị viên (`src/features/auth`) cung cấp quy trình bảo mật toàn diện cho Admin Portal: Giao diện trang Đăng nhập (`/login`) chuẩn thiết kế, xác thực form đăng nhập với Zod schema, bảo vệ toàn bộ tuyến đường quản trị thông qua `AuthGuard` / `ProtectedRoute`, phân quyền nghiêm ngặt chỉ cho phép tài khoản có vai trò `ADMIN` truy cập, đồng bộ trạng thái người dùng qua `AuthContext`, tự động xử lý khi phiên đăng nhập hết hạn (`session.onExpired`), và cập nhật thông tin profile kèm nút đăng xuất trên Header.

## Feature Type

- [x] Sensitive feature (auth, payment, data export) — + security review

## User Stories

- Là **Quản trị viên**, tôi muốn truy cập trang `/login` để đăng nhập bằng Email và Mật khẩu quản trị.
- Là **Quản trị viên**, tôi muốn form đăng nhập được kiểm tra định dạng email và mật khẩu tức thời bằng Zod trước khi gửi lên máy chủ.
- Là **Hệ thống**, tôi phải kiểm tra vai trò sau khi đăng nhập: Nếu tài khoản là `CUSTOMER` (khách hàng thông thường) mà không phải `ADMIN`, lập tức từ chối và hiển thị thông báo lỗi: *"Tài khoản của bạn không có quyền truy cập trang quản trị."*
- Là **Quản trị viên**, tôi muốn khi đã đăng nhập thành công thì được chuyển hướng tự động về trang trước đó tôi cố truy cập (hoặc trang `/` Dashboard).
- Là **Hệ thống**, khi người dùng chưa đăng nhập cố tình truy cập vào các trang như `/orders`, `/products`, `/users`... hệ thống phải tự động chuyển hướng họ về `/login?redirect=...`.
- Là **Hệ thống**, khi token đăng nhập hết hạn hoàn toàn (`session.onExpired`), hệ thống phải xóa session, hiển thị thông báo toast: *"Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại"* và tự động điều hướng về `/login`.
- Là **Quản trị viên**, tôi muốn xem Họ tên, Email, Avatar của chính mình trên thanh Header và có thể bấm nút "Đăng xuất" bất cứ lúc nào.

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

### AC-2: Kiểm tra Phân quyền Quản trị (Admin Role Authorization)
Given Quản trị viên gửi form đăng nhập thành công  
When API trả về thông tin user  
Then hệ thống kiểm tra `user.role === 'ADMIN'`:
- Nếu `user.role === 'ADMIN'`: Lưu token vào `session`, lưu profile vào `AuthContext`, thông báo toast *"Đăng nhập thành công"*, và chuyển hướng vào trang quản trị.
- Nếu `user.role !== 'ADMIN'`: Hủy phiên, thông báo lỗi *"Tài khoản của bạn không có quyền truy cập vào cổng quản trị."* và giữ nguyên ở trang `/login`.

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
Then thanh Header hiển thị đúng Avatar chữ cái đầu của admin, tên và email  
When bấm vào menu tài khoản và chọn "Đăng xuất"  
Then xóa token trong `session`, xóa dữ liệu `AuthContext`, hiển thị toast *"Đã đăng xuất"*, và đưa người dùng về `/login`.

## Technical Constraints

- Cần mã hóa / lưu token an toàn trong session.
- Không để lộ secret hay credentials ra client.

## Out of Scope

- Đăng ký tài khoản Admin từ giao diện public (phải qua seed hoặc CLI/backend).

## Open Questions

None.

## Changelog

- 2026-10-16 · baseline · Hoàn thành module Authentication, Login form và Session Guards.
