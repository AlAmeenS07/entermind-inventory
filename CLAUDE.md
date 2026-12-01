# Project Rules for AI Assistants

This repository is the Inventory Reservation System (see TASK.md). Every change must follow the standards in `standards/`.

## Mandatory reading before any change
| File | Covers |
|---|---|
| [standards/README.md](standards/README.md) | Core principles, TypeScript rules, naming, imports |
| [standards/workflow.md](standards/workflow.md) | Step-by-step approval process (mandatory) |
| [standards/backend.md](standards/backend.md) | Layered API structure, simple repository pattern, SOLID, DTOs, env, errors |
| [standards/frontend.md](standards/frontend.md) | React structure, Tailwind CSS, Zustand, TanStack Query, React Hook Form, Zod |
| [standards/ui.md](standards/ui.md) | Colour palette, layout, responsiveness, what to avoid |

## Hard rules
1. **No change without approval.** Propose each step, wait for explicit approval, implement only that scope, then report an evaluation (see workflow.md).
2. **Small chunks, one at a time.** Split large work into small steps, fully complete and verify each step before starting the next, and never mix steps.
3. **Explain every step.** The project owner must understand each step: explain what, why and how in simple words, both before and after implementing.
4. Never commit, push, delete files, add dependencies or change these standards without explicit approval.
5. Keep it simple: no abstraction, file or dependency that the current step does not need.
6. If a standard conflicts with a requirement, stop and ask. Do not silently break either.
