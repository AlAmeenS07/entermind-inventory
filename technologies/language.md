# Language: TypeScript (strict)

**Decision:** TypeScript with `"strict": true` for backend and frontend.

## Requirements
| TASK.md need | Language requirement |
|---|---|
| Validation and error handling | Typed request/response shapes, plus runtime validation |
| Frontend + backend | Typed DTOs on both sides, in the same language |
| Maintainability | Breaking changes fail the build, not production |

## Comparison
| Metric | TypeScript | JavaScript | Go | Source |
|---|---|---|---|---|
| Public JS bugs detectable by static typing | 15% (95% CI 11.5–18.5%) | 0% | n/a | [1] |
| Developer usage (SO 2025) | 43.6% | 66% | — | [2] |
| Runs in the browser | Yes | Yes | No | — |
| DTO definitions per entity (FE + BE) | 1 | 1 (untyped) | 2 | — |
| Runtime cost of types | 0 (erased at compile) | 0 | — | [3] |

## Weighted score
| Criterion | Weight | TS | JS | Go |
|---|---|---|---|---|
| Defect prevention | 30 | 5 | 2 | 5 |
| Single language across FE/BE | 25 | 5 | 5 | 2 |
| Ecosystem / hiring pool | 20 | 5 | 5 | 4 |
| Delivery speed | 15 | 4 | 5 | 3 |
| Raw performance | 10 | 3 | 3 | 5 |
| **Total (/100)** | 100 | **93** | 78 | 75 |

## Why
- Types catch 15% of shipped JS bugs at zero runtime cost [1].
- One language on both sides; each app defines its own DTO types and validates with Zod.
- Zod schemas give runtime validation, and their inferred types keep a single source of truth.

## Sources
1. Gao, Bird, Barr, *To Type or Not to Type*, ICSE 2017, [DOI 10.1109/ICSE.2017.75](https://doi.org/10.1109/ICSE.2017.75)
2. [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/technology)
3. [TypeScript TSConfig: strict](https://www.typescriptlang.org/tsconfig/#strict)
