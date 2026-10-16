# Spec: Admin Settings & Connection Management

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**: `GET /health` (Ping backend health check)

## Overview

Phân hệ Cài đặt hệ thống & Kết nối API (`src/features/settings`) cung cấp giao diện tập trung để quản trị viên cấu hình kết nối tới máy chủ backend NestJS (chế độ dữ liệu mẫu / backend thật, Base URL, Admin JWT Token), kiểm tra tình trạng kết nối mạng (Health check), và cá nhân hóa trải nghiệm hiển thị (Theme sáng/tối/theo máy, Mật độ bảng biểu thoải mái/gọn, và Thu gọn thanh bên sidebar).

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn chọn giữa việc sử dụng "Dữ liệu mẫu (Mock data)" khi chạy độc lập hoặc kết nối trực tiếp với backend qua "Địa chỉ máy chủ (Base URL)" và "Mã truy cập quản trị (JWT Token)".
- Là **Quản trị viên**, tôi muốn có nút "Kiểm tra kết nối" để ping kiểm tra backend trước khi lưu, nhằm biết máy chủ có đang hoạt động và cho phép CORS hay không.
- Là **Quản trị viên**, tôi muốn lưu cấu hình kết nối vào `localStorage` và tự động đồng bộ JWT token vào `Session` của API client.
- Là **Quản trị viên**, tôi muốn chuyển đổi giao diện hệ thống giữa 3 chế độ: `Sáng (Light)`, `Tối (Dark)`, và `Theo máy (System)`.
- Là **Quản trị viên**, tôi muốn điều chỉnh mật độ hiển thị bảng biểu giữa `Thoải mái (Comfortable)` và `Gọn (Compact)` để tối ưu hóa không gian hiển thị danh sách dài.
- Là **Quản trị viên**, tôi muốn bật/tắt tùy chọn thu gọn thanh bên (Sidebar collapse) với phím tắt gợi ý `[`.
- Là **Quản trị viên**, tôi muốn chuyển đổi giữa hai tab "Kết nối máy chủ" và "Hiển thị" thông qua URL query param `?tab=connection` và `?tab=display`.

## Acceptance Criteria

### AC-1: Tab Điều hướng & Bố cục Trang Cài đặt
Given Quản trị viên truy cập trang `/settings`  
Then hiển thị thanh breadcrumb: `Hệ thống / Cài đặt`  
And tiêu đề trang: `Cài đặt`  
And mô tả: `Kết nối máy chủ và cách hiển thị.`  
And thanh Tab gồm 2 mục: "Kết nối máy chủ" (`tab=connection`) và "Hiển thị" (`tab=display`)  
When Quản trị viên bấm chuyển tab  
Then cập nhật URL query param tương ứng và hiển thị đúng khối cấu hình.

### AC-2: Cấu hình Kết nối Máy chủ (API Connection Form)
Given Quản trị viên ở tab "Kết nối máy chủ"  
Then hiển thị card với các trường:
1. Checkbox "Dùng dữ liệu mẫu" (`useMock`): Đi kèm ghi chú *"Không cần bật backend. Thay đổi chỉ lưu trong trang này."*
2. Input "Địa chỉ máy chủ" (`baseUrl`): font monospace, placeholder `http://localhost:3000`.
3. Textarea "Mã truy cập quản trị (JWT)" (`token`): font monospace, 3 dòng, placeholder hướng dẫn dán token.
4. Trạng thái hiện tại: Hiển thị *"Đang dùng dữ liệu mẫu."* hoặc *"Đang trỏ tới {baseUrl}."*  
When Quản trị viên nhập thông tin và bấm "Lưu thay đổi"  
Then form xác thực bằng Zod schema: `baseUrl` phải là URL hợp lệ (nếu không dùng mock)  
And lưu cấu hình vào `localStorage`  
And cập nhật Access Token vào hệ thống `session`  
And hiển thị Sonner toast thành công: *"Đã lưu cài đặt kết nối"*.

### AC-3: Kiểm tra Kết nối Backend (Health Check Test)
Given Quản trị viên đã nhập `baseUrl` trên form  
When bấm nút "Kiểm tra kết nối"  
Then hệ thống gửi HTTP GET request tới `{baseUrl}/health` (hoặc timeout 5s)  
And hiển thị trạng thái kiểm tra:
- Nếu thành công (status `200` - `ok`): Hiển thị Toast thông báo: *"Kết nối được tới {baseUrl}"*
- Nếu thất bại (lỗi mạng hoặc status khác 200): Hiển thị Toast lỗi: *"Không kết nối được tới {baseUrl}. Kiểm tra backend đã chạy và cho phép CORS chưa."*  
And nếu chưa nhập `baseUrl`: Hiển thị Toast cảnh báo: *"Nhập địa chỉ máy chủ trước khi kiểm tra."*

### AC-4: Cấu hình Hiển thị (Display Preferences)
Given Quản trị viên ở tab "Hiển thị"  
Then hiển thị card gồm 3 phần:
1. **Giao diện (Theme)**: Segmented control với 3 nút `Sáng`, `Tối`, `Theo máy`. Khi bấm chọn, cập nhật class `dark` trên `<html>` và lưu vào `AdminUIContext` + `localStorage`.
2. **Mật độ bảng (Density)**: Segmented control với 2 nút `Thoải mái` và `Gọn` kèm ghi chú *"Chế độ gọn cho phép xem nhiều dòng hơn trên một màn hình."*. Khi chọn, cập nhật biến CSS `--row-y` (`6px` cho compact, `10px` cho comfortable).
3. **Thu gọn thanh bên (Sidebar Collapse)**: Checkbox kèm ghi chú *"Chỉ hiện biểu tượng, dành thêm chỗ cho nội dung. Phím tắt: ["*. Khi thay đổi, đồng bộ ngay với trạng thái sidebar và phím tắt `[`.

## Technical Constraints & Clean Code Architecture

- **Kiến trúc Feature-Driven (ADR-0001)**: Toàn bộ code đặt trong `src/features/settings/`:
  - `types/settings.types.ts`: `ApiConnectionConfig`, `DisplayConfig`, `SettingsTab`.
  - `schemas/connection.schema.ts`: Zod schema `connectionConfigSchema` xác thực URL.
  - `services/settings.service.ts`: Pure service quản lý cấu hình trong `localStorage` và thực hiện test connection fetch.
  - `components/ConnectionSettingsCard.tsx`: Form UI Primitives + React Hook Form + Zod.
  - `components/DisplaySettingsCard.tsx`: Tích hợp trực tiếp với `useAdminUI()` context.
  - `index.ts`: Barrel export.
- **100% UI Primitives (ADR-0003)**: Dùng `Input`, `Textarea`, `Checkbox`, `Button` từ `@/components/ui`. Không dùng thẻ HTML thô.
- **Zod & React Hook Form (ADR-0004)**: Tích hợp đầy đủ cho `ConnectionSettingsCard`.
- **Zero-any Enforcement**: Tuyệt đối không dùng `as any` hay `any`.
- **100% Design Fidelity**: Bám sát 100% markup và style trong `frontend/ecom-admin.html` (chiều cao `h-8`, font `text-[13px]`, token màu CSS `var(--accent)`, `var(--line)`).
