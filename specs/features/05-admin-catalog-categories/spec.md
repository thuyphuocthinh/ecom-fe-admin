# Spec: Admin Category Tree Hierarchy & Move Operations

> **Decisions**: 0001-admin-architecture-and-folder-structure
> **Contracts**:

## Overview

Phân hệ quản trị Danh mục sản phẩm (`src/features/categories`) cung cấp giao diện cây danh mục đa cấp (hierarchical tree view) cho quản trị viên, bám sát thiết kế và hành vi của `frontend/ecom-admin.html`.
Hệ thống cho phép hiển thị các tầng danh mục cha - con trực quan với khả năng mở rộng/thu gọn từng nhánh hoặc toàn bộ cây, thống kê số lượng sản phẩm liên đới, thêm mới danh mục gốc hoặc danh mục con, đổi tên, di chuyển nhánh danh mục (với thuật toán ngăn chặn vòng lặp cha - con đệ quy), và xóa danh mục an toàn (ngăn chặn xóa khi danh mục đang có sản phẩm hoặc danh mục con).

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn xem toàn bộ cây danh mục sản phẩm được thụt lề theo cấp bậc cha - con kèm số lượng sản phẩm/danh mục con để nắm bắt cấu trúc ngành hàng.
- Là **Quản trị viên**, tôi muốn có nút "Mở rộng tất cả" và "Thu gọn tất cả" cũng như click đóng/mở từng nhánh để tiện thao tác khi cây danh mục lớn.
- Là **Quản trị viên**, tôi muốn tạo mới danh mục gốc hoặc danh mục con thông qua modal để mở rộng ngành hàng.
- Là **Quản trị viên**, tôi muốn đổi tên danh mục nhanh chóng.
- Là **Quản trị viên**, tôi muốn di chuyển một danh mục (và toàn bộ cây con của nó) sang danh mục cha mới, trong đó dropdown chọn cha mới phải loại trừ chính danh mục đó và tất cả hậu duệ của nó nhằm tránh tạo vòng lặp vô tận (cyclic tree graph).
- Là **Quản trị viên**, tôi muốn hệ thống bảo vệ an toàn khi xóa danh mục: từ chối xóa và hiển thị cảnh báo nếu danh mục còn sản phẩm hoặc danh mục con; chỉ cho phép xóa khi danh mục trống rỗng sau khi đã xác nhận.

## Acceptance Criteria

### AC-1: Cây danh mục phân cấp & Thống kê
Given Quản trị viên truy cập trang `/categories`  
When dữ liệu danh mục và sản phẩm được tải  
Then hiển thị số lượng tổng danh mục ở thanh tiêu đề (ví dụ: "14 danh mục")  
And hiển thị nút "Mở rộng tất cả" và "Thu gọn tất cả"  
And các danh mục con được thụt lề chính xác theo độ sâu `depth` (`padding-left: 12 + depth * 22px`)  
And hiển thị đúng icon tương ứng: thư mục mở khi nhánh con đang mở, thư mục đóng khi nhánh con đang đóng, hoặc tag đối với danh mục lá không có con  
And hiển thị số liệu thống kê: nếu có con hiển thị `"{totalProducts} sản phẩm · {childCount} danh mục con"`, nếu là danh mục lá hiển thị `"{directProducts} sản phẩm"`.

### AC-2: Mở rộng / Thu gọn nhánh (Collapsible Tree Nodes)
Given Quản trị viên đang xem cây danh mục  
When bấm vào nút mũi tên chevron của một danh mục cha  
Then nhánh con của danh mục đó được đóng lại hoặc mở ra, icon chevron xoay tương ứng  
When bấm "Thu gọn tất cả"  
Then toàn bộ các danh mục cha đóng lại, chỉ hiển thị danh mục gốc (root categories)  
When bấm "Mở rộng tất cả"  
Then toàn bộ cây danh mục mở bung ra tất cả các cấp.

### AC-3: Thêm mới & Đổi tên danh mục (CategoryDialog)
Given Quản trị viên bấm nút "Thêm danh mục" (trên đầu trang), "Thêm danh mục con" (trong menu dòng) hoặc "Đổi tên"  
When modal `CategoryDialog` mở ra  
Then tiêu đề modal tương ứng: "Thêm danh mục", "Thêm danh mục con" hoặc "Đổi tên danh mục"  
And khi đổi tên: ẩn trường chọn danh mục cha (chỉ đổi tên)  
And khi thêm con: danh mục cha được chọn sẵn theo dòng hiện tại  
And khi thêm mới: dropdown cho phép chọn danh mục cha hoặc "Không có (danh mục gốc)"  
And khi submit thành công: danh mục mới được cập nhật, hiển thị Toast thông báo và cây danh mục làm mới.

### AC-4: Di chuyển danh mục an toàn (MoveCategoryDialog)
Given Quản trị viên chọn thao tác "Di chuyển" trên một danh mục  
When modal `MoveCategoryDialog` mở ra  
Then dropdown "Danh mục cha mới" tự động loại bỏ chính danh mục đó và tất cả các danh mục con cháu (descendants) của nó để tránh vòng lặp  
And hiển thị dòng ghi chú: "Các danh mục con đi theo danh mục này."  
And khi chọn cha mới và bấm "Di chuyển": quan hệ cha - con được cập nhật, toast thông báo thành công và cấu trúc cây phản ánh vị trí mới.

### AC-5: Xóa danh mục an toàn (Delete Safety Constraint)
Given Quản trị viên chọn thao tác "Xóa" trên một danh mục  
When danh mục đó đang chứa sản phẩm hoặc có danh mục con  
Then hệ thống chặn lại, hiển thị toast cảnh báo lỗi: `"Không thể xóa “{name}” vì còn {X sản phẩm / Y danh mục con}. Hãy chuyển chúng đi trước."` và không cho phép xóa  
When danh mục hoàn toàn trống (không có sản phẩm và không có con)  
Then hiển thị hộp thoại xác nhận cảnh báo nguy hiểm; khi xác nhận, danh mục bị xóa khỏi hệ thống và thông báo thành công.

## Technical Constraints

- **Kiến trúc Feature-Driven ([ADR-0001](../../decisions/0001-admin-architecture-and-folder-structure.md))**:
  - Toàn bộ tính năng đặt tại `src/features/categories/` (`components/`, `hooks/`, `services/`, `types/`, `index.ts`).
  - Trang tích hợp đặt tại `src/pages/CategoriesPage.tsx`, kết nối với route `/categories` trong `src/App.tsx`.
- **Zero `lucide-react`**: Tuyệt đối không import thư viện bên ngoài; bổ sung các icon cần thiết (`folder`, `folder-open`, `tag`) vào `src/assets/icons/` và render qua `<Icon name="..." />`.
- **UI Design Tokens**: Kế thừa chuẩn `ecom-admin.html` với density cao, màu sắc qua CSS variables, nút nhỏ gọn `h-7`, `h-8`.
- **State & Data Management**:
  - Sử dụng `@tanstack/react-query` cho các query và mutations (`useCategoriesQuery`, `useCategoryMutations`).
  - Dữ liệu sản phẩm dùng để tính số lượng liên đới được lấy từ `productService` để đảm bảo tính nhất quán trên toàn admin.
- **Giải thuật đệ quy cây**:
  - `descendantIds(id)`: Lấy toàn bộ danh sách id con cháu đệ quy.
  - `directCount(id)` & `totalCount(id)`: Tính số sản phẩm trực tiếp và sản phẩm trong toàn bộ cây con.

## Out of Scope

- Kéo thả cây danh mục bằng chuột (Drag & Drop) — sử dụng modal chọn cha mới để đảm bảo tính ổn định và accessibility theo đúng bản mẫu gốc.
- Quản lý metadata SEO nâng cao cho danh mục (sẽ được bổ sung ở các phase mở rộng sau).

## Open Questions

None.

## Changelog

- 2026-10-16 · 05-admin-catalog-categories · Danh mục sản phẩm trong E-commerce có tính phân cấp Cha - Con sâu (Ví dụ: Thời trang nam -> Áo sơ mi -> Áo sơ mi Oxfo... · review: code, test, security, performance · chi tiết: .history/2026-10-16-05-admin-catalog-categories

