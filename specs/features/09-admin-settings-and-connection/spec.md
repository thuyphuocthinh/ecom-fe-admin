# Spec: Admin Settings & Connection Management

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Contracts**:

## Overview

Phân hệ Cài đặt (`src/features/settings`) chỉ còn cá nhân hóa trải nghiệm hiển thị trên máy này: Theme sáng/tối/theo máy, mật độ bảng thoải mái/gọn và thu gọn thanh bên. Địa chỉ backend cố định (`/api/v1`, qua proxy của Vite hoặc gateway) và đăng nhập đến từ trang đăng nhập, nên không còn cấu hình kết nối, dữ liệu mẫu hay ô dán token: thẻ "Kết nối máy chủ" trước đây là giả (không chọn được dữ liệu mẫu vì không có lớp mẫu nào, địa chỉ được lưu nhưng API client không đọc, ô token ghi đè phiên bằng một refresh token rỗng, nhãn "Trực tuyến" gắn cứng).

## Feature Type

- [x] Feature with API / business logic — + test review

## User Stories

- Là **Quản trị viên**, tôi muốn chuyển đổi giao diện hệ thống giữa 3 chế độ: `Sáng (Light)`, `Tối (Dark)`, và `Theo máy (System)`.
- Là **Quản trị viên**, tôi muốn điều chỉnh mật độ hiển thị bảng biểu giữa `Thoải mái (Comfortable)` và `Gọn (Compact)` để tối ưu hóa không gian hiển thị danh sách dài.
- Là **Quản trị viên**, tôi muốn bật/tắt tùy chọn thu gọn thanh bên (Sidebar collapse) với phím tắt gợi ý `[`.
- Là **Quản trị viên**, tôi muốn không còn token cũ nằm trong trình duyệt do trang cài đặt trước đây lưu.

## Acceptance Criteria

### AC-1: Bố cục Trang Cài đặt
Given Quản trị viên truy cập trang `/settings`
Then hiển thị thanh breadcrumb: `Hệ thống / Cài đặt`
And tiêu đề trang: `Cài đặt`
And mô tả: `Cách trang quản trị hiển thị trên máy này.`
And hiển thị thẳng thẻ "Hiển thị", không có thanh tab; một liên kết cũ `?tab=connection` hay `?tab=display` vẫn mở đúng trang này.

### AC-2: Không còn cấu hình kết nối, và dọn token cũ
Given trang Cài đặt
Then không có checkbox "Dùng dữ liệu mẫu", ô "Địa chỉ máy chủ", ô "Mã truy cập quản trị (JWT)" hay nút "Kiểm tra kết nối"
When ứng dụng khởi động (`main.tsx`)
Then `forgetLegacyConnectionSettings()` xóa khóa `localStorage` `ecom_admin_api_config` mà trang cũ đã lưu (có thể chứa token dạng chữ thường), và không đụng tới các cài đặt hiển thị
And nếu trình duyệt chặn `localStorage` thì không báo lỗi.

### AC-3: Cấu hình Hiển thị (Display Preferences)
Given Quản trị viên ở trang Cài đặt  
Then hiển thị card gồm 3 phần:
1. **Giao diện (Theme)**: Segmented control với 3 nút `Sáng`, `Tối`, `Theo máy`. Khi bấm chọn, cập nhật class `dark` trên `<html>` và lưu vào `AdminUIContext` + `localStorage`.
2. **Mật độ bảng (Density)**: Segmented control với 2 nút `Thoải mái` và `Gọn` kèm ghi chú *"Chế độ gọn cho phép xem nhiều dòng hơn trên một màn hình."*. Khi chọn, cập nhật biến CSS `--row-y` (`6px` cho compact, `10px` cho comfortable).
3. **Thu gọn thanh bên (Sidebar Collapse)**: Checkbox kèm ghi chú *"Chỉ hiện biểu tượng, dành thêm chỗ cho nội dung. Phím tắt: ["*. Khi thay đổi, đồng bộ ngay với trạng thái sidebar và phím tắt `[`.

## Technical Constraints

- **Kiến trúc Feature-Driven (ADR-0001)**: Toàn bộ code đặt trong `src/features/settings/`:
  - `services/legacy-connection-settings.ts`: `forgetLegacyConnectionSettings`.
  - `components/DisplaySettingsCard.tsx`: Tích hợp trực tiếp với `useAdminUI()` context.
  - `index.ts`: Barrel export.
- **100% UI Primitives (ADR-0003)**: Dùng `Checkbox`, `Button` từ `@/components/ui`. Không dùng thẻ HTML thô.
- **Zero-any Enforcement**: Tuyệt đối không dùng `as any` hay `any`.
- **100% Design Fidelity**: Bám sát 100% markup và style trong `frontend/ecom-admin.html` (chiều cao `h-8`, font `text-[13px]`, token màu CSS `var(--accent)`, `var(--line)`).

## Out of Scope

- Cấu hình kết nối máy chủ và dữ liệu mẫu: địa chỉ API cố định, đăng nhập lấy từ phiên đăng nhập.

## Open Questions

- (không còn câu hỏi mở)

## Changelog

- 2026-10-19: chuyển sang dữ liệu thật từ backend (phân trang thật, số đếm do backend đếm, bỏ tính năng giả).
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
