# Inventory Reservation System: Project Overview

## 1. What we are building
A web application where **customers** browse limited-stock products, add them to a cart, **reserve** them (stock is held for 10 minutes), and **confirm** to complete the reservation. **Admins** manage the inventory and review all reservations.

The core promise: **stock is never oversold**, even when many customers reserve the same product at the same moment, requests are retried, or reservations expire.

| Part | Technology |
|---|---|
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS + TanStack Query + Zustand |
| Backend | Node.js 26 + Express 5 + TypeScript |
| Database | PostgreSQL 17 via Prisma |
| Tests | Vitest + Supertest integration tests against a real PostgreSQL test database |
| Local run | Locally installed PostgreSQL 17 (connection string in `backend/.env` as `DATABASE_URL`) + two independent npm projects (`backend/`, `frontend/`). Docker is not required; the [README](README.md) has the setup steps and an optional one-line `docker run` for PostgreSQL |

## 2. Roles
| Role | How the account is created | Can do |
|---|---|---|
| **Customer** | Self-registers with email + password | Browse products, manage cart, reserve, confirm, cancel, view **own** reservations only |
| **Admin** | Created by the seed script (no public admin sign-up) | Create/edit/deactivate products, adjust stock, view and filter **all** reservations, cancel a pending reservation |

Access is enforced by the API on every request. The frontend only hides what a role cannot use.

## 3. Core concepts
| Concept | Meaning |
|---|---|
| **Total quantity** | Units physically in inventory and not yet sold |
| **Reserved quantity** | Units held by `PENDING` reservations |
| **Available** | `total - reserved`: what customers can still reserve |
| **Cart** | A list in the browser only. Adding to the cart does **not** hold stock |
| **Reservation** | A hold on one or more products for **10 minutes** |
| **Confirm** | Completes a pending reservation (API: `complete`). Units leave inventory permanently |
| **Idempotency key** | A unique ID sent with "Reserve", so a retried request never creates a second reservation |

Why the cart doesn't hold stock: carts are often abandoned. If adding to the cart locked stock, idle carts would block real buyers. Stock is held only when the customer explicitly clicks **Reserve**, and only for 10 minutes.

## 4. Reservation lifecycle
```
                  confirm (before expiry)
        ┌──────────────────────────────────▶ COMPLETED
        │
 PENDING ──── cancel (customer or admin) ──▶ CANCELLED
        │
        └──── 10 minutes pass ─────────────▶ EXPIRED
```

| From | Action | To | Stock effect |
|---|---|---|---|
| — | Reserve | `PENDING` | `reserved += qty` for every item |
| `PENDING` | Confirm (before `expiresAt`) | `COMPLETED` | `reserved -= qty`, `total -= qty` (units sold) |
| `PENDING` | Cancel | `CANCELLED` | `reserved -= qty` (back to available) |
| `PENDING` | Expiry job, after `expiresAt` | `EXPIRED` | `reserved -= qty` (back to available) |
| `COMPLETED` / `CANCELLED` / `EXPIRED` | Any action | No change | None; these are final states |

Rules:
- Only `PENDING` reservations can change. Every transition is a conditional update (`WHERE status = 'PENDING'`), so two competing actions (e.g. confirm and expiry at 9:59) can never both succeed.
- Confirm also requires `expires_at > now()`, so a reservation that is past its time cannot be completed even if the expiry job has not run yet. The API already shows it as `EXPIRED`.
- Repeating the **same** action is safe: confirming an already-completed reservation returns it unchanged (no error, no double sale).

## 5. Customer journey
| # | Customer does | System does |
|---|---|---|
| 1 | Registers / logs in | Creates account (role `customer`), starts a session |
| 2 | Opens the **catalogue** (home page) | Cards of active products with name, price and available quantity; search by name and pagination |
| 3 | Adds items to the cart | Saved in the browser per user (Zustand, persisted). Quantity limited to what is currently available |
| 4 | Opens the cart, clicks **Reserve** | Sends all items with the cart's idempotency key. In **one transaction**, each product's stock is reserved in product-id order. If **any** item lacks stock, nothing is reserved and the cart marks the product and how many are left. On success the cart is cleared |
| 5 | Sees the reservation page | Shows items, total, status `PENDING` and a countdown from the server's `expiresAt` |
| 6a | Clicks **Confirm reservation** | Reservation becomes `COMPLETED`; stock leaves inventory |
| 6b | Clicks **Cancel** (with confirmation) | Reservation becomes `CANCELLED`; stock is available again immediately |
| 6c | Does nothing for 10 minutes | The page shows "Expired" at once; the expiry job marks it `EXPIRED` and releases the stock |
| 7 | Opens **My reservations** | Only their own reservations, one status tab at a time (Pending first), paginated; each row opens its page |

## 6. Admin journey
| # | Admin does | System does |
|---|---|---|
| 1 | Logs in at `/admin/login` | Lands on **Products** (search, status filter, pagination) |
| 2 | Creates a product | Name, description, price, initial stock |
| 3 | Edits a product | Name, description, price. Active/inactive is a separate switch |
| 4 | Adjusts stock (e.g. +20 or −5) | Applied as a change, not an overwrite. Rejected with a clear message if the new total would drop below what is currently reserved |
| 5 | Deactivates a product (asks first) | Hidden from customers and cannot be newly reserved. Existing pending reservations stay valid and can still be confirmed |
| 6 | Opens **Reservations** | All reservations, filterable by status and searchable by customer email, paginated |
| 7 | Cancels a pending reservation (asks first) | Same rules as a customer cancel; stock is released, and the customer sees that an admin cancelled it |

Stock is adjusted by a **delta** (+/−) rather than set to an absolute number. If two admins adjust at once, both changes apply correctly instead of one overwriting the other.

## 7. Business rules (TASK.md mapping)
| TASK.md rule | How we implement it |
|---|---|
| Inventory is limited | `total` and `reserved` per product; available = `total - reserved` |
| Many users may reserve the same product at once | Atomic conditional update under a row lock: `UPDATE … SET reserved = reserved + qty WHERE total - reserved >= qty` |
| A reservation may contain several products | All items reserved in one transaction, locked in product-id order (no deadlocks); any failure rolls back everything |
| Pending reservations expire after 10 minutes | `expires_at = now + 10 min`; a background job releases expired ones with `FOR UPDATE SKIP LOCKED`; confirm also checks `expires_at` |
| Cancelling or expiring frees the inventory | `reserved -= qty` in the same transaction as the status change |
| Never reserve more than available | The atomic update above, plus database `CHECK (reserved >= 0 AND reserved <= total)` as a safety net |
| Repeated / interrupted requests stay correct | Reserve requires an `Idempotency-Key` (unique per user); confirm/cancel are safe to repeat because only `PENDING` can change |
| Admin adjustments keep reservations consistent | Delta adjustment rejected if `total` would go below `reserved`; deactivation never touches existing reservations |
| Customers access only their own reservations | Every customer query filters by the user ID from the session; another user's reservation returns 404 |

## 8. Limits and constants
| Constant | Value | Why |
|---|---|---|
| `RESERVATION_TTL_MINUTES` | 10 | TASK.md rule |
| `EXPIRY_SWEEP_INTERVAL_MS` | 30 000 | Expired stock returns within about 30 s; correctness never depends on it (confirm checks `expires_at`) |
| `EXPIRY_SWEEP_BATCH_SIZE` | 100 | Reservations expired per run; a full batch runs again at once |
| `MAX_ITEMS_PER_RESERVATION` | 20 | Keeps transactions short |
| `MAX_QUANTITY_PER_ITEM` | 1000 | Upper bound for one line |
| Pending reservation refresh | No polling | The page refetches once when the countdown reaches 0, after the customer's own actions, and on window focus |
| Money | Integer minor units (paise), currency INR | No floating-point rounding errors |

## 9. Data model
```
users ─────────< reservations ─────────< reservation_items >───────── products
```

| Table | Key columns | Constraints and indexes |
|---|---|---|
| `users` | `id` (UUID), `email`, `password_hash`, `role` (`CUSTOMER`/`ADMIN`), `created_at`, `updated_at` | `email` unique and lowercase (`CHECK (email = lower(email))`) |
| `products` | `id`, `name`, `description`, `price_minor`, `total_quantity`, `reserved_quantity`, `is_active`, `created_at`, `updated_at` | `CHECK (reserved_quantity >= 0 AND reserved_quantity <= total_quantity)`, `total_quantity >= 0`, `price_minor >= 0`; index `(is_active, name)` |
| `reservations` | `id`, `user_id`, `status`, `idempotency_key`, `expires_at`, `completed_at`, `cancelled_at`, `cancelled_by`, `expired_at`, `created_at`, `updated_at` | `UNIQUE (user_id, idempotency_key)`; status must match its timestamp (`COMPLETED` ⇔ `completed_at`, `CANCELLED` ⇔ `cancelled_at` + `cancelled_by`, `EXPIRED` ⇔ `expired_at`); indexes `(user_id, created_at DESC)`, `(status, created_at DESC)`, partial `(expires_at) WHERE status = 'PENDING'` for the expiry job |
| `reservation_items` | `id`, `reservation_id`, `product_id`, `quantity`, `unit_price_minor` | `UNIQUE (reservation_id, product_id)`, `quantity > 0`, `unit_price_minor >= 0`; index `(product_id)` |
| `refresh_tokens` | `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`, `created_at` | `token_hash` unique (only the SHA-256 hash is stored); index `(user_id)` |

- IDs are UUIDs generated by PostgreSQL (`gen_random_uuid()`); times are `timestamptz` (UTC); money is integer paise.
- `unit_price_minor` is copied at reservation time, so a later price change does not alter an existing reservation's total. The total is calculated from the items, not stored.
- `cancelled_by` records whether the customer or an admin cancelled.
- Nothing is hard-deleted: products are deactivated and reservations keep their final status.
- Every transaction locks products in the same order (by id), so deadlocks cannot happen. Reserve inserts the reservation row first, so a retry with the same key waits there before it locks any product.
- `reserved_quantity` always equals the sum of items in `PENDING` reservations, because each status change and its stock change happen in one transaction (asserted by an integration test).

## 10. API
All paths are under `/api/v1`. Success body `{ "data": … }`, error body `{ "error": { "code", "message", "details?" } }`.

**Auth**
| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a customer account (also signs in) |
| POST | `/auth/login` | Public | Customer sign-in |
| POST | `/auth/admin/login` | Public | Admin sign-in (each login refuses the other role) |
| POST | `/auth/refresh` | Refresh cookie | New access token (the refresh token is unchanged until it expires or logout) |
| POST | `/auth/logout` | Refresh cookie | End the session (revokes the refresh token, clears the cookie) |
| GET | `/auth/me` | Signed in | Current user and role |

**Customer**
| Method | Path | Purpose |
|---|---|---|
| GET | `/products` | Active products with available quantity (`?search=&page=&limit=`) |
| POST | `/reservations` | Reserve cart items (header `Idempotency-Key` required) |
| GET | `/reservations` | My reservations (`?status=&page=&limit=`) |
| GET | `/reservations/:id` | One of my reservations |
| POST | `/reservations/:id/complete` | Confirm a pending reservation |
| POST | `/reservations/:id/cancel` | Cancel a pending reservation |

**Admin**
| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/products` | All products (`?search=&status=active\|inactive\|all&page=&limit=`) |
| POST | `/admin/products` | Create a product |
| PATCH | `/admin/products/:id` | Edit name, description, price |
| PATCH | `/admin/products/:id/status` | Activate or deactivate (`{ "isActive": false }`) |
| PATCH | `/admin/products/:id/stock` | Change stock by a delta (`{ "delta": -5 }`) |
| GET | `/admin/reservations` | All reservations (`?status=&search=<email>&page=&limit=`) |
| POST | `/admin/reservations/:id/cancel` | Cancel any pending reservation |

**Other:** `GET /health` reports API and database status.

**Main error codes**
| Code | HTTP | When |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Invalid body, query, params or header |
| `UNAUTHENTICATED` | 401 | No or expired session |
| `INVALID_CREDENTIALS` | 401 | Wrong email, password or role (one message for all) |
| `FORBIDDEN` | 403 | Wrong role |
| `ROUTE_NOT_FOUND` | 404 | No endpoint matches the method and URL |
| `PRODUCT_NOT_FOUND` | 404 | Admin action on an unknown product |
| `RESERVATION_NOT_FOUND` | 404 | Missing, or belongs to another customer |
| `INSUFFICIENT_STOCK` | 409 | Not enough available stock (`details`: product and available quantity) |
| `PRODUCT_UNAVAILABLE` | 409 | The product was deactivated |
| `IDEMPOTENCY_KEY_REUSED` | 409 | The same key sent with different items |
| `RESERVATION_EXPIRED` | 409 | Confirm or cancel after `expiresAt` |
| `RESERVATION_NOT_PENDING` | 409 | Action on a completed or cancelled reservation |
| `EMAIL_TAKEN` | 409 | Register with an email that already has an account |
| `STOCK_BELOW_RESERVED` | 409 | Admin adjustment would drop total below reserved |
| `STOCK_LIMIT_EXCEEDED` | 409 | Admin adjustment would exceed the integer column limit |
| `INTERNAL_ERROR` | 500 | Unexpected server bug; the body includes `requestId` to find the log line |
| `DATABASE_UNAVAILABLE` | 503 | Health check: database not reachable |

## 11. Frontend screens
| Route | Role | Content |
|---|---|---|
| `/login`, `/register`, `/admin/login` | Signed out | Forms (React Hook Form + Zod schemas) beside a poster panel |
| `/` | Customer | Product cards: name, price, available, "Add to cart" (then a quantity stepper); search and pagination |
| `/cart` | Customer | Items, quantities, total and "Reserve" (summary beside the list on desktop) |
| `/reservations` | Customer | My reservations by status tab, with countdown for pending ones |
| `/reservations/:id` | Customer | Detail with countdown, "Confirm reservation" and "Cancel" |
| `/profile` | Customer | Account details |
| `/admin/products` | Admin | Products table, create/edit, status switch, stock adjustment dialog |
| `/admin/reservations` | Admin | All reservations, status filter, email search, pagination, cancel |
| `/health` | Anyone | API and database status |

Design: "Dispatch label" look with the Ink & Signal palette, tables for records (the catalogue is the one card grid), fully responsive, accessible (see `standards/ui.md`).

## 12. Edge cases handled
| Situation | Behaviour |
|---|---|
| Two customers reserve the last unit at the same moment | One succeeds; the other gets `INSUFFICIENT_STOCK` |
| One item in a 3-item cart runs out | Nothing is reserved; the error names the product; the cart shows updated availability |
| Customer double-clicks "Reserve" or the network retries | Same idempotency key returns the same reservation |
| Response lost after a successful reserve | Retry with the same key returns the original reservation |
| Confirm at 9:59 while the expiry job runs | Exactly one wins: completed or expired, never both |
| Reservation expires while the customer is on the page | Countdown reaches zero, the page shows "Expired" and the actions disappear |
| Admin reduces stock below the reserved amount | Rejected with `STOCK_BELOW_RESERVED` and the current reserved count |
| Admin deactivates a product that is in pending reservations | Those reservations remain valid; new reservations are blocked |
| Customer opens another customer's reservation URL | 404, so existence is not revealed |
| Access token expires mid-use | The frontend renews it once from the refresh cookie and repeats the call; if that fails, it returns to sign-in |
| Cart changed in another tab | The old idempotency key is refused; the cart drops it and the next Reserve starts fresh |
| API restarts while reservations are pending | Nothing is lost (state lives in PostgreSQL); the expiry job resumes on start |
| Several API instances run the expiry job at once | `SKIP LOCKED` ensures each reservation is released exactly once |

## 13. Non-functional goals
| Area | Goal |
|---|---|
| Correctness | Zero oversell, enforced in the database |
| Security | Hashed passwords, role and ownership checks on every request, validated input, short-lived JWT access tokens with revocable refresh tokens, no secrets in code (auth rate limiting deferred) |
| Reliability | Graceful shutdown; no in-memory state; jobs safe to run on multiple instances |
| Observability | Structured logs with request IDs; health endpoint |
| Testing | 29 integration tests on a real PostgreSQL database, including concurrency races |
| Scalability | Stateless API (horizontal scaling), short transactions, PgBouncer-ready (see `technologies/`) |
| Usability | Clear error messages, loading/empty/error states, responsive down to 360px |

## 14. Out of scope
| Not included | Reason |
|---|---|
| Real payments | Confirm simulates payment; integration is a production next step |
| Emails / notifications | Not required by the task |
| Password reset | Documented as a production improvement |
| Rate limiting on auth routes | Deferred; add before production |
| Multiple warehouses, product images, categories | Not required (YAGNI) |
| Refunds after confirming | Completed is a final state |

## 15. Seed data
| Account / data | Purpose |
|---|---|
| 1 admin account | Admin flows. Email and password come from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `backend/.env` |

Customers register through the app; the admin creates products through the admin screens.
