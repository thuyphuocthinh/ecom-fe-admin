# Idea: Admin Dashboard & Operations Analytics

> **Depends-on**: `01-admin-setup-and-testing`, `02-admin-shell-and-navigation`
> **Affects**:

## Problem

Quản trị viên cần một bức tranh tổng thể tức thì về sức khỏe kinh doanh và các hành động cần can thiệp khẩn cấp ngay khi đăng nhập:
- Doanh thu và tăng trưởng so với kỳ trước.
- Đơn hàng mới và tỷ trọng theo trạng thái vận hành.
- Cảnh báo tồn kho thấp và danh sách việc cần giải quyết trong ngày.

## Rough Scope

1. **Bộ lọc khoảng thời gian (Date Range):**
   - Chuyển đổi nhanh 7 ngày / 14 ngày / 30 ngày.
   - Chú thích so sánh với khoảng thời gian tương đương của kỳ trước.
2. **4 Thẻ chỉ số chính (KPI Metric Cards):**
   - Tổng doanh thu (kèm % tăng/giảm so với kỳ trước).
   - Đơn hàng mới (kèm số đơn cần giao gấp).
   - Sản phẩm đang bán (số lượng sản phẩm & tổng biến thể SKU, số bản nháp DRAFT).
   - Khách hàng (tổng số khách hàng, số tài khoản bị SUSPENDED).
3. **Biểu đồ doanh thu so sánh (Revenue Comparison Chart):**
   - Tích hợp biểu đồ đường (Chart.js hoặc lightweight SVG chart) hiển thị doanh thu theo ngày, kèm đường nét đứt biểu thị kỳ trước.
4. **Sản phẩm bán chạy & Danh sách việc cần làm (To-do List):**
   - Top 5 sản phẩm có doanh số/số lượng bán cao nhất.
   - Thẻ việc cần làm: Đơn hàng cần duyệt, sản phẩm chưa có giá bán, tồn kho chạm ngưỡng đỏ.
5. **Bảng đơn hàng mới nhất (Recent Orders Table):**
   - Bảng xem nhanh các đơn hàng mới phát sinh kèm trạng thái và link mở chi tiết đơn.

## Testing & Quality Strategy

- **Dashboard metrics test (`Dashboard.spec.tsx`):**
  - Verify các thẻ KPI tính toán và render đúng định dạng tiền tệ Việt Nam (`₫`).
  - Test chuyển khoảng thời gian (7 ngày -> 30 ngày) kích hoạt re-fetch dữ liệu.
- **Urgent actions test:**
  - Test click vào đơn hàng trong bảng đơn mới nhất kích hoạt mở Drawer chi tiết đơn.

## Out of Scope

- Báo cáo xuất file Excel / PDF chi tiết nâng cao.
