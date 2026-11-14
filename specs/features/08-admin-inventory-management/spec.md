# Spec: Admin Inventory Management & Stock Adjustment

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**:

## Overview

Phân hệ Quản trị Kho hàng & Tồn kho (`src/features/inventory`) cung cấp giao diện kiểm soát tập trung số lượng tồn kho theo từng biến thể sản phẩm (SKU) trong hệ thống e-commerce. Cho phép theo dõi số lượng tồn kho vật lý (`totalStock`), số lượng đang giữ chỗ cho các đơn hàng chưa thanh toán (`reserved`), và số lượng thực tế có thể mở bán (`available = totalStock - reserved`). Hỗ trợ cảnh báo trạng thái tự động (`Hết hàng`, `Sắp hết`), lọc theo tab trạng thái, tìm kiếm theo mã SKU hoặc tên sản phẩm, xuất dữ liệu CSV, và hộp thoại điều chỉnh tồn kho được xác thực nghiêm ngặt bằng Zod schema nhằm ngăn chặn giảm tồn kho thấp hơn số lượng đang giữ chỗ.

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem 4 thẻ thống kê nhanh (KPI cards) ở đầu trang: Tổng số biến thể (SKU), Tổng số lượng tồn kho vật lý, Số biến thể sắp hết hàng (`available <= 10`), và Số biến thể đã hết hàng (`available == 0`).
- Là **Quản trị viên**, tôi muốn lọc danh sách SKU theo các Tab trạng thái (`Tất cả`, `Sắp hết hàng`, `Hết hàng`) kèm số lượng đếm thực tế trên từng tab.
- Là **Quản trị viên**, tôi muốn tìm kiếm nhanh biến thể theo Mã SKU hoặc Tên sản phẩm trong thời gian thực.
- Là **Quản trị viên**, tôi muốn xem bảng danh sách tồn kho rõ ràng với các cột: Mã SKU (font monospace), Ảnh đại diện sản phẩm thu nhỏ, Tên sản phẩm, Tồn kho thực tế, Đang giữ chỗ, Số lượng có thể bán kèm Badge cảnh báo (`Hết hàng` - tone `bad`, `Sắp hết` - tone `warn`).
- Là **Quản trị viên**, tôi muốn bấm nút "Điều chỉnh" trên từng dòng SKU để mở hộp thoại cập nhật tồn kho.
- Là **Quản trị viên**, tôi muốn hệ thống ngăn chặn việc nhập số lượng tồn kho mới nhỏ hơn số lượng đang được giữ chỗ (`reserved`), và hiển thị thông báo lỗi validation tiếng Việt rõ ràng.
- Là **Quản trị viên**, tôi muốn có nút "Xuất CSV" để tải về file `ton-kho.csv` chứa toàn bộ danh sách tồn kho đang lọc nhằm phục vụ kiểm kê ngoài đời thực.

## Acceptance Criteria

### AC-1: Thẻ thống kê KPI Tồn kho (Stats Cards)
Given Quản trị viên truy cập trang `/inventory`  
When dữ liệu tồn kho được tải  
Then hiển thị 4 thẻ KPI trong lưới `grid grid-cols-2 xl:grid-cols-4`:
1. **Biến thể (SKU)**: Tổng số lượng SKU hiện có.
2. **Tổng tồn kho**: Tổng số lượng sản phẩm vật lý (`totalStock`) định dạng theo chuẩn tiếng Việt (`.toLocaleString('vi-VN')`).
3. **Sắp hết hàng**: Số lượng SKU có `available > 0` và `available <= 10`.
4. **Hết hàng**: Số lượng SKU có `available === 0`.

### AC-2: Bộ lọc Tab & Tìm kiếm thời gian thực
Given Quản trị viên đang ở trang quản lý kho hàng  
When chuyển đổi qua lại giữa các tab:
- "Tất cả" (hiển thị toàn bộ biến thể)
- "Sắp hết hàng" (chỉ hiển thị SKU có `available > 0 && available <= 10`, query `?status=LOW`)
- "Hết hàng" (chỉ hiển thị SKU có `available === 0`, query `?status=OUT`)  
And/Or nhập từ khóa vào ô tìm kiếm (tìm theo `skuCode` hoặc `productName`)  
Then bảng dữ liệu lọc lập tức ở backend và đồng bộ trạng thái vào URL query params  
And số trên các tab lấy từ `GET /admin/inventory/stats`.

### AC-3: Bảng dữ liệu Tồn kho & Cảnh báo Badge (Stock Status Badge)
Given danh sách tồn kho được hiển thị  
Then mỗi dòng hiển thị các trường:
- `Mã SKU`: font `font-mono`
- `Sản phẩm`: tên sản phẩm cha
- `Tồn kho`: tổng số lượng trong kho (`totalStock`), căn phải
- `Đang giữ`: số lượng đang giữ chỗ (`reserved`), căn phải, màu chữ muted
- `Có thể bán`: số lượng khả dụng (`available`), căn phải, kèm Badge:
  - Nếu `available === 0`: hiển thị Badge tone `bad` với nhãn "Hết hàng"
  - Nếu `available > 0 && available <= 10`: hiển thị Badge tone `warn` với nhãn "Sắp hết"
  - Nếu `available > 10`: không hiển thị badge cảnh báo
- `Thao tác`: nút "Điều chỉnh" (`variant="secondary"`, `size="sm"`).

### AC-4: Hộp thoại Điều chỉnh Tồn kho & Zod Validation (Adjust Stock Dialog)
Given Quản trị viên bấm nút "Điều chỉnh" trên một dòng SKU  
When hộp thoại điều chỉnh tồn kho mở ra  
Then tiêu đề hiển thị: `Điều chỉnh tồn kho {skuCode}`  
And hiển thị chú thích cảnh báo: `Đang giữ chỗ {reserved} sản phẩm nên tồn kho không thể thấp hơn số này.`  
And trường nhập liệu "Tổng tồn kho" điền sẵn giá trị hiện tại của `totalStock`  
When Quản trị viên nhập giá trị nhỏ hơn `reserved` và bấm "Lưu tồn kho"  
Then form kích hoạt Zod validation và hiển thị lỗi: *"Tổng tồn kho không thể thấp hơn số lượng đang giữ chỗ ({reserved})"*  
And không gửi request lên hệ thống  
When Quản trị viên nhập giá trị hợp lệ ($\ge reserved$) và bấm "Lưu tồn kho"  
Then gọi service cập nhật tồn kho  
And đóng hộp thoại  
And hiển thị toast thông báo: *"Đã cập nhật tồn kho {skuCode} thành {totalStock}"*  
And tự động invalidate cache React Query để cập nhật bảng và 4 thẻ thống kê.

### AC-5: Xuất dữ liệu ra file CSV (Export CSV)
Given Quản trị viên đang ở trang `/inventory`  
When bấm nút "Xuất CSV" trên thanh tiêu đề  
Then hệ thống xuất và tải về file `ton-kho.csv` chứa danh sách đang lọc với các cột:
`['SKU', 'Sản phẩm', 'Tồn kho', 'Đang giữ', 'Có thể bán']`.

### AC-6: Phân trang thật từ backend
Given có nhiều SKU hơn một trang
Then bảng gửi `page` và `limit` cho `GET /admin/inventory`, chân bảng hiện tổng số SKU khớp bộ lọc và nhảy được tới trang bất kỳ; đổi bộ lọc hoặc ô tìm kiếm thì về trang 1.

### AC-7: Hiển thị Thumbnail Nhận diện Sản phẩm trong Bảng Tồn kho
Given danh sách tồn kho được hiển thị trong `InventoryTable`
When dữ liệu biến thể có thông tin ảnh đại diện sản phẩm (`productThumbnail` từ Backend qua Cloudinary)
Then hiển thị một ô vuông ảnh thu nhỏ `w-8 h-8 rounded border` cạnh tên sản phẩm bằng UI Primitive `Image`
And nếu sản phẩm chưa có ảnh hoặc tải ảnh thất bại, hiển thị fallback icon trung tính `<Icon name="inventory" />` mà không làm vỡ cấu trúc bảng.

## Technical Constraints

- **Kiến trúc Feature-Driven (ADR-0001)**: Toàn bộ code đặt trong `src/features/inventory/`:
  - `types/inventory.types.ts`: `InventoryItem`, `InventoryStats`, `InventoryFilterParams`.
  - `schemas/adjust-stock.schema.ts`: Zod schema `adjustStockSchema` xác thực số lượng `totalStock >= reserved`.
  - `services/inventory.service.ts`: Pure API Service đóng gói logic tải tồn kho và điều chỉnh tồn kho.
  - `hooks/useInventoryQuery.ts`: React Query hook quản lý server state, tính toán stats và hỗ trợ lọc.
  - `hooks/useInventoryMutations.ts`: React Query mutation cho cập nhật tồn kho kèm auto-invalidation và toast.
  - `components/InventoryStatsGrid.tsx`: 4 thẻ KPI thống kê.
  - `components/InventoryFilterBar.tsx`: Tabs trạng thái và ô tìm kiếm.
  - `components/InventoryTable.tsx`: Bảng danh sách tồn kho chuẩn thiết kế.
  - `components/StockStatusBadge.tsx`: Single Source of Truth cho badge trạng thái `Hết hàng` và `Sắp hết`.
  - `components/AdjustStockDialog.tsx`: Dialog điều chỉnh tồn kho sử dụng Form UI Primitives + `react-hook-form` + `zodResolver`.
  - `utils/export-csv.ts`: Tiện ích xuất dữ liệu ra file CSV chuẩn UTF-8 BOM tiếng Việt.
  - `index.ts`: Barrel export.
- **Pure Service & React Query (ADR-0002)**: Service không chứa local state, React Query quản lý server cache và invalidation.
- **100% UI Primitives (ADR-0003)**: Dùng `Input`, `Button`, `Badge` từ `@/components/ui`. Không dùng thẻ HTML thô.
- **Zod & React Hook Form (ADR-0004)**: Tích hợp đầy đủ cho `AdjustStockDialog`.
- **Zero-any Enforcement**: Tuyệt đối không dùng `as any` hay `any` trong toàn bộ module và test.
- **100% Design Fidelity**: Chiều cao `h-8`, font `text-[13px]`, token màu CSS (`var(--accent)`, `var(--line)`, `var(--bad)`, `var(--warn)`), số liệu `tabular-nums` bám sát `frontend/ecom-admin.html`.

## Out of Scope

- Nhập kho theo lô và lịch sử thay đổi tồn kho.

## Open Questions

- (không còn câu hỏi mở)

## Changelog

- 2026-10-19: chuyển sang dữ liệu thật từ backend (phân trang thật, số đếm do backend đếm, bỏ tính năng giả).
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
- 2026-11-13 · admin-details-and-image-improvements · Hệ thống quản trị Back-Office (admin-fe) hiện nay chủ yếu cung cấp các bảng danh sách tổng quan dạng table và modal C... · review: code, test, security, performance · chi tiết: .history/2026-11-13-admin-details-and-image-improvements
- 2026-11-13 · admin-cloudinary-media-and-sku-images · Hệ thống quản trị Catalog hiện nay đang gặp phải sai lầm nghiêm trọng trong thiết kế trải nghiệm người dùng (UX) và k... · review: code, test, security · chi tiết: .history/2026-11-13-admin-cloudinary-media-and-sku-images
