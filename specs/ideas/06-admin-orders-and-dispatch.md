# Idea: Admin Orders Management & Shipping Dispatch

> **Depends-on**: `01-admin-setup-and-testing`, `02-admin-shell-and-navigation`
> **Affects**:

## Problem

Khách hàng sau khi đặt đơn cần được xử lý và giao vận:
- Trạng thái đơn chuyển từ `CONFIRMED` $\to$ `SHIPPING` $\to$ `DELIVERED`.
- Quản trị viên cần lọc nhanh theo trạng thái, tìm theo mã đơn/SĐT/tên khách, lọc theo hình thức thanh toán (`COD`, `BANKING`, `MOMO`).
- Cần xem chi tiết dòng sản phẩm, tiền hàng, địa chỉ giao hàng và kích hoạt nút `Giao hàng (Ship)` hoặc `Đã giao (Deliver)` tương ứng.

## Rough Scope

1. **Bảng Danh sách Đơn hàng (Orders Table):**
   - Bộ lọc Tab: `Tất cả`, `Chờ giao (CONFIRMED)`, `Đang giao (SHIPPING)`, `Đã giao (DELIVERED)`, `Đã hủy (CANCELLED)` kèm số lượng.
   - Tìm kiếm: Mã đơn, Tên người nhận, Số điện thoại.
   - Bộ lọc phương thức thanh toán (`COD`, `BANKING`, `MOMO`).
   - Bộ lọc thời gian: Hôm nay, 7 ngày qua, 30 ngày qua, Mọi thời gian.
2. **Ngăn kéo Chi tiết Đơn hàng (Order Drawer - Off-canvas):**
   - Trượt mượt mà từ cạnh phải màn hình khi click vào mã đơn.
   - Hiển thị: Thông tin khách hàng, số điện thoại, địa chỉ nhận hàng, phương thức thanh toán.
   - Bảng sản phẩm trong đơn: Ảnh, Tên, Mã SKU, Đơn giá, Số lượng, Thành tiền, Tổng tiền đơn.
   - Timeline quy trình đơn hàng trực quan.
3. **Thao tác Điều phối Giao vận (Dispatch Actions):**
   - Đơn `CONFIRMED`: Nút `Giao hàng (Ship)` -> gọi API `POST /admin/orders/:id/ship`.
   - Đơn `SHIPPING`: Nút `Đã giao (Deliver)` -> gọi API `POST /admin/orders/:id/deliver`.
   - Cập nhật trạng thái tức thời và bắn thông báo Toast thành công.

## Testing & Quality Strategy

- **Orders listing test (`OrdersPage.spec.tsx`):**
  - Verify render danh sách đơn, chuyển tab lọc đúng trạng thái.
  - Test tìm kiếm theo mã đơn ngắn (ví dụ `ORD-9821`).
- **Order drawer test (`OrderDrawer.spec.tsx`):**
  - Test click vào dòng đơn hàng mở drawer và hiển thị đầy đủ địa chỉ, sản phẩm, tổng tiền.
- **Dispatch action test:**
  - Test bấm nút `Ship` trên đơn CONFIRMED gọi API `/admin/orders/:id/ship` và đổi trạng thái sang SHIPPING.
  - Test bấm nút `Deliver` trên đơn SHIPPING gọi API `/admin/orders/:id/deliver` và đổi trạng thái sang DELIVERED.

## Out of Scope

- Tích hợp API đơn vị vận chuyển bên thứ 3 (GHN, GHTK, Viettel Post) — hiện tại admin xác nhận giao hàng thủ công theo thiết kế domain.
