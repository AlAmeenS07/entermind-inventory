# UI / UX Standards

Goal: a bold, energetic, fast interface that feels hand-made, not template-generated.

## Concept: "Dispatch label"
The look borrows from warehouse shipping labels and safety signage, which fits an inventory product:
heavy uppercase type, thick ink borders, hard offset "sticker" shadows, monospace field labels,
safety-orange accents and a thin hazard-tape band. Energy comes from type, contrast and shape,
never from gradients, glows or decoration.

## Palette: Ink & Signal
| Token | Hex | Use |
|---|---|---|
| `ink` | `#141414` | Text, borders, hard shadows, dark panels and the header bar |
| `paper` | `#F3EDE2` | Page background (warm kraft) |
| `signal` | `#FF5B1F` | The single accent: primary buttons, link underlines, poster panel, hazard tape |
| `sage` | `#2F7A4F` | Semantic only: "available", success |
| `danger` | `#C4161C` | Semantic only: errors, destructive actions, "out of stock" |

Derived tints (opacity of `ink`, no new hues):
| Token | Value | Use |
|---|---|---|
| `ink-muted` | ink at 68% | Secondary text |
| `line` | ink at 14% | Thin table dividers |
| `surface` | `#FFFFFF` | Inputs, cards, dialogs |

### Contrast (WCAG AA needs ≥ 4.5:1 for body text)
| Pair | Ratio | Rule |
|---|---|---|
| ink on paper | ~16:1 | Default text |
| ink on signal | ~6:1 | Primary button text, text on the orange panel |
| signal on ink | ~6:1 | Stamps and badges on dark backgrounds |
| paper on ink | ~16:1 | Text on the header and admin panel |
| danger on paper | ~5.5:1 | Error text |
| signal on paper / white on signal | < 3.5:1 | **Never for text.** Orange on light backgrounds is only for fills, underlines and shapes |

Tailwind config exposes **only** these tokens. Arbitrary colours (`text-[#...]`) and default Tailwind palettes (`indigo-500`, `purple-*`) are not allowed.

## Typography and spacing
| Item | Rule |
|---|---|
| Font | System font stacks (sans for text, `font-mono` for labels and numbers), so no font download |
| Sizes | 12 (`tag`) · 14 (`meta`) · 16 (`body`) · 20 (`section`) · 32 (`title`) · fluid 40–72 (`display`, poster headlines only) |
| Weights | 400, 600 and 800 (`font-black`: headings, buttons) |
| Headings | Uppercase, `font-black`, tight tracking |
| Field labels / tags | Monospace, uppercase, wide tracking (`text-tag font-mono tracking-widest uppercase`) |
| Numbers | Monospace (quantities, ids, countdowns) |
| Spacing | 4px scale (4, 8, 12, 16, 24, 32, 48) |
| Radius | 4px on inputs/buttons; 0 on cards, tables, panels and dialogs |
| Borders | 2px `ink` on controls, cards and dialogs; 1px `line` for table row dividers |
| Depth | Hard offset shadows only: `shadow-hard-sm` (3px) on buttons and focused inputs, `shadow-hard` (6px) on cards and dialogs. No blur |
| Width | Content max 1100px, centred |

## Signature elements
| Element | Rule |
|---|---|
| Poster panel | Auth pages: orange (customer) or ink (admin) panel with a two-line display headline; the second line is an inverted "stamp" |
| Hazard tape | `hazard-tape` utility: a hard-edged ink/orange stripe, only as a thin band (≤ 8px) on card and dialog tops and under the header |
| Brand mark | `BrandMark` component: "IR" mono badge + uppercase product name |
| Buttons | Lift on hover (shadow grows), sink on press (shadow disappears). Disabled when `prefers-reduced-motion` |
| Links | `TextLink` component: ink text with a thick orange underline |
| Confirmations | `ConfirmDialog` component (native `<dialog>`): ink-dimmed backdrop, Cancel focused first, closes on Esc or backdrop click |

## Avoid (common "AI-generated" look)
| Do not use | Use instead |
|---|---|
| Soft linear/radial gradients, glows, glassmorphism, blur | Flat colour; hard-edged patterns only (hazard tape) |
| Soft, blurred drop shadows, floating cards | Hard offset ink shadows |
| Rounded-2xl cards, pastel tints | Square edges, 2px ink borders |
| Card grids for lists of records | Tables or divided lists. The customer catalogue is the one card grid |
| Pill badges / coloured labels everywhere | Mono text labels; colour only for meaning, e.g. "Pending · 08:42 left" |
| Illustrations, stock photos, decorative icons, emojis | Big type, numbers and stamps |
| Multiple accent colours, purple/indigo defaults | One accent: signal orange |
| Animated entrances, bouncing loaders, parallax | 150ms transitions and the button press only |
| Vague microcopy ("Oops! Something went wrong 🙁") | Specific copy: "Only 2 left. Reduce the quantity to continue." |

## Layout and components
| Screen | Layout |
|---|---|
| Header | Ink bar with hazard-tape bottom edge: brand mark left (links home); a Cart link with the item count and an Account menu right. The Account menu shows the email (mono) and opens Profile, Cart, Reservations and Sign out (asks for confirmation). Admin screens use the sidebar instead |
| Products | Card grid (1 / 2 / 3 columns): name, description, price, available count, then "Add to cart", which turns into a quantity stepper once the product is in the cart. Out of stock = muted card with "Out of stock" text and no action |
| Cart | Full page: a divided list of items (quantity stepper, line total, Remove) and a summary panel with the total and one "Reserve" button. Saved per user in localStorage |
| My reservations | Status tabs (Pending / Expired / Cancelled / Completed) in the URL; divided list: status, countdown for pending, items, ref, date, total. Each row opens the reservation page, where Confirm / Cancel live |
| Admin inventory | Table with inline "Adjust stock" dialog |
| Admin reservations | Table with status filter (URL search params) |

- Buttons: primary = signal background + ink text; secondary = white background; both with 2px ink border and hard shadow. Destructive = danger text, which opens a confirm dialog.
- Every action gives feedback: button shows a pending state, then an inline success/error message near the action.
- Destructive or irreversible actions (sign out, cancel reservation, reduce stock) always ask for confirmation.

## States
| State | Look |
|---|---|
| Loading | Skeletons in the same shape as the content: rows for tables, cards for the catalogue (no spinners over whole pages) |
| Empty | One sentence + one action: "No reservations yet. Browse products." |
| Error | Danger-coloured message + "Try again" button |
| Expired / cancelled | Muted text, no actions |

## Responsive
| Breakpoint | Behaviour |
|---|---|
| < 640px | Single column; tables become stacked rows (label: value); full-width buttons |
| 640–1024px | Tables with essential columns only |
| > 1024px | Full layout, cart as side panel |

- Mobile-first CSS. No horizontal scrolling at 360px width.
- Touch targets ≥ 44×44px.

## Accessibility
- Semantic HTML (`button`, `table`, `label`, `nav`, `main`).
- Every input has a visible label; errors linked via `aria-describedby`.
- Visible focus ring (3px ink outline, or hard shadow on inputs) on all interactive elements; fully keyboard-usable.
- Status is never shown by colour alone: always with text.
- Countdown announces "expired" via an `aria-live="polite"` region.
