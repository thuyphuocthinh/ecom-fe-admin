# Idea: Admin Category Tree Hierarchy & Move Operations

> **Depends-on**: `01-admin-setup-and-testing`, `02-admin-shell-and-navigation`
> **Affects**:

## Problem

Danh mục sản phẩm trong E-commerce có tính phân cấp Cha - Con sâu (Ví dụ: Thời trang nam -> Áo sơ mi -> Áo sơ mi Oxford).
Admin cần:
- Xem cây danh mục rõ ràng với các nút mở rộng/thu gọn.
- Tạo mới danh mục gốc hoặc danh mục con.
- Di chuyển một danh mục sang cha khác (`/move`) mà không làm đứt gãy dữ liệu.
- Xóa danh mục an toàn: ngăn chặn xóa nếu danh mục đang chứa sản phẩm hoặc danh mục con (ràng buộc lỗi `409 Conflict` của backend).

## Rough Scope

1. **Hiển thị Cây Danh mục (Hierarchical Tree View):**
   - Danh sách các danh mục gốc và các danh mục con thụt đầu dòng.
   - Nút "Mở rộng tất cả" và "Thu gọn tất cả".
   - Hiển thị số lượng sản phẩm / danh mục con liên đới.
2. **Modal Thêm / Sửa Danh mục (`categoryDialog`):**
   - Tên danh mục, chọn danh mục cha (hoặc để trống làm Root).
   - Gọi `POST /admin/catalog/categories` kèm Idempotency header.
3. **Modal Di chuyển nhánh danh mục (`moveDialog`):**
   - Chọn danh mục cha mới từ dropdown (tự động loại trừ chính danh mục đó và con của nó).
   - Gọi `PATCH /admin/catalog/categories/:id/move`.
4. **Xóa danh mục an toàn:**
   - Kiểm tra điều kiện: Nếu danh mục có con hoặc có sản phẩm -> cảnh báo lỗi `409 Conflict` và từ chối xóa.
   - Nếu hợp lệ -> hiển thị confirm dialog và gọi `DELETE /admin/catalog/categories/:id`.

## Testing & Quality Strategy

- **Category tree render test (`CategoriesPage.spec.tsx`):**
  - Verify cấu trúc cây render đúng thụt đầu dòng giữa cha và con.
  - Test nút "Thu gọn tất cả" ẩn các nhánh con.
- **Move category test:**
  - Test chọn cha mới và verify API call gửi `newParentId` chính xác.
- **Delete constraint test:**
  - Mock trường hợp danh mục có sản phẩm, verify nút xóa hiển thị dialog cảnh báo từ chối.

## Out of Scope

- Kéo thả cây danh mục bằng chuột (Drag & Drop) — sử dụng modal chọn cha mới để đảm bảo tính ổn định và accessibility.
