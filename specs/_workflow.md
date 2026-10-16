# SDD Workflow — Admin App

## Cycle Overview

```
idea "X"                     → specs/ideas/x.md                 Backlog (optional)
start X [--affects=a,b]      → specs/active/x/                  Work in progress
   Step 1  targets/<feature>.md   Requirements + Acceptance Criteria
   Step 2  plan.md                Technical approach
   Step 3  tasks.md               Implementation checklist
   Step 4  implement              Code according to tasks.md
   Step 5  review.md              AI self-review
done                         → specs/features/<slug>/spec.md    Baseline (plan/tasks/review are archived)
```

`speckit-ai` runs the deterministic gates: `start`, `done`, `lint`, `status`.
The AI writes the content of each step.

---

## Where things live

```
specs/
├── _template.md            ← Spec template (lint compares specs against it)
├── _workflow.md            ← This file
├── ideas/<slug>.md         ← Backlog: one small file per idea
├── active/<name>/          ← Work in progress
│   ├── proposal.md         ← Why + what
│   ├── targets/<feature>.md   ← Draft spec of every feature this work creates or changes
│   ├── plan.md  tasks.md  review.md
│   ├── decisions/  contracts/
│   └── work.json           ← Baseline hashes (written by `start`, do not edit)
├── features/<slug>/        ← Finished features (source of truth)
│   └── spec.md             ← Ends with a ## Changelog
├── decisions/              ← ADRs
├── contracts/              ← Contracts shared across features
└── .history/               ← Archived work files. Do NOT read or edit.
```

---

## Testing Policy (Mandatory)
Every feature must have unit and component tests before `speckit-ai done`:
- Component tests via `@testing-library/react` and `vitest`.
- User interaction tests via `@testing-library/user-event`.
- API mock tests via `MSW` (Mock Service Worker) or local mock adapters.
