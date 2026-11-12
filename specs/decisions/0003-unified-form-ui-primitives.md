# ADR-0003: Unified Form UI Primitives Architecture and Anti-Raw-HTML Policy

* Status: accepted
* Deciders: Project Lead, Admin Core Team
* Date: 2026-10-16

## Context and Problem Statement

Trong quá trình phát triển các dialog và tính năng quản trị (`CategoryDialog`, `MoveCategoryDialog`, `ProductDialog`, `SkuDialog`, `ProductFiltersBar`, `ProductTable`), xảy ra tình trạng:
1. **Lạm dụng thẻ HTML thuần (`<input>`, `<select>`, `<textarea>`, `<input type="checkbox">`):**
   - Lặp lại mã nguồn CSS classes Tailwind khắp nơi (`w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)]...`).
   - Xử lý label, required asterisk `*`, validation error text, và hint text thủ công lặp đi lặp lại ở từng form.
   - Xử lý icon tìm kiếm (`search`), icon dropdown (`chevron-down`), và trạng thái `indeterminate` checkbox không nhất quán.
2. **Nguy cơ sai lệch Design System & phá vỡ React Hook Form:**
   - Việc không có bộ UI Primitives chuẩn hóa có nguy cơ copy mù quáng component to bản (44px–52px) từ `packages/ui` (vốn dành cho B2C storefront), làm hỏng tỷ lệ compact density đặc trưng của `ecom-admin.html` (`h-8`, `text-[13px]`).
   - Các component UI nếu thiếu `forwardRef` sẽ không tương thích với `react-hook-form` (`register(...)`).

Cần chuẩn hóa và áp dụng bắt buộc bộ UI Primitives tại `src/components/ui/` cho toàn bộ ứng dụng Quản trị Admin.

---

## Decision Drivers

* **Single Source of Truth cho Form Controls:** Tất cả form controls phải nằm tại `src/components/ui/` (`Input`, `Select`, `Textarea`, `Checkbox`, `Button`, `Badge`).
* **Tuyệt đối cấm thẻ HTML thuần trong Features & Pages:** Không được viết `<input>`, `<select>`, `<textarea>` trực tiếp trong các feature dialogs, tables hay filter bars.
* **Tương thích 100% React Hook Form (`forwardRef`):** Tất cả controls đều bọc qua `forwardRef` để hỗ trợ cả Uncontrolled/Ref registration lẫn Controlled components.
* **Bảo tồn Design Tokens `ecom-admin.html`:** Kích thước `h-8`, font `text-[13px]`, viền `border-[var(--line-strong)]`, focus `focus:border-[var(--accent)]`, error `border-[var(--bad)]`.

---

## Considered Options

* **Option 1 (Raw HTML):** Tiếp tục cho phép viết thẻ `<input>`, `<select>` tự do với Tailwind classes rải rác.
* **Option 2 (External Library):** Kéo component to bản từ `packages/ui` hoặc Shadcn UI vào.
* **Option 3 (Chosen):** Chuẩn hóa bộ Compact UI Primitives riêng tại `src/components/ui/` kế thừa 100% token của `ecom-admin.html` và bọc qua `forwardRef`.

## Decision Outcome

Chosen option: "Option 3", vì bảo toàn kích thước compact density chuẩn Enterprise của giao diện Quản trị, loại bỏ duplicate code và tích hợp hoàn hảo với React Hook Form.

## Specifications of UI Primitives

### 1. `Input` (`src/components/ui/Input.tsx`)
- Hỗ trợ: `label`, `error`, `hint`, `required`, `leftIcon`, `rightIcon`, `containerClassName`.
- Chuẩn hóa: `h-8 px-2.5 rounded-md text-[13px]`, tự động căn chỉnh padding khi có `leftIcon` (`pl-8`) hoặc `rightIcon` (`pr-8`).
- Tự động liên kết `htmlFor` và `id` nếu không truyền `id` tường minh.

### 2. `Select` (`src/components/ui/Select.tsx`)
- Hỗ trợ: `label`, `error`, `hint`, `required`, `options` array hoặc thẻ `<option>` lồng bên trong (`children`).
- Tự động nhúng icon dropdown SVG `chevron-down` căn giữa theo chiều dọc (`top-1/2 -translate-y-1/2`) và ẩn native arrow (`appearance-none pr-7`).

### 3. `Textarea` (`src/components/ui/Textarea.tsx`)
- Hỗ trợ: `label`, `error`, `hint`, `required`, `rows` (mặc định 3), `containerClassName`.
- Chuẩn hóa padding `p-2.5 rounded-md text-[13px] resize-y`.

### 4. `Checkbox` (`src/components/ui/Checkbox.tsx`)
- Hỗ trợ: `label`, `containerClassName`, `indeterminate`.
- Tự động đồng bộ thuộc tính DOM `el.indeterminate` thông qua `useEffect` kết hợp cả forwarded ref và local ref.
- Tự động bọc trong `<label>` thân thiện với accessibility và người dùng tương tác.

---

## Barrel Export Standard (`src/components/ui/index.ts`)

Mọi component đều được export tập trung qua index:
```tsx
import { Button, Input, Select, Textarea, Checkbox, Badge } from "@/components/ui";
```

---

### Positive Consequences

- Loại bỏ hoàn toàn sự trùng lặp CSS classes trong các form/dialogs.
- Form validation errors hiển thị đồng nhất trên toàn hệ thống.
- Tích hợp mượt mà với Zod validation schemas và React Hook Form.
- 100% đồng bộ với theme tokens và compact density của `ecom-admin.html`.

### Negative Consequences

- Khi thêm mới form hay modal ở bất kỳ feature nào, bắt buộc phải sử dụng các component từ `@/components/ui`, cấm dùng thẻ HTML thuần.
