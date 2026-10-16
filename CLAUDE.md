# CLAUDE.md — Ecom Admin Portal

Enterprise Admin Dashboard for Ecom platform.
Built with React 19, TypeScript, Vite, Tailwind CSS, and TanStack React Query.

## Tech Stack & Architecture
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (matching CSS variables system in `ecom-admin.html`)
- **Icons:** `lucide-react`
- **Notifications:** `sonner`
- **Data Fetching:** `@tanstack/react-query`
- **Routing:** `react-router`

## Testing Infrastructure (Mandatory)
- **Test Runner:** `vitest` with `jsdom` environment
- **DOM Testing:** `@testing-library/react`
- **User Interactions:** `@testing-library/user-event`
- **Matchers:** `@testing-library/jest-dom`
- **API Mocking:** `msw` / in-memory mock adapters

Every feature implemented via `speckit-ai` MUST include unit / component tests covering Acceptance Criteria before running `speckit-ai done`.

## Workflow & Spec-Driven Development (SDD)
All development follows `speckit-ai` located in `specs/`:
1. Ideas backlog: `specs/ideas/<slug>.md`
2. Start work: `npx speckit-ai start "<slug>"`
3. Step 1: Requirements & Acceptance Criteria (`targets/<feature>.md`)
4. Step 2: Technical Plan (`plan.md`)
5. Step 3: Implementation tasks checklist including Tests phase (`tasks.md`)
6. Step 4: Implement code & tests
7. Step 5: Review & Finish (`review.md` -> `npx speckit-ai done`)
