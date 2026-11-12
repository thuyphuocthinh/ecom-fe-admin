# ADR-0004: Mandatory Zod Schema & React Hook Form Integration (Bài học chuẩn hóa Form & Validation)

* Status: accepted
* Deciders: Project Lead, Admin Core Team
* Date: 2026-10-16

---

## Context and Problem Statement

Sau khi hoàn thành việc chuẩn hóa các UI Primitives (`Input`, `Select`, `Textarea`, `Checkbox`), qua kiểm tra chi tiết đã phát hiện một lỗ hổng nghiêm trọng về kiến trúc:
* **Chỉ "thay vỏ" giao diện mà chưa chuyển đổi "ruột" logic:** Các dialog như `ProductDialog` và `SkuDialog` chỉ thay thế thẻ `<input>` thuần bằng component `<Input>`, nhưng bên trong vẫn giữ nguyên **8 `useState` thủ công** (`name`, `categoryId`, `price`, `skuCode`...).
* **Bỏ quên Zod Schema có sẵn:** Dù file `product.schema.ts` đã được định nghĩa nhưng các form không hề import `zodResolver`, thay vào đó vẫn viết logic kiểm tra lỗi mang tính mệnh lệnh (imperative):
  ```tsx
  // ❌ ANTI-PATTERN: Kiểm tra thủ công và dồn lỗi vào 1 banner tổng
  const trimmedName = name.trim();
  if (!trimmedName) {
    setFormError("Vui lòng nhập tên sản phẩm.");
    return;
  }
  if (!categoryId) {
    setFormError("Vui lòng chọn danh mục.");
    return;
  }
  ```
* **Vô hiệu hóa tính năng báo lỗi của UI Primitives:** Do không truyền `error={errors.fieldName?.message}`, các input không thể hiển thị viền đỏ hay text lỗi trực tiếp dưới chân trường nhập liệu.

---

## Decision Drivers

* **Form Architecture bắt buộc:** Form cha phải kết nối với `react-hook-form` qua `register` và `formState.errors`.
* **Loại bỏ kiểm tra imperative trong submit handler:** Submit handler chỉ chạy khi dữ liệu đã hợp lệ qua Zod. Cross-field validation đưa vào `.superRefine()`.
* **UX chuẩn Enterprise:** Lỗi hiển thị tại đúng vị trí trường bị sai (Field-level Error), focus tự động vào trường lỗi đầu tiên.

---

## Considered Options

* **Option 1 (Manual useState):** Giữ `useState` thủ công cho từng field và validate bằng `if-else` trong submit handler.
* **Option 2 (Chosen):** Tích hợp bắt buộc Zod Schema + React Hook Form (`mode: "onTouched"`) và liên kết trực tiếp với UI Primitives.

## Decision Outcome

Chosen option: "Option 2", vì đảm bảo tính toàn vẹn dữ liệu, loại bỏ boilerplate code và đồng bộ hoàn hảo với hệ thống UI Primitives của Admin.

## The Golden Rules

### Quy tắc 1: CẤM dùng `useState` để lưu trữ giá trị trường trong Form
* Mọi form (dù là modal hay inline form) đều **bắt buộc** phải khởi tạo qua `useForm`:
  ```tsx
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onTouched",
  });
  ```

### Quy tắc 2: Kết nối 100% qua `register` và `errors`
* Mọi ô nhập liệu bắt buộc phải nhận `error` từ `formState.errors`:
  ```tsx
  <Input
    id="fProductName"
    label="Tên sản phẩm"
    required
    error={errors.name?.message}
    {...register("name")}
  />
  ```

### Quy tắc 3: Xử lý trường số (Number inputs) chuẩn xác
* Với `<Input type="number">`, luôn đăng ký kèm `{ valueAsNumber: true }`:
  ```tsx
  <Input
    type="number"
    label="Giá bán (₫)"
    error={errors.price?.message}
    {...register("price", { valueAsNumber: true })}
  />
  ```
* Trong Zod schema, trường số không bắt buộc phải chấp nhận `z.nan()` để khi người dùng xóa trắng ô nhập không bị văng lỗi type mismatch:
  ```ts
  price: z
    .number({ message: "Giá bán phải là số hợp lệ." })
    .positive("Giá bán phải lớn hơn 0.")
    .or(z.nan())
    .optional(),
  ```

### Quy tắc 4: Validation chéo đa trường (Cross-field validation) qua `.superRefine`
* Không viết `if (skuCode && !price)` trong component:
  ```ts
  .superRefine((data, ctx) => {
    if (data.skuCode && (data.price === undefined || Number.isNaN(data.price))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "Vui lòng nhập giá bán khi đã nhập mã SKU.",
      });
    }
  })
  ```

---

## 4. Hiện trạng sau khi khắc phục triệt để

1. [`ProductDialog.tsx`](file:///e:/Career/Software_Engineer/Projects/Ecom/frontend/admin/src/features/products/components/ProductDialog.tsx): Xóa sạch 8 `useState`, chuyển sang `useForm` + `productFormSchema`.
2. [`SkuDialog.tsx`](file:///e:/Career/Software_Engineer/Projects/Ecom/frontend/admin/src/features/products/components/SkuDialog.tsx): Chuyển form thêm SKU sang `useForm` + `skuFormSchema`, validate inline price edit qua Zod.
3. [`MoveCategoryDialog.tsx`](file:///e:/Career/Software_Engineer/Projects/Ecom/frontend/admin/src/features/categories/components/MoveCategoryDialog.tsx): Chuyển sang `useForm` + `moveCategorySchema`.
4. [`CategoryDialog.tsx`](file:///e:/Career/Software_Engineer/Projects/Ecom/frontend/admin/src/features/categories/components/CategoryDialog.tsx): Đã chuẩn hóa từ trước với `categoryFormSchema`.
5. **Kiểm thử tự động:** 100% (70/70 tests) passing, bao gồm các test cases giả lập submit dữ liệu rỗng và xác minh thông báo lỗi Zod hiển thị chính xác trên từng ô nhập liệu.

### Positive Consequences

- Loại bỏ hoàn toàn boilerplate `useState` thủ công trong các dialog.
- Thông báo lỗi hiển thị chính xác tại từng trường với style UI Primitives chuẩn.
- Đảm bảo dữ liệu form luôn hợp lệ theo type trước khi gửi lên API backend.

### Negative Consequences

- Cần viết Zod schema chặt chẽ cho mọi form kể cả trường hợp số hoặc cross-field.
