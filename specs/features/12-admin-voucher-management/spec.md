# Spec: Admin Voucher & Discount Management

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Status**: IMPLEMENTED (kết nối backend `/admin/vouchers`)

---

## 1. Overview

Phân hệ **Quản lý Voucher & Khuyến mãi** (`src/features/vouchers`) cung cấp giao diện quản trị chiến dịch giảm giá toàn diện cho Admin. Tính năng cho phép:
- Xem danh sách mã giảm giá kèm thống kê chỉ số hiệu quả kinh doanh (KPIs).
- Lọc voucher theo trạng thái vòng đời (`ACTIVE`, `UPCOMING`, `EXPIRED`, `DISABLED`).
- Tìm kiếm theo mã (code), tên chiến dịch, lọc theo loại giảm giá (`PERCENTAGE`, `FIXED_AMOUNT`: backend chỉ có hai loại này).
- Tạo mới và chỉnh sửa voucher bằng Modal Dialog với tính năng **Tự sinh mã (Random Code Generator)**, **Xác thực Zod chặt chẽ**, và **Xem trước trực quan (Live Voucher Card Preview)**.
- Thao tác nhanh qua Menu dòng (`DropdownMenu`): Chỉnh sửa, Sao chép mã vào clipboard, Bật/Tắt kích hoạt (Toggle Status), Xóa voucher.
- Bảng dữ liệu tích hợp phân trang chuẩn [`Pagination`](../../src/components/ui/Pagination.tsx).
- Dữ liệu đến từ `/api/v1/admin/vouchers` (không còn dữ liệu mô phỏng).

---

## 2. Feature Type

- [x] Feature with API / business logic — + test review

---

## 3. User Stories

1. **Xem danh sách & chỉ số**: Là **Quản trị viên**, tôi muốn xem 4 thẻ KPI tổng quan (Số voucher đang chạy, Tổng lượt sử dụng, Doanh thu từ voucher, Ngân sách giảm giá đã chi) và danh sách voucher dạng bảng trực quan.
2. **Lọc trạng thái**: Là **Quản trị viên**, tôi muốn chuyển đổi giữa các tab trạng thái (`Tất cả`, `Đang diễn ra`, `Sắp diễn ra`, `Hết hạn`, `Tạm ngưng`) để quản lý các chiến dịch khuyến mãi theo thời gian.
3. **Tìm kiếm & Phân loại**: Là **Quản trị viên**, tôi muốn tìm kiếm nhanh theo mã code hoặc tên chiến dịch, lọc theo loại giảm giá (`%`, `Tiền cố định`).
4. **Tạo voucher mới**: Là **Quản trị viên**, tôi muốn nhấn nút "+ Tạo voucher mới" để mở hộp thoại, có thể tự nhập mã hoặc bấm "Tạo mã ngẫu nhiên", thiết lập mức giảm, giới hạn tối đa, đơn tối thiểu, số lượng phát hành, giới hạn dùng trên mỗi khách hàng, và ngày hiệu lực.
5. **Xem trước (Live Preview)**: Là **Quản trị viên**, khi đang nhập form tạo voucher, tôi muốn thấy thẻ xem trước (Card preview) hiển thị diện mạo chiếc voucher như phía người mua nhìn thấy để kiểm tra tính hấp dẫn và chính xác.
6. **Thao tác nhanh**: Là **Quản trị viên**, tôi muốn bấm menu thao tác (`DropdownMenu`) để sửa thông tin, sao chép nhanh mã để gửi chiến dịch marketing, tạm ngưng/kích hoạt lại, hoặc xóa voucher khi không còn nhu cầu.

---

## 4. Acceptance Criteria

### AC-1: Bảng dữ liệu Voucher & KPI Summary Cards
- **Given** Quản trị viên truy cập trang `/vouchers`
- **When** trang tải hoàn tất
- **Then** hiển thị 4 thẻ KPI tóm tắt:
  1. *Đang hoạt động* (Active count)
  2. *Tổng lượt sử dụng* (Total redemptions)
  3. *Doanh số kích cầu* (Revenue driven)
  4. *Ngân sách đã giảm* (Total discount given)
- **And** hiển thị bảng dữ liệu với các cột:
  - **Mã & Chiến dịch**: Mã in hoa font monospace kèm nút Copy nhanh; tên chiến dịch phía dưới.
  - **Mức giảm**: Ví dụ `Giảm 15% (Tối đa 50.000₫)` hoặc `Giảm 30.000₫`.
  - **Điều kiện**: Đơn tối thiểu `Từ 200.000₫`.
  - **Lượt dùng**: Hiển thị `đã dùng / tổng giới hạn` kèm thanh tiến độ (Progress bar).
  - **Thời hạn**: Ngày bắt đầu $\to$ Ngày kết thúc (`dd/MM/yyyy`).
  - **Trạng thái**: Badge màu (`ACTIVE` xanh lá, `UPCOMING` xanh dương, `EXPIRED` xám, `DISABLED` cam).
  - **Thao tác**: Menu `DropdownMenu` với các action (Sửa, Copy mã, Tạm ngưng/Kích hoạt, Xóa).
- **And** chân bảng có thanh phân trang [`Pagination`](../../src/components/ui/Pagination.tsx) (10, 20, 50, 100 dòng) nối với `meta` của backend: tổng số voucher khớp bộ lọc và nhảy tới trang bất kỳ; đổi bộ lọc thì về trang 1
- **And** số trên các tab trạng thái là số backend đếm (`meta.total` của một lời gọi `limit=1` cho mỗi trạng thái), không phải số dòng của trang.

### AC-2: Bộ lọc đa chiều & Đồng bộ URL Query
- **Given** Quản trị viên đang ở bảng Voucher
- **When** chuyển đổi giữa các tab trạng thái (`all`, `active`, `upcoming`, `expired`, `disabled`)
- **Or** nhập từ khóa tìm kiếm (theo code hoặc tên chiến dịch)
- **Or** lọc theo loại giảm giá (`PERCENTAGE`, `FIXED_AMOUNT`)
- **Then** danh sách voucher được lọc ngay lập tức và URL query params được cập nhật đồng bộ (`?status=...&discountType=...&search=...`).

### AC-3: Modal Tạo & Sửa Voucher (`VoucherDialog`)
- **Given** Quản trị viên bấm "+ Tạo voucher mới" hoặc chọn "Chỉnh sửa" từ menu dòng
- **When** Dialog mở lên
- **Then** giao diện form chia thành 2 phần:
  - **Bên trái**: Form nhập liệu với các trường:
    - *Mã voucher*: Tự động chuyển thành chữ in hoa không dấu, có nút "Tạo mã ngẫu nhiên" (VD: `SUMMER-8X2F`).
    - *Tên chiến dịch* (không có ô mô tả: backend không lưu).
    - *Hình thức giảm*: Select (`Phần trăm`, `Số tiền cố định`).
    - *Mức giảm* & *Mức giảm tối đa* (chỉ khi chọn Phần trăm; để trống là không giới hạn).
    - *Giá trị đơn hàng tối thiểu*.
    - *Tổng số lượt sử dụng tối đa* & *Lượt dùng tối đa mỗi khách*.
    - *Thời gian áp dụng*: Ngày bắt đầu & Ngày kết thúc (chọn theo ngày; ngày bắt đầu là 00:00:00 và ngày kết thúc là 23:59:59 giờ của trình duyệt, nên voucher vẫn dùng được trong cả ngày cuối).
  - **Bên phải**: Thẻ xem trước trực tiếp (**Live Preview Voucher Card**) cập nhật thời gian thực theo từng phím gõ.
- **When** Quản trị viên bấm "Lưu voucher"
- **Then** form được validate bằng Zod schema:
  - Mã code: bắt buộc, 3-20 ký tự, chỉ chứa chữ in hoa, số, gạch ngang và gạch dưới.
  - Phần trăm: số nguyên từ 1% đến 100%; số tiền cố định: lớn hơn 0.
  - Mức giảm tối đa: chỉ cho voucher phần trăm, lớn hơn 0 khi có nhập.
  - Đơn tối thiểu $\ge 0$; tổng lượt và lượt mỗi khách là số nguyên từ 1, lượt mỗi khách không lớn hơn tổng lượt.
  - Ngày kết thúc không trước ngày bắt đầu (cho phép cùng một ngày).
  - Đây đúng là các luật backend ép bằng `VOU-010`; sai thì lỗi hiện ngay cạnh ô nhập, không phải sau một lần gọi backend.
- **And** khi hợp lệ: gọi backend, hiển thị toast Sonner thành công và đóng dialog
- **And** khi sửa voucher, ô "mức giảm tối đa" để trống nghĩa là bỏ mức tối đa (gửi `maxDiscount: null`), và đổi sang số tiền cố định cũng gửi `null` vì loại này không có mức tối đa; voucher chưa có mức tối đa mở ra với ô trống, không phải một giá trị mặc định tự điền.

### AC-4: Thao tác Kích hoạt / Tạm ngưng / Xóa / Sao chép mã
- **Given** Quản trị viên click vào menu hành động của một dòng voucher
- **When** bấm "Sao chép mã" $\to$ copy mã vào clipboard và hiện toast "Đã sao chép mã voucher vào bộ nhớ tạm".
- **When** bấm "Tạm ngưng" hoặc "Kích hoạt lại" $\to$ trạng thái voucher chuyển đổi giữa `ACTIVE` $\leftrightarrow$ `DISABLED` và hiển thị toast tương ứng.
- **When** bấm "Xóa" $\to$ xóa voucher khỏi danh sách kèm toast thông báo thành công.

---

## 5. Data Model & Types

`src/features/vouchers/types/voucher.types.ts`: `DiscountType = "PERCENTAGE" | "FIXED_AMOUNT"`, `VoucherStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "DISABLED"`, và `Voucher` gồm `id`, `code`, `name`, `discountType`, `discountValue`, `maxDiscountAmount?`, `minOrderValue`, `usageLimit`, `usagePerUser`, `usedCount`, `startDate`, `endDate`, `status`, `createdAt`. Không có mô tả, phạm vi (`scope`), `categoryIds` hay `productIds`: backend không có.

---

## 6. Validation Schema (Zod)

`voucher.schema.ts` kiểm tra đúng các luật ở AC-3 (mã, phần trăm nguyên 1 đến 100, mức tối đa chỉ cho phần trăm, lượt mỗi khách không quá tổng lượt, ngày kết thúc không trước ngày bắt đầu), với câu báo lỗi tiếng Việt cạnh từng ô; ô số để trống báo "Vui lòng nhập ...". `utils/dates.ts` đổi ngày chọn thành thời điểm (`dayToIso`) và ngược lại (`isoToDay`).

---

## 7. Dữ liệu

`voucher.service.ts` là Pure service gọi `api` client: `getVouchers` (có `page`, `limit`, `status`, `type`, `q`), `getStatusCounts`, `getVoucherKpis`, `createVoucher`, `updateVoucher`, `toggleVoucherStatus`, `deleteVoucher`. Không còn `localStorage` hay mảng mẫu.

---

## 8. Danh sách Components dự kiến

```
src/features/vouchers/
├── components/
│   ├── VoucherStatusBadge.tsx         # Badge màu hiển thị trạng thái (ACTIVE, UPCOMING, EXPIRED, DISABLED)
│   ├── VoucherKpiCards.tsx            # 4 Thẻ thống kê đầu trang
│   ├── VouchersFilterBar.tsx          # Ô search + Dropdown filter + Nút "+ Tạo voucher mới"
│   ├── VouchersTable.tsx              # Bảng danh sách voucher + Progress bar + DropdownMenu actions + Pagination
│   └── VoucherDialog.tsx              # Modal form tạo/sửa + Nút Random Code + Live Voucher Preview Card
├── hooks/
│   ├── useVouchersQuery.ts            # React Query hooks đọc danh sách & thống kê
│   └── useVoucherMutations.ts         # React Query mutations (create, update, toggle, delete)
├── schemas/
│   └── voucher.schema.ts              # Zod validation schema
├── services/
│   └── voucher.service.ts             # Service đọc/ghi dữ liệu
└── types/
    └── voucher.types.ts               # Type definitions
```

---

## 9. Technical Constraints

- **Design Tokens**: Đồng bộ hoàn toàn với palette màu CSS Variables hiện có (`--surface`, `--line`, `--subtle`, `--accent`, `--ok`, `--warn`, `--bad`).
- **UI Primitives**: 100% form controls dùng `<Input>`, `<Select>`, `<Button>`, `<Badge>`, `<Pagination>`, `<DropdownMenu>` từ `@/components/ui`.
- **Icons**: 100% icons qua `<Icon name="..." />` (bao gồm icon mới `ticket`).
- **Strict Typing**: Tuyệt đối không dùng `any`, 0 lỗi typecheck (`tsc --noEmit`), 100% tests pass.

## Out of Scope

- Voucher theo từng khách hàng hoặc từng sản phẩm.

## Open Questions

- (không còn câu hỏi mở)

## Changelog

- 2026-10-19: chuyển sang dữ liệu thật từ backend (phân trang thật, số đếm do backend đếm, bỏ tính năng giả).
- 2026-10-19 · admin-real-data-working-lists-and-removal-of-fake-features · Review của frontend admin cho thấy nhiều màn hình trông chạy nhưng hiển thị sai hoặc hứa điều không có thật: · review: review.md · chi tiết: .history/2026-10-19-admin-real-data-working-lists-and-removal-of-fake-features
