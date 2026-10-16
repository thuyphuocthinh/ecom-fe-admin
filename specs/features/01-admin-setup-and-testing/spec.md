# Spec: Admin Project Setup & Test Infrastructure

> **Decisions**:
> **Contracts**:

## Overview

Thiết lập khung dự án cơ sở cho ứng dụng Quản trị Ecom Admin Portal tại thư mục `frontend/admin` sử dụng React 19, TypeScript, Vite và Tailwind CSS.
Cung cấp đầy đủ hạ tầng kiểm thử tự động với Vitest, `@testing-library/react`, `@testing-library/user-event` và `jest-dom` matchers để hỗ trợ quy trình Spec-Driven Development (SDD) xuyên suốt toàn bộ vòng đời phát triển của dự án.

## Feature Type

<!-- Check one to determine which review steps are required -->
- [ ] Small bugfix (< 30 min) — commit message only, no spec needed
- [ ] Simple UI / Logic feature — basic review
- [x] Feature with API / business logic — + test review
- [ ] Sensitive feature (auth, payment, data export) — + security review
- [ ] Large refactor — + performance review

## User Stories

- Là một Lập trình viên / Quản trị viên hệ thống, tôi muốn dự án `frontend/admin` có một bộ khung chuẩn mực với đầy đủ công cụ build, lint, typecheck và test runner để có thể tự tin phát triển các tính năng quản trị mà không lo vỡ logic hay hồi quy.
- Là một thành viên trong nhóm phát triển, tôi muốn chạy lệnh kiểm thử `pnpm test` (hoặc `npm test`) và nhận được kết quả kiểm tra tức thì trong môi trường `jsdom`.

## User Journey & Architecture Flow

```mermaid
flowchart TD
    Init["pnpm install / npm install"] --> ConfigCheck["Vite + TS + Tailwind + Vitest Config"]
    ConfigCheck --> DevServer["pnpm dev (localhost:3005)"]
    ConfigCheck --> TestRunner["pnpm test (Vitest + JSDOM)"]
    TestRunner --> Matchers["@testing-library/jest-dom matchers"]
    TestRunner --> Components["React Component Tests & Mocks"]
    ConfigCheck --> BuildRunner["pnpm build (Vite build + Typecheck)"]
```

## Component Architecture & Project Structure

```
frontend/admin/
├── package.json              ← Dependencies (React 19, Vite, Vitest, Testing Library, Tailwind, Lucide, Sonner)
├── tsconfig.json             ← TypeScript strict configuration
├── tsconfig.node.json        ← TypeScript config cho Vite/Vitest
├── vite.config.ts            ← Vite configuration + path aliases (@/* -> src/*)
├── vitest.config.ts          ← Vitest configuration (jsdom, setupFiles, globals)
├── index.html                ← Single Page Application entrypoint (font Plus Jakarta Sans, CSS tokens)
└── src/
    ├── index.css             ← Tailwind directives + CSS variables (--bg, --surface, --line, --accent, --ok, --bad)
    ├── main.tsx              ← React 19 bootstrap entry
    ├── App.tsx               ← Base layout shell placeholder & smoke test target
    ├── App.spec.tsx          ← Baseline smoke test verifying React DOM & Vitest
    ├── test/
    │   └── setup.ts          ← @testing-library/jest-dom setup & cleanup
    ├── types/                ← Global TypeScript types
    └── utils/                ← Helper utilities (cn / cx)
```

## Acceptance Criteria

### AC-1: Khởi tạo Project Config & Dependencies
Given thư mục `frontend/admin`
When các file `package.json`, `tsconfig.json`, `vite.config.ts` được khởi tạo
Then các dependencies bao gồm `react`, `react-dom`, `vite`, `@tailwindcss/vite` (hoặc PostCSS Tailwind), `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `lucide-react`, `sonner` được định nghĩa chính xác và có thể cài đặt được.

### AC-2: Hạ tầng Kiểm thử Tự động (Vitest & Testing Library)
Given cấu hình `vitest.config.ts` và `src/test/setup.ts`
When lệnh `pnpm test` (hoặc `npm test` / `npx vitest run`) được thực thi
Then Vitest khởi động với môi trường `jsdom`, nạp đầy đủ các matchers của `@testing-library/jest-dom` (như `.toBeInTheDocument()`, `.toHaveClass()`), tự động dọn dẹp DOM sau mỗi test case, và chạy các file có định dạng `*.spec.ts` và `*.spec.tsx`.

### AC-3: Baseline Smoke Test (App.spec.tsx)
Given component `App.tsx` render tiêu đề thương hiệu "Ecom Admin Portal" và nút bấm tương tác
When chạy test `App.spec.tsx` với `@testing-library/react` và `@testing-library/user-event`
Then test case tìm thấy phần tử qua accessibility role `screen.getByRole('heading', { name: /ecom admin portal/i })` và xác nhận tương tác click thành công.

### AC-4: Thiết lập CSS Tokens & Font chuẩn
Given file `index.html` và `src/index.css`
When trang web được tải trên trình duyệt
Then hệ thống CSS custom properties được áp dụng đúng bảng màu từ `ecom-admin.html` (`--bg`, `--surface`, `--line`, `--accent`, `--ok`, `--warn`, `--bad`) cùng font chữ Plus Jakarta Sans và JetBrains Mono.

## Technical Constraints

- Không làm ảnh hưởng hoặc xung đột với monorepo `frontend/ecom-ui`.
- Cấu hình alias `@/*` trỏ về `./src/*` đồng nhất giữa `vite.config.ts`, `tsconfig.json`, và `vitest.config.ts`.
- Sử dụng phiên bản React 19 tương thích với hệ sinh thái hiện tại của dự án.

## Out of Scope

- Triển khai logic nghiệp vụ của các trang Dashboard, Products, Orders, Users, Inventory (sẽ thực hiện ở các spec tiếp theo).
- Kết nối mạng thật tới NestJS backend.

## Open Questions

- Không còn câu hỏi tồn đọng.

## Changelog

<!-- Lines are appended by `speckit-ai done`. Do not edit by hand. -->
- 2026-10-16 · 01-admin-setup-and-testing · Thư mục frontend/admin hiện tại còn trống, cần một khung dự án React hiện đại, chuẩn TypeScript và Vite (kế thừa cấu ... · review: code, test, security, performance · chi tiết: .history/2026-10-16-01-admin-setup-and-testing
