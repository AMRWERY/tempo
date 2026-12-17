# Personal Overtime & Leave Balance Tracker
## Focused Product Scope + Stitch Prompt Pack

This document defines a deliberately small personal-use application. The product has exactly three core areas:
1. Overtime Registration
2. Transaction History
3. Leave Balance Management

It is not an HR management system and does not manage multiple employees.

---

# 1. Product Scope

## Product goal
Build a polished personal web app that lets one user record overtime hours, inspect a reliable history of balance movements, and manage personal leave balances.

## Core modules only

### A. Overtime Registration
- Create an overtime entry.
- Fields: work date, start time, end time, break duration (optional), calculated duration, manual duration override, and notes (optional).
- Support two input methods: calculate from start/end times or enter the total duration manually.
- Show a live duration preview before saving.
- On save, create a corresponding ledger transaction that increases the overtime balance.
- Allow editing or deleting an entry only if the change is reflected in the transaction history with an auditable correction/reversal; never silently rewrite the balance.
- No timer/stopwatch, approval workflow, payroll processing, employee records, or project-management features.

### B. Transaction History
- One unified, chronological ledger for overtime and leave-balance movements.
- Transaction types: Overtime Earned, Overtime Used, Overtime Adjustment, Leave Balance Added, Leave Used, Leave Adjustment, and Reversal/Correction.
- Each record shows date, transaction type, description, amount with unit, related leave type when applicable, and balance after the transaction.
- Include search and compact filters for date range, transaction category, and leave type.
- Provide a transaction details view or side panel with the full note and before/after balance.
- Do not add advanced reports, charts, exports, or analytics.

### C. Leave Balance Management
- Show a separate balance card for each configurable leave type, such as Annual, Sick, Casual, or Custom.
- Each balance displays opening balance, additions, used amount, adjustments, and currently available balance.
- Allow the user to create and edit leave types (name, unit: days or hours, opening balance, optional color/icon).
- Allow manual balance actions: add balance, record leave used, and adjust balance. Every action must create a ledger transaction.
- Support decimal amounts (e.g. 0.5 day or 2.5 hours).
- Make the unit visible everywhere; never mix days and hours in the same total.
- Do not include leave requests, approvals, a leave calendar, accrual policies, carry-forward rules, public-holiday management, or team leave management.

## Navigation
Use only three primary destinations:
- Overtime
- Transactions
- Leave Balances

The brand mark/header may link to the default Overtime screen, but do not create a separate dashboard or overview section. Global controls for theme and language are allowed because they are interface preferences, not product modules.

## Essential behavior
- Overtime earned increases the overtime balance.
- Overtime used decreases the overtime balance.
- Leave balance added increases the selected leave-type balance.
- Leave used decreases the selected leave-type balance.
- Adjustments must include a reason.
- Every balance-changing action creates a ledger row.
- The ledger is the source of truth. Do not show a balance that cannot be explained by its transactions.
- Deleting or editing a historical record must create a visible correction/reversal record or a clearly explained compensating transaction.
- Confirm destructive actions.
- Show clear empty, loading, validation, and success states.

---

# 2. Visual Direction & Color System

Create a modern, premium, calm productivity interface. It should feel precise and focused, not like a large enterprise HR suite. Use generous whitespace, a clean grid, refined typography, subtle borders, restrained shadows, and clear numeric hierarchy.

## Suggested modern palette
Use the following palette as the starting direction. Keep the interface harmonious and accessible; do not introduce unrelated colors.

### Dark theme
- App background: `#0B1020`
- Primary surface: `#121A2B`
- Elevated surface: `#182338`
- Primary text: `#F1F5FF`
- Secondary text: `#9AA8BD`
- Border: `#28364D`
- Primary accent / Electric Indigo: `#8B7CFF`
- Secondary accent / Fresh Mint: `#39D6B4`
- Informational accent: `#55B8F5`

### Light theme
- App background: `#F5F7FC`
- Primary surface: `#FFFFFF`
- Elevated surface: `#EEF2FA`
- Primary text: `#172033`
- Secondary text: `#66738A`
- Border: `#E2E8F2`
- Primary accent / Indigo: `#6557E8`
- Secondary accent / Mint: `#0D9F83`
- Informational accent: `#247DBA`

### Semantic states
- Success: `#22A06B`
- Warning: `#E5A12B`
- Danger: `#E05B68`
- Neutral: use the theme's secondary text and border colors.

Use semantic colors sparingly and always pair color with a text label or icon. Do not rely on color alone to communicate transaction type or status.

## Typography
Choose a modern, highly legible sans-serif typeface with strong Latin and Arabic support. Keep number glyphs clear and aligned. Use consistent font weights and avoid overly decorative typography. Ensure Arabic shaping and numerals render correctly in RTL and LTR contexts.

## Design principles
- Modern, minimal, premium, data-focused.
- Strong hierarchy for hours, days, dates, and balances.
- Cards should be useful, not decorative.
- Keep forms short and easy to scan.
- Use tables on desktop and compact stacked rows/cards on mobile.
- Use consistent spacing, radii, borders, and icon style.
- Avoid oversized hero sections, unnecessary illustrations, gradients everywhere, glassmorphism overload, and excessive shadows.
- Do not add charts or analytics widgets.

---

# 3. Global UX Requirements

## Language and direction
- Full English and Arabic localization.
- English uses LTR.
- Arabic uses true RTL: layout direction, alignment, navigation placement, icons where directional, table flow, form labels, and drawer placement must adapt.
- Switching language must update the entire interface without losing the current page or unsaved form values.
- Use natural Arabic UI wording, not machine-like literal translations.

## Theme
- Dark and Light themes.
- Add a compact theme switch in the global header.
- Persist the user's selected theme.
- Make both themes equally polished; do not treat Light as an afterthought.

## Responsive behavior
- Desktop: compact sidebar with three primary navigation items and a clear content area.
- Tablet: collapsible sidebar or compact navigation.
- Mobile: compact top bar and bottom navigation or a responsive menu; forms become single-column and tables become readable stacked transaction rows.
- Maintain comfortable touch targets and readable numeric values.

## Motion and transitions
Use subtle, purposeful motion:
- Page transitions: short fade with slight vertical movement.
- Cards: subtle entrance motion and restrained hover elevation.
- Buttons: quick color/scale feedback on hover and press.
- Dialogs/drawers: smooth fade and slide transitions.
- Form feedback: animated validation message and success confirmation.
- Balance changes: brief count-up/count-down animation when a transaction is saved.
- Theme switching: smooth color transition without flashing.
- Respect `prefers-reduced-motion`; disable non-essential motion when requested.
- Keep transitions fast and professional; no bouncing or distracting looping animations.

## Accessibility
- Strong contrast in both themes.
- Visible keyboard focus.
- Accessible labels and error messages.
- Do not use color as the only information cue.
- Support keyboard navigation and reduced motion.

---

# 4. Stitch Prompts

Use these prompts in order. Prompt 1 establishes the shared design language. Keep all later screens consistent with that language. Each prompt should generate a complete, high-fidelity UI, not a wireframe.

## Prompt 1 — Establish the visual identity and application shell

Design a premium, modern, responsive personal web application named “Overtime & Leave Tracker”. This is a focused personal utility for one user, not an HR SaaS platform. The product has exactly three core sections: Overtime Registration, Transaction History, and Leave Balance Management.

Create the complete visual identity from the supplied direction: midnight navy dark mode, clean cool-neutral light mode, electric indigo as the primary accent, and fresh mint as the secondary accent. Use these palette tokens: Dark background #0B1020, surfaces #121A2B and #182338, text #F1F5FF, muted text #9AA8BD, border #28364D, indigo #8B7CFF, mint #39D6B4. Light background #F5F7FC, surfaces #FFFFFF and #EEF2FA, text #172033, muted text #66738A, border #E2E8F2, indigo #6557E8, mint #0D9F83. Semantic colors: success #22A06B, warning #E5A12B, danger #E05B68.

Create a compact application shell with only three primary navigation destinations: Overtime, Transactions, and Leave Balances. Do not add a dashboard, calendar, reports, analytics, notifications, employee management, or settings section. Include only global language and theme controls in the header. Provide polished Dark and Light themes, English LTR and Arabic RTL layouts, responsive desktop/tablet/mobile behavior, and a consistent icon, typography, spacing, radius, and component system. Use a modern sans-serif font with excellent Arabic support. Motion should be subtle and purposeful: short fades, slight slide transitions, gentle hover feedback, smooth dialogs, and reduced-motion support. Show the shell with the Overtime page selected.

## Prompt 2 — Overtime Registration screen

Design the Overtime Registration screen inside the established Overtime & Leave Tracker application shell. This is the primary data-entry screen. Keep the page focused and uncluttered.

Create a clear page title and a compact form card with: work date, input method selector (Calculate from time / Enter duration manually), start time, end time, optional break duration, a live calculated overtime duration preview, manual hours and minutes fields when manual mode is selected, and an optional notes field. Include a prominent Save Overtime button and a secondary Cancel action. Validate missing dates, invalid time ranges, and negative durations. Show the calculated total in a strong numeric style, with hours and minutes clearly labeled. After saving, show a concise success toast and a subtle balance count-up animation. The new record must be represented as an overtime-earned transaction.

Do not add a stopwatch, timesheet schedule, manager approval, payroll, project tracking, attachments, or employee details. Provide empty/loading/saving/error states. Design desktop and mobile layouts, plus English LTR and Arabic RTL variants, in both dark and light themes.

## Prompt 3 — Transaction History screen

Design the Transaction History screen for the Overtime & Leave Tracker. It is a unified chronological ledger and the source of truth for all balance changes. Use a clean, highly readable table on desktop and stacked transaction cards on mobile.

Each transaction row must show: date, transaction type, short description, amount with an explicit unit, associated leave type when relevant, and balance after the transaction. Support these transaction types: Overtime Earned, Overtime Used, Overtime Adjustment, Leave Balance Added, Leave Used, Leave Adjustment, and Reversal/Correction. Use restrained semantic color accents and clear text labels; never communicate transaction type through color alone.

Add compact search and filters for date range, transaction category (Overtime / Leave), and leave type. Include a transaction detail drawer or modal showing full description, note, amount, unit, and before/after balance. Add clear empty and no-results states. Do not add charts, advanced analytics, reports, CSV/PDF exports, or a calendar. Design dark/light and English/Arabic RTL variants, with responsive behavior.

## Prompt 4 — Leave Balances screen

Design the Leave Balances screen. The user manages their own leave balances; this is not a leave-request or HR approval system. Show a compact summary of total available balances only when units are compatible; never add days and hours together. Below it, show separate elegant balance cards for each leave type, such as Annual Leave, Sick Leave, Casual Leave, and a custom leave type.

Each leave card should show the leave type, unit (days or hours), opening balance, total additions, amount used, adjustments, and currently available balance. Make the available balance visually prominent. Each card should have clear actions: Add Balance, Record Leave Used, and Adjust Balance. Include an Add Leave Type action with a simple form for name, unit, and opening balance. Every action must create a transaction in the unified ledger.

Do not add leave requests, approval status, team calendars, accrual forecasts, carry-forward policies, public holidays, or employee lists. Include empty state for a user who has not created leave types yet. Provide dark/light themes, English LTR and Arabic RTL, and responsive layouts.

## Prompt 5 — Add / Edit Leave Type dialog

Design a compact, polished modal or side drawer for adding or editing a leave type. Fields: leave type name, unit selector (Days / Hours), opening balance, optional short description, and an optional visual marker color chosen from the app's semantic palette. Include Save and Cancel actions, inline validation, and a clear note that changing a unit after transactions exist may require a balance-safe migration or may be disabled.

This dialog must be visually consistent with the Leave Balances screen. Support dark/light, English/Arabic RTL, keyboard focus, mobile full-screen or bottom-sheet behavior, and subtle open/close transitions.

## Prompt 6 — Balance action dialog

Design a reusable Add / Use / Adjust Balance dialog for a selected leave type. The dialog should adapt its title and accent depending on the action. Fields: transaction date, amount, unit displayed from the selected leave type, optional reason/notes, and a live preview of the resulting available balance. For “Record Leave Used”, show a warning when the requested amount exceeds the available balance; do not silently allow a negative balance. For “Adjust Balance”, require a reason. Include Save Transaction and Cancel actions.

Make the before-and-after balance easy to understand. On save, show a brief confirmation and update the matching leave card. The action must create a corresponding transaction-history item. Support dark/light and Arabic RTL, responsive modal/drawer behavior, and restrained motion.

## Prompt 7 — Overtime usage / adjustment dialog

Design a reusable dialog for recording overtime hours as used or adding a manual overtime adjustment. Show the current available overtime balance, transaction date, amount in hours/minutes, action type, optional reason, and a live preview of the resulting balance. Prevent an accidental negative overtime balance and clearly explain validation errors. Require a reason for manual adjustments. On save, create a ledger transaction and update the overtime balance with a subtle numeric animation.

Do not frame this as a payroll or leave-request flow. Support both themes, both languages, RTL, keyboard use, and mobile layouts.

## Prompt 8 — Transaction details and correction

Design a transaction details drawer for a selected ledger item. Present transaction type, date, amount, unit, description, related leave type if applicable, balance before, balance after, and creation metadata in a readable hierarchy. Provide a clearly secondary “Correct transaction” action. Explain visually that historical balance changes must be corrected through a reversal or compensating entry rather than silently changing the ledger. Include a confirmation step for correction and a success state after the correction record is created.

Keep this focused on auditability. Do not add a full audit administration console, user roles, or approval workflows. Support dark/light, English/Arabic RTL, and mobile drawer behavior.

## Prompt 9 — Responsive mobile experience

Create mobile-first versions of the three core screens: Overtime Registration, Transaction History, and Leave Balances. Use a compact navigation pattern with exactly those three destinations. Convert desktop tables into legible stacked ledger rows with date, transaction label, amount, and balance after. Make forms single-column with large touch targets. Keep the overtime duration preview and available leave balances easy to scan. Use a compact top bar with theme and language controls. Support Arabic RTL with correct mirroring and natural spacing. Preserve the same visual language and color tokens across dark and light themes.

Do not introduce mobile-only features or additional product sections. Use lightweight transitions and respect reduced-motion preferences.

## Prompt 10 — Arabic RTL and localization refinement

Take the existing Overtime & Leave Tracker UI and produce a complete Arabic localization with true RTL layout. Translate all page titles, navigation labels, buttons, form labels, helper text, validation messages, transaction types, empty states, dialogs, and confirmation messages into natural, concise Arabic.

Mirror layout structures where appropriate: navigation placement, alignment, table reading order, drawer entry direction, and directional icons. Do not mirror non-directional icons. Ensure Arabic numerals/date formatting remain readable and consistent. Keep all numeric amounts, dates, and units unambiguous. Maintain the same design quality as English; Arabic must not look like a secondary or broken layout. Show Dark and Light theme variants.

## Prompt 11 — Dark and Light theme refinement

Review the three core application screens and refine the Dark and Light themes so both feel intentionally designed. Dark mode should use deep midnight navy rather than pure black, layered surfaces, soft borders, and comfortable contrast. Light mode should use cool off-white backgrounds, clean white surfaces, subtle cool-gray borders, and dark readable text. Use electric indigo for primary actions and fresh mint for secondary positive emphasis. Ensure semantic success, warning, and danger colors remain accessible. Preserve the exact same component hierarchy and spacing across themes. Add a smooth, short theme transition without flashes or layout shifts.

## Prompt 12 — Motion and interaction states

Create a motion and interaction specification for the Overtime & Leave Tracker's existing three screens only. Include: button hover/pressed/focus feedback, card hover states, page transition, modal/drawer entrance and exit, form validation feedback, save loading state, success toast, empty-state entrance, transaction row hover/focus, and subtle balance number updates after a successful transaction. Motion must be brief, elegant, predictable, and purposeful. Avoid bouncing, parallax, looping decoration, and long animations. Respect `prefers-reduced-motion` and provide non-animated equivalents.

## Prompt 13 — Empty, loading, error, and success states

Design consistent states for the three core modules. Overtime Registration: initial form, saving, saved success, invalid time range, and failed save. Transaction History: first-use empty state, loading skeleton, filtered no-results, and load error with retry. Leave Balances: no leave types yet, loading cards, balance updated success, insufficient available balance, and validation error. Keep messages concise and actionable. Do not add sample charts or unrelated promotional content. Include both dark/light and English/Arabic RTL variants.

## Prompt 14 — Final consistency and usability pass

Review the complete Overtime & Leave Tracker interface as one coherent product. Confirm it contains only three core destinations: Overtime Registration, Transaction History, and Leave Balances. Remove any dashboard, calendar, reports, charts, analytics, notifications center, employee management, approval workflow, payroll, or unrelated feature. Standardize colors, typography, spacing, radii, icons, table density, form controls, buttons, dialogs, and feedback states. Check that balances always show their units and that days and hours are never combined into misleading totals. Check dark/light parity, English/Arabic parity, true RTL, responsive desktop/tablet/mobile behavior, keyboard focus, contrast, and reduced motion. Deliver polished final screens, not wireframes.

---

# 5. Out-of-Scope Features — Do Not Design

Do not create any of the following:
- Separate dashboard or analytics overview
- Calendar or scheduling
- Leave requests or manager approvals
- Employee/team management
- Payroll or salary calculations
- Overtime stopwatch/timer
- Project/task tracking
- Public holiday management
- Accrual and carry-forward policy engine
- Notifications center or reminders
- Charts, reports, or export center
- Attachments/document management
- Multi-company or multi-user administration

Only include global theme and language controls as necessary interface preferences.

---

# 6. Core Data and Calculation Notes for UI Accuracy

## Overtime balance
`Available Overtime = Opening Balance + Overtime Earned + Positive Adjustments - Overtime Used - Negative Adjustments`

The UI should always display overtime in hours and minutes (or a consistent decimal-hours format), and the chosen format must be consistent across all screens.

## Leave balance per leave type
`Available Leave = Opening Balance + Added Balance + Positive Adjustments - Leave Used - Negative Adjustments`

Each leave type has exactly one unit: days or hours. Display the unit alongside every amount. Do not create one grand total across incompatible units.

## Ledger rule
Every change to a balance must create a transaction with at least:
- Unique transaction reference
- Transaction date
- Transaction type
- Amount and unit
- Related balance type or leave type
- Description/reason where applicable
- Balance before
- Balance after

The transaction history is the auditable explanation of the current balances.
