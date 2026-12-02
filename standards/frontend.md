# Frontend Standards (frontend/)

Stack: React 19 · Vite · TypeScript · React Router · TanStack Query · Zustand · axios · React Hook Form · Zod · Tailwind CSS (theme tokens only, see ui.md).

## Folder structure
```
frontend/src/
├── main.tsx
├── app/
│   ├── app.router.tsx            # routes + role guards
│   ├── app.providers.tsx         # QueryClientProvider, Router
│   └── query-client.config.ts
├── config/
│   └── env.config.ts             # the ONLY place that reads import.meta.env
├── constants/
│   └── routes.constants.ts
├── lib/
│   ├── api-client.ts             # axios instance: base URL, auth header, error parsing (interceptors)
│   └── format.util.ts            # dates, countdown formatting
├── components/
│   ├── ui/                       # small primitives: button, input, select, table, dialog
│   │   └── button.component.tsx
│   └── layout/
│       └── app-layout.component.tsx
├── features/
│   ├── auth/
│   │   ├── auth.api.ts
│   │   ├── use-login-mutation.ts
│   │   ├── auth.store.ts
│   │   ├── login-form.component.tsx
│   │   └── login.page.tsx
│   ├── products/
│   ├── cart/
│   │   └── cart.store.ts
│   ├── reservations/
│   └── admin/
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
| Conditional classes | A small `cn()` helper (`clsx` + `tailwind-merge`) in `lib/cn.util.ts` |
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
| UI primitives | `components/ui/` | `button`, `input`, `select`, `field` (label + input + error), `table`, `dialog`, `confirm-dialog` |
| State views | `components/ui/` | `loading-rows`, `empty-state`, `error-state` (message + retry), used by every data view |
| Layout | `components/layout/` | `app-layout`, `page-header` (title + optional action) |
| Generic hooks | `hooks/` | `use-countdown.ts`, `use-media-query.ts` |
| Helpers | `lib/` | `api-client.ts`, `cn.util.ts`, `format.util.ts` |
| Schemas, types | `features/<feature>/` | `<feature>.schema.ts` (form Zod schemas), `<feature>.types.ts` (shapes the API returns, mirroring the backend DTOs) |
| Constants | `constants/` | `*.constants.ts`, e.g. polling interval, limits used in form hints |

| Rule | Detail |
|---|---|
| Extract on the second use | If the same markup or logic appears twice, move it to `components/ui`, `hooks` or `lib` |
| Primitives are generic | They know nothing about products or reservations; they take props (`variant`, `size`, `children`) |
| Variants over copies | Add a `variant` prop (`primary`, `secondary`, `danger`) rather than a new similar component |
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
| Client state | Zustand | Cart, session (user + role), checkout idempotency key |
| Form state | React Hook Form | Login, register, product form, stock adjustment |
| URL state | React Router search params | Admin filters, pagination |
| Local UI state | `useState` | Dialog open, selected row |

### TanStack Query rules
- One hook per file: `use-<name>-query.ts` / `use-<name>-mutation.ts`, exporting `use<Name>Query()` / `use<Name>Mutation()`. The `use-` prefix marks a hook, so these files have no extra role suffix.
- The feature's query-key factory lives in its first query hook file; when a second hook needs it, it moves to `<feature>.keys.ts` (extract on second use).
```ts
// reservation.keys.ts
export const reservationKeys = {
  all: ['reservations'] as const,
  mine: () => [...reservationKeys.all, 'mine'] as const,
  detail: (id: string) => [...reservationKeys.all, id] as const,
};

// use-create-reservation-mutation.ts
export const useCreateReservationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reservationApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
};
```
- Mutations that change stock invalidate `products` and `reservations`.
- A `PENDING` reservation refetches its status on an interval (constant in `constants/`) until it changes.
- Never copy query data into Zustand or `useState`.

### Zustand rules
- One store per concern: `auth.store.ts`, `cart.store.ts`. No global "app store".
- Components read through selectors: `useCartStore((s) => s.items)`, never the whole store.
- The cart is persisted (`persist` middleware). The session store holds only user info and role, never server lists.
- Checkout flow: create the idempotency key (`crypto.randomUUID()`) when checkout starts, reuse it on every retry, clear it on success.

### Forms: React Hook Form + Zod
- Use the feature's own Zod schema (`<feature>.schema.ts`) with `zodResolver`. It mirrors the backend's rules for user experience only; the backend always validates again.
- Field errors under each input; the submit button is disabled while submitting.
- Server `400` `details` are mapped back to fields with `setError`; other API errors show one inline message above the form.

## API client
- All HTTP calls go through `lib/api-client.ts` and per-feature `*.api.ts` files. Components never call axios or `fetch` directly.
- The API client unwraps `{ data }` and throws a typed `ApiError` with `code`, `message` and `status`.
- `401` clears the session and redirects to login.
- Response types come from the feature's `<feature>.types.ts` (one definition per type in the frontend), mirroring the backend DTOs.

## Routing and access
- Route guards: `RequireAuth` and `RequireRole role="admin"`.
- Guards are UX only. The API enforces every permission.

## Error, loading and empty states
Every data view handles all four states: **loading**, **error (with retry)**, **empty**, **data**. See ui.md for how they look.

## Environment
- Only `VITE_`-prefixed variables, read through `config/env.config.ts` and validated with Zod.
- `frontend/.env.example` is committed.
