# Backend Standards (backend/)

Stack: Node.js 24 · Express 5 · TypeScript · Prisma · PostgreSQL 18 · Zod · pino.

## Folder structure (layer-based)
```
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── tests/                             # integration tests (see Testing)
│   ├── setup/                         # test env, database checks, migrate + empty before a run
│   ├── helpers/test-api.ts            # shared helpers: users, products, reserve, stock checks
│   └── <feature>/*.test.ts
└── src/
    ├── app.ts                         # builds the Express app (middlewares + routes)
    ├── server.ts                      # starts HTTP server + expiry job, graceful shutdown
    ├── config/
    │   └── env.config.ts              # the ONLY place that reads process.env
    ├── constants/
    │   └── reservation.constants.ts
    ├── di/
    │   ├── health.container.ts        # wires one feature: creates its classes once with `new`
    │   └── product.container.ts
    ├── interfaces/                    # one contract per class: I<Name><Layer>, one folder per feature
    │   └── product/
    │       ├── product.repository.interface.ts
    │       ├── product.service.interface.ts
    │       └── product.controller.interface.ts
    ├── db/
    │   ├── prisma.client.ts           # single PrismaClient instance + disconnectDatabase()
    │   └── prisma-transaction.manager.ts  # ITransactionManager on top of prisma.$transaction
    ├── errors/
    │   └── app.error.ts               # AppError + subclasses
    ├── middlewares/
    │   ├── authenticate.middleware.ts
    │   ├── authorize.middleware.ts
    │   ├── validate.middleware.ts
    │   └── error.middleware.ts
    ├── routes/
    │   ├── auth.routes.ts
    │   ├── product.routes.ts
    │   └── reservation.routes.ts
    ├── controllers/
    │   ├── auth.controller.ts
    │   ├── product.controller.ts
    │   └── reservation.controller.ts
    ├── services/
    │   ├── auth.service.ts
    │   ├── product.service.ts
    │   └── reservation.service.ts
    ├── repositories/
    │   ├── user.repository.ts
    │   ├── product.repository.ts
    │   └── reservation.repository.ts
    ├── schemas/                       # request validation: Zod schema + z.infer request type
    │   └── reservation.schema.ts
    ├── dtos/                          # response DTO types sent to the client
    │   └── reservation.dto.ts
    ├── mappers/
    │   ├── product.mapper.ts
    │   └── reservation.mapper.ts
    ├── jobs/
    │   └── reservation-expiry.job.ts
    └── utils/
        ├── logger.util.ts
        └── response.util.ts           # sendSuccess / sendError: the only place that calls res.status().json()
```

## Layer responsibilities
| Layer | Does | Never does |
|---|---|---|
| `routes` | Maps URL + method to the middleware chain and controller | Logic |
| `controllers` | Read the validated request, call a service, send the response DTO with a status code | SQL, business rules |
| `services` | Business rules and transactions; call repositories | Read `req`/`res`, write SQL, import Prisma models |
| `repositories` | All database access, one file per table/aggregate | Business decisions, HTTP errors |
| `mappers` | Convert Prisma records → response DTOs | I/O |
| `di` | Create every class once and inject its dependencies | Logic, reading requests |

Request flow: `routes → middlewares → controller → service → repository → PostgreSQL`.

## Classes and dependency injection
Controllers, services and repositories are classes. Each receives its dependencies through the constructor (**manual constructor injection**, no DI library, no decorators).

| Rule | Detail |
|---|---|
| Constructor injection only | Dependencies are `private readonly` constructor parameters. A class never calls `new` on a dependency and never imports another layer's instance |
| One DI file per feature | `di/<feature>.container.ts` creates that feature's repository, service and controller once with `new` and exports them as plain constants (one instance per process). No container function, no container type |
| Depend on interfaces only (DIP) | Every repository, service and controller class implements an interface (`IProductRepository`, `IProductService`, `IProductController`). Constructors and the exported DI constants use only `I…` types, so any layer can be replaced by a fake in tests |
| Interfaces folder | All interfaces live in `src/interfaces/<feature>/`, one per file: `<feature>.<layer>.interface.ts` (e.g. `interfaces/product/product.service.interface.ts`). Names start with `I` |
| Concrete classes stay private | Only files in `di/` import concrete classes; every other file imports interfaces or the DI constants |
| Controller handlers | Arrow-function properties (`list = async (req, res) => {}`) so `this` stays bound when Express calls them |
| Routes | A plain module router per resource that takes handlers from its DI file: `productRoutes.get('/', productController.list)` |
| Not injected | `env` (config) and `logger`: read-only, cross-cutting infrastructure, imported directly |
| Only repositories touch Prisma | DI files pass the shared `prisma` instance into repository constructors |
| Lifecycle | `db/prisma.client.ts` exports `disconnectDatabase()`; `server.ts` calls it on shutdown |

```ts
// interfaces/product/product.repository.interface.ts
export interface IProductRepository {
  // Returns the unit price when the units were held, or null when nothing was held.
  reserveStock(productId: string, quantity: number, db?: DbClient): Promise<number | null>;
}

// repositories/product.repository.ts
export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async reserveStock(productId: string, quantity: number, db: DbClient = this.prisma): Promise<number | null> {
    const rows = await db.$queryRaw<{ priceMinor: number }[]>`
      UPDATE products
      SET reserved_quantity = reserved_quantity + ${quantity}::int, updated_at = now()
      WHERE id = ${productId}::uuid AND is_active
        AND total_quantity - reserved_quantity >= ${quantity}::int
      RETURNING price_minor AS "priceMinor"`;
    const priceMinor = rows[0]?.priceMinor ?? null;
    return priceMinor;
  }
}
```

- Services own the transaction boundary through an injected `ITransactionManager` (an interface whose Prisma class wraps `prisma.$transaction`), so services still never touch Prisma. Repository methods that may run inside a transaction take an optional `db` argument:
```ts
// services/reservation.service.ts
export class ReservationService implements IReservationService {
  constructor(
    private readonly transactions: ITransactionManager,
    private readonly productRepository: IProductRepository,
    private readonly reservationRepository: IReservationRepository,
  ) {}

  private async reserve(userId: string, idempotencyKey: string, items: RequestedItem[], tx: DbClient) {
    const reservationId = await this.reservationRepository.createPending(
      { userId, idempotencyKey, ttlMinutes: RESERVATION_TTL_MINUTES },
      tx,
    );
    const lines: ReservationLineData[] = [];
    // Lock products in id order, so two reservations sharing products never deadlock.
    for (const item of sortByProductId(items)) {
      const unitPriceMinor = await this.productRepository.reserveStock(item.productId, item.quantity, tx);
      if (unitPriceMinor === null) {
        throw await this.stockConflict(item, tx); // INSUFFICIENT_STOCK or PRODUCT_UNAVAILABLE; rolls back all
      }
      lines.push({ ...item, unitPriceMinor });
    }
    await this.reservationRepository.addItems(reservationId, lines, tx);
    const reservation = await this.reservationRepository.findById(reservationId, tx);
    return reservation;
  }
}
```

```ts
// di/product.container.ts
const productRepository = new ProductRepository(prisma);

export const productService: IProductService = new ProductService(productRepository);

export const productController: IProductController = new ProductController(productService);
```

## SOLID, kept practical
| Principle | Rule here |
|---|---|
| Single responsibility | Each layer has one job (see the layer table); one class per resource per layer; DI files only wire |
| Open/closed | New error types extend `AppError`; the error middleware never needs a new `if`. New resources add classes and a new DI file, not edits to existing classes |
| Liskov substitution | Every implementation of a repository interface keeps its contract: `findById` returns `null` when not found and never throws for "missing" |
| Interface segregation | Small repository interfaces per table, no "god" repository |
| Dependency inversion | Services depend on repository interfaces, never on Prisma; only `di/` files pick concrete classes |
| Dependency direction | controllers → services → repositories → Prisma. Never skip or reverse a layer |

## Raw SQL policy
| Rule | Why |
|---|---|
| `$executeRaw` / `$queryRaw` tagged templates only, and only inside repositories | Atomic conditional stock updates and `FOR UPDATE SKIP LOCKED` cannot be written with the Prisma query API |
| Never `$queryRawUnsafe` / `$executeRawUnsafe` | SQL injection risk |
| The repository's file header explains why each raw query is raw | Reviewability, without comments spread through the code |

## Schema and migrations
Every database change is a versioned SQL migration committed to git. `prisma db push` is never used.

| Rule | Detail |
|---|---|
| Naming | Models PascalCase singular mapped to snake_case plural tables (`@@map("products")`); fields camelCase mapped to snake_case (`@map("expires_at")`) |
| Keys | UUID primary keys (non-guessable IDs in URLs), `@default(dbgenerated("gen_random_uuid()"))` |
| Create | `npx prisma migrate dev --create-only --name <snake_case_change>`, review/edit the SQL, then `npx prisma migrate dev` to apply |
| Hand-written SQL | `CHECK` constraints and partial indexes cannot be written in `schema.prisma`: add them to the migration SQL during the `--create-only` review |
| Applied = frozen | Never edit or delete a migration that has been applied or committed. Fix forward with a new migration |
| No down migrations | Prisma only goes forward. Undo = a new migration that reverses the change |
| Commit together | `schema.prisma` and its `migrations/<timestamp>_<name>/` folder go in the same commit |
| Other environments | Only `npx prisma migrate deploy` (applies pending migrations, never generates or resets) |
| Local reset | `npm run db:reset` (drops the local DB and re-applies all migrations), then `npm run db:seed`: Prisma 7 no longer seeds automatically. Never against shared data |
| Check | `npx prisma migrate status` shows pending/failed migrations. Drift (DB differs from migrations) is fixed with a migration, never by hand |
| Shadow database | `migrate dev` needs a DB user allowed to create databases (the local `postgres` user is) |
| Seed | `prisma/seed.ts`, idempotent (`upsert`), run with `npm run db:seed`. Admin email/password come from `SEED_ADMIN_*` in `.env` (validated with Zod, never hard-coded). Seed data is not part of migrations |
| Forbidden | `prisma db push`, manual `ALTER TABLE` in psql, editing the `_prisma_migrations` table |

## DTOs
| Kind | Where | Rule |
|---|---|---|
| Request DTO | `src/schemas/<feature>.schema.ts`: Zod schema + `z.infer` type | Validated by `validate.middleware.ts` before the controller runs |
| Response DTO | `src/dtos/<feature>.dto.ts`: TypeScript type | Built only by a mapper; never return Prisma records directly (no password hashes, no internal fields) |
| Naming | `CreateReservationRequest`, `ReservationResponse` | The frontend mirrors these names in its own `*.types.ts`; a contract change updates both apps in the same commit |

```ts
// backend/src/schemas/reservation.schema.ts
export const createReservationSchema = z.object({
  items: z.array(z.object({
    productId: z.uuid(),
    quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_ITEM),
  })).min(1).max(MAX_ITEMS_PER_RESERVATION),
});
export type CreateReservationRequest = z.infer<typeof createReservationSchema>;
```

## Environment variables
- `config/env.config.ts` parses `process.env` with Zod at startup. An invalid or missing variable means the process exits with a clear message.
- No other file reads `process.env`. Import `env` instead.
- `.env.example` lists every variable with a safe placeholder and is committed. `.env` is git-ignored.
- **Env vs constants:** env holds secrets and settings that may differ per environment (URLs, ports, token lifetimes, bcrypt cost, cookie name), with safe defaults where possible. Fixed rules and facts stay in `constants/` (password limits, JWT algorithm, token byte size, cookie path, unit conversions).
- Classes receive env values through their constructor (wired in `di/`), they do not import `env` themselves where avoidable.
- `NODE_ENV` is `development`, `production` or `test` (`npm test`: logging is silent).

```ts
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  WEB_ORIGIN: z.url(),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(32),
  // ...token lifetimes, cookie name and bcrypt cost, each with a default
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}
export const env: Env = parsed.data;
```

## Constants
- Business values live in `constants/*.constants.ts` (the frontend keeps its own copy of the few it needs, e.g. limits for form hints):
  `RESERVATION_TTL_MINUTES = 10`, `EXPIRY_SWEEP_INTERVAL_MS`, `EXPIRY_SWEEP_BATCH_SIZE`, `MAX_ITEMS_PER_RESERVATION`, `ErrorCode`, `HttpStatus`.
- Database enums (`Role`, `ReservationStatus`, `CancelledBy`) come from the generated Prisma client, not from constants.
- No literal `10 * 60 * 1000` in a service.

## Errors
| Class | HTTP | Example code |
|---|---|---|
| `ValidationError` | 400 | `VALIDATION_FAILED` |
| `UnauthorizedError` | 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| `ForbiddenError` | 403 | `FORBIDDEN` |
| `NotFoundError` | 404 | `RESERVATION_NOT_FOUND` (also used for another user's reservation) |
| `ConflictError` | 409 | `EMAIL_TAKEN`, `INSUFFICIENT_STOCK`, `PRODUCT_UNAVAILABLE`, `IDEMPOTENCY_KEY_REUSED`, `RESERVATION_EXPIRED`, `RESERVATION_NOT_PENDING`, `STOCK_BELOW_RESERVED` |

- Services throw `AppError` subclasses. `error.middleware.ts` turns them into responses.
- Unknown errors: log with the request ID, respond `500 INTERNAL_ERROR`, never leak stack traces.
- Express 5 forwards rejected promises automatically, so no `try/catch` in controllers just to call `next`.

## API conventions
| Topic | Rule |
|---|---|
| Paths | Versioned under `/api/v1`. Plural nouns, kebab-case: `/api/v1/products`, `/api/v1/reservations/:id/cancel` |
| Success body | `{ "data": ... }` |
| Error body | `{ "error": { "code": "INSUFFICIENT_STOCK", "message": "...", "details": { ... } } }` |
| Sending responses | Always through `sendSuccess(res, data, status?)` / `sendError(res, status, error)` from `utils/response.util.ts`, never `res.status().json()` directly. Status codes come from `HttpStatus`, error codes from `ErrorCode` (both typed, so unknown values fail to compile) |
| Status codes | 200 read/update · 201 created · 400 · 401 · 403 · 404 · 409 · 500 · 503 (readiness check: database down) |
| Idempotency | `POST /api/v1/reservations` requires an `Idempotency-Key` header (UUID). Same key + same user returns the original reservation |
| Ownership | Customer queries always filter by `userId` from the token, never from the request body |

## Security
- Passwords hashed with bcrypt. Customers sign in at `POST /api/v1/auth/login`, admins at `POST /api/v1/auth/admin/login`; each refuses the other role with the same `INVALID_CREDENTIALS` error as a wrong password. Secrets only via env.
- `helmet`, CORS restricted to `WEB_ORIGIN`, JSON bodies parsed with `express.json()` (its built-in 100 kb limit). Rate limiting on auth routes is deferred (add before production).
- Sessions: a JWT access token (HS256, `JWT_ACCESS_EXPIRES_IN_MINUTES`, `Authorization: Bearer`) plus a random refresh token (`REFRESH_TOKEN_EXPIRES_IN_DAYS`) in an `httpOnly`, `SameSite=Strict` cookie on `/api/v1/auth`. Only its SHA-256 hash is stored. `/refresh` returns a new access token and keeps the refresh token; logout revokes it.
- Never log passwords, tokens or full request bodies.

## Logging
- pino: JSON in production, pretty in development, silent in tests.
- Each request gets a request ID (`X-Request-Id` header). It is logged with every unhandled error and returned in 500 responses.

## Testing
Integration tests in `backend/tests/` run the real app (Supertest, no open port) against a **real PostgreSQL test database**, because the important rules (no overselling, one hold per idempotency key, single exit from `PENDING`) live in SQL.

| Rule | Detail |
|---|---|
| Separate database | `backend/.env.test` with `NODE_ENV=test` and a `DATABASE_URL` whose name ends in `_test`; the tests refuse any other database, because they empty it |
| Clean start | Before a run, `tests/setup/global-setup.ts` applies the migrations (`prisma migrate deploy`) and empties every table |
| One file at a time | Test files share one database, so they run one after another (`fileParallelism: false`) |
| Check the truth | Stock is read straight from the database (`stockOf`), not through the API under test |
| Core invariant | After every test, `reserved_quantity` must equal the units held by `PENDING` reservations (`expectStockMatchesPendingHolds`) |
| Races | Concurrency is tested with many parallel requests (`Promise.all`), e.g. 20 buyers for 5 units |
| Command | `npm test` (Vitest); it must pass before a backend step is reported done |
