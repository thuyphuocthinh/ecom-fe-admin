# Idea: Dual-Mode API Client & Live Server Integration

> **Depends-on**: `01-admin-setup-and-testing`
> **Affects**:

## Problem

Trang Admin cần vừa có thể chạy độc lập hoàn toàn bằng **Dữ liệu mẫu (Mock Mode)** để phát triển UI / kiểm thử trải nghiệm ngay cả khi chưa bật NestJS backend, vừa có thể kết nối mượt mà tới **Live Backend Server** khi triển khai thực tế.
Ngoài ra, các API Admin (`/admin/*`) yêu cầu xác thực JWT Bearer Token có vai trò `ADMIN` và hỗ trợ header `Idempotency-Key` khi tạo sản phẩm hoặc danh mục để ngăn chặn duplicate khi mạng gián đoạn.

## Rough Scope

1. **Dual-Mode API Client Architecture:**
   - Kế thừa cấu trúc từ `packages/api` của `ecom-ui` (`ApiClient`, `ApiError`, `session`).
   - Cung cấp cờ cấu hình `useMock`:
     - Nếu `useMock = true`: Request được định tuyến về Mock Data Adapter (chứa dữ liệu khởi tạo đồng bộ với `ecom-admin.html`), mô phỏng độ trễ mạng và phản hồi thành công/thất bại.
     - Nếu `useMock = false`: Gửi HTTP Request thật tới NestJS backend (`http://localhost:3000` hoặc cấu hình tuỳ chỉnh).
2. **Quản lý Token Admin:**
   - Lưu trữ `adminToken` trong `localStorage` hoặc session.
   - Tự động đính kèm header `Authorization: Bearer <TOKEN>` trên mọi request gửi tới backend.
3. **Idempotency-Key Support:**
   - Hỗ trợ hàm tiện ích `generateIdempotencyKey()` tự động đính kèm header `Idempotency-Key` khi gọi `POST /admin/catalog/products` và `POST /admin/catalog/categories`.
4. **Màn hình Cấu hình & Kiểm tra Kết nối (`/settings/connection`):**
   - Form nhập Base URL backend, JWT Token, Checkbox Dùng dữ liệu mẫu.
   - Nút "Kiểm tra kết nối" gửi ping `GET /health` hoặc `GET /admin/catalog/products` để kiểm tra độ trễ và báo trạng thái Online/Offline trực tiếp trên UI.

## Testing & Quality Strategy

- **Mock Adapter test (`api-client.mock.spec.ts`):**
  - Verify khi bật `useMock = true`, gọi `getProducts()` trả về danh sách mock data mà không phát sinh lỗi fetch.
- **Token interceptor test (`api-client.token.spec.ts`):**
  - Verify khi `useMock = false`, mọi request đều chứa header `Authorization: Bearer test-token`.
- **Health check test:**
  - Mock response 200 OK từ `/health`, verify UI hiển thị trạng thái "Đã kết nối thành công".

## Out of Scope

- Tự động refresh token bằng refresh token trong chế độ Admin (admin token thường có thời hạn dài hoặc được tạo trực tiếp từ login/credentials).
