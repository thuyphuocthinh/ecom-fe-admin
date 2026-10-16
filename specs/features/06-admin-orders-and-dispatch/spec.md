# Spec: Admin Orders Management & Shipping Dispatch

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**:

## Overview

Phân hệ quản trị Đơn hàng & Điều phối Giao vận (`src/features/orders`) cung cấp giao diện quản lý toàn diện quy trình đơn hàng cho quản trị viên (Admin). Hỗ trợ xem danh sách đơn hàng theo các trạng thái (`CONFIRMED`, `SHIPPING`, `DELIVERED`, `CANCELLED`), tìm kiếm nhanh (mã đơn, tên khách, số điện thoại), lọc phương thức thanh toán (`COD`, `BANKING`, `MOMO`), lọc theo mốc thời gian, xem chi tiết đơn qua Off-canvas Drawer kèm timeline quy trình, và thực hiện điều phối giao hàng (chuyển sang SHIPPING) hoặc xác nhận giao xong (chuyển sang DELIVERED) đơn lẻ hoặc hàng loạt.

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem danh sách đơn hàng dạng bảng compact với đầy đủ thông tin: mã đơn (`#shortCode`), ngày đặt, khách hàng (tên + SĐT), phương thức thanh toán, trạng thái (Badge màu) và tổng tiền.
- Là **Quản trị viên**, tôi muốn lọc đơn hàng theo các Tab trạng thái (`Tất cả`, `Chờ giao`, `Đang giao`, `Đã giao`, `Đã hủy`) kèm số lượng đếm thực tế.
- Là **Quản trị viên**, tôi muốn tìm kiếm đơn hàng theo mã đơn, tên người nhận hoặc số điện thoại, đồng thời lọc theo phương thức thanh toán và khoảng thời gian.
- Là **Quản trị viên**, tôi muốn click vào một đơn hàng để mở ngăn kéo chi tiết (OrderDrawer - Off-canvas) từ cạnh phải, xem timeline các bước xử lý đơn, địa chỉ giao hàng và danh sách sản phẩm/SKU trong đơn.
- Là **Quản trị viên**, tôi muốn bấm nút "Giao hàng (Ship)" trên đơn `CONFIRMED` để chuyển trạng thái sang `SHIPPING`.
- Là **Quản trị viên**, tôi muốn bấm nút "Xác nhận đã giao (Deliver)" trên đơn `SHIPPING` để hoàn tất đơn hàng sang `DELIVERED`.
- Là **Quản trị viên**, tôi muốn chọn nhiều đơn hàng để giao hàng hoặc xác nhận đã giao hàng loạt (Bulk dispatch).

## Acceptance Criteria

### AC-1: Bảng dữ liệu Đơn hàng & Status Tabs
Given Quản trị viên truy cập trang `/orders`  
When dữ liệu đơn hàng được tải  
Then hiển thị các tab trạng thái: "Tất cả", "Chờ giao (CONFIRMED)", "Đang giao (SHIPPING)", "Đã giao (DELIVERED)", "Đã hủy (CANCELLED)" kèm số lượng đếm  
And hiển thị bảng dữ liệu với các cột: Checkbox chọn dòng, Mã đơn (`#shortCode`), Ngày đặt, Khách hàng, Thanh toán, Trạng thái (Badge), Tổng tiền (₫) và Nút thao tác nhanh.

### AC-2: Bộ lọc linh hoạt (Tìm kiếm, Phương thức thanh toán, Thời gian)
Given Quản trị viên đang ở bảng danh sách đơn hàng  
When nhập từ khóa vào ô tìm kiếm (mã đơn, tên khách hoặc SĐT)  
Or chọn phương thức thanh toán (Tất cả, COD, BANKING, MOMO)  
Or chọn khoảng thời gian (Mọi thời gian, Hôm nay, 7 ngày qua, 30 ngày qua)  
Then danh sách đơn hàng được lọc chính xác theo thời gian thực và đồng bộ với URL query params.

### AC-3: Ngăn kéo Chi tiết Đơn hàng (OrderDrawer - Off-canvas)
Given Quản trị viên click vào dòng đơn hàng hoặc menu "Xem chi tiết"  
When drawer trượt mượt mà từ cạnh phải màn hình (max-w-[480px])  
Then hiển thị mã đơn, badge trạng thái, nút đóng và Stepper 4 bước quy trình (Đặt hàng $\to$ Xác nhận $\to$ Đang giao $\to$ Đã giao; hoặc banner cảnh báo nếu Đã hủy)  
And hiển thị thông tin khách hàng, số điện thoại, ngày đặt, hình thức thanh toán, địa chỉ nhận hàng  
And hiển thị bảng chi tiết các mặt hàng: Tên, Mã SKU, Đơn giá, Số lượng, Thành tiền và Tổng cộng tiền đơn.

### AC-4: Điều phối Giao vận (Dispatch Actions) & Bulk Dispatch
Given Quản trị viên muốn chuyển trạng thái đơn hàng  
When bấm nút "Giao hàng (Ship)" trên đơn `CONFIRMED`  
Then gọi API `POST /admin/orders/:id/ship` và chuyển trạng thái đơn sang `SHIPPING`  
When bấm nút "Xác nhận đã giao (Deliver)" trên đơn `SHIPPING`  
Then gọi API `POST /admin/orders/:id/deliver` và chuyển trạng thái đơn sang `DELIVERED`  
And bắn thông báo Toast Sonner xác nhận thành công và tự động invalidate cache React Query.  
When chọn nhiều checkbox đơn và bấm nút thao tác hàng loạt, toàn bộ đơn được điều phối đồng thời.

## Technical Constraints

- Tuân thủ nghiêm ngặt [ADR-0001](../../decisions/0001-admin-architecture-and-folder-structure.md): Tổ chức trong `src/features/orders/`.
- Tuân thủ [ADR-0002](../../decisions/0002-server-state-services-and-validation-architecture.md): `order.service.ts` là Pure Service; TanStack Query (`useOrdersQuery`, `useOrderMutations`) quản lý Server State.
- Tuân thủ [ADR-0003](../../decisions/0003-unified-form-ui-primitives.md): 100% form controls & filters dùng `<Input>`, `<Select>`, `<Button>`, `<Badge>`, `<Checkbox>` từ `@/components/ui`.
- Tuân thủ [ADR-0004](../../decisions/0004-mandatory-zod-react-hook-form-integration.md): Không dùng `useState` thủ công cho các form/inputs phức tạp.
- 100% icon qua component `<Icon name="..." />`.
- Đảm bảo thiết kế token, typography và compact density (`h-8`, `text-[13px]`) chuẩn xác theo `ecom-admin.html`.
