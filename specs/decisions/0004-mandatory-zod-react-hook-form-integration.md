# ADR-0004: Mandatory Zod Schema & React Hook Form Integration (Bài học chuẩn hóa Form & Validation)

* Status: accepted
* Deciders: Project Lead, Admin Core Team
* Date: 2026-10-16

---

## 1. Bối cảnh & Sai lầm phát hiện (Context & Anti-Pattern Detected)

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

## 2. Bài học cốt lõi (Key Lessons Learned)

1. **Giao diện đi liền với Cơ chế State (Form Primitives ≠ Form Architecture):**
   - Tạo ra component `<Input>` có prop `error` và `ref` chỉ là điều kiện cần.
   - Điều kiện đủ là form cha **phải kết nối với `react-hook-form` qua `register` và `formState.errors`**. Nếu vẫn dùng `useState` thuần, component UI cao cấp bị thoái hóa thành thẻ HTML thường kèm `onChange`.
2. **Loại bỏ hoàn toàn tư duy kiểm tra `if (!value.trim())` trong submit handler:**
   - Submit handler `onFormSubmit(data)` **chỉ được phép chạy khi toàn bộ dữ liệu đã hợp lệ qua Zod**.
   - Mọi quy tắc (độ dài, bắt buộc, số dương, định dạng URL) và cả quy tắc chéo giữa nhiều trường (nhập SKU thì bắt buộc phải nhập giá) phải do Zod Schema quản lý bằng `.superRefine()`.
3. **Trải nghiệm người dùng (UX) chuẩn Enterprise:**
   - Lỗi phải hiển thị tại đúng vị trí trường bị sai (Field-level Error), focus tự động vào trường lỗi đầu tiên, thay vì dồn một cục text cảnh báo chung chung ở đầu modal.

---

## 3. Quy tắc bắt buộc từ nay về sau (The Golden Rules)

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
