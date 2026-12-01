# Database: PostgreSQL 17

**Decision:** PostgreSQL 17 as the single source of truth for inventory, reservations and idempotency keys.

## Requirements mapped to DB features
| TASK.md rule | PostgreSQL feature |
|---|---|
| Never reserve more than is available | `CHECK (reserved >= 0 AND reserved <= total)` + atomic `UPDATE … WHERE total - reserved >= $qty` |
| Concurrent reservations of the same product | Row-level locks (`SELECT … FOR UPDATE`); MVCC readers do not block |
| Multi-product reservation is all-or-nothing | ACID transaction; rows locked in `ORDER BY id` to avoid deadlocks |
| Pending reservations expire after 10 minutes | Expiry worker uses `FOR UPDATE SKIP LOCKED`; status `PENDING → EXPIRED` in one transaction |
| Retried / interrupted requests | `UNIQUE (user_id, idempotency_key)` + `INSERT … ON CONFLICT` |
| Admin adjusts inventory | The same `CHECK` rejects a total below the reserved quantity |

## Comparison
| Metric | PostgreSQL 17 | MySQL 8 | MongoDB | Redis (primary) | Source |
|---|---|---|---|---|---|
| Multi-row ACID transactions | Yes | Yes (InnoDB) | Yes (since 4.0) | `MULTI/EXEC`, no rollback | [1][4][6] |
| Default transaction time limit | None | None (lock wait 50 s) | 60 s | n/a | [4][5] |
| `CHECK` constraints enforced | Yes | Since 8.0.16 | No | No | [1][5] |
| `SKIP LOCKED` | Since 9.5 | Since 8.0.1 | No | No | [1][5] |
| Durability default | WAL fsync on commit | Redo log flush on commit | Journaled writes | AOF `everysec`: up to ~1 s loss | [6] |
| Developer usage (SO 2025) | 55.6% (#1) | 40.5% | 24% | 28% | [7] |

## Weighted score
| Criterion | Weight | PostgreSQL | MySQL | MongoDB | Redis |
|---|---|---|---|---|---|
| Rules enforced in the DB (CHECK, UNIQUE, FK) | 30 | 5 | 4 | 2 | 1 |
| Concurrency primitives (row locks, SKIP LOCKED) | 25 | 5 | 5 | 3 | 3 |
| Durability | 20 | 5 | 5 | 5 | 2 |
| Ecosystem and familiarity | 15 | 5 | 5 | 4 | 4 |
| Horizontal write scaling | 10 | 3 | 3 | 5 | 5 |
| **Total (/100)** | 100 | **96** | 90 | 69 | 51 |

## Why
- All 6 inventory rules are enforced by the database, so even an app bug cannot oversell.
- `SKIP LOCKED` lets several expiry workers run in parallel with no double release.
- The most-used database (55.6%, SO 2025) [7].

## Connection budget
| Item | Number | Source |
|---|---|---|
| Memory per PostgreSQL connection | ~1.5–14.5 MB | [3] |
| Memory per PgBouncer client connection | ~2 kB | [8] |
| Default `max_connections` | 100 | [2] |
| Recommended pool size | (2 × CPU cores) + effective spindles | [9] |

## Trade-offs
| Trade-off | Mitigation |
|---|---|
| A single primary limits write throughput | Short transactions; read replicas for catalogue reads; partition inventory if needed |
| Hot product = row-lock queue | Keep lock time in single-digit ms |
| Process per connection | PgBouncer in transaction mode |

## Sources
1. [PostgreSQL docs: SELECT FOR UPDATE / SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE) · [Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
2. [PostgreSQL docs: Connection settings](https://www.postgresql.org/docs/current/runtime-config-connection.html)
3. [AWS: Resources consumed by idle PostgreSQL connections](https://aws.amazon.com/blogs/database/resources-consumed-by-idle-postgresql-connections)
4. [MongoDB docs: Transactions production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/)
5. [MySQL 8.0 Reference Manual](https://dev.mysql.com/doc/refman/8.0/en/)
6. [Redis docs: Persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) · [Transactions](https://redis.io/docs/latest/develop/interact/transactions/)
7. [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/technology)
8. [PgBouncer features](https://www.pgbouncer.org/features.html)
9. [HikariCP: About Pool Sizing](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing)
