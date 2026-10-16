# Idea: Admin Products & Variant SKUs Management

> **Depends-on**: `01-admin-setup-and-testing`, `02-admin-shell-and-navigation`
> **Affects**:

## Problem

Quản lý danh mục sản phẩm thương mại điện tử đòi hỏi cấu trúc đa biến thể (SKUs với các kích cỡ, màu sắc, giá và tồn kho riêng).
Admin cần giao diện trực quan để:
- Xem sản phẩm ở mọi trạng thái (Bản nháp `DRAFT`, Đang bán `PUBLISHED`, Đã ẩn `ARCHIVED`).
- Tạo sản phẩm mới kèm biến thể ban đầu với header `Idempotency-Key` an toàn mạng.
- Xuất bản hoặc gỡ bán sản phẩm (có validation chặn xuất bản nếu chưa có SKU hoặc giá).
- Quản lý danh sách biến thể SKU (thêm mới, sửa giá, xóa SKU).

## Rough Scope

1. **Bảng danh sách sản phẩm (Products Data Table):**
   - Bộ lọc Tab: `Tất cả`, `PUBLISHED`, `DRAFT`, `ARCHIVED` kèm số đếm.
   - Ô tìm kiếm tức thì theo tên sản phẩm hoặc mã SKU.
   - Lọc theo danh mục sản phẩm (Category dropdown).
   - Hiển thị: Thumbnail, Tên & mô tả ngắn, Danh mục, Nút xem biến thể, Khoảng giá, Trạng thái (Badge), Menu hành động.
2. **Quy trình Xuất bản (Publish / Unpublish):**
   - Hành động `Publish` gọi `PATCH /admin/catalog/products/:id/publish`.
   - Kiểm tra điều kiện: Nếu sản phẩm không có SKU hoặc giá $\le$ 0 thì báo lỗi, không cho xuất bản.
   - Hành động `Unpublish` gọi `PATCH /admin/catalog/products/:id/unpublish`.
3. **Modal Thêm / Chỉnh sửa Sản phẩm (`productDialog`):**
   - Form thông tin cơ bản: Tên sản phẩm, Danh mục, Link ảnh thumbnail, Mô tả.
   - Nếu tạo mới: Có thêm trường cấu hình SKU ban đầu (Mã SKU, Giá bán, Giá so sánh, Tồn kho ban đầu).
4. **Modal Quản lý Biến thể (`skuDialog`):**
   - Bảng danh sách SKU của sản phẩm: Mã SKU, Giá bán, Giá so sánh, Mã vạch Barcode, Thao tác.
   - Sửa giá nhanh từng SKU (`PATCH /admin/catalog/products/:id/skus/:skuId/price`).
   - Xóa SKU (`DELETE /admin/catalog/products/:id/skus/:skuId`).
   - Form thêm SKU mới (`POST /admin/catalog/products/:id/skus`).

## Testing & Quality Strategy

- **Products list test (`ProductsPage.spec.tsx`):**
  - Verify render danh sách sản phẩm, lọc theo tab DRAFT/PUBLISHED/ARCHIVED.
  - Test tìm kiếm theo từ khóa làm giảm số dòng hiển thị tương ứng.
- **Publish validation test:**
  - Test bấm Publish vào sản phẩm không có SKU hiển thị thông báo lỗi (Toast error).
- **Variant dialog test (`SkuDialog.spec.tsx`):**
  - Test thêm một SKU mới vào sản phẩm và kiểm tra table SKU được cập nhật.
  - Test cập nhật giá SKU và kiểm tra dữ liệu thay đổi.

## Out of Scope

- Tải ảnh trực tiếp lên S3/Cloudinary từ client (hiện tại dùng đường dẫn URL ảnh).
