# Idea: Admin Inventory & Stock Control

> **Depends-on**: `01-admin-setup-and-testing`, `02-admin-shell-and-navigation`
> **Affects**:

## Problem

Hệ thống Ecom có cơ chế giữ chỗ tồn kho (Stock Reservation) tức thời bằng Redis Lua script khi khách đặt hàng:
- Tổng số lượng tồn thực tế (`Total Stock`).
- Số lượng đang bị giữ chỗ bởi các đơn chưa thanh toán (`Reserved Stock` trong Redis).
- Số lượng thực tế có thể tiếp tục bán (`Available = Total - Reserved`).
Quản trị viên cần màn hình kiểm soát số lượng tồn kho theo từng SKU, cảnh báo khi tồn kho chạm ngưỡng đỏ (< 10) hoặc hết hàng (0), và cho phép nhập kho / điều chỉnh số lượng tồn nhanh chóng.

## Rough Scope

1. **4 Thẻ thống kê Tồn kho (Inventory KPI Stats):**
   - Tổng số mã biến thể (Total SKUs).
   - Tổng sản phẩm tồn kho thực tế.
   - Số lượng đang giữ chỗ (Reserved).
   - Số lượng cảnh báo sắp hết hàng / hết hàng.
2. **Bảng Quản lý Tồn kho SKU (Stock Table):**
   - Tab trạng thái: `Tất cả`, `Hết hàng (0)`, `Sắp hết (< 10)`, `Còn hàng`.
   - Tìm kiếm theo Mã SKU hoặc Tên sản phẩm.
   - Các cột dữ liệu: Mã SKU, Tên sản phẩm, Mã vạch Barcode, Tổng tồn (Total), Đang giữ chỗ (Reserved), Sẵn sàng bán (Available - có màu cảnh báo đỏ/xanh).
3. **Modal Điều chỉnh Tồn kho Nhanh:**
   - Cho phép Admin nhập số lượng tồn mới cho SKU.
   - Cập nhật số lượng và tính toán lại cột Available ngay lập tức.
4. **Nút Làm mới Dữ liệu Tồn kho:**
   - Nút Refresh đồng bộ trạng thái kho với Redis Reservation Store.

## Testing & Quality Strategy

- **Inventory list test (`InventoryPage.spec.tsx`):**
  - Verify công thức tính toán `Available = Total - Reserved` hiển thị chính xác trên từng dòng.
  - Test lọc tab "Hết hàng" chỉ hiện các SKU có Total = 0.
  - Test lọc tab "Sắp hết" chỉ hiện các SKU có Total < 10.
- **Stock adjustment test:**
  - Test mở modal điều chỉnh tồn -> nhập số lượng mới -> lưu -> UI cập nhật đúng giá trị mới.

## Out of Scope

- Quản lý nhà cung cấp (Suppliers), phiếu nhập/xuất kho phức tạp nhiều kho hàng vật lý (hiện tại là mô hình đơn kho tập trung).
