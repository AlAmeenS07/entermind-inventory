# Technology Decisions

| Area | Decision | File |
|------|----------|------|
| Language | TypeScript (strict) | [language.md](language.md) |
| Runtime + HTTP framework | Node.js 24 LTS + Express 5 | [runtime.md](runtime.md) |
| Database | PostgreSQL 18 | [database.md](database.md) |
| Frontend | React 19 + Vite | [frontend.md](frontend.md) |

## Scoring method
- Criteria weights add up to 100 and come from the TASK.md business rules.
- Each option is scored 1–5 per criterion. Weighted score = Σ(weight × score) / 5, with a maximum of 100.
- Scores are engineering judgement based on the sourced numbers in each file.

## To be measured after the API is built
| Metric | Tool | Target |
|--------|------|--------|
| Req/s and p95 latency, single instance | autocannon / k6 on `POST /reservations` | Baseline for scaling |
| Oversell count, 50 parallel reserves on 10 units | Integration test | 0 |
