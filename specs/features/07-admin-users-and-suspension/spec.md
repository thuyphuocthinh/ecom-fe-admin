# Spec: Admin Users Management & Account Suspension Guard

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**:

## Overview

Phân hệ Quản trị Khách hàng & Khóa tài khoản (`src/features/users`) cung cấp giao diện quản lý toàn diện danh sách người dùng trong hệ thống (bao gồm Khách hàng `CUSTOMER` và Quản trị viên `ADMIN`). Hỗ trợ tìm kiếm nhanh theo tên, email, số điện thoại; phân loại theo tab trạng thái (`Tất cả`, `Hoạt động - ACTIVE`, `Bị khóa - SUSPENDED`); xem thống kê số đơn hàng đã đặt; thực hiện khóa tài khoản gian lận kèm hộp thoại cảnh báo thu hồi toàn bộ phiên đăng nhập; mở khóa tài khoản; thao tác hàng loạt; và thực thi nghiêm ngặt cơ chế bảo vệ tài khoản quản trị (**Admin Protection Guard**).

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem danh sách người dùng dạng bảng compact với đầy đủ thông tin: Avatar tròn chữ cái đầu, Họ tên & Email, Vai trò (`CUSTOMER` / `ADMIN`), Số điện thoại, Số đơn hàng đã đặt, Trạng thái (Badge màu) và Ngày tạo tài khoản.
- Là **Quản trị viên**, tôi muốn click vào một người dùng hoặc chọn "Xem chi tiết" để mở ngăn kéo chi tiết (UserDetailDrawer - Off-canvas), xem hồ sơ cá nhân, avatar, tổng chi tiêu mua sắm (`totalSpent`), số đơn đã mua (`orderCount`), sổ địa chỉ giao hàng và danh sách đơn hàng gần đây.
- Là **Quản trị viên**, tôi muốn lọc danh sách theo các Tab trạng thái (`Tất cả`, `Hoạt động`, `Bị khóa`) kèm số lượng badge tương ứng.
- Là **Quản trị viên**, tôi muốn tìm kiếm người dùng theo Họ tên, Email hoặc Số điện thoại trong thời gian thực.
- Là **Quản trị viên**, tôi muốn có nút "Xem đơn hàng" trên từng người dùng để chuyển nhanh sang trang Quản lý đơn hàng (`/orders?query=...`) được lọc sẵn theo khách hàng đó.
- Là **Quản trị viên**, tôi muốn khóa tài khoản khách hàng vi phạm (`POST /admin/users/:id/suspend`) với hộp thoại xác nhận cảnh báo thu hồi mọi phiên đăng nhập của họ.
- Là **Quản trị viên**, tôi muốn mở khóa tài khoản bị khóa (`POST /admin/users/:id/reinstate`) để khách hàng có thể tiếp tục đăng nhập và giao dịch.
- Là **Quản trị viên**, tôi muốn chọn nhiều khách hàng để khóa hoặc mở khóa hàng loạt (Bulk suspend/reinstate).
- Là **Hệ thống**, tôi phải ngăn chặn tuyệt đối việc khóa tài khoản có vai trò `ADMIN` (cả đơn lẻ và hàng loạt), đồng thời vô hiệu hóa hoặc ẩn hành động khóa trên giao diện đối với Quản trị viên.

## Acceptance Criteria

### AC-1: Bảng dữ liệu Người dùng & Tab trạng thái
Given Quản trị viên truy cập trang `/users`  
When dữ liệu người dùng được tải  
Then hiển thị các tab trạng thái: "Tất cả", "Hoạt động (ACTIVE)", "Bị khóa (SUSPENDED)" kèm số lượng đếm thực tế do backend đếm (`meta.total` của một lời gọi `limit=1` cho mỗi trạng thái), không phải số dòng của trang đang xem  
And hiển thị bảng dữ liệu với các cột: Checkbox chọn dòng, Người dùng (Avatar + Tên + Email), Vai trò (Role badge), Số điện thoại, Đơn hàng, Trạng thái (Badge), Ngày tham gia và Nút menu thao tác (`...`).

### AC-2: Bộ lọc & Tìm kiếm thời gian thực
Given Quản trị viên đang ở bảng danh sách người dùng  
When nhập từ khóa vào ô tìm kiếm (Tên, Email hoặc Số điện thoại)  
Or chuyển đổi giữa các tab trạng thái  
Then bảng dữ liệu chỉ hiển thị các tài khoản thỏa mãn điều kiện lọc và đồng bộ trạng thái lọc lên URL query params (`?status=...`).

### AC-3: Khóa tài khoản & Hộp thoại cảnh báo (Suspend Action & Modal)
Given Quản trị viên bấm "Khóa tài khoản" trên một tài khoản khách hàng `CUSTOMER` đang `ACTIVE`  
When hộp thoại xác nhận (Confirm Dialog) mở ra  
Then hiển thị cảnh báo: *"Họ sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập lại được cho đến khi bạn mở khóa."*  
When Quản trị viên xác nhận hành động  
Then gọi API `POST /admin/users/{id}/suspend`  
And cập nhật trạng thái người dùng thành `SUSPENDED`  
And hiển thị thông báo Toast Sonner thành công  
And tự động invalidate cache React Query để cập nhật bảng và số lượng đếm trên các tab.

### AC-4: Mở khóa tài khoản (Reinstate Action)
Given Quản trị viên bấm "Mở khóa" trên tài khoản đang bị `SUSPENDED`  
When hành động được kích hoạt  
Then gọi API `POST /admin/users/{id}/reinstate`  
And cập nhật trạng thái người dùng thành `ACTIVE`  
And hiển thị thông báo Toast Sonner thành công  
And tự động invalidate cache React Query.

### AC-5: Thao tác Hàng loạt (Bulk Actions)
Given Quản trị viên tích chọn nhiều tài khoản bằng checkbox  
When thanh thao tác hàng loạt (Bulk Bar) xuất hiện  
Then hiển thị số lượng tài khoản đã chọn cùng các nút "Khóa tài khoản" và "Mở khóa"  
When bấm "Khóa tài khoản" hàng loạt, hệ thống tự động lọc bỏ các tài khoản có vai trò `ADMIN` và chỉ hiển thị xác nhận cho các khách hàng hợp lệ  
And nếu toàn bộ tài khoản được chọn là `ADMIN`, hệ thống hiển thị Toast lỗi: *"Không có tài khoản nào có thể khóa trong số đã chọn. Tài khoản quản trị viên không thể bị khóa."*

### AC-7: Phân trang thật từ backend
Given có nhiều khách hàng hơn một trang
Then bảng gửi `page` và `limit` cho `GET /admin/users`, chân bảng hiện tổng số khách khớp và nhảy được tới trang bất kỳ; đổi bộ lọc hoặc ô tìm kiếm thì về trang 1
And "Xem đơn hàng" của một khách mở `/orders?query=<tên khách>` và trang đơn hàng lọc theo đó.

### AC-6: Quy tắc Bảo vệ Quản trị viên (Admin Protection Guard)
Given dòng người dùng hiển thị tài khoản có vai trò `ADMIN`  
Then menu thao tác của dòng đó KHÔNG hiển thị tùy chọn "Khóa tài khoản"  
And trên bảng hiển thị ghi chú/badge an toàn  
And nếu cố tình gọi API suspend cho Admin, backend/service sẽ chặn và báo lỗi `403 Forbidden` / `ADMIN_CANNOT_BE_SUSPENDED`.

### AC-8: Ngăn kéo Chi tiết Người dùng (UserDetailDrawer)
Given Quản trị viên bấm vào tên người dùng hoặc chọn "Xem chi tiết" trong menu thao tác của một người dùng
When ngăn kéo `UserDetailDrawer` trượt ra từ cạnh phải màn hình (width max-w-[520px])
Then hệ thống gọi API `GET /admin/users/{id}` thông qua hook `useUserDetailQuery(id)` để lấy thông tin chi tiết
And hiển thị trạng thái loading spinner trong lúc tải
And khi dữ liệu tải xong:
- **Header**: Hiển thị ảnh đại diện (avatar) nếu có hoặc chữ cái đầu, họ tên, email, và Badge trạng thái (`ACTIVE` / `SUSPENDED`)
- **Thẻ KPI tài chính**: Thống kê tổng số đơn hàng đã đặt (`orderCount`) và tổng số tiền tích lũy đã thanh toán (`totalSpent` format theo định dạng tiền tệ `₫`)
- **Thông tin liên hệ**: Số điện thoại, vai trò tài khoản (`CUSTOMER` / `ADMIN`), ngày đăng ký thành viên
- **Sổ địa chỉ (`addresses`)**: Danh sách địa chỉ nhận hàng của người dùng (tên người nhận, SĐT, số nhà tên đường, phường/xã, tỉnh/thành, badge "Mặc định" nếu là địa chỉ mặc định)
- **Đơn hàng gần đây (`recentOrders`)**: Bảng danh sách tối đa 5 đơn hàng gần nhất (Mã đơn `#shortCode`, Ngày đặt, Tổng tiền, Badge trạng thái) và cho phép click để mở trực tiếp ngăn kéo chi tiết đơn hàng tương ứng
- **Chân trang Drawer (Footer)**: Nút "Đóng" và nút thao tác nhanh "Khóa tài khoản" / "Mở khóa tài khoản" (tự động disable đối với tài khoản `ADMIN`).
When người dùng bấm phím Escape hoặc click vào vùng backdrop bên ngoài thì drawer đóng lại.

## Technical Constraints

- **Kiến trúc Feature-Driven (ADR-0001)**: Toàn bộ code đặt trong `src/features/users/` gồm:
  - `types/user.types.ts`: `User`, `UserRole`, `UserStatus`, `UserFilterParams`.
  - `services/user.service.ts`: Pure API Service gọi `/admin/users/{id}/suspend`, `/admin/users/{id}/reinstate`.
  - `hooks/useUsersQuery.ts`: React Query hook tải danh sách và đếm số lượng status.
  - `hooks/useUserMutations.ts`: React Query mutations cho suspend/reinstate và bulk actions kèm Sonner toast.
  - `components/UsersFilterBar.tsx`: Tabs trạng thái (`role="tab"`) và ô tìm kiếm compact.
  - `components/UsersTable.tsx`: Bảng dữ liệu, checkbox chọn nhiều, avatar chữ cái đầu tròn, menu thao tác.
  - `components/UserStatusBadge.tsx`: Single Source of Truth cho badge trạng thái `ACTIVE` (tone `ok`) và `SUSPENDED` (tone `bad`).
  - `components/SuspendConfirmDialog.tsx`: Dialog xác nhận khóa tài khoản dùng primitive UI.
  - `index.ts`: Barrel export.
- **Pure Service & React Query (ADR-0002)**: Service không chứa local state, React Query quản lý server cache và invalidation.
- **100% UI Primitives (ADR-0003)**: Dùng `Input`, `Button`, `Checkbox`, `Badge`, `Dialog` từ `@/components/ui`. Không dùng thẻ HTML thô.
- **Tuyệt đối không dùng `as any` hay `any`**: Sử dụng 100% strict TypeScript types.
- **Design Tokens & Compact Density**: Bám sát 100% `frontend/ecom-admin.html` (chiều cao `h-8`, font `text-[13px]`, màu CSS tokens, số liệu `tabular-nums`).

## Out of Scope

- Đổi vai trò người dùng từ giao diện: backend chỉ còn thăng CUSTOMER lên ADMIN và việc đó làm bằng SQL, nên admin không có chức năng này.

## Open Questions

- (không còn câu hỏi mở)

## Changelog

- 2026-10-19: chuyển sang dữ liệu thật từ backend (phân trang thật, số đếm do backend đếm, bỏ tính năng giả).
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
- 2026-11-13 · admin-details-and-image-improvements · Hệ thống quản trị Back-Office (admin-fe) hiện nay chủ yếu cung cấp các bảng danh sách tổng quan dạng table và modal C... · review: code, test, security, performance · chi tiết: .history/2026-11-13-admin-details-and-image-improvements
