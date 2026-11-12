# ADR-0002: Server State, Pure API Services, and Unified Validation Architecture

* Status: accepted
* Deciders: Project Lead, Admin Core Team
* Date: 2026-10-16

## Context and Problem Statement

Trong quá trình phát triển ứng dụng Admin (`frontend/admin`), đã phát sinh các vấn đề nghiêm trọng vi phạm kiến trúc hệ thống và Single Responsibility Principle (SRP):
1. **Lạm dụng và bóp méo API Service:** `product.service.ts` và `category.service.ts` biến thành "God Services", chứa logic biến đổi cây danh mục (`buildCategoryNodes`), kiểm tra quyền xóa (`canDeleteCategory`), gộp dữ liệu đa domain bằng `Promise.all` (`productService.getCategories`), và tự chạy vòng lặp cập nhật bulk status (`setProductStatus`).
2. **Quản lý Server State sai cách:** Không tận dụng TanStack Query (`queryClient`) làm Single Source of Truth cho Server State. Tạo nhiều query riêng biệt dù cùng một nguồn dữ liệu (tạo cả `tree` và `list` riêng trong categories thay vì dùng `select`), dẫn tới duplicate requests và lệch pha cache.
3. **Cơ chế Validation & Error Handling chắp vá:** Không đồng bộ với kiến trúc chuẩn của `apps/shell`: tự chế hàm kiểm tra lỗi, bắt `catch (err)` thủ công ở khắp các components, thiếu kết nối tập trung với `api.onError` và `ToastHost`.

Cần chuẩn hóa kiến trúc 3 tầng rạch ròi: Pure API Services, TanStack Query Server State Management, và Zod/React-Hook-Form + ToastHost Validation.

---

## Decision Drivers

* **Pure API Service (SRP):** Service chỉ đóng vai trò là HTTP Gateway thuần túy. Tuyệt đối không lưu state, không tính toán UI transformation, không loop bulk logic, không gọi chéo service.
* **TanStack Query as Single Source of Truth:** Toàn bộ trạng thái từ server (Products, Categories, SKUs...) phải do `queryClient` quản lý vòng đời. Tận dụng `select` để biến đổi derived data từ cache có sẵn.
* **Unified Validation & Error Handling (Chuẩn `apps/shell`):**
  - Form validation: Zod schema + React Hook Form (`mode: "onTouched"`).
  - API error handling: Toàn bộ lỗi từ API (400, 401, 403, 404, 409, 500) được bắt tập trung qua `api.onError` trong `ToastHost` và hiển thị bằng câu tiếng Việt thân thiện (`userMessageFor`).
  - Network Retry: `queryClient` chặn retry cho tất cả các lỗi 4xx client/validation.

---

## Considered Options

* **Option 1 (Legacy):** Giữ God Services và quản lý state cục bộ bằng useState / React Context tự phát.
* **Option 2 (Chosen):** Chuẩn hóa kiến trúc 3 tầng: Pure API Services, TanStack Query Server State Management, Zod/React Hook Form và Global ToastHost Error Handling.

## Decision Outcome

Chosen option: "Option 2", vì đáp ứng trọn vẹn Single Responsibility Principle, loại bỏ duplicate query/cache invalidation và đồng bộ kiến trúc với các ứng dụng khác trong hệ thống Ecom.

## Architectural Guidelines

### 1. Tầng API Service (`src/features/*/services/*.service.ts`)
- **Quy tắc:** Pure HTTP client wrapper.
- **Cấu trúc:** Nhận params/payload -> gọi `api.get / api.post / api.patch / api.delete` -> trả về raw response DTO.
- **CẤM:**
  - CẤM lưu in-memory store hoặc biến cục bộ (`let productsStore = ...`).
  - CẤM biến đổi cấu trúc dữ liệu phức tạp cho UI (như dựng cây Tree).
  - CẤM gọi chéo service khác (`categoryService.getCategories()` bên trong `product.service.ts`).
  - CẤM viết vòng lặp xử lý bulk update nhiều IDs kèm đếm số lượng.

### 2. Tầng Quản lý Server State (`src/features/*/hooks/`)
- **Query Hooks (`use*Query.ts`):**
  - Luôn sử dụng query key factory (`queryKeys.<domain>.<method>`).
  - Đảm bảo mỗi domain endpoint chỉ có 1 cache key chính (ví dụ `queryKeys.categories.list()`).
  - Sử dụng `select: (data) => transform(data)` để biến đổi dữ liệu phái sinh (ví dụ: chuyển flat categories thành cây `CategoryNode[]`, hoặc đếm số lượng theo status).
- **Mutation Hooks (`use*Mutations.ts`):**
  - Nhận payload và gọi API service tương ứng.
  - Sau khi thành công (`onSuccess`), gọi `queryClient.invalidateQueries(...)` để revalidate server state.
  - Thực hiện điều phối bulk operations (nếu backend chưa có bulk API) tại tầng hook/action, sau đó invalidate query cache 1 lần duy nhất.

### 3. Tầng Validation & Error Handling
- **Form Schemas (`schemas.ts`):** Định nghĩa validation rule bằng Zod (required, min, max, format...).
- **Form Component:** Sử dụng `useForm({ resolver: zodResolver(schema), mode: "onTouched" })`.
- **Global Toast Host (`ToastHost.tsx`):**
  - Cắm tại root layout (`App.tsx`).
  - Đăng ký `api.onError((err) => toast.error(err.userMessage))`.
  - Component submit form chỉ cần `await mutation.mutateAsync(data)`, không cần viết `catch` để hiển thị toast lỗi thủ công trừ khi cần xử lý nhánh logic đặc thù.
- **QueryClient Retry Configuration (`queryClient.ts`):**
  ```typescript
  retry(failureCount, error) {
    if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
      return false;
    }
    return failureCount < 2;
  }
  ```

---

### Positive Consequences

1. **Codebase cực kỳ trong sạch và dễ dự đoán:** Mỗi file chỉ làm đúng một việc duy nhất theo chuẩn Clean Code.
2. **Hiệu năng và Cache tối ưu:** Không bị duplicate network requests, server state được deduplicate và đồng bộ tự động.
3. **Trải nghiệm người dùng đồng nhất:** Toàn bộ thông báo lỗi và validation hiển thị nhất quán bằng tiếng Việt chuẩn hóa, không lộ mã lỗi hay lỗi kỹ thuật tiếng Anh.

### Negative Consequences

* Đội ngũ phải tuân thủ nghiêm ngặt nguyên tắc chia tách tầng, không được tiện tay viết logic xử lý dữ liệu trực tiếp trong UI component hay service.
