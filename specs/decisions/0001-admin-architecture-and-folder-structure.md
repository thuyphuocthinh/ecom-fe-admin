# ADR-0001: Admin Architecture and Folder Structure Conventions

* Status: accepted
* Deciders: Project Lead, Admin Core Team
* Date: 2026-10-16

## Context and Problem Statement

Ban đầu, ứng dụng quản trị Admin gom các components theo nhóm lỏng lẻo (`src/components/dashboard`, `src/services/dashboard.service.ts`) và đặt `CommandPalette` bên trong thư mục `src/layouts/`. Điều này gây ra hai bất cập:
1. `CommandPalette` là một modal/dialog tìm kiếm toàn cục, không phải layout frame/scaffolding (`aside`, `header`, `main`).
2. Khi mở rộng sang các tính năng mới (`products`, `categories`, `orders`, `inventory`, `users`), việc tách rời components, services, hooks, types ở các thư mục xa nhau vi phạm nguyên tắc Co-location và Single Responsibility Principle (SRP).
3. Sử dụng trực tiếp `lucide-react` và inline `<svg>` làm phình to bundle size và vi phạm kiến trúc đóng gói icon chuẩn của hệ thống.

Cần một kiến trúc tổ chức thư mục chuẩn hóa (Feature-Driven Architecture) kế thừa triết lý của `ecom-ui/apps/shell`, đồng thời bảo toàn 100% design tokens của `ecom-admin.html`.

## Decision Drivers

* **Single Responsibility & Co-location:** Mọi tài nguyên thuộc về một feature (Components, React Query Hooks, API Services, Types, Utils) phải được gom chung trong một thư mục feature.
* **Separation of Concerns:** `src/layouts/` chỉ chịu trách nhiệm dựng khung Scaffold (Sidebar, Header, Breadcrumbs, AdminLayout).
* **Thin Container Pages:** Các file trong `src/pages/` chỉ đóng vai trò View Orchestrator mỏng kết nối route URL với feature module.
* **Asset & Icon Architecture:** Không dùng thư viện icon bên ngoài (`lucide-react`) hay viết inline `<svg>`. Mọi icon quản trị phải nằm trong `src/assets/icons/` và render qua `<Icon name="..." />`.
* **Design Token Integrity:** UI Primitives (`Button`, `Badge`, `Input`) phải tuân thủ nghiêm ngặt CSS variables và kích thước nhỏ gọn của `ecom-admin.html` (`h-8`, `text-[13px]`), không copy phong cách B2C to bản của `packages/ui`.

## Considered Options

* **Option 1: Phân tầng theo loại file (Type-based)**: `src/components/`, `src/hooks/`, `src/services/`, `src/types/`.
* **Option 2: Kiến trúc hướng tính năng (Feature-Driven Architecture)** kết hợp Shell Scaffolding và Core UI Primitives.

## Decision Outcome

Chọn **Option 2**, áp dụng cấu trúc thư mục chuẩn mực như sau:

```text
src/
├── assets/
│   ├── icons/                         # 27+ icon SVG modular (dashboard, orders, products...)
│   └── images/                        # Ảnh tĩnh, logo
├── components/
│   ├── common/                        # Icon.tsx, CommandPalette.tsx (Global Modals/Overlays)
│   └── ui/                            # Button.tsx, Input.tsx, Badge.tsx (chuẩn ecom-admin.html)
├── context/                           # AdminUIContext.tsx (theme, density, collapse)
├── features/                          # Feature-Driven Modules
│   ├── dashboard/                     # components/, services/, types/, index.ts
│   ├── products/                      # Sắp tới (Idea 4): components/, hooks/, services/, types/
│   ├── categories/                    # (Idea 5)
│   ├── orders/                        # (Idea 6)
│   ├── users/                         # (Idea 7)
│   └── inventory/                     # (Idea 8)
├── layouts/                           # Chỉ chứa Shell Scaffold (AdminLayout, Sidebar, Header, Breadcrumbs)
├── libs/
│   ├── api/                           # client.ts, session.ts, errors.ts, error-messages.ts, idempotency.ts
│   └── queryClient.ts                 # React Query v5 client tập trung
├── pages/                             # Container Pages mỏng kết nối Route
└── utils/                             # cx.ts, format.ts
```

### Positive Consequences

1. **Module hóa cao:** Khi phát triển tính năng mới (ví dụ `products`), lập trình viên chỉ cần thao tác trong `src/features/products/`.
2. **Dễ kiểm thử:** Unit test và component test đặt cạnh file nguồn (`*.spec.tsx`), đảm bảo tính cô lập.
3. **Hiệu năng vượt trội:** Không kéo theo `lucide-react`, số modules transform giảm từ 2.013 xuống 186 modules; build trong 270ms.
4. **Bảo toàn UI Design:** Giữ trọn vẹn phong cách Linear/Stripe Enterprise của `ecom-admin.html` cho các component `Button`, `Badge`, `Input`.

### Negative Consequences

* Cần tạo icon SVG riêng cho mỗi icon mới thay vì chỉ import từ thư viện có sẵn (tuy nhiên đảm bảo 100% kiểm soát bundle và zero dead code).
