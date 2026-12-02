# Inventory Reservation System: Project Overview

## 1. What we are building
A web application where **customers** browse limited-stock products, add them to a cart, **reserve** them (stock is held for 10 minutes), and **check out** to complete the reservation. **Admins** manage the inventory and review all reservations.

The core promise: **stock is never oversold**, even when many customers reserve the same product at the same moment, requests are retried, or reservations expire.

| Part | Technology |
|---|---|
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js 26 + Express 5 + TypeScript |
| Database | PostgreSQL 17 via Prisma |
| Local run | Locally installed PostgreSQL 17 (connection string in `backend/.env` as `DATABASE_URL`) + two independent npm projects (`backend/`, `frontend/`). Docker is not required; the README adds an optional one-line `docker run` for PostgreSQL |

## 2. Roles
| Role | How the account is created | Can do |
|---|---|---|
| **Customer** | Self-registers with email + password | Browse products, manage cart, reserve, check out, cancel, view **own** reservations only |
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
| **Checkout** | Completes a pending reservation. Units leave inventory permanently |
| **Idempotency key** | A unique ID sent with "Reserve", so a retried request never creates a second reservation |

Why the cart doesn't hold stock: carts are often abandoned. If adding to the cart locked stock, idle carts would block real buyers. Stock is held only when the customer explicitly clicks **Reserve**, and only for 10 minutes.

## 4. Reservation lifecycle
```
                  checkout (before expiry)
        ┌──────────────────────────────────▶ COMPLETED
        │
 PENDING ──── cancel (customer or admin) ──▶ CANCELLED
        │
        └──── 10 minutes pass ─────────────▶ EXPIRED
```

| From | Action | To | Stock effect |
|---|---|---|---|
| — | Reserve | `PENDING` | `reserved += qty` for every item |
| `PENDING` | Checkout (before `expiresAt`) | `COMPLETED` | `reserved -= qty`, `total -= qty` (units sold) |
| `PENDING` | Cancel | `CANCELLED` | `reserved -= qty` (back to available) |
| `PENDING` | Expiry job, after `expiresAt` | `EXPIRED` | `reserved -= qty` (back to available) |
| `COMPLETED` / `CANCELLED` / `EXPIRED` | Any action | No change | None; these are final states |

Rules:
- Only `PENDING` reservations can change. Every transition is a conditional update (`WHERE status = 'PENDING'`), so two competing actions (e.g. checkout and expiry at 9:59) can never both succeed.
- Checkout also requires `expires_at > now()`, so a reservation that is past its time cannot be completed even if the expiry job has not run yet.
- Repeating the **same** action is safe: checking out an already-completed reservation returns it unchanged (no error, no double sale).

## 5. Customer journey
| # | Customer does | System does |
|---|---|---|
| 1 | Registers / logs in | Creates account (role `customer`), starts a session |
| 2 | Opens **Products** | Lists active products with name, price and available quantity |
| 3 | Adds items to the cart | Stored in the browser (Zustand, persisted). Quantity limited to what is currently available |
| 4 | Opens the cart, clicks **Reserve** | Sends all items with an idempotency key. In **one transaction**, each product's stock is reserved in product-id order. If **any** item lacks stock, nothing is reserved and the response names the product |
| 5 | Sees the reservation page | Shows items, total, status `PENDING` and a countdown from the server's `expiresAt` |
| 6a | Clicks **Checkout** | Reservation becomes `COMPLETED`; stock leaves inventory; the cart is cleared |
| 6b | Clicks **Cancel** (with confirmation) | Reservation becomes `CANCELLED`; stock is available again immediately |
| 6c | Does nothing for 10 minutes | The expiry job marks it `EXPIRED` and releases the stock; the page shows "Expired" |
| 7 | Opens **My reservations** | Lists only their own reservations with status; actions only on `PENDING` ones |

## 6. Admin journey
| # | Admin does | System does |
|---|---|---|
| 1 | Logs in | Lands on **Inventory** |
| 2 | Creates a product | Name, description, price, initial stock |
| 3 | Edits a product | Name, description, price, active/inactive |
| 4 | Adjusts stock (e.g. +20 or −5) | Applied as a change, not an overwrite. Rejected with a clear message if the new total would drop below what is currently reserved |
| 5 | Deactivates a product | Hidden from customers and cannot be newly reserved. Existing pending reservations stay valid and can still be checked out |
| 6 | Opens **Reservations** | All reservations, filterable by status and searchable by customer email, paginated |
| 7 | Cancels a pending reservation | Same rules as a customer cancel; stock is released |

Stock is adjusted by a **delta** (+/−) rather than set to an absolute number. If two admins adjust at once, both changes apply correctly instead of one overwriting the other.

## 7. Business rules (TASK.md mapping)
| TASK.md rule | How we implement it |
|---|---|
| Inventory is limited | `total` and `reserved` per product; available = `total - reserved` |
| Many users may reserve the same product at once | Atomic conditional update under a row lock: `UPDATE … SET reserved = reserved + qty WHERE total - reserved >= qty` |
| A reservation may contain several products | All items reserved in one transaction, locked in product-id order (no deadlocks); any failure rolls back everything |
| Pending reservations expire after 10 minutes | `expires_at = now + 10 min`; a background job releases expired ones with `FOR UPDATE SKIP LOCKED`; checkout also checks `expires_at` |
| Cancelling or expiring frees the inventory | `reserved -= qty` in the same transaction as the status change |
| Never reserve more than available | The atomic update above, plus database `CHECK (reserved >= 0 AND reserved <= total)` as a safety net |
| Repeated / interrupted requests stay correct | Reserve requires an `Idempotency-Key` (unique per user); checkout/cancel are safe to repeat because only `PENDING` can change |
| Admin adjustments keep reservations consistent | Delta adjustment rejected if `total` would go below `reserved`; deactivation never touches existing reservations |
| Customers access only their own reservations | Every customer query filters by the user ID from the session; another user's reservation returns 404 |

## 8. Limits and constants
| Constant | Value | Why |
|---|---|---|
| `RESERVATION_TTL_MINUTES` | 10 | TASK.md rule |
| `EXPIRY_JOB_INTERVAL_SECONDS` | 30 | Expired stock returns within ≤ 30 s; correctness never depends on it (checkout checks `expires_at`) |
| `MAX_ITEMS_PER_RESERVATION` | 10 | Keeps transactions short |
| `MAX_QUANTITY_PER_ITEM` | 10 | Prevents one customer from holding all stock |
| `MAX_PENDING_RESERVATIONS_PER_USER` | 3 | Prevents stock hoarding through many open reservations |
| `RESERVATION_STATUS_POLL_SECONDS` | 10 | How often the frontend refreshes a pending reservation |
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

- IDs are UUIDs generated by PostgreSQL (`gen_random_uuid()`); times are `timestamptz` (UTC); money is integer paise.
- `unit_price_minor` is copied at reservation time, so a later price change does not alter an existing reservation's total. The total is calculated from the items, not stored.
- `cancelled_by` records whether the customer or an admin cancelled.
- Nothing is hard-deleted: products are deactivated and reservations keep their final status.
- Every transaction locks rows in the same order (user → reservation → products by id), so deadlocks cannot happen. Reserve locks the customer's `users` row first, so the 3-pending limit holds even for simultaneous requests.
- `reserved_quantity` always equals the sum of items in `PENDING` reservations, because each status change and its stock change happen in one transaction (asserted by an integration test).

## 10. API
All responses: success `{ "data": … }`, error `{ "error": { "code", "message", "details?" } }`.

**Auth**
| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a customer account |
| POST | `/api/auth/login` | Public | Start a session |
| POST | `/api/auth/refresh` | Refresh cookie | New access token (the refresh token is unchanged until it expires or logout) |
| POST | `/api/auth/logout` | Refresh cookie | End the session (revokes the refresh token, clears the cookie) |
| GET | `/api/auth/me` | Logged in | Current user and role |

**Customer**
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/products` | Active products with available quantity |
| GET | `/api/products/:id` | One product |
| POST | `/api/reservations` | Reserve cart items (header `Idempotency-Key` required) |
| GET | `/api/reservations` | My reservations |
| GET | `/api/reservations/:id` | One of my reservations |
| POST | `/api/reservations/:id/checkout` | Complete a pending reservation |
| POST | `/api/reservations/:id/cancel` | Cancel a pending reservation |

**Admin**
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/admin/products` | All products, including inactive |
| POST | `/api/admin/products` | Create a product |
| PATCH | `/api/admin/products/:id` | Edit name, description, price, active flag |
| POST | `/api/admin/products/:id/stock-adjustments` | Change stock by a delta (`{ "delta": -5 }`) |
| GET | `/api/admin/reservations` | All reservations (`?status=&email=&page=`) |
| GET | `/api/admin/reservations/:id` | Reservation detail |
| POST | `/api/admin/reservations/:id/cancel` | Cancel a pending reservation |

**Other:** `GET /api/health` reports API and database status.

**Main error codes**
| Code | HTTP | When |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Invalid body, query or header |
| `UNAUTHENTICATED` | 401 | No or expired session |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password (one message for both) |
| `FORBIDDEN` | 403 | Wrong role |
| `ROUTE_NOT_FOUND` | 404 | No endpoint matches the method and URL |
| `RESERVATION_NOT_FOUND` | 404 | Missing, or belongs to another customer |
| `OUT_OF_STOCK` | 409 | Not enough available stock (lists the product) |
| `RESERVATION_EXPIRED` | 409 | Checkout after `expiresAt` |
| `INVALID_STATUS_TRANSITION` | 409 | Action on a cancelled/expired reservation |
| `EMAIL_TAKEN` | 409 | Register with an email that already has an account |
| `STOCK_BELOW_RESERVED` | 409 | Admin adjustment would drop total below reserved |
| `PENDING_LIMIT_REACHED` | 409 | Customer already has the maximum pending reservations |
| `INTERNAL_ERROR` | 500 | Unexpected server bug; the body includes `requestId` to find the log line |
| `DATABASE_UNAVAILABLE` | 503 | Health check: database not reachable |

## 11. Frontend screens
| Route | Role | Content |
|---|---|---|
| `/login`, `/register` | Public | Forms (React Hook Form + Zod schemas) |
| `/products` | Customer | Product table: name, price, available, quantity, "Add to cart" |
| `/cart` | Customer | Items, quantities, total, "Reserve" (side panel on desktop) |
| `/reservations` | Customer | My reservations with status and countdown |
| `/reservations/:id` | Customer | Detail with countdown, "Checkout" and "Cancel" |
| `/admin/products` | Admin | Inventory table, create/edit, stock adjustment dialog |
| `/admin/reservations` | Admin | All reservations, status filter, email search, pagination |

Design: Ink & Sage palette, tables over cards, fully responsive, accessible (see `standards/ui.md`).

## 12. Edge cases handled
| Situation | Behaviour |
|---|---|
| Two customers reserve the last unit at the same moment | One succeeds; the other gets `OUT_OF_STOCK` |
| One item in a 3-item cart runs out | Nothing is reserved; the error names the product; the cart shows updated availability |
| Customer double-clicks "Reserve" or the network retries | Same idempotency key returns the same reservation |
| Response lost after a successful reserve | Retry with the same key returns the original reservation |
| Checkout at 9:59 while the expiry job runs | Exactly one wins: completed or expired, never both |
| Reservation expires while the customer is on the page | Countdown reaches zero, status refreshes to "Expired", actions disappear |
| Admin reduces stock below the reserved amount | Rejected with `STOCK_BELOW_RESERVED` and the current reserved count |
| Admin deactivates a product that is in pending reservations | Those reservations remain valid; new reservations are blocked |
| Customer opens another customer's reservation URL | 404, so existence is not revealed |
| Session expires mid-use | 401; the frontend returns to login |
| API restarts while reservations are pending | Nothing is lost (state lives in PostgreSQL); the expiry job resumes on start |
| Several API instances run the expiry job at once | `SKIP LOCKED` ensures each reservation is released exactly once |

## 13. Non-functional goals
| Area | Goal |
|---|---|
| Correctness | Zero oversell, enforced in the database |
| Security | Hashed passwords, role and ownership checks on every request, validated input, short-lived JWT access tokens with revocable refresh tokens, no secrets in code (auth rate limiting deferred) |
| Reliability | Graceful shutdown; no in-memory state; jobs safe to run on multiple instances |
| Observability | Structured logs with request IDs; health endpoint |
| Scalability | Stateless API (horizontal scaling), short transactions, PgBouncer-ready (see `technologies/`) |
| Usability | Clear error messages, loading/empty/error states, responsive down to 360px |

## 14. Out of scope
| Not included | Reason |
|---|---|
| Real payments | Checkout simulates payment; integration is a production next step |
| Emails / notifications | Not required by the task |
| Password reset | Documented as a production improvement |
| Rate limiting on auth routes | Deferred; add before production |
| Multiple warehouses, product images, categories | Not required (YAGNI) |
| Refunds after checkout | Completed is a final state |

## 15. Seed data
| Account / data | Purpose |
|---|---|
| 1 admin account | Admin flows. Email and password come from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `backend/.env` |

Customers register through the app; the admin creates products through the admin screens.
