# Spec: Admin Orders Management & Shipping Dispatch

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**:

## Overview

Phân hệ quản trị Đơn hàng & Điều phối Giao vận (`src/features/orders`) cung cấp giao diện quản lý toàn diện quy trình đơn hàng cho quản trị viên (Admin). Hỗ trợ xem danh sách đơn hàng theo các trạng thái (`CONFIRMED`, `SHIPPING`, `DELIVERED`, `CANCELLED`), tìm kiếm nhanh (mã đơn, tên khách, số điện thoại), lọc phương thức thanh toán (`COD`, `BANKING`, `MOMO`), lọc theo mốc thời gian, xem chi tiết đơn qua Off-canvas Drawer kèm timeline quy trình, và thực hiện điều phối giao hàng (chuyển sang SHIPPING) hoặc xác nhận giao xong (chuyển sang DELIVERED) đơn lẻ hoặc hàng loạt.

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem danh sách đơn hàng dạng bảng compact với đầy đủ thông tin: mã đơn (`#shortCode`), ngày đặt, khách hàng (tên + SĐT), phương thức thanh toán, trạng thái (Badge màu) và tổng tiền.
- Là **Quản trị viên**, tôi muốn lọc đơn hàng theo các Tab trạng thái (`Tất cả` và đủ 7 trạng thái của backend: `Chờ xử lý`, `Đang thanh toán`, `Chờ giao`, `Đang giao`, `Đã giao`, `Đã hủy`, `Hết hạn`) kèm số lượng đếm thực tế, để không có đơn nào bị ẩn.
- Là **Quản trị viên**, tôi muốn tìm kiếm đơn hàng theo mã đơn, tên người nhận hoặc số điện thoại, đồng thời lọc theo phương thức thanh toán và khoảng thời gian.
- Là **Quản trị viên**, tôi muốn click vào một đơn hàng để mở ngăn kéo chi tiết (OrderDrawer - Off-canvas) từ cạnh phải, xem dữ liệu chi tiết từ backend bao gồm ảnh sản phẩm của từng món hàng, timeline các bước xử lý kèm thời gian cụ thể, chi tiết giảm giá voucher, địa chỉ giao hàng và thông tin liên hệ người nhận.
- Là **Quản trị viên**, tôi muốn bấm nút "Giao hàng (Ship)" trên đơn `CONFIRMED` để chuyển trạng thái sang `SHIPPING`.
- Là **Quản trị viên**, tôi muốn bấm nút "Xác nhận đã giao (Deliver)" trên đơn `SHIPPING` để hoàn tất đơn hàng sang `DELIVERED`.
- Là **Quản trị viên**, tôi muốn chọn nhiều đơn hàng để giao hàng hoặc xác nhận đã giao hàng loạt (Bulk dispatch).

## Acceptance Criteria

### AC-1: Bảng dữ liệu Đơn hàng & Status Tabs
Given Quản trị viên truy cập trang `/orders`  
When dữ liệu đơn hàng được tải  
Then hiển thị các tab trạng thái: "Tất cả", "Chờ xử lý (PENDING)", "Đang thanh toán (PAYMENT_PROCESSING)", "Chờ giao (CONFIRMED)", "Đang giao (SHIPPING)", "Đã giao (DELIVERED)", "Đã hủy (CANCELLED)", "Hết hạn (EXPIRED)" kèm số lượng đếm từ `GET /admin/orders/counts`  
And hiển thị bảng dữ liệu với các cột: Checkbox chọn dòng, Mã đơn (`#shortCode`), Ngày đặt, Khách hàng, Thanh toán, Trạng thái (Badge), Tổng tiền (₫) và Nút thao tác nhanh.

### AC-2: Bộ lọc linh hoạt (Tìm kiếm, Phương thức thanh toán, Thời gian)
Given Quản trị viên đang ở bảng danh sách đơn hàng  
When nhập từ khóa vào ô tìm kiếm (mã đơn, tên khách hoặc SĐT)  
Or chọn phương thức thanh toán (Tất cả, COD, ONLINE: đúng hai giá trị backend nhận, chọn giá trị khác sẽ bị `400`)  
Or chọn khoảng thời gian (Mọi thời gian, Hôm nay, 7 ngày qua, 30 ngày qua)  
Then danh sách đơn hàng được lọc ở backend theo thời gian thực và trang quay về trang 1  
And trang nhận `?query=<tên khách>` từ trang Khách hàng ("Xem đơn hàng") và dùng nó làm ô tìm kiếm ban đầu.

### AC-3: Ngăn kéo Chi tiết Đơn hàng Chuyên sâu (useOrderDetailQuery & Rich Details)
Given Quản trị viên click vào một đơn hàng hoặc bấm "Xem chi tiết"  
When drawer trượt ra từ cạnh phải màn hình (max-w-[540px])  
Then hệ thống gọi API `GET /admin/orders/{id}` qua hook `useOrderDetailQuery(id)` để lấy đầy đủ chi tiết đơn hàng (không dùng dữ liệu tóm tắt từ bảng)  
And hiển thị spinner loading trong lúc dữ liệu đang tải  
And khi dữ liệu tải xong:
- **Header**: Mã đơn `#shortCode`, badge trạng thái đơn hàng, nút đóng
- **Timeline tiến trình kèm Timestamp thực tế**:
  - Các bước quy trình hiển thị mốc ngày giờ cụ thể (`createdAt`, `confirmedAt`, `shippedAt`, `deliveredAt`) định dạng `formatDateTime(date)`
  - Nếu đơn bị hủy (`CANCELLED`): Hiển thị thông báo hủy kèm lý do hủy (`cancellationReason`) và thời điểm hủy (`cancelledAt`)
- **Thông tin Khách hàng & Giao nhận**:
  - Tài khoản đặt hàng: Tên và Email của tài khoản khách
  - Thông tin nhận hàng (`shippingAddress`): Tên người nhận (`recipientName`), Số điện thoại liên hệ (`phone`), và địa chỉ giao hàng đầy đủ (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành)
  - Phương thức thanh toán (`COD` / `ONLINE`)
- **Bảng mặt hàng chi tiết kèm Ảnh sản phẩm**:
  - Mỗi dòng mặt hàng hiển thị: **Ảnh thumbnail sản phẩm** (có fallback icon nếu thiếu hoặc lỗi ảnh), Tên sản phẩm, Mã SKU, Đơn giá, Số lượng, và Thành tiền
- **Khối tổng kết tài chính**:
  - Tiền tạm tính (`subtotal`)
  - Giảm giá khuyến mãi (`discountAmount`) và hiển thị mã voucher đã áp dụng (`voucherCode`) nếu có
  - Tổng số tiền thanh toán cuối cùng (`total`) với font chữ to nổi bật
- **Hành động điều phối (Footer)**: Nút "Giao hàng" cho đơn `CONFIRMED`, nút "Xác nhận đã giao" cho đơn `SHIPPING`, nút "Đóng".

### AC-4: Điều phối Giao vận (Dispatch Actions) & Bulk Dispatch
Given Quản trị viên muốn chuyển trạng thái đơn hàng  
When bấm nút "Giao hàng (Ship)" trên đơn `CONFIRMED`  
Then gọi API `POST /admin/orders/:id/ship` và chuyển trạng thái đơn sang `SHIPPING`  
When bấm nút "Xác nhận đã giao (Deliver)" trên đơn `SHIPPING`  
Then gọi API `POST /admin/orders/:id/deliver` và chuyển trạng thái đơn sang `DELIVERED`  
And bắn thông báo Toast Sonner xác nhận thành công và tự động invalidate cache React Query.  
When chọn nhiều checkbox đơn và bấm nút thao tác hàng loạt, toàn bộ đơn được điều phối đồng thời.

### AC-5: Phân trang thật từ backend
Given danh sách đơn hàng có nhiều hơn một trang
Then bảng gửi `page` và `limit` (10, 20, 50 hoặc 100) cho `GET /admin/orders`, chân bảng hiện tổng số đơn khớp (`meta.total`) và nhảy được tới trang bất kỳ
And đổi bộ lọc, ô tìm kiếm hoặc số dòng mỗi trang thì về trang 1; trang cũ vẫn hiện trong lúc trang mới tải
And chuyển trang thì bỏ chọn các dòng đã tích.

## Technical Constraints

- Tuân thủ nghiêm ngặt [ADR-0001](../../decisions/0001-admin-architecture-and-folder-structure.md): Tổ chức trong `src/features/orders/`.
- Tuân thủ [ADR-0002](../../decisions/0002-server-state-services-and-validation-architecture.md): `order.service.ts` là Pure Service; TanStack Query (`useOrdersQuery`, `useOrderMutations`) quản lý Server State.
- Tuân thủ [ADR-0003](../../decisions/0003-unified-form-ui-primitives.md): 100% form controls & filters dùng `<Input>`, `<Select>`, `<Button>`, `<Badge>`, `<Checkbox>` từ `@/components/ui`.
- Tuân thủ [ADR-0004](../../decisions/0004-mandatory-zod-react-hook-form-integration.md): Không dùng `useState` thủ công cho các form/inputs phức tạp.
- 100% icon qua component `<Icon name="..." />`.
- Đảm bảo thiết kế token, typography và compact density (`h-8`, `text-[13px]`) chuẩn xác theo `ecom-admin.html`.

## Out of Scope

- Sửa trạng thái đơn ngoài chuỗi giao vận (xác nhận, giao, hoàn tất) và hủy đơn từ admin: màn hình này không có nút hủy.

## Open Questions

- (không còn câu hỏi mở)

## Changelog

- 2026-10-19: chuyển sang dữ liệu thật từ backend (phân trang thật, số đếm do backend đếm, bỏ tính năng giả).
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
- 2026-11-13 · admin-details-and-image-improvements · Hệ thống quản trị Back-Office (admin-fe) hiện nay chủ yếu cung cấp các bảng danh sách tổng quan dạng table và modal C... · review: code, test, security, performance · chi tiết: .history/2026-11-13-admin-details-and-image-improvements
