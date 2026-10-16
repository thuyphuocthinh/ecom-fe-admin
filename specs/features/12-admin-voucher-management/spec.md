# Spec: Admin Voucher & Discount Management

> **Decisions**: 0001-admin-architecture-and-folder-structure, 0002-server-state-services-and-validation-architecture, 0003-unified-form-ui-primitives, 0004-mandatory-zod-react-hook-form-integration
> **Status**: SPECIFIED (Pending Implementation)

---

## 1. Overview

Phân hệ **Quản lý Voucher & Khuyến mãi** (`src/features/vouchers`) cung cấp giao diện quản trị chiến dịch giảm giá toàn diện cho Admin. Tính năng cho phép:
- Xem danh sách mã giảm giá kèm thống kê chỉ số hiệu quả kinh doanh (KPIs).
- Lọc voucher theo trạng thái vòng đời (`ACTIVE`, `UPCOMING`, `EXPIRED`, `DISABLED`).
- Tìm kiếm theo mã (code), tên chiến dịch, lọc theo loại giảm giá (`PERCENTAGE`, `FIXED_AMOUNT`, `FREE_SHIPPING`).
- Tạo mới và chỉnh sửa voucher bằng Modal Dialog với tính năng **Tự sinh mã (Random Code Generator)**, **Xác thực Zod chặt chẽ**, và **Xem trước trực quan (Live Voucher Card Preview)**.
- Thao tác nhanh qua Menu dòng (`DropdownMenu`): Chỉnh sửa, Sao chép mã vào clipboard, Bật/Tắt kích hoạt (Toggle Status), Xóa voucher.
- Bảng dữ liệu tích hợp phân trang chuẩn [`Pagination`](../../src/components/ui/Pagination.tsx).
- Giai đoạn này sử dụng dữ liệu mô phỏng chuẩn mực (Mock Service & Local Storage sync) độc lập, sẵn sàng chuyển đổi sang API Backend NestJS khi backend triển khai module Voucher.

---

## 2. Feature Type

- [x] Feature with mock service / business logic — + test review
- [ ] API integration (Sẽ kết nối khi backend sẵn sàng)

---

## 3. User Stories

1. **Xem danh sách & chỉ số**: Là **Quản trị viên**, tôi muốn xem 4 thẻ KPI tổng quan (Số voucher đang chạy, Tổng lượt sử dụng, Doanh thu từ voucher, Ngân sách giảm giá đã chi) và danh sách voucher dạng bảng trực quan.
2. **Lọc trạng thái**: Là **Quản trị viên**, tôi muốn chuyển đổi giữa các tab trạng thái (`Tất cả`, `Đang diễn ra`, `Sắp diễn ra`, `Hết hạn`, `Tạm ngưng`) để quản lý các chiến dịch khuyến mãi theo thời gian.
3. **Tìm kiếm & Phân loại**: Là **Quản trị viên**, tôi muốn tìm kiếm nhanh theo mã code hoặc tên chiến dịch, lọc theo loại giảm giá (`%`, `Tiền cố định`, `Freeship`) và phạm vi áp dụng (`Toàn shop`, `Danh mục`, `Sản phẩm`).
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
  - **Mức giảm**: Ví dụ `Giảm 15% (Tối đa 50.000₫)` hoặc `Giảm 30.000₫` hoặc `Freeship`.
  - **Điều kiện**: Đơn tối thiểu `Từ 200.000₫`; Phạm vi (`Toàn sàn` / `Danh mục` / `Sản phẩm`).
  - **Lượt dùng**: Hiển thị `đã dùng / tổng giới hạn` kèm thanh tiến độ (Progress bar).
  - **Thời hạn**: Ngày bắt đầu $\to$ Ngày kết thúc (`dd/MM/yyyy`).
  - **Trạng thái**: Badge màu (`ACTIVE` xanh lá, `UPCOMING` xanh dương, `EXPIRED` xám, `DISABLED` cam).
  - **Thao tác**: Menu `DropdownMenu` với các action (Sửa, Copy mã, Tạm ngưng/Kích hoạt, Xóa).
- **And** chân bảng có thanh phân trang [`Pagination`](../../src/components/ui/Pagination.tsx) (10, 20, 50 dòng).

### AC-2: Bộ lọc đa chiều & Đồng bộ URL Query
- **Given** Quản trị viên đang ở bảng Voucher
- **When** chuyển đổi giữa các tab trạng thái (`all`, `active`, `upcoming`, `expired`, `disabled`)
- **Or** nhập từ khóa tìm kiếm (theo code hoặc tên chiến dịch)
- **Or** lọc theo loại giảm giá (`PERCENTAGE`, `FIXED_AMOUNT`, `FREE_SHIPPING`)
- **Then** danh sách voucher được lọc ngay lập tức và URL query params được cập nhật đồng bộ (`?status=...&discountType=...&search=...`).

### AC-3: Modal Tạo & Sửa Voucher (`VoucherDialog`)
- **Given** Quản trị viên bấm "+ Tạo voucher mới" hoặc chọn "Chỉnh sửa" từ menu dòng
- **When** Dialog mở lên
- **Then** giao diện form chia thành 2 phần:
  - **Bên trái**: Form nhập liệu với các trường:
    - *Mã voucher*: Tự động chuyển thành chữ in hoa không dấu, có nút "Tạo mã ngẫu nhiên" (VD: `SUMMER-8X2F`).
    - *Tên chiến dịch* & *Mô tả*.
    - *Hình thức giảm*: Radio hoặc Select (`Phần trăm`, `Số tiền cố định`, `Miễn phí vận chuyển`).
    - *Mức giảm* & *Mức giảm tối đa* (nếu chọn Phần trăm).
    - *Giá trị đơn hàng tối thiểu*.
    - *Tổng số lượt sử dụng tối đa* & *Lượt dùng tối đa mỗi khách*.
    - *Thời gian áp dụng*: Ngày bắt đầu & Ngày kết thúc.
    - *Phạm vi*: Áp dụng toàn sàn (`ALL`), Danh mục (`CATEGORY`), hoặc Sản phẩm chỉ định (`PRODUCT`).
  - **Bên phải**: Thẻ xem trước trực tiếp (**Live Preview Voucher Card**) cập nhật thời gian thực theo từng phím gõ.
- **When** Quản trị viên bấm "Lưu voucher"
- **Then** form được validate bằng Zod schema:
  - Mã code: bắt buộc, 3-20 ký tự, chỉ chứa chữ in hoa, số và gạch ngang.
  - Tỷ lệ phần trăm: từ 1% đến 100%.
  - Ngày kết thúc phải sau ngày bắt đầu.
  - Đơn tối thiểu $\ge 0$.
- **And** khi hợp lệ: lưu vào state/service, hiển thị toast Sonner thành công và đóng dialog.

### AC-4: Thao tác Kích hoạt / Tạm ngưng / Xóa / Sao chép mã
- **Given** Quản trị viên click vào menu hành động của một dòng voucher
- **When** bấm "Sao chép mã" $\to$ copy mã vào clipboard và hiện toast "Đã sao chép mã voucher vào bộ nhớ tạm".
- **When** bấm "Tạm ngưng" hoặc "Kích hoạt lại" $\to$ trạng thái voucher chuyển đổi giữa `ACTIVE` $\leftrightarrow$ `DISABLED` và hiển thị toast tương ứng.
- **When** bấm "Xóa" $\to$ xóa voucher khỏi danh sách kèm toast thông báo thành công.

---

## 5. Data Model & Types

```typescript
// src/features/vouchers/types/voucher.types.ts

export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING";

export type VoucherStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "DISABLED";

export type VoucherScope = "ALL" | "CATEGORY" | "PRODUCT";

export interface Voucher {
  id: string;
  code: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;         // % (VD: 15) hoặc số tiền (VD: 50000)
  maxDiscountAmount?: number;    // Giảm tối đa nếu là %
  minOrderValue: number;         // Đơn tối thiểu
  usageLimit: number;            // Tổng lượt phát hành
  usagePerUser: number;          // Giới hạn lượt/khách
  usedCount: number;             // Đã dùng
  startDate: string;             // ISO Date string
  endDate: string;               // ISO Date string
  status: VoucherStatus;
  scope: VoucherScope;
  categoryIds?: string[];
  productIds?: string[];
  createdAt: string;
}

export interface VoucherFilterParams {
  status?: string;
  discountType?: string;
  scope?: string;
  query?: string;
}

export interface VoucherKpiSummary {
  activeCount: number;
  totalUsedCount: number;
  totalRevenueDriven: number;
  totalDiscountAmount: number;
}
```

---

## 6. Validation Schema (Zod)

```typescript
// src/features/vouchers/schemas/voucher.schema.ts
import { z } from "zod";

export const voucherFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Mã voucher tối thiểu 3 ký tự.")
      .max(20, "Mã voucher tối đa 20 ký tự.")
      .regex(/^[A-Z0-9_-]+$/, "Mã chỉ chứa chữ in hoa, số, gạch nối (-) hoặc gạch dưới (_)."),
    name: z.string().trim().min(3, "Vui lòng nhập tên chiến dịch khuyến mãi."),
    description: z.string().trim().optional(),
    discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"]),
    discountValue: z.coerce.number().min(0, "Giá trị giảm không được âm."),
    maxDiscountAmount: z.coerce.number().min(0).optional(),
    minOrderValue: z.coerce.number().min(0, "Giá trị đơn tối thiểu không được âm."),
    usageLimit: z.coerce.number().min(1, "Tổng lượt dùng tối thiểu là 1."),
    usagePerUser: z.coerce.number().min(1, "Lượt dùng mỗi người tối thiểu là 1."),
    startDate: z.string().min(1, "Vui lòng chọn ngày bắt đầu."),
    endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc."),
    scope: z.enum(["ALL", "CATEGORY", "PRODUCT"]).default("ALL"),
  })
  .superRefine((data, ctx) => {
    // 1. Kiểm tra mức giảm %
    if (data.discountType === "PERCENTAGE" && (data.discountValue <= 0 || data.discountValue > 100)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "Mức giảm phần trăm phải nằm trong khoảng từ 1% đến 100%.",
      });
    }

    // 2. Ngày kết thúc phải sau ngày bắt đầu
    if (data.startDate && data.endDate) {
      const start = new Date(data.startDate).getTime();
      const end = new Date(data.endDate).getTime();
      if (end <= start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "Thời gian kết thúc phải diễn ra sau thời gian bắt đầu.",
        });
      }
    }
  });

export type VoucherFormValues = z.infer<typeof voucherFormSchema>;
```

---

## 7. Mock Data Strategy (Chuẩn bị sẵn cho tương lai kết nối Backend)

Khi triển khai code ở pha tiếp theo, ta tổ chức cấu trúc:
- `src/features/vouchers/services/voucher.service.ts`: Khai báo các hàm pure async (`getVouchers`, `getVoucherKpis`, `createVoucher`, `updateVoucher`, `toggleVoucherStatus`, `deleteVoucher`).
- Trong giai đoạn chưa có endpoint backend: Service đọc/ghi dữ liệu vào `localStorage` có sẵn 6-8 bản ghi mẫu thực tế (VD: `CHAOHAY2026`, `FREESHIP50K`, `VIPMEMBER`, `FLASHDEAL10`).
- Khi backend NestJS hoàn tất controller `/api/v1/vouchers`: Chỉ cần thay đổi ruột gọi `api.get / api.post` mà không cần sửa bất kỳ file UI nào.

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
