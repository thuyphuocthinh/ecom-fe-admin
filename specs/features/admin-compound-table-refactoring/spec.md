# Spec: Admin Compound Table Refactoring

> **Decisions**: 0003-unified-form-ui-primitives  
> **Contracts**: 

## Overview

Refactor toàn bộ hệ thống bảng danh sách quản trị trong Back-Office Admin (`frontend/admin`) sang mô hình Compound Components (`Table.*`). Thay thế logic chọn hàng loạt, bulk action bar, viền layout và loading/empty state đang bị lặp lại ở 5 bảng nghiệp vụ (`ProductTable`, `OrdersTable`, `InventoryTable`, `UsersTable`, `VouchersTable`) bằng một bộ UI Primitives chuẩn, nhỏ gọn, tuân thủ 100% token biến CSS Dark/Light mode và Compact Density.

## Feature Type

- [ ] Small bugfix (< 30 min) — commit message only, no spec needed
- [ ] Simple UI / Logic feature — basic review
- [ ] Feature with API / business logic — + test review
- [ ] Sensitive feature (auth, payment, data export) — + security review
- [x] Large refactor — + performance review

## User Stories

- As an **Admin Operator**, I want a unified, consistent multi-row selection experience across all management tables (Products, Orders, Inventory, Users, Vouchers) so that I can perform bulk actions smoothly.
- As a **Frontend Engineer**, I want a clean Compound Table component API so that I don't have to duplicate selection state, bulk action bars, and empty/loading rows every time a new table is created.

## Component Architecture

```text
Table.Root (TableContext: items, selectedIds, allSelected, isIndeterminate, toggleSelectAll, toggleRow, clearSelection)
├── Table.BulkBar (renders conditionally when selectedIds.length > 0)
└── Table.Container (overflow-x-auto + <table>)
    ├── Table.Header
    │   └── Table.Head (type="select" for select-all checkbox, or default text/actions)
    └── Table.Body (colSpan, isLoading, emptyMessage)
        └── Table.Row (key={item.id}, highlighted if isSelected)
            └── Table.Cell (type="select" for row checkbox, or custom content)
```

## State & Interaction Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Operator as Admin Operator
    participant Root as Table.Root (Context)
    participant Head as Table.Head (Select All)
    participant Row as Table.Row
    participant BulkBar as Table.BulkBar

    Operator->>Head: Click Checkbox "Chọn tất cả"
    Head->>Root: toggleSelectAll()
    Root->>Root: selectedIds = allItemIds
    Root-->>Row: isSelected = true (đổi màu nền sang accent-soft/40)
    Root-->>BulkBar: selectedIds.length > 0 => Hiển thị thanh thao tác

    Operator->>BulkBar: Click nút thao tác (ví dụ: "Đăng bán")
    BulkBar->>Operator: Thực thi callback nghiệp vụ
    BulkBar->>Root: clearSelection()
    Root-->>BulkBar: Ẩn thanh thao tác
```

## Acceptance Criteria

### AC-1: Compound Table Select-All and Indeterminate State
Given danh sách $N$ dòng dữ liệu trong bảng bất kỳ (`ProductTable`, `OrdersTable`, etc.)  
When người vận hành nhấp vào Checkbox ở `Table.Head type="select"`  
Then toàn bộ $N$ dòng đều được chọn, Checkbox chuyển sang trạng thái checked, và `Table.BulkBar` lập tức hiển thị.  
When người vận hành bỏ chọn 1 dòng  
Then Checkbox tại `Table.Head` tự động chuyển sang trạng thái `indeterminate` (gạch ngang) và `Table.BulkBar` cập nhật số lượng dòng đã chọn thành $N-1$.

### AC-2: Bulk Action Bar Execution and Auto Clean
Given có ít nhất một dòng đang được chọn (`selectedIds.length > 0`)  
When người vận hành nhấp vào một nút hành động bên trong slot của `Table.BulkBar` (ví dụ: "Đăng bán", "Gỡ bán", "Lưu trữ")  
Then callback tương ứng nhận đúng mảng `selectedIds`, và trạng thái chọn được dọn sạch (`clearSelection()`), thanh `Table.BulkBar` tự động ẩn đi.

### AC-3: Table Body Loading State
Given bảng đang tải dữ liệu từ API (`isLoading = true`)  
When bảng render  
Then `Table.Body` hiển thị chính xác 1 hàng với thông điệp "Đang tải dữ liệu…", phủ toàn bộ các cột thông qua thuộc tính `colSpan`, không render dữ liệu cũ hay hàng trống.

### AC-4: Table Body Empty State
Given bảng tải hoàn tất (`isLoading = false`) nhưng danh sách trả về là rỗng (`items.length === 0`)  
When bảng render  
Then `Table.Body` hiển thị 1 hàng thông báo không tìm thấy kết quả phù hợp, đúng chuỗi `emptyMessage` được truyền vào, và phủ đủ `colSpan`.

### AC-5: Complete Migration of All 5 Admin Tables
Given 5 component bảng hiện tại: `ProductTable`, `OrdersTable`, `InventoryTable`, `UsersTable`, `VouchersTable`  
When được refactor sang `Table.*` compound components  
Then không còn bất kỳ biến state `selectedIds` hay hàm `toggleSelectAll` tự chế nào trong các file feature component, và 100% test cases hiện có (`*.spec.tsx`) tiếp tục pass.

## Technical Constraints

- **Zero External Dependencies:** Tuyệt đối không cài thêm `@tanstack/react-table` hay thư viện headless ngoài. Tận dụng React 19 Context + Tailwind CSS.
- **Enterprise Compact Density:** Bảng phải bảo tồn class `text-xs`, `py-2.5 px-3`, viền `border-[var(--line)]` và nền `bg-[var(--surface)]`.
- **TypeScript Generic Constraint:** `Table.Root<T extends { id: string }>` đảm bảo an toàn kiểu dữ liệu tuyệt đối cho các items.

## Out of Scope

- Bổ sung tính năng kéo thả cột (column reordering) hoặc ẩn hiện cột động (column visibility toggling).
- Thay đổi logic API phân trang hoặc backend filtering.

## Open Questions

- [x] Có cần hỗ trợ bàn phím Space / Arrow navigation cho bảng không? -> Giữ nguyên accessibility cơ bản hiện tại của Checkbox primitive.

## Changelog

<!-- Lines are appended by `speckit-ai done`. Do not edit by hand. -->
- 2026-10-30 · admin-compound-table-refactoring · Hiện nay, cả 5 component bảng chính trong hệ thống Admin (ProductTable, OrdersTable, InventoryTable, UsersTable, Vouc... · review: test · chi tiết: .history/2026-10-30-admin-compound-table-refactoring
