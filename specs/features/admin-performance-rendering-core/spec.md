# Spec: admin-performance-rendering-core

> **Decisions**: 
> **Contracts**: 

## Overview

Tối ưu hóa hiệu năng render cốt lõi (Phase 2 Rendering Core) cho Back-Office Admin (`frontend/admin`), tập trung vào việc triệt tiêu hiện tượng re-render thừa diện rộng và tối ưu hóa code-splitting cho các dialog nặng.

## Feature Type

- [ ] Small bugfix (< 30 min) — commit message only, no spec needed
- [ ] Simple UI / Logic feature — basic review
- [ ] Feature with API / business logic — + test review
- [ ] Sensitive feature (auth, payment, data export) — + security review
- [x] Large refactor — + performance review

## User Stories

- As an **Admin Manager**, I want the back-office dashboard and product tables to feel instant, with smooth search typing and lag-free shortcut navigation (`Ctrl + K`), so that managing products and orders is fast and pleasant.
- As a **Frontend Engineer**, I want modular, single-responsibility contexts and on-demand modal loading so that state changes in one modal or shortcut do not trigger re-render cascades across the app shell.

## Acceptance Criteria

### AC-1: Command Palette Context Isolation
Given quản trị viên đang ở bất kỳ trang quản trị nào (ví dụ `ProductsPage`, `SettingsPage`)  
When quản trị viên nhấn tổ hợp phím `Ctrl + K` hoặc click nút tìm kiếm nhanh để mở/đóng Command Palette  
Then modal `CommandPalette` mở/đóng mượt mà; các component không liên quan đến Command Palette (`Sidebar`, `DisplaySettingsCard`, bảng dữ liệu) hoàn toàn không bị re-render thừa.

### AC-2: State Colocation for Search Inputs
Given trang danh sách dữ liệu có bộ lọc tìm kiếm (`ProductsPage`, `OrdersPage`, v.v.)  
When người dùng gõ từng ký tự vào ô tìm kiếm  
Then ô tìm kiếm cập nhật giá trị hiển thị tức thời; Page cha và Table dữ liệu KHÔNG bị re-render theo từng ký tự gõ phím mà chỉ re-render một lần duy nhất sau khi thời gian debounce kết thúc.

### AC-3: Dynamic Import & On-Demand Dialog Loading
Given người dùng truy cập trang quản lý sản phẩm (`ProductsPage`)  
When trang vừa tải xong để xem danh sách bảng sản phẩm  
Then mã nguồn nặng của `ProductDialog` và `SkuDialog` chưa được tải về; chỉ khi người dùng click *"Thêm sản phẩm"* hoặc nút quản lý SKU thì component mới được nạp động on-demand.

## Technical Constraints

- **Zero Test Regressions:** 100% test suites hiện có của `frontend/admin` (62 files, 320 tests) tiếp tục PASS.
- **Backward Compatibility:** Các API công khai và phím tắt toàn cục (`Ctrl + K`, phím `[`) tiếp tục hoạt động chính xác.
- **Strict Mode Compliance:** Đảm bảo tương thích hoàn toàn với React 19.

## Out of Scope

- Thiết kế lại giao diện UI của Command Palette hay Dialogs.
- Thay đổi cấu trúc cơ sở dữ liệu hoặc API backend.

## Open Questions

## Changelog

- 2026-10-30 · admin-performance-rendering-core · Trong phân hệ Back-Office Admin (frontend/admin), kiểm toán hiệu năng (Phase 2 Roadmap) phát hiện 3 vấn đề gây suy gi... · review: test · chi tiết: .history/2026-10-30-admin-performance-rendering-core
