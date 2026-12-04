# Inventory Reservation System

Customers browse limited-stock products, add them to a cart and **reserve** them: the stock is held for **10 minutes** until they confirm the purchase or cancel. Admins manage the inventory and review every reservation.

The core promise: **stock is never oversold**, even when many customers reserve the same product at the same moment, requests are retried, or reservations expire.

| Part | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS, TanStack Query, Zustand, React Hook Form, Zod |
| Backend | Node.js 24, Express 5, TypeScript, Prisma, Zod, JWT |
| Database | PostgreSQL 18 |
| Tests | Vitest + Supertest integration tests against a real PostgreSQL test database |

More detail: [OVERVIEW.md](OVERVIEW.md) (product and design), [technologies/](technologies/) (why each technology), [standards/](standards/) (coding standards).

---

## Run it locally

### 1. Prerequisites
- **Node.js 24** and npm
- **PostgreSQL 18**, installed locally. Docker is not required, but if you have it, this one line starts a matching database:
  ```bash
  docker run --name inventory-db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:18
  ```

Create the database:
```bash
psql -U postgres -c "CREATE DATABASE inventory;"
```

### 2. Backend (API on http://localhost:4000)
```bash
cd backend
cp .env.example .env        # then edit .env (see below)
npm install                 # also generates the Prisma client
npm run db:deploy           # creates the tables (versioned SQL migrations)
npm run db:seed             # creates the admin account from SEED_ADMIN_* in .env
npm run dev
```

In `backend/.env`, set at least:
| Variable | What to put |
|---|---|
| `DATABASE_URL` | Your PostgreSQL connection, e.g. `postgresql://postgres:password@localhost:5432/inventory` |
| `JWT_SECRET` | At least 32 random characters. Generate one: `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"` |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | The admin account the seed creates (password at least 8 characters) |

The other variables have working defaults (see `backend/.env.example`). The API refuses to start if a setting is missing or invalid, and says which one.

### 3. Frontend (app on http://localhost:5173)
In a second terminal:
```bash
cd frontend
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:4000 works as is
npm install
npm run dev
```

### 4. Use it
| Role | How to sign in |
|---|---|
| Customer | Open http://localhost:5173, choose **Register** and create an account |
| Admin | Open http://localhost:5173/admin/login and use `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` |

Start as the admin: add a few products with stock. Then, as a customer, add them to the cart and reserve.

> On Windows (PowerShell or cmd), use `copy .env.example .env` instead of `cp`.

---

## Run the tests

The tests run the real API against a **separate test database**, which they empty on every run. For safety they refuse to run unless the database name ends in `_test`.

```bash
psql -U postgres -c "CREATE DATABASE inventory_test;"
cd backend
cp .env .env.test
```

In `backend/.env.test`, change two lines:
```
NODE_ENV=test
DATABASE_URL=postgresql://postgres:password@localhost:5432/inventory_test
```

Then:
```bash
npm test
```

The tests migrate the test database themselves. They cover overselling under concurrent requests, idempotent retries, all-or-nothing reservations, deadlock-free locking, expiry, cancel/complete races, ownership and admin-only access (29 tests).

---

## Useful scripts

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | API with reload on save |
| backend | `npm test` | Integration tests |
| backend | `npm run build` then `npm start` | Production build and run |
| backend | `npm run db:status` | Shows which migrations are applied |
| both | `npm run check` | Lint and format check (Biome) |
| both | `npm run typecheck` | Type check |

---

## Questions from the challenge

### 1. How does the system keep inventory correct when multiple users reserve the same product concurrently?
The stock check and the update happen in **one SQL statement**:
`UPDATE products SET reserved = reserved + qty WHERE total - reserved >= qty`.
PostgreSQL locks the row, so a second buyer waits, re-checks the new numbers and gets `409 INSUFFICIENT_STOCK` if nothing is left. A database `CHECK (reserved <= total)` blocks overselling even if the code has a bug.

### 2. What happens when a request succeeds but the client does not receive the response and retries?
Each reserve request sends an **`Idempotency-Key`**, and the cart reuses the same key on every retry. A unique index on `(customer, key)` means a retry gets back the **same reservation** (`200`) and no extra stock is held. The same key with different items is refused (`409`). Complete and cancel are also safe to repeat.

### 3. How do you ensure a reservation containing multiple products does not end up partially completed?
The whole reservation runs in **one transaction**. If any product is short, everything is **rolled back**, including items already held. Products are always locked in the same order (by id), so two carts sharing products never deadlock.

### 4. How does the system handle expired or cancelled reservations and make inventory available again?
- **Cancel** (customer or admin) changes the status and releases the stock in one transaction.
- **Expiry:** a background job runs every 30 seconds and releases overdue reservations. `FOR UPDATE SKIP LOCKED` lets several servers run it safely.
- A status can change only `WHERE status = 'PENDING'`, so when cancel, complete and expiry race, only one wins and stock is released **once**.
- After 10 minutes the API already shows the reservation as `EXPIRED`, even before the job runs.

### 5. What failure scenarios did you consider, and how does the application recover from them?
| Scenario | Handling |
|---|---|
| Many buyers for the last units | Atomic update; the others get a clear 409 |
| Lost response or double click | Idempotency key returns the same reservation |
| One cart item is short | Full rollback; the customer sees which item and how many are left |
| Complete, cancel and expiry racing | Only one status change wins; stock moves once |
| Crash in the middle of a request | The transaction never commits, so nothing is half-saved |
| Restart or database briefly down | The expiry job catches up and retries; `/health` reports 503 |
| Admin lowers stock below held units | Refused with `409 STOCK_BELOW_RESERVED` |
| Expired access token | The frontend refreshes it once from the cookie and repeats the call |

### 6. If the application suddenly had to support 100,000 concurrent users, where would you expect the first bottleneck or failure to appear? What would you change?
**The database comes first:** too many connections, and many buyers waiting on the same hot product row.
I would add a connection pooler (PgBouncer), run more API instances behind a load balancer (the API is stateless), serve the catalogue from a cache or read replica, add rate limiting, and queue reservations for very hot products.

### 7. What would you improve before considering this application production-ready?
Rate limiting and refresh-token rotation, a real payment step, monitoring and alerts, frontend and end-to-end tests, a CI pipeline, managed secrets and database backups.

### 8. How did you use AI during the challenge?
- **Where did AI help?** Writing the code. I understood the problem and made the decisions first, then used AI to implement them step by step.
- **What did I change or reject?** The code was refactored on my direction. For example, I made it follow the Dependency Inversion Principle and a proper LLD: services depend on repository interfaces, not on Prisma, and only the `di/` files choose the concrete classes. I also cross-checked the edge cases and requirements.
- **Which decisions did I make myself?** All of them, both the HLD and the LLD. Before any code, I wrote the project documents: the task breakdown, [OVERVIEW.md](OVERVIEW.md), [technologies/](technologies/) and [standards/](standards/).
