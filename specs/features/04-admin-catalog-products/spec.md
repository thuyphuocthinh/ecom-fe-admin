# Spec: Admin Products & Variant SKUs Management

> **Decisions**: 0001-admin-architecture-and-folder-structure
> **Contracts**:

## Overview

Phân hệ quản trị Sản phẩm & Biến thể SKU (`src/features/products`) cung cấp giao diện quản lý danh mục hàng hóa thương mại điện tử chuyên sâu cho quản trị viên (Admin). Hỗ trợ xem danh sách sản phẩm phân tầng theo trạng thái (PUBLISHED, DRAFT, ARCHIVED), lọc theo danh mục và từ khóa, thao tác hàng loạt (Bulk actions), tạo/sửa thông tin sản phẩm và quản lý các biến thể SKU (giá bán, giá gốc, mã vạch, tồn kho).

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem danh sách sản phẩm dạng bảng dữ liệu dày đặc (dense table) kèm thông tin giá, tồn kho và danh mục để theo dõi tình hình kinh doanh.
- Là **Quản trị viên**, tôi muốn lọc sản phẩm theo tab trạng thái (Tất cả, Đang bán, Bản nháp, Lưu trữ), tìm kiếm theo tên/SKU và lọc theo danh mục.
- Là **Quản trị viên**, tôi muốn mở Modal để Thêm/Sửa sản phẩm kèm biến thể đầu tiên.
- Là **Quản trị viên**, tôi muốn mở SkuDialog để quản lý chi tiết các biến thể SKU (thêm biến thể mới, cập nhật giá bán, xóa biến thể).
- Là **Quản trị viên**, tôi muốn chọn nhiều sản phẩm để đổi trạng thái hàng loạt (Đăng bán, Gỡ bán, Lưu trữ).

## Acceptance Criteria

### AC-1: Bảng dữ liệu sản phẩm & Phân tab trạng thái
Given Quản trị viên truy cập trang `/products`  
When dữ liệu sản phẩm được tải  
Then hiển thị các tab trạng thái: "Tất cả", "Đang bán (PUBLISHED)", "Bản nháp (DRAFT)", "Lưu trữ (ARCHIVED)" kèm số lượng đếm  
And hiển thị bảng dữ liệu với các cột: Tên sản phẩm (kèm ảnh đại diện & SKU đại diện), Trạng thái (Badge), Tồn kho khả dụng, Danh mục, Biến thể, Khoảng giá bán (₫), Ngày tạo và Cột thao tác.

### AC-2: Tìm kiếm từ khóa và Lọc danh mục
Given Quản trị viên đang ở bảng danh sách sản phẩm  
When nhập từ khóa vào ô tìm kiếm (tên sản phẩm hoặc mã SKU)  
Or chọn một danh mục từ dropdown  
Then danh sách sản phẩm được lọc chính xác theo thời gian thực (client-side filtering / query params).

### AC-3: Thao tác hàng loạt (Bulk Actions)
Given Quản trị viên chọn một hoặc nhiều checkbox sản phẩm trong bảng  
When chọn thao tác "Đăng bán", "Gỡ bán" hoặc "Lưu trữ" từ thanh tác vụ hàng loạt  
Then trạng thái các sản phẩm được cập nhật tương ứng  
And hiển thị thông báo Toast xác nhận kết quả (nếu sản phẩm chưa có biến thể nào có giá thì không cho phép đăng bán).

### AC-4: Modal Thêm / Chỉnh sửa Sản phẩm (ProductDialog)
Given Quản trị viên bấm nút "Thêm sản phẩm" hoặc nút "Sửa" trên từng dòng  
When modal `ProductDialog` mở ra  
Then form cho phép nhập: Tên sản phẩm, Danh mục, Ảnh đại diện URL, Mô tả  
And khi tạo mới: có thêm trường tạo biến thể SKU đầu tiên (Mã SKU, Giá bán, Giá gốc, Tồn kho)  
And khi bấm "Lưu sản phẩm": dữ liệu được lưu, toast thông báo và danh sách được làm mới.

### AC-5: Modal Quản lý Biến thể SKU (SkuDialog)
Given Quản trị viên bấm vào cột "N biến thể" hoặc menu "Quản lý biến thể"  
When modal `SkuDialog` mở ra  
Then hiển thị danh sách toàn bộ SKU của sản phẩm (Mã SKU, Giá bán, Giá gốc, Mã vạch)  
And cho phép nhập form thêm biến thể mới (Mã SKU, Giá bán, Mã vạch)  
And cho phép sửa giá bán hoặc xóa biến thể với thông báo Toast cập nhật tức thì.

## Technical Constraints

- Cấu trúc thư mục tuân thủ tuyệt đối [ADR-0001](../../decisions/0001-admin-architecture-and-folder-structure.md): nằm trọn trong `src/features/products/`.
- UI Primitives sử dụng `Button`, `Input`, `Badge` từ `src/components/ui/` theo đúng chuẩn `ecom-admin.html`.
- Mọi icon hiển thị phải dùng `<Icon name="..." />` từ `src/components/common/Icon.tsx`, không dùng icon bên ngoài.
- Dữ liệu và trạng thái quản lý thông qua React Query (`useProductsQuery`, `useProductMutations`).
- Phải có mock service đầy đủ dữ liệu phong phú (ít nhất 8-10 sản phẩm đa dạng ngành hàng, biến thể áo, quần, váy, giày, phụ kiện).

## Out of Scope

- Tải ảnh trực tiếp lên server Cloudinary/S3 (hiện tại hỗ trợ nhập link URL ảnh).
- Đồng bộ tồn kho real-time qua WebSocket (sẽ nằm ở Idea 8 - Inventory).

## Open Questions

None.

## Changelog

- 2026-10-16 · 04-admin-catalog-products · Quản lý danh mục sản phẩm thương mại điện tử đòi hỏi cấu trúc đa biến thể (SKUs với các kích cỡ, màu sắc, giá và tồn ... · review: code, test, security, performance · chi tiết: .history/2026-10-16-04-admin-catalog-products
