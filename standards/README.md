# Engineering Standards

| File | Scope |
|---|---|
| [workflow.md](workflow.md) | Approval process, implementation roadmap, commits |
| [backend.md](backend.md) | Express API, Prisma, repository pattern, DTOs |
| [frontend.md](frontend.md) | React app structure and state |
| [ui.md](ui.md) | Visual design and UX rules |

## Core principles
| Principle | Rule in practice |
|---|---|
| KISS | The simplest code that is correct wins. No clever one-liners |
| YAGNI | Build only what TASK.md needs. No "might need later" layers, flags or options |
| DRY | Backend: extract on the third repetition. Frontend UI: extract on the second (see frontend.md) |
| Single source of truth | Validation schemas, constants and env are each defined once |
| Fail fast | Invalid env, input or state throws early with a clear message |
| Readable over short | A reviewer should understand a file in one read |

## Repository layout
```
/
├── backend/          # Express + Prisma API: own package.json, lockfile, node_modules, biome.json, tsconfig.json, .gitignore
├── frontend/         # React + Vite app: same, fully independent
├── .gitattributes    # repo-wide Git setting (LF line endings for every file, including docs)
├── technologies/     # Technology decision records
├── standards/        # These rules
└── README.md
```
`backend` and `frontend` are two independent npm projects: nothing is installed or configured at the root. Run every command inside the app's folder (`cd backend && npm run dev`). Shared settings (strict TypeScript options, Biome formatting) are kept identical in both apps by hand.

No shared package: each app owns its own Zod schemas, DTO/response types and constants (see backend.md and frontend.md). The backend is the source of truth for the API contract; a change to a request or response shape updates both apps in the same commit.

## File and folder naming
| Item | Convention | Example |
|---|---|---|
| Folders | kebab-case | `reservations/`, `ui/` |
| Files | `<name>.<role>.ts(x)`, name in kebab-case | `reservation.service.ts`, `product-table.component.tsx` |
| Classes, types, components | PascalCase | `ReservationService`, `ProductDto` |
| Interfaces | PascalCase with an `I` prefix | `IReservationService`, `IProductRepository` |
| Functions, variables | camelCase | `createReservation` |
| Constants | UPPER_SNAKE_CASE | `RESERVATION_TTL_MINUTES` |
| Enums (as const objects) | PascalCase name, UPPER_SNAKE values | `ReservationStatus.PENDING` |

Custom React hooks are the exception: `use-<name>.ts` (the `use-` prefix already says what it is).

Common roles: `routes`, `controller`, `service`, `repository`, `mapper`, `schema`, `dto`, `types`, `constants`, `middleware`, `job`, `config`, `store`, `api`, `keys`, `page`, `component`, `container`, `interface`.

## Imports
| Rule | Example |
|---|---|
| Use the `@/` alias for anything under `src/` | `import { env } from '@/config/env.config'` |
| Relative imports only for files in the same folder | `import { mapReservation } from './reservation.mapper'` |
| Never use `../` | `../../services/x` is not allowed |
| Order: Node built-ins → packages → `@/` → `./`, with a blank line between groups | enforced by Biome (organize imports) |
| Named exports only | No `export default` (except where a tool requires it, e.g. config files) |

## TypeScript rules
- `strict: true` plus `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`.
- No `any`. Use `unknown` and narrow it.
- No non-null assertion (`!`) and no `@ts-ignore`.
- Exported functions declare their return types.
- Use `as const` objects instead of TS `enum`.

## Code hygiene
- Functions do one thing. Around 40 lines is a signal to split.
- Files stay small and focused: aim for ≤ 200 lines and one main responsibility per file. Split instead of growing a file.
- No magic numbers or strings. They go in `*.constants.ts`.
- Comments: every file starts with one `/** ... */` header that names the file and says what it does and why (tiny files: 1–3 lines). No comments inside the code, except a rare one-line note at genuinely tricky logic (for example concurrency or locking). Never repeat what the code says. No commented-out code.
- No `console.log`. Use the logger (backend) or nothing (frontend).
- No dead code, unused exports or unused dependencies.
- Biome formats and lints; `npm run check` must pass with 0 warnings in every app the step touches before it is reported done.
