# Tempo — Motion & Interaction Specification

Scope: the three existing screens only (Overtime, Transactions, Leave Balances) and their dialogs/drawers.
All values are tokens in `app/assets/css/tailwind.css`: `--motion-fast 120ms`, `--motion-normal 180ms`, `--motion-smooth 240ms`, `--motion-page 280ms`, easing `--ease-standard cubic-bezier(0.2, 0, 0, 1)`. No bounce, parallax or looping decoration.

| Interaction | Behaviour | Duration | Reduced motion |
|---|---|---|---|
| Button hover | Background colour shift; primary also deepens its soft glow | 180ms | Colour change only (instant) |
| Button pressed | `scale(0.98)` | 180ms | No scale |
| Focus | 2px focus ring, 2px offset, on `:focus-visible` only (keyboard) | instant | Unchanged (not motion) |
| Card hover (leave cards, mobile ledger/entry cards) | Border tints toward primary, shadow deepens. No movement, hover-capable devices only | 180ms | Instant |
| Page transition | Fade + 6px upward settle, `out-in` | 280ms | Near-instant fade |
| Modal | Fade + 12px rise + 0.98→1 scale; backdrop fades and blurs. Mobile: bottom sheet slides up | 240ms in and out (content stays mounted until exit ends) | Near-instant |
| Drawer (transaction details) | Slides 2rem from the inline-end edge with fade; mirrors in RTL. Mobile: bottom sheet | 240ms in and out | Near-instant |
| Form validation | Message fades/rises 8px; field border colour transitions to danger; `aria-invalid` + `role=alert` | 180–240ms | Instant, message still shown |
| Save loading | Button disabled, `aria-busy`, spinner, label stays | while saving | Spinner is the only motion; it is functional, not decorative |
| Success toast | Fades up 8px, auto-dismiss after 4s, `aria-live=polite` | 240ms | Instant |
| Empty / error state entrance | Fade + 8px rise | 240ms | Instant |
| Transaction row hover / focus | Row background tint on hover and `:focus-within`; whole row opens details; description is a real button for keyboard | 120ms | Instant |
| Balance update | Number counts to its new value; saved row/card flashes the primary tint once | 400ms count, 1.6s fade | Count skipped, value set immediately; flash reduced to a single frame |
| Theme switch | New theme reveals as a circle from the click point (View Transitions) | 500ms | Instant swap |
| Language switch | Page blurs/fades out then settles in; direction flips with it | 300ms out / 450ms in | Instant swap |

Reduced motion: a global `@media (prefers-reduced-motion: reduce)` rule collapses CSS animations/transitions to ~0ms, `useTransition` counters and View Transitions check the preference in JS and apply the value immediately. State is always communicated by text, icon and colour as well, never by motion alone.
