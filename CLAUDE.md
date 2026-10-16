# CLAUDE.md — Ecom Admin

Hệ thống quản trị Back-Office độc lập cho nền tảng E-commerce (Ecom), xây dựng trên React 19, Vite, Tailwind CSS và kiến trúc Feature-Driven Architecture.

## 1. Tech Stack & Nguyên tắc thiết kế
- **Core:** React 19, TypeScript, Vite
- **Data Fetching:** `@tanstack/react-query` v5 (`src/libs/queryClient.ts`)
- **Routing:** `react-router` v8
- **UI & Styling:** Tailwind CSS 4 với 100% token biến CSS tương thích Dark/Light mode và Compact Density (`--row-y: 10px / 5px`) kế thừa từ `frontend/ecom-admin.html`.
- **Testing:** Vitest + React Testing Library (RTL) + `@testing-library/user-event`
- **Spec-Driven Development:** Quản lý tiến độ và đặc tả bằng `speckit-ai`.

---

## 2. Quy tắc Bắt Buộc (Critical Rules)

### 2.1. Quy tắc Icon & Assets (TUYỆT ĐỐI TUÂN THỦ)
- **KHÔNG dùng `lucide-react`** hay bất kỳ thư viện icon bên ngoài nào.
- **KHÔNG viết inline `<svg>`** trực tiếp trong các component nghiệp vụ hoặc trang.
- **Tập trung icon trong `src/assets/icons/`**: Mỗi icon là 1 file TSX nhẹ nhàng chuẩn SVG (`src/assets/icons/*.tsx`).
- **Render duy nhất qua component `Icon`**:
  ```tsx
  import { Icon } from "@/components/common/Icon";
  <Icon name="products" size={16} className="text-[var(--muted)]" />
  ```

### 2.2. Quy tắc UI Primitives (Bảo toàn `ecom-admin.html` & Tuyệt đối cấm thẻ HTML thuần)
- **CẤM viết thẻ HTML thuần** (`<input>`, `<select>`, `<textarea>`, `<input type="checkbox">`) trong các Feature Dialogs, Form, Table hay Filter Bar. Phải dùng 100% component UI Primitives từ `@/components/ui`.
- **KHÔNG copy mù quáng component từ `packages/ui`** (vì đó là style Storefront B2C to bản 44px-52px).
- Toàn bộ UI Primitives nằm trong `src/components/ui/` (`Button`, `Input`, `Select`, `Textarea`, `Checkbox`, `Badge`...) phải tuân thủ nghiêm ngặt kích thước nhỏ gọn của Quản trị Enterprise:
  - `Button`: `h-8 px-3 text-[13px]`, `btn-sm` (`h-7 px-2 text-xs`), `btn-icon` (`w-8 h-8`).
  - `Input`: `h-8 px-2.5 rounded-md text-[13px]`, hỗ trợ `label`, `error`, `hint`, `leftIcon`, `rightIcon`.
  - `Select`: `h-8 pl-2.5 pr-7 rounded-md text-[13px]`, tự động căn chỉnh SVG chevron-down, hỗ trợ `options` array hoặc children `<option>`.
  - `Textarea`: `p-2.5 rounded-md text-[13px]`, hỗ trợ `rows`, `label`, `error`, `hint`.
  - `Checkbox`: `w-4 h-4 rounded text-[var(--accent)]`, hỗ trợ `indeterminate`, `label`.
  - `Badge`: `h-5 px-1.5 rounded text-xs font-medium`.
- Xem chi tiết tại quyết định kiến trúc: [`specs/decisions/0003-unified-form-ui-primitives.md`](specs/decisions/0003-unified-form-ui-primitives.md).

### 2.3. Quy tắc API Client & Networking
- Toàn bộ lời gọi HTTP backend phải qua `api` client (`src/libs/api/index.ts`), không dùng `fetch` thủ công.
- Tự động inject Bearer token từ `src/libs/api/session.ts` (`ecom.admin.accessToken`), tự động bắt lỗi 401 để refresh token.
- Lỗi được chuẩn hóa qua `ApiError` với thông điệp tiếng Việt thân thiện từ `src/libs/api/error-messages.ts`.

### 2.4. Quy tắc Form State & Validation (CẤM useState thủ công trong Form)
- **CẤM dùng `useState` thủ công** để lưu trữ giá trị các trường trong Form/Dialog.
- 100% Form phải dùng `useForm` với `zodResolver(schema)` (`mode: "onTouched"`).
- Toàn bộ ô nhập liệu phải kết nối qua `{...register("field")}` và `error={errors.field?.message}` để hiển thị lỗi ngay tại chân trường đó.
- CẤM kiểm tra `if (!name.trim())` trong submit handler. Mọi quy tắc (kể cả cross-field validation) phải chuyển vào Zod Schema bằng `.superRefine()`.
- Xem chi tiết tại quyết định kiến trúc: [`specs/decisions/0004-mandatory-zod-react-hook-form-integration.md`](specs/decisions/0004-mandatory-zod-react-hook-form-integration.md).

---

## 3. Cấu trúc Thư mục Chuẩn (Feature-Driven Architecture)

Xem chi tiết tại quyết định kiến trúc: [`specs/decisions/0001-admin-architecture-and-folder-structure.md`](specs/decisions/0001-admin-architecture-and-folder-structure.md).

```text
src/
├── assets/
│   ├── icons/                         # Các file icon SVG riêng lẻ (dashboard, orders, products...)
│   │   └── index.ts                   # Export dictionary `icons` và type `IconName`
│   └── images/                        # Ảnh tĩnh, logo
│
├── components/
│   ├── common/                        # Icon.tsx, CommandPalette.tsx (Global Modals/Overlays)
│   └── ui/                            # Button.tsx, Input.tsx, Badge.tsx (chuẩn ecom-admin.html)
│
├── context/                           # AdminUIContext.tsx (theme, density, sidebar collapsed)
│
├── features/                          # Feature-Driven Modules (Mỗi tính năng đóng gói khép kín)
│   ├── dashboard/                     # components/, services/, types/, index.ts
│   ├── products/                      # components/, hooks/, services/, types/, index.ts (Idea 4)
│   ├── categories/                    # (Idea 5)
│   ├── orders/                        # (Idea 6)
│   ├── users/                         # (Idea 7)
│   └── inventory/                     # (Idea 8)
│
├── layouts/                           # Chỉ chứa Shell Scaffold (AdminLayout, Sidebar, Header, Breadcrumbs)
├── libs/
│   ├── api/                           # client.ts, session.ts, errors.ts, error-messages.ts, idempotency.ts
│   └── queryClient.ts                 # React Query v5 client tập trung
│
├── pages/                             # Container Pages mỏng kết nối Route
└── utils/                             # cx.ts, format.ts
```

---

## 4. Lệnh Thường Dùng
| Mục đích | Lệnh |
|---|---|
| Chạy dev server (port 3005) | `pnpm dev` |
| Chạy toàn bộ tests | `pnpm test` |
| Chạy type check TypeScript | `pnpm typecheck` |
| Build production | `pnpm build` |
| Kiểm tra speckit linter | `npx speckit-ai lint` |
| Kiểm tra trạng thái spec | `npx speckit-ai status` |
