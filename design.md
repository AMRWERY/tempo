# Tempo — Design System

> **Tagline:** Your Time. Your Balance.  
> **Product:** Personal Overtime & Leave Balance Tracker  
> **Document purpose:** Visual direction and UI implementation reference for Tempo.

---

## 1. Product Design Principles

Tempo is a focused personal tool for keeping overtime records, reviewing account movements, and managing leave balances. The interface should feel calm, precise, modern, and trustworthy.

### Core experience

The product has exactly three primary functional areas:

1. **Overtime** — register extra working time and review overtime records.
2. **Transactions** — inspect the chronological ledger of balance movements.
3. **Leave Balances** — view and manage leave categories and their balances.

Do not introduce unrelated product areas such as team management, employee management, approval workflows, analytics dashboards, calendar planning, notifications, payroll, or project management.

### Design principles

- **Clarity before decoration:** balances, durations, dates, and transaction directions must be immediately understandable.
- **Ledger-first trust:** every balance-changing operation should have a clear transaction record.
- **Low-friction entry:** adding overtime or adjusting a leave balance should require as few fields as practical.
- **Consistent feedback:** every save, edit, delete, validation failure, and balance change needs clear feedback.
- **Quiet visual hierarchy:** use color to communicate meaning, not as decoration.
- **Accessible by default:** maintain readable contrast, visible focus states, and keyboard-friendly interactions.
- **Responsive by design:** preserve a comfortable workflow on desktop, tablet, and mobile.

---

## 2. Brand Identity

### Brand personality

- Modern
- Minimal
- Calm
- Accurate
- Personal
- Dependable

### Brand name

**Tempo**

Use the wordmark as plain text in the application shell. A simple abstract time/rhythm mark may be developed later, but the interface must not depend on a complex logo or illustration.

### Brand tagline

**Your Time. Your Balance.**

Use the tagline only in onboarding or brand presentation contexts, not as repeated UI copy.

---

## 3. Visual Direction

Tempo uses a refined **Midnight Navy + Electric Indigo + Fresh Mint** visual direction.

The dark theme should feel deep and focused rather than pure black. The light theme should feel clean and soft rather than stark white. Indigo is the primary action color; mint is used for positive balance movements and available/earned values. Red and amber are reserved for negative or cautionary states.

Avoid excessive gradients, glassmorphism, neon borders, strong drop shadows, and colorful backgrounds behind every card. Use restrained elevation and clear surface separation.

### 3.1 Dark theme color tokens

| Token | Hex | Usage |
|---|---:|---|
| `--color-bg` | `#0B1020` | Main application background |
| `--color-surface` | `#121A2B` | Cards, panels, side navigation |
| `--color-surface-raised` | `#19243A` | Raised menus, dialogs, popovers |
| `--color-surface-muted` | `#202C43` | Subtle fields, hover backgrounds |
| `--color-border` | `#29364D` | Dividers, card and input borders |
| `--color-text` | `#F4F6FC` | Primary text |
| `--color-text-muted` | `#A5B0C5` | Secondary text |
| `--color-text-subtle` | `#77849D` | Supporting labels and placeholders |
| `--color-primary` | `#8B7CFF` | Primary buttons, active navigation, links |
| `--color-primary-hover` | `#A195FF` | Primary hover state |
| `--color-primary-soft` | `#29254D` | Selected or low-emphasis primary backgrounds |
| `--color-positive` | `#39D6B4` | Earned hours, additions, available balance |
| `--color-positive-soft` | `#123B38` | Positive status background |
| `--color-warning` | `#F2B85B` | Warnings and pending attention |
| `--color-warning-soft` | `#44351F` | Warning background |
| `--color-danger` | `#F07883` | Deductions, destructive actions, errors |
| `--color-danger-soft` | `#482832` | Negative status background |
| `--color-info` | `#66B8F2` | Neutral informational states |
| `--color-focus` | `#B4ACFF` | Keyboard focus ring |

### 3.2 Light theme color tokens

| Token | Hex | Usage |
|---|---:|---|
| `--color-bg` | `#F5F7FC` | Main application background |
| `--color-surface` | `#FFFFFF` | Cards, panels, side navigation |
| `--color-surface-raised` | `#FFFFFF` | Raised menus, dialogs, popovers |
| `--color-surface-muted` | `#EEF1F8` | Subtle fields and hover backgrounds |
| `--color-border` | `#E1E6F0` | Dividers, card and input borders |
| `--color-text` | `#172033` | Primary text |
| `--color-text-muted` | `#59657A` | Secondary text |
| `--color-text-subtle` | `#7C879A` | Supporting labels and placeholders |
| `--color-primary` | `#6557E8` | Primary buttons, active navigation, links |
| `--color-primary-hover` | `#5547D4` | Primary hover state |
| `--color-primary-soft` | `#EEECFF` | Selected or low-emphasis primary backgrounds |
| `--color-positive` | `#0D9F83` | Earned hours, additions, available balance |
| `--color-positive-soft` | `#E3F7F1` | Positive status background |
| `--color-warning` | `#B7791F` | Warnings and pending attention |
| `--color-warning-soft` | `#FFF4D9` | Warning background |
| `--color-danger` | `#D84F62` | Deductions, destructive actions, errors |
| `--color-danger-soft` | `#FDECEF` | Negative status background |
| `--color-info` | `#287DB7` | Neutral informational states |
| `--color-focus` | `#6557E8` | Keyboard focus ring |

### 3.3 Semantic color rules

Use semantic colors consistently across all pages:

- **Positive / Earned / Added:** mint or green, with a plus sign where relevant.
- **Negative / Used / Deducted:** red, with a minus sign where relevant.
- **Neutral / Opening balance / Information:** neutral text or blue.
- **Primary action / Selected navigation:** indigo.
- **Warning:** amber.

Never communicate transaction direction or status through color alone. Add a label, icon, or `+` / `−` sign.

### 3.4 Color implementation guidance

- Define colors as semantic CSS variables or design tokens. Do not scatter raw hex values through components.
- Theme switching must update all surfaces, borders, text, icons, inputs, menus, dialogs, and status indicators.
- Default to the user's saved theme choice. Offer `Dark`, `Light`, and `System` options.
- Ensure charts are not required; do not add chart-specific palette tokens unless the product scope changes.

---

## 4. Typography

Use **Plus Jakarta Sans** as the primary Latin font. For Arabic, use **Readex Pro**. Both should render cleanly at small sizes and support clear numerals.

### Font stack

```css
:root {
  --font-sans: "Plus Jakarta Sans", "Readex Pro", system-ui, sans-serif;
  --font-arabic: "Readex Pro", "Plus Jakarta Sans", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
```

Use tabular numerals for balances, durations, and dates when supported:

```css
.numeric {
  font-variant-numeric: tabular-nums;
}
```

### Type scale

| Style | Desktop size | Weight | Usage |
|---|---:|---:|---|
| Display | 32–36px | 700 | Main page heading, only when needed |
| H1 | 28px | 700 | Page title |
| H2 | 22px | 650–700 | Main section heading |
| H3 | 18px | 600 | Card or dialog title |
| Body | 14–16px | 400–500 | Standard content |
| Label | 13px | 500–600 | Form labels and table headers |
| Caption | 12px | 400–500 | Supporting details and timestamps |

### Typography rules

- Keep page titles concise and descriptive.
- Use sentence case for English labels and headings.
- Avoid all-caps labels except for very short, optional metadata.
- Keep form labels visible; do not rely on placeholders as labels.
- Use consistent number formatting throughout the application.
- Arabic text must use a suitable Arabic font and must not be rendered by forcing Latin glyphs.

---

## 5. Layout and Spacing

### Application shell

Desktop layout:

- A compact side navigation with the Tempo wordmark.
- Three navigation destinations only: **Overtime**, **Transactions**, and **Leave Balances**.
- A top utility area containing language selection, theme selection, and the page's primary action where appropriate.
- A centered content region with a comfortable maximum width.

Mobile layout:

- Use a compact top bar with the Tempo wordmark.
- Use a bottom navigation bar or a compact menu for the same three destinations.
- Keep primary actions easy to reach.
- Forms should use a single column.

### Suggested layout dimensions

| Element | Guideline |
|---|---:|
| Desktop side navigation | 232–256px |
| Collapsed navigation | 72–80px |
| Main content max width | 1200–1360px |
| Desktop page padding | 32px |
| Tablet page padding | 24px |
| Mobile page padding | 16px |
| Card padding | 20–24px |
| Form field height | 44–48px |
| Button height | 44–48px |
| Standard control radius | 10–12px |
| Card radius | 16px |
| Dialog radius | 18px |

Use a consistent spacing scale based on 4px increments: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.

Avoid unnecessary nested cards. Prefer one clear page surface with sections and dividers over multiple boxes inside boxes.

---

## 6. Navigation and Information Architecture

The navigation must remain limited to the three agreed product areas.

### Primary navigation

| English | Arabic | Icon concept |
|---|---|---|
| Overtime | الأوفر تايم | Clock / timer |
| Transactions | سجل الحركات | Arrow-left-right / history |
| Leave Balances | أرصدة الإجازات | Calendar-check |

### Header utilities

- Language selector: `EN` / `AR`.
- Theme selector: `Dark` / `Light` / `System`.
- Contextual primary action, such as `Add overtime` or `Adjust balance`.

Do not add separate navigation destinations for settings, reports, analytics, calendar, notifications, or employee management. Simple preferences may live in compact header menus.

---

## 7. Page Design Specifications

## 7.1 Overtime

### Purpose

Allow the user to register overtime quickly and review the saved overtime entries.

### Page hierarchy

1. Page title: **Overtime**.
2. A compact summary area showing the current available overtime balance and the total recorded in the selected period, if this value is already supported by the data model.
3. A clear **Add overtime** primary action.
4. A list or table of overtime entries.

Do not turn this page into a broad analytics dashboard. Summary information must remain directly related to overtime registration.

### Overtime entry fields

- Date (required).
- Entry method: `Time range` or `Manual duration`.
- Start time and end time (required for time-range entry).
- Break duration (optional; default to zero).
- Calculated duration (read-only for time-range entry; editable only through manual-duration mode).
- Notes (optional).

### Form behavior

- Calculate the duration immediately when start/end values change.
- Subtract the break duration from the elapsed time.
- Handle an end time on the following day when the user explicitly selects or confirms an overnight session.
- Reject invalid or negative durations.
- Show a clear calculated result before saving.
- After a successful save, show confirmation and add the earned amount to the overtime ledger.
- Editing or deleting an existing overtime entry must create an auditable correction/reversal transaction rather than silently rewriting the balance history.

### Overtime list

Each entry should display:

- Date.
- Time range, when available.
- Duration.
- Notes preview, when present.
- A clear edit action and a delete action behind a confirmation step.

On narrow screens, use compact cards instead of forcing a wide table.

---

## 7.2 Transactions

### Purpose

Provide a chronological, trustworthy history of all overtime and leave balance movements.

### Transaction types

- Overtime earned.
- Overtime used.
- Overtime adjustment.
- Leave balance added.
- Leave used.
- Leave adjustment.
- Opening balance.
- Correction or reversal.

### Page hierarchy

1. Page title: **Transactions**.
2. Compact filter row.
3. Transaction table or mobile list.
4. Transaction detail drawer or dialog when a row is selected.

### Filters

- Date range.
- Balance category: `Overtime` / `Leave`.
- Transaction type.
- Optional leave type filter when category is `Leave`.

Keep filters compact and easy to clear. Do not add advanced report builders or unrelated analytics.

### Transaction row fields

- Date and time.
- Transaction title/type.
- Category or leave type.
- Amount with sign and unit.
- Balance before.
- Balance after.
- Optional note/reason.

### Visual treatment

- Added/earned amounts use the positive semantic color and a `+` prefix.
- Used/deducted amounts use the danger semantic color and a `−` prefix.
- Opening balances and neutral corrections use neutral styling with an explicit label.
- Keep balance-before and balance-after values readable, but visually secondary to the transaction amount.

### Integrity requirements

- Transactions should be append-only from the user's perspective.
- Corrections should be represented by a new correction/reversal transaction linked to the original movement.
- Do not silently remove a balance-changing event from history.
- Every transaction must show enough context to explain why a balance changed.

---

## 7.3 Leave Balances

### Purpose

Show the user's leave balances by leave type and allow them to add, use, or adjust leave balances.

### Page hierarchy

1. Page title: **Leave Balances**.
2. A restrained total available balance summary, only if combining different leave units is meaningful. Never combine incompatible units into a misleading total.
3. Leave type cards or a concise table.
4. An **Add leave type** action if custom leave categories are supported.
5. Per-type actions: `Add balance`, `Record leave used`, and `Adjust balance`.

### Leave type card/content

Each leave type should display:

- Leave type name.
- Available balance.
- Opening balance or allowance, when configured.
- Used balance.
- Unit: days or hours.
- Optional short description.

Do not imply that leave policies are automatic unless the user has explicitly configured the relevant rules. The user must be able to understand which values are entered manually and which are calculated.

### Leave balance actions

**Add balance**
- Leave type.
- Amount.
- Effective date.
- Note/reason (recommended).

**Record leave used**
- Leave type.
- Amount.
- Date or date range.
- Note (optional).

**Adjust balance**
- Leave type.
- New adjustment amount (positive or negative).
- Effective date.
- Reason (required).
- Show the resulting balance before confirmation.

### Unit handling

- Each leave type must have a defined unit (`days` or `hours`).
- Never add day values to hour values.
- Display fractional values consistently where allowed (for example, `0.5 days`).
- Validate that an operation uses the same unit as the selected leave type.

---

## 8. Reusable UI Components

Build reusable components with consistent variants and states.

### Buttons

- `Primary`: Indigo filled; one primary action per page or dialog where possible.
- `Secondary`: Neutral surface with border.
- `Ghost`: Minimal background for low-emphasis actions.
- `Danger`: Used for destructive actions only.
- `Icon button`: For compact actions; always include an accessible label or tooltip.

Button states:

- Default
- Hover
- Active/pressed
- Focus-visible
- Disabled
- Loading

### Cards

- Standard surface card with subtle border.
- Avoid strong shadows in both themes.
- Use consistent padding and radius.
- Keep card content aligned and avoid decorative gradients.

### Forms

- Persistent visible labels.
- Helpful descriptions only when they clarify a field.
- Clear required/optional indication.
- Inline validation near the relevant field.
- Preserve user input after validation errors.
- Use numeric input behavior for durations and amounts.
- Include units in or beside numeric fields.

### Tables and lists

- Clear column labels.
- Tabular numerals for amounts and balances.
- Right-align numeric values in LTR layouts and use direction-aware alignment in RTL.
- Use subtle row dividers rather than heavy borders.
- Provide hover and focus states.
- Use mobile cards when a table becomes too dense.

### Dialogs and drawers

Use dialogs for short create/edit forms and confirmation. Use a side drawer for transaction details when that improves context. On mobile, dialogs should become full-height sheets or appropriately sized bottom sheets.

### Feedback

- Toast for successful saves and lightweight confirmations.
- Inline feedback for validation errors.
- Confirmation dialog for destructive actions.
- Empty states should explain the next relevant action, such as `No overtime entries yet` with an `Add overtime` action.

---

## 9. Dark and Light Theme Behavior

Both themes are first-class designs, not a simple color inversion.

### Requirements

- Every component must be tested in both themes.
- Text, icons, borders, disabled states, placeholders, dropdowns, date/time inputs, and dialogs must use semantic tokens.
- Preserve semantic colors while adjusting their contrast for each theme.
- Avoid pure black backgrounds and pure gray text where possible.
- Avoid a flash of the wrong theme on initial page load.
- Respect system preference when theme is set to `System`.

### Theme switch transition

Use a restrained transition for background, border, and text colors. Avoid animating large elements or applying a long transition that makes the interface feel slow.

---

## 10. English, Arabic, and RTL

Tempo must support English (`en`) and Arabic (`ar`) throughout the full interface.

### Internationalization requirements

- English is the default language on first use unless the user has an existing saved preference.
- Arabic must use true RTL layout, not simply right-aligned text.
- Switching language must update navigation, page titles, forms, buttons, dialogs, validation messages, empty states, and date/number labels.
- Keep translation keys separate from UI components.
- Avoid concatenating sentence fragments; use complete translated messages.

### RTL layout rules

- Use logical CSS properties such as `margin-inline-start`, `padding-inline-end`, `inset-inline-end`, and `border-inline-start`.
- Mirror directional navigation icons where appropriate, but do not mirror universal symbols such as clocks or plus signs.
- Reverse navigation placement and horizontal reading flow for RTL.
- Align form labels and content naturally for Arabic.
- Ensure tables and amount columns remain easy to scan in RTL.
- Keep numbers, times, and date strings legible; use appropriate bidirectional isolation for mixed Arabic/Latin values.
- Do not hardcode left/right positioning in reusable components.

### Date and number formatting

- Use locale-aware formatting for dates and numbers.
- Keep stored dates/times in a consistent machine-readable format.
- Make the display locale configurable through the selected language.
- Do not assume the calendar system without an explicit product requirement; use the Gregorian calendar by default.

---

## 11. Motion, Animations, and Transitions

Motion should make the interface feel responsive and polished without distracting from balance data.

### Motion principles

- Short and purposeful.
- Consistent easing.
- No unnecessary looping animation.
- Never animate critical values in a way that makes the final number difficult to read.
- Respect `prefers-reduced-motion`.

### Recommended motion tokens

| Token | Duration | Use |
|---|---:|---|
| `--motion-fast` | 120ms | Hover, pressed, icon feedback |
| `--motion-normal` | 180ms | Buttons, inputs, small state changes |
| `--motion-smooth` | 240ms | Dialogs, drawers, dropdowns |
| `--motion-page` | 280ms | Subtle page content transition |

Suggested easing:

```css
:root {
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(0.2, 0, 0, 1.15);
}
```

### Where to animate

- Button hover and pressed states.
- Navigation active indicator.
- Dialog and drawer entrance/exit.
- Dropdown and select menus.
- Toast entrance and dismissal.
- Inline form validation appearance.
- Subtle row highlight after a successful transaction.
- Small number update feedback after a balance changes.

### Avoid

- Large parallax effects.
- Constantly moving decorative elements.
- Long page transitions.
- Bouncy movement on financial/time values.
- Animating every list row on every render.

### Reduced motion

When `prefers-reduced-motion: reduce` is active, remove non-essential movement and reduce transitions to near-instant state changes while preserving understandable feedback.

---

## 12. Responsive Behavior

### Desktop (≥ 1024px)

- Side navigation remains visible.
- Use wider tables where useful.
- Keep forms compact and avoid excessive full-width fields.
- Align page title and primary action on the same row when space allows.

### Tablet (768px–1023px)

- Collapse side navigation or use a compact rail.
- Reduce page gutters.
- Keep important table columns visible; allow horizontal scroll only as a fallback.

### Mobile (< 768px)

- Use bottom navigation or a compact navigation menu for the three primary areas.
- Use single-column forms.
- Convert dense tables into transaction or record cards.
- Use full-width primary buttons where appropriate.
- Keep dialogs within the viewport and support mobile-safe input sizes.
- Avoid horizontal overflow, especially in Arabic RTL mode.

---

## 13. Accessibility

- Maintain WCAG AA contrast for normal text wherever practical.
- All interactive controls must be keyboard accessible.
- Provide visible `:focus-visible` styles.
- Use semantic headings, buttons, labels, and table markup.
- Associate every input with a label and relevant error text.
- Do not rely on color alone for earned/used/added/deducted meaning.
- Provide accessible names for icon-only buttons.
- Ensure dialog focus management and Escape-key behavior.
- Support browser zoom without clipping core actions.
- Respect reduced-motion preferences.

---

## 14. Content and Microcopy

Use concise, direct language. The app should feel supportive and professional, not corporate or overly playful.

### Preferred English labels

| Context | Label |
|---|---|
| Overtime duration | Overtime hours |
| Add overtime | Add overtime |
| Overtime total | Available overtime |
| Movement history | Transactions |
| Available leave | Available balance |
| Leave consumed | Leave used |
| Add amount | Add balance |
| Deduct amount | Record leave used |
| Manual change | Adjust balance |
| Reason | Note / Reason |

### Arabic labels

| Context | Arabic |
|---|---|
| Overtime | الأوفر تايم |
| Add overtime | تسجيل أوفر تايم |
| Transactions | سجل الحركات |
| Leave balances | أرصدة الإجازات |
| Available balance | الرصيد المتاح |
| Leave used | الإجازات المستخدمة |
| Add balance | إضافة رصيد |
| Record leave used | تسجيل إجازة مستخدمة |
| Adjust balance | تعديل الرصيد |
| Note / Reason | ملاحظة / السبب |

Avoid mixing Arabic and English in the same sentence unless the term is a product label that should remain in English.

---

## 15. Data Display and Calculation Presentation

Design must make units and transaction direction unambiguous.

### Overtime values

- Always show the unit, such as `2h 30m` or `2.5 hours`.
- Use a consistent display format throughout the app.
- Do not round stored values merely for visual presentation.
- If rounded display values are used, retain the exact value in details.

### Leave values

- Always display the unit for each leave type (`days` or `hours`).
- Do not combine hours and days into a single total.
- Display fractional balances clearly where allowed.

### Balance updates

When a user confirms a balance-changing operation, show a concise review before saving:

- Current balance.
- Amount being added or deducted.
- Resulting balance.
- Unit.

After saving, show the resulting balance and create the matching transaction entry.

---

## 16. Empty, Loading, Error, and Success States

Every primary page and action must include designed states.

### Empty states

- Overtime: `No overtime entries yet` with an `Add overtime` action.
- Transactions: `No transactions found` with a clear filter reset action when filters are active.
- Leave balances: `No leave types yet` with an `Add leave type` action if custom types are supported.

Empty states should use a small, simple icon or lightweight illustration. Avoid large decorative art.

### Loading states

- Use skeletons that match the final content shape.
- Keep page structure stable to avoid layout shift.
- Use button-level loading states when saving a form.

### Error states

- Show errors close to the affected control or content.
- Preserve entered form data when a save fails.
- Distinguish validation errors from unexpected system errors.
- Provide a retry action when retrying is meaningful.

### Success states

- Use a concise toast or inline confirmation.
- Reflect the updated balance immediately after the operation succeeds.
- Avoid celebratory animations; the product is a utility, not a game.

---

## 17. Visual Quality Checklist

Before considering a screen complete, verify:

- [ ] The screen serves one of the three agreed product areas.
- [ ] The primary action is visually obvious.
- [ ] Dark and light themes both look intentionally designed.
- [ ] English LTR and Arabic RTL both work correctly.
- [ ] No hardcoded left/right layout assumptions remain.
- [ ] Balance values always show their units.
- [ ] Positive and negative movements are distinguishable without color alone.
- [ ] Forms have visible labels and useful validation.
- [ ] Tables have a mobile-friendly alternative.
- [ ] Empty, loading, error, disabled, hover, and focus states are designed.
- [ ] Motion is short, purposeful, and reduced-motion aware.
- [ ] No unrelated navigation items or product features have been introduced.

---

## 18. Final Design Instruction

Create Tempo as a polished, modern, minimal personal utility. Use the Midnight Navy, Electric Indigo, and Fresh Mint direction as the starting visual identity, with carefully tuned dark and light themes. Prioritize the clarity of overtime duration, transaction direction, and leave balances over decorative elements.

The application must contain only these three primary functional areas: **Overtime**, **Transactions**, and **Leave Balances**. Support English and Arabic with proper RTL behavior. Include responsive layouts, accessible component states, and subtle purposeful animations and transitions. Do not invent additional product modules.
