# Workflow: Step-by-Step Approval

Every change goes through four stages. Nothing moves to the next stage without explicit approval from the project owner.

```
1. Propose  →  2. Approve  →  3. Implement  →  4. Evaluate  →  (approve) → commit → next step
```

## Work in small chunks
| Rule | Detail |
|---|---|
| One step at a time | Never work on two roadmap steps at once |
| Split big steps | If a step touches more than ~5 files or mixes concerns, split it into sub-steps (e.g. 7a schema, 7b repository, 7c service, 7d routes) and approve each one |
| Finish before moving on | A step is complete only when it works, is verified, and is approved. No half-done steps left behind |
| No hidden extras | Do not "also quickly fix" something outside the current step; note it for a later step instead |

## Explain while building
The project owner must understand every step well enough to explain it in an interview.

| When | Explain |
|---|---|
| In the proposal | What we are building, why it is needed (which TASK.md rule), and how it works, in simple words, with a small example |
| After implementing | Walk through the key code: what each file does, how a request flows through it, and which concepts it uses (e.g. transaction, row lock, idempotency) |
| New term or pattern | Define it in one simple sentence before using it |
| Questions | Answer them before moving to the next step |

## 1. Propose
Before writing any code, present:

| Section | Content |
|---|---|
| Goal | One sentence: what this step delivers |
| Explanation | Why it is needed and how it works, in simple words |
| Files | Exact paths to **add**, **edit** and **delete** |
| Approach | Short description of the design, with code sketches for key parts |
| Dependencies | Any new package, with a one-line reason |
| Verification | How the result will be checked (commands, manual steps) |
| Risks / questions | Anything that needs a decision |

## 2. Approve
- Wait for an explicit "approved" (or for change requests).
- Change requests mean revising the proposal and asking again.

## 3. Implement
- Implement **only** the approved scope.
- If the scope must change mid-way (an unexpected file, a new dependency), **stop and ask**.
- Follow every rule in `standards/`.

## 4. Evaluate
Report after implementing:

| Section | Content |
|---|---|
| Changes | Files added/edited/deleted, one line each |
| Walkthrough | How the new code works, step by step, with the key concepts explained |
| Standards check | The checklist below, ticked honestly |
| Verification | Actual commands run (typecheck, lint, manual API/UI checks) and their output. Never claimed without running |
| Known gaps | Anything not done or worth revisiting |
| Commit message | Proposed conventional commit message |

Commit only after the evaluation is approved.

## Definition of done (checklist per step)
- [ ] Only approved files changed
- [ ] Naming, folder and import rules followed (`@/` alias, dot-separated file names, one header comment per file)
- [ ] No `any`, magic numbers, `console.log` or dead code
- [ ] Inputs validated with Zod; errors go through the central error handler
- [ ] `npm run check` and `npm run typecheck` pass inside each changed app (`backend/`, `frontend/`)
- [ ] `npm test` passes when the backend changed
- [ ] Behaviour checked manually (API request or UI flow)
- [ ] No secrets in code; new env variables added to `.env.example`

## Never without explicit approval
Commit · push · delete files · add or upgrade dependencies · change database schema · change `standards/` or `technologies/`.

## Commits
Conventional Commits: `<type>(<scope>): <imperative summary>`

| Type | Use |
|---|---|
| feat | New behaviour |
| fix | Bug fix |
| refactor | Code change with no behaviour change |
| docs | Documentation only |
| chore | Tooling, config, dependencies |

Example: `feat(reservations): reserve multiple products in one transaction`

## Implementation roadmap
Each row is one approval step.

| # | Step | Output |
|---|---|---|
| 1 | Repository scaffold | Independent `backend/` and `frontend/` npm projects, each with its own tsconfig, Biome (lint + format), `.env.example` (local PostgreSQL `DATABASE_URL`), `.gitignore` |
| 2 | Database | Prisma schema, migrations (including CHECK constraints), admin seed |
| 3 | API foundation | env config, app/server split, logger, error classes, central error handler, validation middleware |
| 4 | Auth | Register/login, password hashing, token, `authenticate` and `authorize` middleware |
| 5 | Products | Customer listing; admin create/update/adjust stock |
| 6 | Reservations | Create (transaction + idempotency), list own, cancel, confirm |
| 7 | Expiry job | Background release of expired reservations (`SKIP LOCKED`) |
| 8 | Admin reservations | List and filter all reservations |
| 9 | Web scaffold | Vite, Tailwind theme tokens, router, providers, UI primitives, API client |
| 10 | Auth UI | Login/register, session store, route guards |
| 11 | Products + cart UI | Product list, cart store, checkout with idempotency key |
| 12 | Reservations UI | My reservations, countdown, cancel/confirm |
| 13 | Admin UI | Inventory management, reservation review |
| 14 | Integration tests | Vitest + Supertest against a real PostgreSQL test database: concurrency, idempotency, expiry, ownership |
| 15 | README | Setup/run instructions and answers to the TASK.md questions |
