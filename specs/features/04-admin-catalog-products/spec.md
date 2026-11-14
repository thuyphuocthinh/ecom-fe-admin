# Spec: Admin Products & Variant SKUs Management

> **Decisions**: 0001-admin-architecture-and-folder-structure
> **Contracts**:

## Overview

Phân hệ quản trị Sản phẩm & Biến thể SKU (`src/features/products`) cung cấp giao diện quản lý danh mục hàng hóa thương mại điện tử chuyên sâu cho quản trị viên (Admin). Hỗ trợ xem danh sách sản phẩm phân tầng theo trạng thái (PUBLISHED, DRAFT, ARCHIVED), lọc theo danh mục và từ khóa, thao tác hàng loạt (Bulk actions), tạo/sửa thông tin sản phẩm và quản lý các biến thể SKU (giá bán, giá gốc, mã vạch, tồn kho).

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem danh sách sản phẩm dạng bảng dữ liệu dày đặc (dense table) kèm thông tin ảnh đại diện, giá và danh mục để theo dõi tình hình kinh doanh.
- Là **Quản trị viên**, tôi muốn click vào một sản phẩm để mở ngăn kéo xem Chi tiết Sản phẩm (`ProductDetailDrawer`), xem ảnh lớn, mô tả đầy đủ, danh mục, dải giá và danh sách tất cả biến thể kèm tồn kho thực tế.
- Là **Quản trị viên**, tôi muốn xem trước hình ảnh đại diện (Image Preview) ngay khi nhập hoặc dán đường dẫn ảnh trong form tạo/sửa sản phẩm (`ProductDialog`), kèm biểu tượng thông báo nếu đường dẫn ảnh bị lỗi.
- Là **Quản trị viên**, tôi muốn xem Chi tiết Biến thể SKU kết hợp Tồn kho thực tế (OnHand, Reserved, Available) lấy từ phân hệ kho để nắm bắt trạng thái kinh doanh của từng biến thể.
- Là **Quản trị viên**, tôi muốn lọc sản phẩm theo tab trạng thái (Tất cả, Đang bán, Bản nháp, Lưu trữ), tìm kiếm theo tên/SKU và lọc theo danh mục.
- Là **Quản trị viên**, tôi muốn mở Modal để Thêm/Sửa sản phẩm kèm biến thể đầu tiên.
- Là **Quản trị viên**, tôi muốn mở SkuDialog để quản lý chi tiết các biến thể SKU (thêm biến thể mới, cập nhật giá bán, xóa biến thể).
- Là **Quản trị viên**, tôi muốn tải ảnh trực tiếp từ máy tính lên Cloudinary qua trình upload kéo thả, để không phải sao chép đường dẫn thủ công.
- Là **Quản trị viên**, tôi muốn gán hình ảnh riêng cho từng biến thể SKU (`imageUrl`) để thể hiện đúng màu sắc/mẫu mã của biến thể.
- Là **Quản trị viên**, tôi muốn quản lý thư viện nhiều ảnh chi tiết (`images`) cho sản phẩm để khách hàng có thể xem nhiều góc chụp.
- Là **Quản trị viên**, tôi muốn chọn nhiều sản phẩm để đổi trạng thái hàng loạt (Đăng bán, Gỡ bán, Lưu trữ).

## Acceptance Criteria

### AC-1: Bảng dữ liệu sản phẩm & Phân tab trạng thái
Given Quản trị viên truy cập trang `/products`  
When dữ liệu sản phẩm được tải  
Then hiển thị các tab trạng thái: "Tất cả", "Đang bán (PUBLISHED)", "Bản nháp (DRAFT)", "Lưu trữ (ARCHIVED)" kèm số lượng do backend đếm (`GET /admin/catalog/products/counts`)  
And hiển thị bảng dữ liệu với các cột: Tên sản phẩm (kèm ảnh đại diện & SKU đại diện), Danh mục, Biến thể, Trạng thái (Badge), Khoảng giá bán (₫), Ngày tạo và Cột thao tác  
And không có cột tồn kho: backend không gửi tồn kho kèm sản phẩm, tồn kho xem và chỉnh ở trang Kho hàng.

### AC-2: Tìm kiếm từ khóa và Lọc danh mục
Given Quản trị viên đang ở bảng danh sách sản phẩm  
When nhập từ khóa vào ô tìm kiếm (tên sản phẩm hoặc mã SKU)  
Or chọn một danh mục từ dropdown  
Then danh sách được lọc ở backend (`search`, `categoryId`, `status`) theo thời gian thực.

### AC-3: Thao tác hàng loạt (Bulk Actions)
Given Quản trị viên chọn một hoặc nhiều checkbox sản phẩm trong bảng  
When chọn thao tác "Đăng bán", "Gỡ bán" hoặc "Lưu trữ" từ thanh tác vụ hàng loạt  
Then trạng thái các sản phẩm được cập nhật tương ứng  
And hiển thị thông báo Toast xác nhận kết quả (nếu sản phẩm chưa có biến thể nào có giá thì không cho phép đăng bán).

### AC-4: Modal Thêm / Chỉnh sửa Sản phẩm (ProductDialog)
Given Quản trị viên bấm nút "Thêm sản phẩm" hoặc nút "Sửa" trên từng dòng  
When modal `ProductDialog` mở ra  
Then form cung cấp các trường: Tên sản phẩm, Danh mục, Trình tải ảnh đại diện trực tiếp lên Cloudinary (ImageUpload), Thư viện ảnh chi tiết (Gallery), Mô tả  
And tuyệt đối không bắt người dùng nhập hay dán URL text thủ công  
And khi tạo mới: có thêm trường tạo biến thể SKU đầu tiên (Mã SKU, Giá bán, Giá gốc, Tải ảnh SKU lên Cloudinary, Thuộc tính, Tồn kho ban đầu)  
And giá gốc, nếu nhập, phải lớn hơn giá bán  
And khi bấm "Lưu sản phẩm": dữ liệu được lưu, toast thông báo và danh sách được làm mới  
And nếu có tồn kho ban đầu lớn hơn 0, sau khi sản phẩm được tạo hệ thống đặt tồn kho cho SKU đầu tiên qua `PATCH /admin/inventory/:skuId`; nếu bước này lỗi thì sản phẩm vẫn được tạo và hiện cảnh báo "Hãy đặt ở trang Kho hàng".

### AC-5: Modal Quản lý Biến thể SKU (SkuDialog)
Given Quản trị viên bấm vào cột "N biến thể" hoặc menu "Quản lý biến thể"  
When modal `SkuDialog` mở ra  
Then hiển thị danh sách toàn bộ SKU của sản phẩm (Ảnh đại diện SKU, Mã SKU, Thuộc tính, Giá bán, Giá gốc)  
And cho phép nhập form thêm biến thể mới (Mã SKU, Giá bán, Giá gốc, Mã vạch, Thuộc tính, và Trình tải ảnh biến thể lên Cloudinary)  
And cho phép sửa giá bán và giá gốc ngay trên dòng (ô giá gốc để trống nghĩa là bỏ giảm giá, gửi `null`), thay đổi ảnh biến thể trực tiếp hoặc xóa biến thể, với thông báo Toast cập nhật tức thì  
And khi backend từ chối thêm biến thể hoặc đổi giá thì form giữ nguyên những gì đã nhập, và ô sửa giá không đóng.

### AC-6: Thuộc tính để phân biệt các biến thể
Given một sản phẩm đã có một biến thể
When Quản trị viên thêm biến thể thứ hai
Then form có phần "Thuộc tính" gồm các dòng (tên, giá trị), thêm hoặc xóa từng dòng; gửi lên backend dạng `{ tên: giá trị }`
And dòng bỏ trống hoàn toàn thì bị bỏ qua, dòng chỉ có tên hoặc chỉ có giá trị bị báo lỗi tại dòng đó, hai dòng cùng tên (không phân biệt hoa thường) bị báo lỗi tại dòng sau
And nếu hai biến thể của một sản phẩm có cùng thuộc tính, backend từ chối với `CAT-002` và FE nói rõ cần đổi thuộc tính (ví dụ màu sắc hoặc kích cỡ)
And sản phẩm chỉ có một biến thể có thể để trống thuộc tính.

### AC-7: Đọc danh sách theo cursor, tải thêm
Given danh sách sản phẩm của Admin dùng phân trang cursor ở backend (không có số trang)
When có trang sau
Then chân bảng hiện "Đang hiển thị N sản phẩm" (kèm "trong tổng số M" khi không có tìm kiếm hay lọc danh mục, vì backend chỉ đếm theo trạng thái) và nút "Tải thêm" nối trang sau vào cuối bảng; mỗi lần đọc 50 sản phẩm
And hết trang thì không còn nút "Tải thêm".

### AC-8: Trình Tải Ảnh Trực Tiếp lên Cloudinary & Live Preview (ImageUpload)
Given Quản trị viên đang mở `ProductDialog` để tạo mới hoặc sửa sản phẩm
When quản trị viên kéo thả file ảnh từ máy hoặc bấm "Chọn ảnh từ máy tính"
Then hệ thống hiển thị hiệu ứng dropzone trực quan và tiến trình tải lên (Upload Progress Spinner)
And gửi file lên backend stream trực tiếp tới Cloudinary
And khi hoàn tất, hiển thị ngay ảnh đại diện sắc nét với hiệu ứng viền bo cong
And cung cấp nút "Thay ảnh khác" và "Xóa ảnh" tiện lợi
When chưa chọn ảnh hoặc xóa ảnh
Then hiển thị khung dropzone với icon đám mây tải lên và thông báo định dạng cho phép (JPG, PNG, WebP tối đa 5MB)
When người dùng chọn file không hợp lệ (sai định dạng hoặc vượt quá 5MB)
Then hệ thống từ chối ngay tại giao diện và hiển thị thông báo lỗi rõ ràng.

### AC-9: Ngăn kéo Chi tiết Sản phẩm (ProductDetailDrawer)
Given Quản trị viên click vào tên sản phẩm trong bảng sản phẩm hoặc chọn "Xem chi tiết"
When ngăn kéo `ProductDetailDrawer` trượt ra từ cạnh phải màn hình (width max-w-[560px])
Then hiển thị đầy đủ thông tin tổng quan của sản phẩm:
- **Header**: Tên sản phẩm, Badge trạng thái (`PUBLISHED` / `DRAFT` / `ARCHIVED`), nút "Sửa" và nút "Đóng"
- **Khối Hình ảnh & Nhận diện**: Ảnh đại diện kích thước lớn sắc nét (kèm fallback nếu thiếu ảnh), Danh mục sản phẩm, Ngày tạo
- **Mô tả chi tiết**: Hiển thị toàn bộ nội dung mô tả sản phẩm
- **Bảng Biến thể SKU kết hợp Tồn kho**:
  - Liệt kê toàn bộ biến thể của sản phẩm: Mã SKU, Thuộc tính biến thể, Giá bán, Giá gốc
  - Tích hợp số lượng tồn kho theo thời gian thực từ phân hệ kho: Tồn kho thực tế (`totalStock`), Đang giữ (`reserved`), Có thể bán (`available`)
  - Cho phép click vào từng SKU để mở nhanh xem chi tiết biến thể.

### AC-10: Chi tiết Biến thể SKU kết hợp Tồn kho (SkuDetailModal / Drawer)
Given Quản trị viên muốn kiểm tra chi tiết một SKU cụ thể
When mở xem chi tiết biến thể SKU từ danh sách
Then hiển thị đầy đủ các thông số:
- Mã SKU (font monospace), Mã vạch (Barcode)
- Bộ thuộc tính biến thể (Màu sắc, Kích cỡ, v.v.)
- Giá bán hiện tại và Giá gốc so sánh (kèm tỷ lệ giảm giá nếu có)
- Khối thống kê tồn kho từ kho hàng: Tồn kho vật lý, Số lượng đang được giữ cho các đơn chưa thanh toán, Số lượng sẵn sàng bán
- Trạng thái cảnh báo tồn kho (`Hết hàng` nếu available = 0, `Sắp hết` nếu available <= 10).

### AC-11: Tải ảnh Trực tiếp lên Cloudinary (Cloudinary Media Upload)
Given Quản trị viên đang ở form tạo/sửa sản phẩm hoặc form quản lý SKU
When kéo thả file ảnh hoặc bấm nút "Chọn ảnh từ máy"
Then hệ thống kiểm tra tính hợp lệ của file (định dạng JPG/PNG/WebP, dung lượng <= 5MB)
And hiển thị trạng thái đang tải lên (Upload Progress Spinner)
And gửi request tới endpoint `POST /api/v1/admin/media/upload` của backend
And backend sử dụng `CloudinaryImageStorage` để lưu trữ ảnh an toàn trên Cloudinary với định dạng tối ưu (`f_auto`, `q_auto`)
And trả về URL bảo mật (`secure_url`) của Cloudinary để tự động điền vào trường ảnh và hiển thị preview tức thì.

### AC-12: Quản lý Hình ảnh Biến thể SKU (imageUrl)
Given Quản trị viên mở modal `SkuDialog` để tạo mới hoặc chỉnh sửa biến thể SKU
When quản trị viên chọn tải ảnh lên Cloudinary hoặc dán URL ảnh cho SKU
Then ảnh của SKU được lưu vào trường `imageUrl` của model `Sku`
And trong bảng danh sách biến thể của `SkuDialog` và `ProductDetailDrawer` hiển thị ô ảnh thu nhỏ `Image` đặc trưng cho từng SKU
And khi click "Xem" mở `SkuDetailModal`, hiển thị hình ảnh đại diện riêng của biến thể đó.

### AC-13: Thư viện Ảnh chi tiết Sản phẩm (Product Gallery - images)
Given Quản trị viên đang ở `ProductDialog`
When quản trị viên muốn thêm các hình ảnh chi tiết khác của sản phẩm
Then form cung cấp khu vực "Thư viện ảnh sản phẩm (Gallery)" hỗ trợ tải lên nhiều ảnh lên Cloudinary
And cho phép xem trước danh sách thumbnail các ảnh phụ, xóa ảnh hoặc chọn 1 ảnh làm ảnh đại diện chính (`thumbnail`)
And trong `ProductDetailDrawer`, thư viện ảnh này được hiển thị dưới dạng carousel/gallery trực quan.

## Technical Constraints

- Cấu trúc thư mục tuân thủ tuyệt đối [ADR-0001](../../decisions/0001-admin-architecture-and-folder-structure.md): nằm trọn trong `src/features/products/`.
- UI Primitives sử dụng `Button`, `Input`, `Badge`, `Image`, `Modal` từ `src/components/ui/` theo đúng chuẩn ADR-0003, không dùng thẻ HTML thuần.
- Mọi icon hiển thị phải dùng `<Icon name="..." />` từ `src/components/common/Icon.tsx`, không dùng icon bên ngoài.
- Dữ liệu và trạng thái quản lý thông qua React Query (`useProductsQuery`, `useProductMutations`, `useUploadMediaMutation`).
- Tích hợp Cloudinary: Backend sử dụng `CloudinaryImageStorage` có sẵn (`core/infrastructure/storage/cloudinary-image-storage.ts`), frontend chỉ tương tác qua endpoint `/admin/media/upload`, không để lộ Cloudinary API Secret ở client.

## Out of Scope

- Chỉnh sửa cắt xén ảnh (Image Cropping UI) nâng cao trực tiếp trên trình duyệt (đã được Cloudinary tự động xử lý auto-crop qua transformation).
- Đồng bộ tồn kho real-time qua WebSocket (sẽ nằm ở Idea 8 - Inventory).

## Open Questions

None.

## Changelog

- 2026-10-16 · 04-admin-catalog-products · Quản lý danh mục sản phẩm thương mại điện tử đòi hỏi cấu trúc đa biến thể (SKUs với các kích cỡ, màu sắc, giá và tồn ... · review: code, test, security, performance · chi tiết: .history/2026-10-16-04-admin-catalog-products
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
- 2026-11-13 · admin-details-and-image-improvements · Hệ thống quản trị Back-Office (admin-fe) hiện nay chủ yếu cung cấp các bảng danh sách tổng quan dạng table và modal C... · review: code, test, security, performance · chi tiết: .history/2026-11-13-admin-details-and-image-improvements
- 2026-11-13 · admin-cloudinary-media-and-sku-images · Hệ thống quản trị Catalog hiện nay đang gặp phải sai lầm nghiêm trọng trong thiết kế trải nghiệm người dùng (UX) và k... · review: code, test, security · chi tiết: .history/2026-11-13-admin-cloudinary-media-and-sku-images
