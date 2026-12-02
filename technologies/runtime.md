# Runtime: Node.js 26 LTS + Express 5

**Decision:** Node.js 26 (LTS) running an Express 5 API, layered as router → controller → service → repository.

## Requirements
| TASK.md need | Runtime requirement |
|---|---|
| Many users reserving at once | High concurrency for I/O-bound requests |
| Correctness under concurrency | Enforced by the database transaction, not by app threads |
| 100,000 concurrent users (Q6) | Stateless processes that scale horizontally |
| Customer/admin roles | Middleware chain: authenticate → authorize role → check ownership |

## Workload profile
| Step in `POST /reservations` | Cost |
|---|---|
| Parse and validate JSON | microseconds (CPU) |
| `BEGIN` → lock product rows → insert → `COMMIT` | milliseconds (DB round trips + lock wait) |
| Serialize response | microseconds (CPU) |

If a hot product row is locked for ~2 ms per transaction, that row caps at ~500 reservations/s. That cap is the same in any runtime, so the database sets the limit.

## Runtime comparison
| Metric | Node.js | Go | Java / Spring | Source |
|---|---|---|---|---|
| TechEmpower R23 Fortunes (DB + template) | Express: 78,136 RPS | Express ≈ 23% of Go Fiber | — | [1][2] |
| Concurrency model | Event loop per process | Goroutines on all cores | Thread pool / virtual threads | [3] |
| Same language as the frontend | Yes | No | No | — |
| Support window | v26 EOL 2029-04-30 | ~12 months per release | — | [4] |

## Framework comparison
| Metric | Express 5 | Fastify 5 | NestJS | Source |
|---|---|---|---|---|
| Hello-world req/s (fastify.dev) | 59,754 | 88,171 (1.5x) | — | [5] |
| Hello-world req/s (fastify/benchmarks CI) | ~10,149 | ~47,571 (4.7x) | — | [6] |
| Developer usage (SO 2025) | ~20% | lower | lower | [7] |
| Async errors forwarded automatically | Yes (v5) | Yes | Yes | [8] |
| Learning curve | Low | Medium | High (DI, decorators) | — |

## Weighted score
| Criterion | Weight | Node + Express | Node + Fastify | Go | Java / Spring |
|---|---|---|---|---|---|
| Fit for an I/O-bound, DB-limited workload | 25 | 4 | 4 | 5 | 4 |
| One language across FE/BE | 25 | 5 | 5 | 1 | 1 |
| Ecosystem and familiarity | 20 | 5 | 4 | 4 | 5 |
| Delivery speed | 15 | 5 | 4 | 3 | 2 |
| Raw throughput | 15 | 2 | 4 | 5 | 4 |
| **Total (/100)** | 100 | **86** | 85 | 70 | 63 |

## Why
- The bottleneck is row-lock time in PostgreSQL, not runtime CPU.
- One language across the stack: the same tools, patterns and Zod validation on both sides.
- Express 5 forwards rejected promises to the error middleware, so no async wrapper is needed [8].
- Express is the most widely used Node framework (~20%), so reviewers can read it quickly [7].

## Scaling path
| Step | Change |
|---|---|
| 1 | One Node process per vCPU (`cluster` or one container per core) |
| 2 | N stateless containers behind a load balancer |
| 3 | PgBouncer between the app and PostgreSQL (see database.md) |

## Trade-offs
| Trade-off | Mitigation |
|---|---|
| CPU-heavy work blocks the event loop | No CPU-heavy work on the request path; monitor event-loop delay |
| Lower raw throughput than Go / Fastify | Horizontal scale-out; the database is the ceiling |

## Sources
1. [TechEmpower Framework Benchmarks, Round 23](https://www.techempower.com/benchmarks/) (2025-02-24)
2. [Backend framework ranking using TechEmpower R23 data](https://dev.to/tuananhpham/popular-backend-frameworks-performance-benchmark-1bkh)
3. [Node.js docs: cluster](https://nodejs.org/api/cluster.html)
4. [Node.js release schedule](https://github.com/nodejs/release)
5. [fastify.dev/benchmarks](https://fastify.dev/benchmarks/) (updated 2026-08-17)
6. [github.com/fastify/benchmarks](https://github.com/fastify/benchmarks)
7. [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/technology)
8. [Express docs: Error handling](https://expressjs.com/en/guide/error-handling.html)
