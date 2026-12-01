# UI / UX Standards

Goal: a calm, simple, fast interface that feels hand-made, not template-generated.

## Palette: Ink & Sage
| Token | Hex | Use |
|---|---|---|
| `ink` | `#1F2933` | Text, headings, primary navigation |
| `paper` | `#F7F5F0` | Page background |
| `sage` | `#3F7D58` | The single accent: primary buttons, links, focus ring, "available" |
| `danger` | `#B42318` | Semantic only: errors, destructive actions, "out of stock" |

Derived tints (opacity of `ink`, no new hues):
| Token | Value | Use |
|---|---|---|
| `ink-muted` | ink at 65% | Secondary text |
| `line` | ink at 12% | Borders, table dividers |
| `surface` | `#FFFFFF` | Inputs, table background, dialogs |

### Contrast (WCAG AA needs ≥ 4.5:1 for body text)
| Pair | Ratio | Rule |
|---|---|---|
| ink on paper | ~13.5:1 | Default text |
| white on sage | ~4.9:1 | Primary button text |
| sage on paper | ~4.5:1 | Borderline: use only for text ≥ 16px semibold or links |
| danger on paper | ~6.0:1 | Error text |

Tailwind config exposes **only** these tokens. Arbitrary colours (`text-[#...]`) and default Tailwind palettes (`indigo-500`, `purple-*`) are not allowed.

## Typography and spacing
| Item | Rule |
|---|---|
| Font | System font stack, so no font download |
| Sizes | 14 (meta) · 16 (body) · 20 (section) · 28 (page title) |
| Weights | 400 and 600 only |
| Spacing | 4px scale (4, 8, 12, 16, 24, 32, 48) |
| Radius | 6px on inputs/buttons; 0 on tables and page sections |
| Depth | 1px `line` borders. No shadows except a single subtle one on dialogs |
| Width | Content max 1100px, centred |

## Avoid (common "AI-generated" look)
| Do not use | Use instead |
|---|---|
| Linear/radial gradients, glows, glassmorphism, blur | Flat colour |
| Card grids for every list | Tables or divided lists |
| Pill badges / coloured labels everywhere | Plain text with colour only for meaning, e.g. "Pending · 08:42 left" |
| Hero banners, illustrations, decorative icons, emojis | Clear page title + content |
| Multiple accent colours, purple/indigo defaults | One accent: sage |
| Heavy shadows, floating elements | 1px borders |
| Animated entrances, bouncing loaders | Short 150ms colour/opacity transitions only |
| Vague microcopy ("Oops! Something went wrong 🙁") | Specific copy: "Only 2 left. Reduce the quantity to continue." |

## Layout and components
| Screen | Layout |
|---|---|
| Header | Text logo left; nav links; user + logout right. On mobile, nav collapses into a simple menu |
| Products | Table: name · available · quantity input · add. Out of stock = muted row with "Out of stock" text |
| Cart | Side panel on desktop, full page on mobile; items, quantities, one "Reserve" button |
| My reservations | Divided list: id, items, status, countdown for pending, actions (Confirm / Cancel) |
| Admin inventory | Table with inline "Adjust stock" dialog |
| Admin reservations | Table with status filter (URL search params) |

- Buttons: primary = sage background + white text; secondary = ink border; destructive = danger text, which opens a confirm dialog.
- Every action gives feedback: button shows a pending state, then an inline success/error message near the action.
- Destructive or irreversible actions (cancel reservation, reduce stock) always ask for confirmation.

## States
| State | Look |
|---|---|
| Loading | Skeleton rows in the same table shape (no spinners over whole pages) |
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
- Visible focus ring (2px sage) on all interactive elements; fully keyboard-usable.
- Status is never shown by colour alone: always with text.
- Countdown announces "expired" via an `aria-live="polite"` region.
