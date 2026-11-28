# Spec: Admin Backend API Integration (Kết Nối API Quản Trị Toàn Diện)

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Backend Contract**: `specs/features/admin-portal-apis/spec.md`, ADR-0012
> **Status**: DRAFT (Approved for Phased Execution)

---

## Overview

Tài liệu này đặc tả quy trình kết nối toàn diện giao diện Quản trị **Admin Portal** (`frontend/admin`) với hệ thống **Backend API** (`backend/ecom-api`):
* **Hiện trạng**: Toàn bộ UI components (Bảng, Bộ lọc, Modal Form, Thẻ KPI, Drawer, Menu ngữ cảnh) đã hoàn thiện chuẩn mực theo Design System compact enterprise, nhưng tầng service của các module (`vouchers`, `inventory`, `orders`, `users`, `dashboard`) đang sử dụng **mock data trong `localStorage`** hoặc gọi nhầm API của Storefront Customer.
* **Mục tiêu**: Thay thế 100% mock data sang Pure API Services kết nối trực tiếp đến các endpoint `/api/v1/admin/*`, quản lý server state qua TanStack Query v5, chuẩn hóa phân trang Numbered Pagination và thông báo lỗi tiếng Việt dựa trên Domain Error Codes từ backend.
* **Chiến lược Triển khai Tuần tự (Sequential Gate Strategy)**:
  Thực hiện theo mô hình **Module-by-Module**. Mỗi module sau khi kết nối API và cập nhật hook/service bắt buộc phải **chạy pass 100% test suite** của module đó trước khi chuyển sang module kế tiếp:
  $$\text{Module 1: Vouchers} \longrightarrow \text{Module 2: Inventory} \longrightarrow \text{Module 3: Orders} \longrightarrow \text{Module 4: Users} \longrightarrow \text{Module 5: Dashboard}$$

## Feature Type

- [x] Large refactor — + performance review

## User Stories

- As an Admin Manager, I want to manage vouchers, inventory, orders, users and view analytics connected to real backend APIs with reliable server state caching and error handling.

## Technical Constraints

- Cấu hình mạng & Authentication: Vite Proxy forward `/api` sang backend, Bearer token qua `ecom.accessToken`, tự động refresh token.
- Chuẩn phân trang Numbered Pagination và Domain Error Codes tiếng Việt.

---

## Kiến Trúc Kết Nối & Nguyên Tắc Dữ Liệu

### 2.1. Cấu hình Mạng & Authentication
* **Vite Proxy (`vite.config.ts`)**: Mọi request có tiền tố `/api` từ frontend (port 3005) được forward trực tiếp sang backend NestJS (port 4000 hoặc `VITE_API_URL`).
* **Session & Bearer Token**: Instance `api` (`src/libs/api/index.ts`) tự động đính kèm header:
  `Authorization: Bearer <accessToken>` từ storage key `ecom.accessToken`.
* **Refresh Token Handshake**: Khi token hết hạn (`AUTH-002`), `client.ts` tự động gửi request refresh token trước khi replay lại câu gọi ban đầu.

### 2.2. Chuẩn Phân Trang Numbered Pagination
Toàn bộ endpoint danh sách của Admin backend trả về cấu trúc `PagedResult<T>` theo chuẩn `toAdminPage`:
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 128,
    "totalPages": 7,
    "hasMore": true
  }
}
```
Frontend component `<Pagination page={page} limit={limit} total={total} totalPages={totalPages} onPageChange={...} />` kết nối trực tiếp vào `meta`.

### 2.3. Bắt Lỗi Tự Động & Toast Tiếng Việt
Backend ném các Domain Exception kèm `code` chuẩn hóa (`VOU-008`, `INV-011`, `AUTH-022`...). Lớp `error-messages.ts` tại frontend phân giải thành thông điệp tiếng Việt thân thiện, hiển thị qua `ToastHost` (sonner):
| Mã Lỗi Backend | Ý Nghĩa Nghiệp Vụ | Thông Điệp Toast Frontend |
|---|---|---|
| `VOU-001` | Không tìm thấy voucher | *Mã voucher không tồn tại trên hệ thống.* |
| `VOU-008` | Trùng mã voucher | *Mã voucher này đã tồn tại, vui lòng chọn mã khác.* |
| `VOU-009` | Voucher đã có đơn hàng | *Không thể xóa voucher đã phát sinh đơn hàng. Bạn có thể tạm ngưng voucher này.* |
| `INV-010` | SKU không tồn tại | *Biến thể sản phẩm (SKU) không tồn tại.* |
| `INV-011` | Tồn kho nhỏ hơn số giữ chỗ | *Số lượng tồn kho không được nhỏ hơn số lượng khách đang giữ chỗ.* |
| `ORD-002` | Đơn hàng không tồn tại | *Đơn hàng không tồn tại hoặc đã bị xóa.* |
| `ORD-006` | Trạng thái hủy không hợp lệ | *Đơn hàng đang ở trạng thái không thể hủy (đang giao hoặc đã hoàn tất).* |
| `USR-001` | Người dùng không tồn tại | *Người dùng không tồn tại trên hệ thống.* |
| `AUTH-022`| Admin tự hạ quyền của chính mình| *Bạn không thể tự hạ quyền Quản trị viên của chính tài khoản này.* |

---

## 3. Kế Hoạch 5 Giai Đoạn Triển Khai (Phased Implementation)

```mermaid
flowchart TD
    Start([Bắt đầu Ghép API]) --> P1[Phase 1: Vouchers Service & Tests]
    P1 --> G1{Pass 100% Tests Voucher?}
    G1 -- No --> P1
    G1 -- Yes --> P2[Phase 2: Inventory Service & Tests]
    P2 --> G2{Pass 100% Tests Inventory?}
    G2 -- No --> P2
    G2 -- Yes --> P3[Phase 3: Orders Service & Tests]
    P3 --> G3{Pass 100% Tests Orders?}
    G3 -- No --> P3
    G3 -- Yes --> P4[Phase 4: Users Service & Tests]
    P4 --> G4{Pass 100% Tests Users?}
    G4 -- No --> P4
    G4 -- Yes --> P5[Phase 5: Dashboard Analytics & Tests]
    P5 --> G5{Pass 100% Tests Dashboard?}
    G5 -- No --> P5
    G5 -- Yes --> Done([Hoàn thành toàn bộ API Integration])
```

---

### Giai Đoạn 1: Module Voucher Khuyến Mãi (`src/features/vouchers`)

#### 1. Các file cần thay đổi:
* `src/features/vouchers/services/voucher.service.ts`
* `src/features/vouchers/hooks/useVouchersQuery.ts`
* `src/features/vouchers/hooks/useVoucherMutations.ts`
* `src/features/vouchers/services/voucher.service.spec.ts`

#### 2. Chi tiết kết nối API:
* **Loại bỏ**: `STORAGE_KEY_VOUCHERS`, `INITIAL_VOUCHERS`, logic đọc/ghi `localStorage`.
* **API Endpoints**:
  * `GET /admin/vouchers`: Nhận `page`, `limit`, `q`, `status` (`ACTIVE`, `UPCOMING`, `EXPIRED`, `DISABLED`), `type` (`PERCENTAGE`, `FIXED_AMOUNT`, `FREE_SHIPPING`). Trả về `PagedResult<Voucher>`.
  * `GET /admin/vouchers/kpis`: Trả về `activeCount`, `totalUsedCount`, `totalRevenueDriven`, `totalDiscountAmount`.
  * `GET /admin/vouchers/:id`: Chi tiết 1 voucher kèm `usedCount` thực tế từ đơn hàng.
  * `POST /admin/vouchers`: Body `AdminCreateVoucherDto`.
  * `PATCH /admin/vouchers/:id`: Body `AdminUpdateVoucherDto`.
  * `PATCH /admin/vouchers/:id/status`: Body `{ active: boolean }`.
  * `DELETE /admin/vouchers/:id`: Xóa voucher nếu chưa có đơn hàng.
* **Tiêu chí Hoàn thành (Gate 1)**:
  * Chạy `pnpm test src/features/vouchers` đạt **PASS 100%**.
  * Chức năng tạo, sửa, xóa, toggle active, render KPI, pagination hoạt động trơn tru.

---

### Giai Đoạn 2: Module Quản Lý Kho Hàng (`src/features/inventory`)

#### 1. Các file cần thay đổi:
* `src/features/inventory/services/inventory.service.ts`
* `src/features/inventory/hooks/useInventoryQuery.ts`
* `src/features/inventory/hooks/useInventoryMutations.ts`
* `src/features/inventory/services/inventory.service.spec.ts`

#### 2. Chi tiết kết nối API:
* **Loại bỏ**: `INITIAL_INVENTORY_ITEMS` và mảng giả lập.
* **API Endpoints**:
  * `GET /admin/inventory`: Nhận `page`, `limit`, `q` (skuCode/tên SP), `status` (`ALL`, `LOW`, `OUT`). Trả về danh sách SKU kèm `totalStock`, `reserved`, `available = onHand - reserved`, `price`.
  * `GET /admin/inventory/stats`: Thống kê `totalSkus`, `totalStock`, `lowStockCount`, `outOfStockCount`.
  * `PATCH /admin/inventory/:skuId`: Body `{ totalStock: number }`. Tự động cập nhật Postgres và xóa cache Redis Availability. Bắt lỗi `INV-011` nếu `totalStock < reserved`.
  * `GET /admin/inventory/export-csv`: Tải file CSV UTF-8 BOM danh sách tồn kho.
* **Tiêu chí Hoàn thành (Gate 2)**:
  * Chạy `pnpm test src/features/inventory` đạt **PASS 100%**.
  * Dialog điều chỉnh kho báo lỗi đúng khi nhập số lượng nhỏ hơn số lượng giữ chỗ.

---

### Giai Đoạn 3: Module Quản Lý Đơn Hàng (`src/features/orders`)

#### 1. Các file cần thay đổi:
* `src/features/orders/services/order.service.ts`
* `src/features/orders/hooks/useOrdersQuery.ts`
* `src/features/orders/hooks/useOrderMutations.ts`
* `src/features/orders/services/order.service.spec.ts`

#### 2. Chi tiết kết nối API:
* **Chuyển hướng**: Trỏ từ endpoint customer `/orders` sang endpoint admin `/admin/orders` (xem toàn bộ đơn của toàn sàn).
* **API Endpoints**:
  * `GET /admin/orders`: Lọc theo `page`, `limit`, `status`, `paymentMethod`, khoảng ngày `createdFrom`/`createdTo`, tìm kiếm `q` (mã đơn, tên khách hàng, số điện thoại).
  * `GET /admin/orders/counts`: Trả về số lượng đơn theo từng tab (`ALL`, `PENDING`, `CONFIRMED`, `SHIPPING`, `DELIVERED`, `CANCELLED`).
  * `GET /admin/orders/:id`: Chi tiết đơn hàng, danh sách items, thông tin khách hàng, địa chỉ giao hàng đầy đủ.
  * `POST /admin/orders/:id/cancel`: Hủy đơn qua CommandBus kèm lý do (`reason`), kích hoạt bù trừ tồn kho và hoàn voucher. Bắt lỗi `ORD-006` nếu đơn hàng đã giao hoặc không thể hủy.
* **Tiêu chí Hoàn thành (Gate 3)**:
  * Chạy `pnpm test src/features/orders` đạt **PASS 100%**.
  * Các tab đếm số lượng hiển thị đúng số liệu thực tế từ database.

---

### Giai Đoạn 4: Module Quản Lý Người Dùng & Phân Quyền (`src/features/users`)

#### 1. Các file cần thay đổi:
* `src/features/users/services/user.service.ts`
* `src/features/users/hooks/useUsersQuery.ts`
* `src/features/users/hooks/useUserMutations.ts`
* `src/features/users/services/user.service.spec.ts`

#### 2. Chi tiết kết nối API:
* **API Endpoints**:
  * `GET /admin/users`: Nhận `page`, `limit`, `q` (tên, email, SĐT), `role` (`ADMIN`, `CUSTOMER`), `status` (`ACTIVE`, `SUSPENDED`). Trả về danh sách người dùng kèm `orderCount`, `totalSpent`.
  * `GET /admin/users/:id`: Lấy chi tiết thông tin cá nhân, danh sách địa chỉ `addresses`, lịch sử đơn hàng gần nhất `recentOrders`, và các phiên đăng nhập `sessions`.
  * `PATCH /admin/users/:id/role`: Cập nhật vai trò người dùng (`ADMIN` / `CUSTOMER`). Bắt lỗi `AUTH-022` nếu Admin tự hạ quyền của chính mình.
* **Tiêu chí Hoàn thành (Gate 4)**:
  * Chạy `pnpm test src/features/users` đạt **PASS 100%**.
  * Không cho phép tự đổi quyền admin của tài khoản đang đăng nhập.

---

### Giai Đoạn 5: Module Dashboard & Analytics Báo Cáo (`src/features/dashboard`)

#### 1. Các file cần thay đổi:
* `src/features/dashboard/services/dashboard.service.ts`
* `src/features/dashboard/hooks/useDashboardQuery.ts` (nếu cần tách)
* `src/features/dashboard/components/*.spec.tsx`

#### 2. Chi tiết kết nối API:
* **Loại bỏ**: Toàn bộ các hệ số nhân giả lập `multiplier` trong `getDashboardData`.
* **API Endpoints**:
  * `GET /admin/dashboard/kpis`: Nhận query `rangeDays` (7, 14, 30). Trả về tổng doanh thu thực tế, phần trăm tăng trưởng so với kỳ trước, số đơn mới, số khách hàng mới.
  * `GET /admin/dashboard/revenue-chart`: Chuỗi điểm dữ liệu doanh thu theo ngày (`label`, `current`, `previous`) để vẽ biểu đồ so sánh.
  * `GET /admin/dashboard/top-products`: Danh sách sản phẩm bán chạy nhất kèm số lượng đã bán và doanh thu mang lại.
* **Tiêu chí Hoàn thành (Gate 5)**:
  * Chạy `pnpm test src/features/dashboard` đạt **PASS 100%**.
  * Chuyển đổi bộ lọc 7 ngày / 14 ngày / 30 ngày tự động re-fetch và vẽ biểu đồ chính xác.

---

## Acceptance Criteria

### AC-1: Zero Mock Data
- **Given** các file service của admin, **When** tìm `localStorage` hoặc mảng `INITIAL_*`, **Then** không còn kết quả nào và 100% request đi qua `api` client.

### AC-2: Exact Numbered Pagination
- **Given** bảng Vouchers, Inventory, Orders, Users, **When** backend trả `page`, `limit`, `total`, `totalPages`, **Then** bảng dùng đúng các số đó và cho nhảy trang trực tiếp (xem AC-7).

### AC-3: Centralized Error Toast
- **Given** backend trả Domain Exception (`VOU-008`, `INV-011`, `AUTH-022`...), **When** thao tác thất bại, **Then** ToastHost hiện câu tiếng Việt chính xác và không để lộ lỗi kỹ thuật ra UI.

### AC-4: TanStack Query Cache Sync
- **Given** một thao tác thêm/sửa/xóa/đổi trạng thái thành công, **When** mutation kết thúc, **Then** `queryClient.invalidateQueries` được gọi đúng key để bảng tự làm mới.

### AC-5: Zero 'any' & Typecheck Clean
- **Given** code mới, **When** chạy `pnpm typecheck`, **Then** exit 0 và không dùng `any`.

### AC-6: Sequential Testing Gate
- **Given** từng module, **When** chuyển sang module kế tiếp, **Then** unit test của module trước đã pass 100%.

### AC-7: Danh sách phân trang thật
- **Given** service danh sách (đơn hàng, khách hàng, kho, voucher), **When** gọi backend, **Then** service gửi `page` và `limit`, giữ `meta` của backend và trả `PagedList` (`items`, `page`, `limit`, `total`, `totalPages`) qua `toPagedList`; bảng không còn tự cắt trang trên mảng đã tải.
- **Given** hook `usePagination`, **When** đổi bộ lọc, **Then** về trang 1; **When** trang hiện tại không còn dữ liệu, **Then** lùi về trang cuối.

### AC-8: Số đếm do backend đếm
- **Given** các tab (khách hàng, voucher, sản phẩm, đơn hàng, kho), **When** hiện số đếm, **Then** số lấy từ endpoint đếm hoặc `meta.total` của lời gọi `limit=1`, không tính từ trang đang tải (trang đầu chỉ có 10 dòng, 20 với sản phẩm).

### AC-9: Thông báo lỗi dành cho Admin
- **Given** mọi mã lỗi màn hình admin gặp (`CAT-*`, `STO-*`, `VOU-006/007/010`, `INV-007/010/011`, `AUTH-021/022/023`), **When** hiện lỗi, **Then** có câu tiếng Việt riêng cho từng mã.
- **Given** `VOU-010`, `INV-011` hoặc `VAL-001`, **When** hiện lỗi, **Then** nối thêm câu chi tiết của backend (luật nào sai, số hàng đang giữ, trường nào sai); các mã khác không để lộ câu tiếng Anh của backend.

### AC-10: Sản phẩm đọc theo cursor
- **Given** danh sách sản phẩm của Admin (backend không có số trang cho nó), **When** tải, **Then** dùng `useInfiniteQuery`, mỗi lần 50 sản phẩm, nút "Tải thêm", số đếm theo trạng thái từ `GET /admin/catalog/products/counts`.

### AC-11: Streaming SSE & Mã Lỗi Trợ Lý AI
- **Given** `src/libs/api/client.ts` và `error-messages.ts`, **When** gọi `api.postStream` tới `/admin/ai/*/chat` hoặc `api.stream` tới `/ai/stream`, **Then** client tự gắn Bearer JWT, đọc header phản hồi `x-playground-session`, phân tách frame `data: {...}` / `[DONE]`, tự refresh JWT một lần khi gặp `401 AUTH-002`, và chuẩn hóa các mã `AI-001`..`AI-008` sang thông điệp tiếng Việt thân thiện không lộ chi tiết kỹ thuật.

---

## Out of Scope

- Xuất CSV tồn kho phía backend (`export-csv`): file CSV được tạo ở frontend từ dữ liệu đang xem.
- Sinh lại schema OpenAPI của admin: `src/libs/api/admin-paths.ts` viết tay phủ lên schema cũ.

## Open Questions

- (không còn câu hỏi mở)

## Changelog

- 2025-10: bản đầu, kết nối API theo 5 giai đoạn.
- 2026-10-19: thêm AC-7 đến AC-10 (phân trang thật, số đếm do backend, lỗi admin, sản phẩm theo cursor); sửa tên khóa token thành `ecom.accessToken`.
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
- 2026-11-28 · admin-ai-assistant · Quản trị viên và nhân viên vận hành cần tra cứu nhanh đơn hàng chờ giao, cảnh báo tồn kho và KPI doanh thu ngay tại t... · review: code, test · chi tiết: .history/2026-11-28-admin-ai-assistant
