# Spec: Admin Router Optimization, Code-Splitting & Performance Tuning

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration

## Overview

Phân hệ Tối ưu hóa Router, Code-Splitting và Hiệu năng (`specs/features/10-router-code-splitting-and-performance`) giải quyết triệt để cảnh báo bundle quá lớn (> 600 kB) của Vite, tái cấu trúc hệ thống định tuyến sang Data Router / Modular Routing kèm Route Error Boundary, áp dụng nạp trễ (Lazy Loading với `React.lazy` và `Suspense`), phân tách vendor chunking trong Vite Rollup, và tích hợp cơ chế chống rung phím (Debounce) cho toàn bộ thanh tìm kiếm của các trang danh mục, đơn hàng, khách hàng và tồn kho.

## Feature Type

- [x] Large refactor — + performance review

## User Stories

- As an Admin Developer & User, I want the admin portal to load quickly with code-splitting and responsive search debounce so that navigating large datasets is snappy without white-screen crashes.

## Technical Objectives & Scope

1. **Modular Router & Route Error Boundary**:
   - Tách định tuyến từ `App.tsx` ra module riêng `src/routes/` với danh sách routes có cấu trúc rõ ràng.
   - Bổ sung `RouteErrorBoundary` hiển thị giao diện báo lỗi thân thiện kèm nút "Thử lại", ngăn ngừa toàn ứng dụng bị màn hình trắng (White Screen of Death) khi một trang gặp sự cố render.
2. **Code-Splitting (Lazy Loading) & Loading Fallback**:
   - Chuyển toàn bộ 7 trang (`DashboardPage`, `OrdersPage`, `ProductsPage`, `CategoriesPage`, `UsersPage`, `InventoryPage`, `SettingsPage`) sang `React.lazy()`.
   - Xây dựng component `PageLoader` (Skeleton layout) tương thích 100% với chiều cao, header và nền của `AdminLayout` để người dùng không bị giật layout khi tải trang mới.
3. **Vite Bundle Optimization & Manual Chunks**:
   - Cấu hình `manualChunks` trong `vite.config.ts`:
     - `vendor-react`: `react`, `react-dom`, `react-router`
     - `vendor-query`: `@tanstack/react-query`
     - `vendor-form`: `react-hook-form`, `@hookform/resolvers`, `zod`
     - `vendor-ui`: `sonner`
   - Mục tiêu: Giảm entry bundle chính xuống dưới 100 kB (gzipped), triệt tiêu hoàn toàn cảnh báo `Some chunks are larger than 500 kB` khi build.
4. **Debounced Search Inputs (`useDebounce`)**:
   - Tạo custom hook `useDebounce<T>(value: T, delay: number): T` (250ms).
   - Áp dụng vào các ô tìm kiếm tại `ProductsPage`, `OrdersPage`, `UsersPage`, `InventoryPage` nhằm loại bỏ hiện tượng re-render liên tục trên mỗi lần nhấn phím.
5. **Asset & Image Lazy Loading**:
   - Thêm thuộc tính `loading="lazy"` và `decoding="async"` cho toàn bộ hình ảnh sản phẩm trong bảng.

## Acceptance Criteria

### AC-1: Tách Router Module & Route Error Boundary
Given người dùng truy cập bất kỳ trang nào  
When một component bên trong trang phát sinh lỗi render chưa bắt được  
Then `RouteErrorBoundary` bắt lỗi cục bộ và hiển thị thông báo: *"Đã xảy ra lỗi khi tải trang này"* kèm nút *"Thử lại"*  
And thanh Sidebar và Header vẫn hoạt động bình thường, cho phép người dùng chuyển sang trang khác mà không cần F5 toàn bộ ứng dụng.

### AC-2: Lazy Loading & Page Skeleton Suspense
Given Quản trị viên điều hướng giữa các trang (ví dụ từ Dashboard sang `/inventory`)  
When trang đích đang được nạp động từ server qua dynamic import  
Then hiển thị `PageLoader` skeleton với hiệu ứng pulse mượt mà  
And khi bundle của trang được nạp xong, nội dung trang xuất hiện mượt mà không gây nhảy giật layout.

### AC-3: Tối ưu Bundle Size & Triệt tiêu Cảnh báo Build
Given lập trình viên chạy lệnh `pnpm build`  
Then Vite phân tách thành công các vendor chunk:
- `vendor-react.js`
- `vendor-query.js`
- `vendor-form.js`
- `vendor-ui.js`
- Các chunk riêng lẻ cho từng trang (`DashboardPage`, `OrdersPage`, ...)  
And KHÔNG còn xuất hiện bất kỳ cảnh báo `(!) Some chunks are larger than 500 kB`  
And file entry chính của ứng dụng có kích thước gzipped < 50 kB.

### AC-4: Debounced Search trên các Bảng Dữ liệu
Given Quản trị viên nhập từ khóa tìm kiếm nhanh vào ô tìm kiếm (ví dụ "áo sơ mi")  
When các ký tự được gõ liên tục  
Then bộ lọc chỉ được kích hoạt sau 250ms kể từ lần nhấn phím cuối cùng  
And bảng dữ liệu không bị giật lag hay re-render thừa trong lúc người dùng đang gõ.

### AC-5: Bảo toàn Toàn vẹn Kiểm thử (Zero Regression)
Given toàn bộ test suite đang có 140 unit & integration tests  
When cấu hình lại router, lazy loading và debounce  
Then tất cả 140 bài test tiếp tục vượt qua 100% không có lỗi.

## Technical Constraints

- Cần giữ nguyên tương thích React 19 và Vite manualChunks.
- useDebounce cần đảm bảo cleanup timer tránh memory leak.

## Out of Scope

- Không thay đổi nghiệp vụ kinh doanh hay cấu trúc backend API.

## Open Questions

None.

## Changelog

- 2026-10-16 · baseline · Tối ưu hóa router, lazy loading và manual vendor chunks.
