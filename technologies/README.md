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

## Measurements
| Metric | Tool | Target / result |
|--------|------|--------|
| Req/s and p95 latency, single instance | autocannon / k6 on `POST /reservations` | Not measured yet (production next step) |
| Oversell count under parallel reserves | Integration test (20 buyers for 5 units) | 0: done, exactly 5 reservations |
