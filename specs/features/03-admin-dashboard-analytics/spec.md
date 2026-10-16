# Spec: Admin Dashboard & Operations Analytics

> **Decisions**:
> **Contracts**:

## Overview

Xây dựng trang Bảng điều khiển Quản trị (Admin Dashboard) tại tuyến đường `/` (`/dashboard`).
Màn hình cung cấp cho quản trị viên cái nhìn toàn diện về tình hình kinh doanh thông qua 4 thẻ KPI chỉ số chính, biểu đồ so sánh doanh thu theo mốc thời gian (7, 14, 30 ngày), bảng xếp hạng sản phẩm bán chạy, danh sách việc cần xử lý khẩn cấp (To-do) và bảng xem nhanh các đơn hàng mới nhất.

## Feature Type

<!-- Check one to determine which review steps are required -->
- [ ] Small bugfix (< 30 min) — commit message only, no spec needed
- [x] Simple UI / Logic feature — basic review
- [ ] Feature with API / business logic — + test review
- [ ] Sensitive feature (auth, payment, data export) — + security review
- [ ] Large refactor — + performance review

## User Stories

- Là một Quản trị viên, tôi muốn theo dõi tổng doanh thu, số lượng đơn hàng mới, số sản phẩm đang bán và số tài khoản khách hàng trên 4 thẻ KPI với chỉ số tăng trưởng phần trăm rõ ràng.
- Là một Quản trị viên, tôi muốn chuyển đổi giữa các khoảng thời gian 7 ngày, 14 ngày và 30 ngày để xem biểu đồ biến động doanh thu so sánh trực tiếp với kỳ trước đó.
- Là một Quản trị viên, tôi muốn nhìn thấy ngay các công việc cần làm (đơn hàng CONFIRMED chờ giao, SKU sắp hết hàng) để xử lý kịp thời.
- Là một Quản trị viên, tôi muốn xem nhanh danh sách các đơn hàng mới nhất và có thể điều hướng thẳng đến trang Quản lý đơn hàng.

## User Journey & Dashboard Flow

```mermaid
flowchart TD
    Visit["Truy cập / hoặc /dashboard"] --> Fetch["Lấy dữ liệu Dashboard (theo range: 7/14/30 ngày)"]
    Fetch --> KPI["Render 4 Thẻ KPI (Doanh thu, Đơn hàng, Sản phẩm, Khách hàng)"]
    Fetch --> Chart["Render Biểu đồ Doanh thu (Kỳ này vs Kỳ trước)"]
    Fetch --> SideCards["Render Top Sản phẩm & Việc cần làm (To-do)"]
    Fetch --> Recent["Render Bảng Đơn hàng mới nhất"]
    KPI --> ChangeRange["Bấm chọn 7/14/30 ngày"] --> Fetch
    Recent --> ClickOrder["Click mã đơn"] --> NavOrder["Chuyển sang trang /orders"]
```

## Component Architecture (Single Responsibility)

```
src/
├── utils/
│   └── format.ts               ← Hàm tiện ích thuần túy (formatCurrency, formatDate, formatNumber)
├── services/
│   └── dashboard.service.ts    ← Tầng dữ liệu & tính toán KPI theo khoảng ngày (7, 14, 30)
├── components/
│   └── dashboard/
│       ├── KpiCard.tsx         ← Thẻ đơn lẻ hiển thị 1 chỉ số KPI + badge tăng trưởng
│       ├── KpiGrid.tsx         ← Lưới 4 thẻ KPI
│       ├── RevenueChart.tsx    ← Biểu đồ đường SVG tối ưu so sánh kỳ này vs kỳ trước
│       ├── TopProductsCard.tsx ← Danh sách sản phẩm bán chạy nhất
│       ├── TodoListCard.tsx    ← Danh sách việc cần xử lý gấp
│       └── RecentOrdersCard.tsx← Bảng đơn hàng phát sinh gần nhất
└── pages/
    └── DashboardPage.tsx       ← Container page ghép nối các thành phần độc lập
```

## Acceptance Criteria

### AC-1: Hiển thị 4 Thẻ Chỉ số KPI
Given người dùng đang ở trang Dashboard
When dữ liệu được nạp
Then hiển thị đầy đủ 4 thẻ:
1. "Tổng doanh thu" (định dạng tiền tệ VND, ví dụ `₫145,280,000`, kèm % tăng trưởng so với kỳ trước).
2. "Đơn hàng mới" (tổng số đơn, kèm số đơn đang chờ xử lý `CONFIRMED`).
3. "Sản phẩm đang bán" (tổng số sản phẩm & SKU, số bản nháp `DRAFT`).
4. "Khách hàng" (tổng số khách hàng, số tài khoản bị `SUSPENDED`).

### AC-2: Bộ lọc Khoảng Thời gian (7, 14, 30 ngày)
Given người dùng click chọn tab khoảng thời gian "7 ngày", "14 ngày" hoặc "30 ngày"
When khoảng thời gian thay đổi
Then dữ liệu KPI và biểu đồ doanh thu tự động tính toán lại tương ứng với mốc thời gian được chọn, hiển thị chú thích so sánh với khoảng thời gian tương đương của kỳ trước.

### AC-3: Biểu đồ So sánh Doanh thu (Revenue Chart)
Given biểu đồ doanh thu được render
When người dùng xem đồ thị
Then biểu đồ hiển thị hai chuỗi dữ liệu rõ ràng: đường nét liền biểu thị kỳ hiện tại, đường nét đứt biểu thị kỳ trước đó để so sánh trực quan; có legend chú thích.

### AC-4: Thẻ Top Sản phẩm & Danh sách Việc cần làm
Given phần thân trang Dashboard
When render hoàn tất
Then hiển thị danh sách Top 5 sản phẩm bán chạy kèm doanh thu; và Thẻ Việc cần làm liệt kê các đầu việc cảnh báo (đơn hàng cần giao, sản phẩm chưa có giá bán, tồn kho thấp).

### AC-5: Bảng Đơn hàng Mới nhất & Chuyển hướng
Given bảng "Đơn hàng mới nhất" trên Dashboard
When người dùng click "Xem tất cả" hoặc click vào mã đơn hàng
Then ứng dụng chuyển hướng mượt mà đến trang `/orders`.

## Technical Constraints

- Áp dụng nguyên lý Single Responsibility (SRP): mỗi component chỉ đảm nhận một nhiệm vụ duy nhất, không gọi API dư thừa hay import thư viện không sử dụng.
- Dùng SVG thuần cho biểu đồ thay vì kéo thư viện nặng ngoài, đảm bảo render tức thì, không giật lag và 100% testable trong JSDOM.
- Formatting chuẩn: Tiền tệ VND (`Intl.NumberFormat('vi-VN')`), ngày tháng chuẩn Việt Nam.

## Out of Scope

- Xuất báo cáo doanh thu ra Excel / PDF (sẽ nằm ở phân hệ báo cáo chuyên sâu).

## Open Questions

- Không còn câu hỏi tồn đọng.

## Changelog

<!-- Lines are appended by `speckit-ai done`. Do not edit by hand. -->
- 2026-10-16 · 03-admin-dashboard-analytics · Quản trị viên cần một bức tranh tổng thể tức thì về sức khỏe kinh doanh và các hành động cần can thiệp khẩn cấp ngay ... · review: code, test, security, performance · chi tiết: .history/2026-10-16-03-admin-dashboard-analytics
