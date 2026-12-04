# Frontend: React 19 + Vite

**Decision:** React 19 single-page app built with Vite and TypeScript, using TypeScript types that mirror the API's DTOs.

## Requirements
| TASK.md need | Frontend requirement |
|---|---|
| Customers view products and reserve | Product list with live availability; cart with multiple items |
| Pending reservations expire after 10 minutes | Countdown timer; status refreshed from the server |
| Retried requests are safe | Client keeps one idempotency key per cart and reuses it on every retry until the cart changes |
| Customer / admin roles | Route guards per role; admin inventory and reservation views |
| Validation and error handling | Show API errors (409 out of stock, 403 not owner) clearly |

## Comparison
| Metric | React | Vue | Angular | Svelte | Source |
|---|---|---|---|---|---|
| Developer usage (SO 2025) | 44.7% | 17.6% | 18.2% | 7.2% | [1] |
| TypeScript support | Yes | Yes | Yes (built-in) | Yes | — |
| Shares types with a TS backend | Yes | Yes | Yes | Yes | — |
| Learning curve | Low | Low | High | Low | — |

## Weighted score
| Criterion | Weight | React | Vue | Angular | Svelte |
|---|---|---|---|---|---|
| Ecosystem and familiarity | 30 | 5 | 4 | 4 | 3 |
| Shared TS types with the API | 20 | 5 | 4 | 5 | 4 |
| Delivery speed | 20 | 5 | 5 | 3 | 4 |
| Server-state handling (polling, retries) | 15 | 4 | 4 | 4 | 4 |
| Bundle size / runtime performance | 15 | 3 | 4 | 2 | 5 |
| **Total (/100)** | 100 | **91** | 84 | 74 | 77 |

## Why
- The most-used frontend framework (44.7%, SO 2025), so reviewers can read it quickly [1].
- TypeScript end to end: one language on both sides; the frontend defines its own types mirroring the API's DTOs.
- Vite gives a fast dev server and an optimised production build with minimal config [2].

## State management
The backend is the source of truth for stock, reservations, status and expiry. The frontend splits its state into two kinds.

| State type | Examples | Owner | Tool |
|---|---|---|---|
| Server state (copy of backend data) | Products + availability, my reservations, reservation status, admin lists | Backend / PostgreSQL | TanStack Query |
| Client state (exists only in the browser) | Cart before checkout, logged-in user + role, checkout idempotency key | Browser | Zustand |

| Rule | Reason |
|---|---|
| Server data is never copied into Zustand | Two copies drift apart and show stale stock |
| Invalidate `products` and `reservations` after reserve / cancel | The UI shows fresh availability immediately |
| Refetch reservation status while it is PENDING | The UI reflects expiry done by the backend worker |
| Countdown computed from server `expiresAt` | The browser clock never decides expiry; the backend does |
| Cart persisted to localStorage (Zustand `persist`) | The cart survives a page refresh |

## Libraries
| Need | Choice |
|---|---|
| Routing + role guards | React Router |
| Server state (fetch, cache, refetch, retry) | TanStack Query |
| Client state (cart, session) | Zustand |
| HTTP client | axios (interceptors unwrap `{ data }` and handle 401 in one place) |
| Form validation | Zod (same schemas as the API) |

## Trade-offs
| Trade-off | Mitigation |
|---|---|
| A larger runtime than Svelte | The app is small; it isn't performance-critical |
| An SPA, not server-rendered | No SEO requirement; all business data comes from the API |

## Sources
1. [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/technology)
2. [Vite documentation](https://vite.dev/guide/)
