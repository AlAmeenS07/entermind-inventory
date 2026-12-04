# Frontend Standards (frontend/)

Stack: React 19 · Vite · TypeScript · React Router · TanStack Query · Zustand · axios · React Hook Form · Zod · Tailwind CSS (theme tokens only, see ui.md).

## Folder structure
```
frontend/src/
├── main.tsx
├── app/
│   ├── app.router.tsx            # routes grouped by role
│   ├── app.providers.tsx         # QueryClientProvider, Router
│   ├── query-client.config.ts
│   └── guards/                   # GuestOnly, RequireAuth, RequireRole
├── config/
│   └── env.config.ts             # the ONLY place that reads import.meta.env
├── constants/                    # routes, API paths, page sizes, limits for form hints
├── hooks/                        # generic hooks: use-countdown.ts, use-debounced-value.ts
├── lib/
│   ├── api-client.ts             # axios instance: base URL, auth header, token refresh, ApiError
│   ├── format.util.ts            # dates, countdown formatting
│   ├── money.util.ts             # paise <-> rupees, never floating-point maths
│   └── form-errors.util.ts       # server 400 details -> form fields
├── components/
│   ├── ui/                       # primitives and state views (button, fields, dialogs, pagination, ...)
│   └── layout/                   # app, admin and auth layouts, page header, account menu
├── features/                     # one folder per feature, customer and admin screens together
│   ├── auth/                     # *.api.ts, auth.store.ts, auth.session.ts, forms, pages, hooks
│   ├── cart/                     # cart.store.ts (persisted), use-reserve-cart.ts, cart page
│   ├── products/                 # catalogue + admin products
│   ├── reservations/             # my reservations + admin reservations
│   ├── profile/
│   └── health/
└── styles/
    └── globals.css               # Tailwind + theme tokens
```
Features stay **flat**: no nested `hooks/`, `components/` folders inside a feature until it has more than ~10 files.

## Styling: Tailwind CSS
| Rule | Detail |
|---|---|
| Tokens defined once | Colours, font sizes and radius declared as theme tokens in `styles/globals.css` (`@theme`), values from ui.md |
| Tokens only | Use `bg-paper`, `text-ink`, `bg-sage`, `text-danger`. No arbitrary values (`text-[#123456]`, `mt-[13px]`, blocked by Biome `nursery/noTailwindArbitraryValue`) and no default palettes (`indigo-*`, `purple-*`, removed from the theme so they generate no CSS) |
| Mobile-first | Base classes for mobile, then `sm:` / `lg:` for larger screens |
| No `@apply` sprawl | Reuse comes from `components/ui` primitives, not from custom CSS classes |
| Class order | Sorted automatically by Biome (`nursery/useTailwindSortedClasses`; `npm run check:fix` applies it) |
| No inline `style` | Except dynamic values that Tailwind cannot express |

## Component rules
| Rule | Detail |
|---|---|
| One component per file | File name matches: `ProductTable` → `product-table.component.tsx` |
| Pages are thin | A `*.page.tsx` composes feature components and reads route params. No fetch logic inline |
| Logic in hooks | Data and side effects live in custom hooks named `use-<name>.ts` (e.g. `use-health-query.ts`) |
| Props typed explicitly | `type ProductTableProps = { ... }` above the component |
| No prop drilling beyond 2 levels | Lift to a store (client state) or a query hook (server state) |
| UI primitives only in `components/ui` | Features do not restyle primitives with one-off colours |

## Reusability
Build each UI pattern once and reuse it everywhere. A feature never re-creates a button, input, table or message.

| Reusable piece | Location | Examples |
|---|---|---|
| UI primitives | `components/ui/` | `button`, `text-field`, `text-area-field`, `dialog`, `confirm-dialog`, `quantity-stepper`, `search-field`, `segmented-control`, `switch`, `pagination`, `text-link` |
| State views | `components/ui/` | `loading-rows`, `loading-cards`, `empty-state`, `error-state` (message + retry), `form-error`, `notice`, used by every data view |
| Layout | `components/layout/` | `app-layout`, `admin-layout`, `auth-layout`, `page-header` |
| Generic hooks | `hooks/` | `use-countdown.ts`, `use-debounced-value.ts` |
| Helpers | `lib/` | `api-client.ts`, `format.util.ts`, `money.util.ts`, `form-errors.util.ts` |
| Schemas, types | `features/<feature>/` | `<feature>.schema.ts` (form Zod schemas), `<feature>.types.ts` (shapes the API returns, mirroring the backend DTOs) |
| Constants | `constants/` | `*.constants.ts`, e.g. page sizes, search debounce, limits used in form hints |

| Rule | Detail |
|---|---|
| Extract on the second use | If the same markup or logic appears twice, move it to `components/ui`, `hooks` or `lib` |
| Primitives are generic | They know nothing about products or reservations; they take props (`variant`, `size`, `children`) |
| Variants over copies | Add a `variant` prop (e.g. `primary`, `secondary`) rather than a new similar component |
| Composition over configuration | Prefer `children` and small sub-components over one component with 15 props |
| Don't over-generalise | A primitive gets a new prop only when a real screen needs it |

## File size and responsibility
| Rule | Limit |
|---|---|
| One component per file | Always |
| Component file | Aim ≤ 150 lines; split beyond that |
| Any other file | Aim ≤ 200 lines |
| JSX return block | Aim ≤ 60 lines; move sections into child components |
| Props | More than ~6 props is a signal to split or compose |
| Responsibilities | A component either fetches/coordinates (page or container) **or** renders (presentational), not both in a large block |

Split example:
```
reservations.page.tsx            # reads data via hooks, composes children
├── reservation-list.component.tsx
│   └── reservation-row.component.tsx
└── reservation-actions.component.tsx
```

## State management
| State | Tool | Examples |
|---|---|---|
| Server state | TanStack Query | Products, my reservations, reservation status, admin lists |
| Client state | Zustand | Cart, session (user, role, access token), checkout idempotency key |
| Form state | React Hook Form | Login, register, product form, stock adjustment |
| URL state | React Router search params | Catalogue search, reservation status tab, admin filters, pagination |
| Local UI state | `useState` | Dialog open, selected row |

### TanStack Query rules
- One hook per file: `use-<name>-query.ts` / `use-<name>-mutation.ts`, exporting `use<Name>Query()` / `use<Name>Mutation()`. The `use-` prefix marks a hook, so these files have no extra role suffix.
- The feature's query-key factory lives in its first query hook file; when a second hook needs it, it moves to `<feature>.keys.ts` (extract on second use).
```ts
// reservation.keys.ts
export const reservationKeys = {
  all: ['reservations'] as const,
  list: (filters: ReservationFilters) => [...reservationKeys.all, 'list', filters] as const,
  detail: (id: string) => [...reservationKeys.all, 'detail', id] as const,
  adminAll: () => [...reservationKeys.all, 'admin'] as const,
};

// use-complete-reservation-mutation.ts
export function useCompleteReservationMutation(): UseMutationResult<Reservation, ApiError, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => reservationApi.complete(id),
    onSuccess: (reservation) => applyReservationChange(queryClient, reservation),
    onError: (_error, id) => queryClient.invalidateQueries({ queryKey: reservationKeys.detail(id) }),
  });
}
```
- Mutations that change stock refresh the product and reservation queries (`applyReservationChange`).
- No timed polling: a `PENDING` reservation refetches once when its countdown reaches 0, after the customer's own actions, and when the window gets focus.
- Never copy query data into Zustand or `useState`.

### Zustand rules
- One store per concern: `auth.store.ts`, `cart.store.ts`. No global "app store".
- Components read through selectors: `useCartStore((s) => s.items)`, never the whole store.
- The cart is persisted per user (`persist` middleware). The session store holds the user, role and access token (memory only, never persisted), never server lists.
- Checkout flow: one idempotency key per cart (`crypto.randomUUID()`), created on the first Reserve, reused on every retry, and dropped whenever the cart changes or is cleared.

### Forms: React Hook Form + Zod
- Use the feature's own Zod schema (`<feature>.schema.ts`) with `zodResolver`. It mirrors the backend's rules for user experience only; the backend always validates again.
- Field errors under each input; the submit button is disabled while submitting.
- Server `400` `details` are mapped back to fields with `setError`; other API errors show one inline message above the form.

## API client
- All HTTP calls go through `lib/api-client.ts` and per-feature `*.api.ts` files. Components never call axios or `fetch` directly.
- The API client unwraps `{ data }` and throws a typed `ApiError` with `status`, `code`, `message` and `details`.
- A `401` on a normal call renews the access token once from the refresh cookie and repeats the call. If the renewal fails, the session ends and the guards send the user to sign-in.
- Response types come from the feature's `<feature>.types.ts` (one definition per type in the frontend), mirroring the backend DTOs.

## Routing and access
- Route guards: `GuestOnly` (sign-in pages), `RequireAuth` and `RequireRole role={Role.ADMIN}`.
- Guards are UX only. The API enforces every permission.

## Error, loading and empty states
Every data view handles all four states: **loading**, **error (with retry)**, **empty**, **data**. See ui.md for how they look.

## Environment
- Only `VITE_`-prefixed variables, read through `config/env.config.ts` and validated with Zod.
- `frontend/.env.example` is committed.
