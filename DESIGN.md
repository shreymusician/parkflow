# ParkFlow — Design System & Redesign Plan

> A design document analyzing the current ParkFlow frontend and proposing a
> cleaner, more consistent, and more maintainable design system for the
> complete product (marketing site, driver app, and admin/operations console).

---

## 1. Executive Summary

ParkFlow is functionally rich but visually **over-decorated and internally
inconsistent**. The UI currently ships **two parallel design systems**, encodes
color in **three different places**, and leans on a **rainbow-gradient
aesthetic** that is noisy, dated, and hard to maintain.

The goal of this redesign is not a visual rewrite for its own sake — it is to:

1. **Unify** on a single token-driven design system.
2. **Calm** the visual language (disciplined palette, gradients as accent only).
3. **Encode color with meaning** (status, availability) instead of decoration.
4. **Improve accessibility** (contrast, focus, semantics, no emoji-as-icon).
5. **Introduce dark mode** as a first-class citizen (the brand already skews dark).

This is a **design/architecture plan** — no application code is changed by this
document.

---

## 2. Current State Analysis

### 2.1 Stack
- **Build:** Vite + React 19 (SPA), React Router v7
- **Styling:** Tailwind CSS v3 + a large hand-written `index.css` (~930 lines)
- **UI/data:** lucide-react (icons), recharts (charts), leaflet/react-leaflet
  (maps), qrcode.react (passes), socket.io-client (realtime), react-toastify

### 2.2 Information Architecture (3 surfaces, 1 shell)
| Surface | Routes | Notes |
|---|---|---|
| **Marketing** | `/`, `/login`, `/register` | Dark hero, orbs, testimonials |
| **Driver app** | `/dashboard`, `/request-parking`, `/reservations`, `/sessions`, `/vehicles`, `/heatmap`, `/pass`, `/notifications`, `/profile` | Uses `AppLayout` (Sidebar + Topbar + BottomNav) |
| **Admin/Ops** | `/admin`, `/simulation`, `/demo` | Metric grids + recharts |

### 2.3 What works today
- Clear, sensible IA and route protection (`ProtectedRoute`).
- Mobile-first plumbing exists: `BottomNav`, safe-area utilities, responsive
  grids, table→card transforms, `pill-scroll`.
- Good typographic base pairing: **Inter** (body) + **Outfit** (display).
- Meaningful realtime UX (socket-driven refresh, toasts).

### 2.4 Core problems

**P1 — Two competing design systems.**
`src/components/ui/*` (`Button`, `Card`, `Input`, `Badge`) is a clean,
token-based primitive set using `primary-600`, `rounded-lg`, focus rings. But
**pages barely use it.** Instead they re-implement buttons/cards/inputs inline
with `style={{ background: 'linear-gradient(...)' }}` and the `.btn-primary`
CSS class. There is no single "Button" in the product — there are dozens.

**P2 — Three sources of truth for color.**
The same blue/violet is defined in `tailwind.config.js` (`primary.*`, `violet.*`),
in `index.css` `:root` (`--brand-primary`, `--gradient-primary`), and again as
raw hex literals inline (`#2563eb`, `#7c3aed`) across every page. Changing the
brand color means editing dozens of files.

**P3 — Maximalist / noisy visual language.**
- Gradients on nearly every surface (buttons, icons, cards, text, sidebar, hero).
- **Rainbow metric cards** in the admin dashboard (blue, indigo, emerald, rose,
  amber, orange, violet, pink, slate, teal...) — color carries *no* meaning, it's
  purely decorative, which defeats color as a signal.
- Decorative blurred **orbs** and heavy glassmorphism — a 2021 aesthetic that
  reads as dated and adds render cost.

**P4 — Accessibility & polish gaps.**
- Gradient **text** (`WebkitTextFillColor: transparent`) hurts contrast/legibility.
- Low-contrast body copy (`slate-400` on white in several spots).
- **Emojis used as icons** (👋, ⏱️, ●) — inconsistent across platforms and
  discouraged; lucide icons should be used.
- Notification dot is decorative only (not tied to unread count / no `aria`).
- Duplicated `@keyframes` (`slideUp`, `pulse-ring`, `shimmer`) and duplicated
  `.skeleton` definitions in `index.css`.

**P5 — No theming / no dark mode.**
The brand *is* dark (sidebar, hero, footer are all dark navy→indigo) yet the app
shell is permanently light. There is no `dark:` support and no semantic tokens
(`bg-background`, `text-foreground`), so dark mode is currently impossible
without a rewrite of the inline styles.

**P6 — Maintainability.**
Heavy inline `style` objects and `onMouseEnter/onMouseLeave` hover handlers
replace what Tailwind + tokens should do declaratively. This bloats components,
prevents reuse, and makes global changes error-prone.

---

## 3. Design Principles (the redesign contract)

1. **One system, one source of truth.** All color/spacing/radius/shadow come
   from semantic tokens. No raw hex in components.
2. **Color = meaning.** Neutral surfaces by default; color reserved for brand
   identity and *status* (available / filling / full, success / warning / error).
3. **Gradients are a garnish.** At most one brand gradient, used only for the
   marketing hero and (optionally) the primary CTA. Never on data cards.
4. **Content-first, calm surfaces.** Flat cards, clear hierarchy, generous
   whitespace, restrained motion.
5. **Accessible by default.** WCAG AA contrast, visible focus rings, real icons,
   semantic HTML, 44px touch targets (already partially in place).
6. **Themeable.** Light + dark from day one via tokens.

---

## 4. Proposed Visual Language

### 4.1 Color palette (disciplined: 1 brand + neutrals + status)

**Recommended direction — "Signal Blue":** keep a single confident blue as the
brand and *drop violet as a co-primary* (violet becomes an occasional accent at
most). This aligns the sprawling rainbow into a coherent system.

| Role | Light | Dark | Usage |
|---|---|---|---|
| `--background` | `#f8fafc` | `#0b1220` | App canvas |
| `--surface` (card) | `#ffffff` | `#111a2e` | Cards, sheets |
| `--foreground` | `#0f172a` | `#e6edf7` | Primary text |
| `--muted-foreground` | `#64748b` | `#94a3b8` | Secondary text (AA-checked) |
| `--border` | `#e2e8f0` | `#1e293b` | Dividers, card borders |
| `--primary` | `#2563eb` | `#3b82f6` | Brand, primary actions, active nav |
| `--primary-foreground` | `#ffffff` | `#ffffff` | Text on primary |
| `--ring` | `#3b82f6` | `#60a5fa` | Focus outlines |

**Status colors (semantic — the only other colors allowed):**

| Token | Color | Meaning in ParkFlow |
|---|---|---|
| `--success` | `#059669` | Slot available / session active / confirmed |
| `--warning` | `#d97706` | Filling up / pending / waitlisted |
| `--danger`  | `#e11d48` | Full / expired / error |

> Occupancy visualizations use exactly this success→warning→danger scale, so a
> user learns one color language everywhere (heatmap, occupancy bars, admin).

**Optional alternative direction — "Brand gradient preserved":** if the
blue→violet identity is considered core to ParkFlow's brand, keep it but
**restrict it to a single `--brand-gradient` token used only on the marketing
hero and the app logo** — never on data cards, metric tiles, or body text.
_(Decision needed — see §9.)_

### 4.2 Typography
- Keep **Outfit** (display / headings) + **Inter** (body/UI). Good pairing.
- Define a type scale as tokens; stop using ad-hoc `text-[10px]`.
- **Remove gradient text**; headings use `--foreground`. The logo may keep a
  subtle brand treatment, but running headings must be solid for contrast.

| Token | Size / line-height | Use |
|---|---|---|
| `display` | 40–56px / 1.1 | Hero |
| `h1` | 28–32px / 1.2 | Page title |
| `h2` | 20–24px / 1.3 | Section |
| `body` | 15–16px / 1.5 | Default |
| `small` | 13px / 1.4 | Meta, labels |
| `caption` | 11–12px / 1.4 | Uppercase eyebrows/table heads |

### 4.3 Shape, elevation, motion
- **Radius:** `--radius` = 12px base (cards 16px, pills full). One scale.
- **Elevation:** 3 shadow tokens (`sm`, `md`, `lg`). Retire the 6+ ad-hoc shadows.
- **Motion:** keep `fade-in` / `slide-up` for page enters. **Remove** floating
  orbs, `pulse-glow`, `bounce-gentle`, `gradient-shift` on persistent UI.
  Motion should be ≤200ms and purposeful; respect `prefers-reduced-motion`.

---

## 5. Component System

Consolidate to **one** primitive library and refactor pages onto it. Two viable
paths:

- **Option A (recommended): adopt shadcn/ui-style tokens + primitives** and map
  the existing `ui/` components onto CSS variables (`bg-background`,
  `text-foreground`, `bg-primary`, etc.). This gives dark mode, consistency, and
  accessible Radix behavior "for free."
- **Option B: harden the existing `ui/` set** (Button/Card/Input/Badge) to read
  from tokens, then mandate its use and delete inline styling. Lighter-weight,
  but you rebuild focus/aria behaviors yourself.

### 5.1 Primitive inventory (target)
| Component | Variants | Replaces today's… |
|---|---|---|
| `Button` | `primary`, `secondary`, `ghost`, `outline`, `danger`; `sm/md/lg`; `loading` | inline gradient buttons, `.btn-primary`, `.btn-secondary` |
| `Card` (+ Header/Body/Footer) | default, interactive | inline `bg-white rounded-2xl shadow-sm border` blocks |
| `StatCard` | value + label + icon + optional trend/status color | rainbow metric tiles |
| `Input` / `Select` / `Textarea` | default, error, disabled; icon slot | `.input-field`, inline `inputClass` |
| `Badge` | `neutral/success/warning/danger/info` | `.badge-*` + inline pills |
| `OccupancyBar` | success/warning/danger by threshold | duplicated occupancy bars |
| `EmptyState` | icon + title + description + action | repeated empty blocks |
| `PageHeader` | title + eyebrow + actions slot | repeated per-page header markup |
| `Skeleton` | line/card/table | duplicated `.skeleton` markup |
| `Table` / `DataTable` | sortable, responsive card-mode on mobile | hand-rolled tables |

### 5.2 Layout shell
- **Sidebar:** keep dark, but drive from tokens; single active-state treatment
  (retire the per-link rainbow `color` gradients — active = `--primary` accent).
- **Topbar:** wire the notification dot to real unread count + `aria-label`.
- **BottomNav:** keep; align active color to `--primary`.
- Retire the decorative gradient strip / orbs from the app shell.

---

## 6. Surface-by-Surface Redesign Notes

### 6.1 Marketing (`Landing`, `Login`, `Register`)
- This is the **one place** an expressive hero (dark + single brand gradient +
  restrained motion) is appropriate — keep it, but remove the excessive orbs
  (max one soft accent) and the fake random QR grid (use a real static asset).
- Replace gradient headline text with solid `--foreground` + a colored keyword.
- Testimonials/feature cards → the new `Card` primitive.

### 6.2 Driver app
- **Dashboard:** replace the 4 gradient stat tiles with neutral `StatCard`s;
  use status color only where it means something (profile 100% = success).
  Remove the 👋 emoji from the greeting.
- **Request Parking:** strong candidate to become the flagship flow — a clean
  stepper (Vehicle → Hub → Duration → Confirm), token-based `Select`, and the
  shared `OccupancyBar`. Replace the emoji `⏱️` warning with a lucide `Clock`.
- **Reservations / Sessions:** shared `DataTable` with mobile card-mode; status
  via `Badge`.
- **Parking Pass:** treat the QR pass as a hero "ticket" component (real qrcode,
  status badge, slot, expiry) — reusable in dashboard alerts.
- **Heatmap:** map markers colored by the success→warning→danger occupancy scale.

### 6.3 Admin / Operations
- Replace **rainbow metric grid** with a uniform `StatCard` grid: neutral
  surface, monochrome icon, and a small colored delta/status only when it
  signals something (e.g. occupied high = warning/danger).
- Standardize recharts theming to tokens (grid, axis, tooltip, series = brand +
  status colors), define once in a `chartTheme`.
- Denser, scannable tables for users/locations; sticky headers.

---

## 7. Token Architecture (implementation shape)

Single source of truth, consumed by Tailwind:

```
:root {                      /* light */
  --background: …; --surface: …; --foreground: …; --muted-foreground: …;
  --border: …; --primary: …; --primary-foreground: …; --ring: …;
  --success: …; --warning: …; --danger: …;
  --radius: 0.75rem;
}
.dark { /* dark overrides */ }
```

```js
// tailwind.config.js  -> theme.extend.colors reference the vars
colors: {
  background: 'var(--background)',
  surface: 'var(--surface)',
  foreground: 'var(--foreground)',
  primary: { DEFAULT: 'var(--primary)', foreground: 'var(--primary-foreground)' },
  success: 'var(--success)', warning: 'var(--warning)', danger: 'var(--danger)',
  border: 'var(--border)', ring: 'var(--ring)',
}
```

Rules after this lands:
- **No raw hex** and **no inline `style={{ background: ... }}`** in components.
- All hover/active states via Tailwind classes, not JS mouse handlers.
- `<html>` carries the background token; `dark` class toggles theme.

---

## 8. Migration Plan (incremental, low-risk)

| Phase | Scope | Outcome |
|---|---|---|
| **0. Tokens** | Define CSS vars + Tailwind mapping; dedupe `index.css`; add dark class | Foundation, no visual change yet |
| **1. Primitives** | Finalize `Button/Card/Input/Select/Badge/StatCard/EmptyState/PageHeader/Skeleton` on tokens | Reusable kit |
| **2. Shell** | Refactor `Sidebar/Topbar/BottomNav/AppLayout` to tokens; wire notifications | Consistent frame + dark mode shell |
| **3. Driver app** | Migrate Dashboard → Request Parking → Reservations/Sessions → Vehicles → Pass → Profile → Notifications | Primary product consistent |
| **4. Admin** | Metric grid, chart theme, tables | Ops console consistent |
| **5. Marketing** | Landing/Login/Register calm-down pass | Cohesive first impression |
| **6. Cleanup** | Remove dead CSS, orbs, gradient text, emoji icons; a11y audit | Lean, accessible codebase |

Each phase is shippable independently; tokens (Phase 0) unblock everything.

---

## 9. Open Decisions (need sign-off)

1. **Brand direction:** _"Signal Blue"_ (drop violet as co-primary,
   **recommended**) vs. _preserve blue→violet gradient_ restricted to hero/logo.
2. **Component path:** adopt **shadcn/ui** primitives (recommended) vs. harden
   the existing hand-rolled `ui/` set.
3. **Dark mode:** ship in this redesign (recommended) or defer to a later pass.
4. **Motion budget:** confirm removal of ambient animations (orbs, pulse-glow)
   from persistent app UI.

---

## 10. Success Criteria

- Zero raw hex / inline gradient styles in `src/components` and `src/pages`.
- 100% of buttons/cards/inputs/badges use the shared primitives.
- All text meets WCAG AA contrast; visible focus on all interactive elements.
- Color appears on data surfaces **only** to encode status.
- Light + dark themes both pass a visual + contrast review.
- `index.css` reduced to tokens + a small set of shared utilities (no duplicates).
```
