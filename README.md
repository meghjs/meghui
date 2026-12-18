# Megh UI kit

**Documentation: [meghjs.github.io/meghui](https://meghjs.github.io/meghui/)** (source in [`docs/`](docs/)).
Packages: `@meghjs/meghui`, `@meghjs/meghui-react`, `@meghjs/meghui-angular`, `@meghjs/meghui-vue` on npm, `MeghJs.MeghUI` on NuGet.

**Default style: [`html/`](html/index.html)** (`megh-ui-future.css`).

Every sample, scaffold or demo that ships HTML or CSS uses this kit.
That covers Megh view templates (`*.megh.html`) and Inertia frontends (Vue,
React, Angular, Svelte). It also covers anything new under `samples/`, `hello/`,
`packages/cli` templates and docs demos.

| Kit | Status |
|---|---|
| `html/megh-ui-future.css` | **Default.** Dark-first, glass cards, neon Megh blues, red hot accent, 6px buttons, Space Grotesk + JetBrains Mono |
| `xaml/` | The same kit for WPF desktop apps (.NET 10): themes, icons, control styles, gallery. See [`xaml/README.md`](xaml/README.md) |
| `.internal/skills/megh-admin-ui` | Older Bulma admin look (`samples/admin-dashboard`). Not the default for new work |

## Files

| File | What it is |
|---|---|
| `html/megh-ui-future.css` | The kit: tokens, both themes, every component. Required |
| `html/megh-ui-future.js` | Optional behaviour, zero dependencies: theme toggle, `<dialog>` modals and drawers, click dropdowns, tabs, dismiss, copy, toasts. Delegated listeners, so it survives Inertia page swaps |
| `html/megh-ui-charts.js` | Optional charts, zero dependencies: line, area, column, stacked, ranked bar, segmented bar, heatmap, sparkline. Tooltips on hover and focus, legends, table views; `data-chart` JSON renders without a script call |
| `html/megh-ui-pickers.js` | Optional date, date & time, date range and time pickers. Enhances native inputs, which keep the ISO value; `data-picker` attributes, no script call |
| `html/megh-ui-calendar.js` | Optional event calendar: month, week, day and agenda views, popovers, click-to-add. `meghCalendar(el, { events })` or `data-calendar` with JSON inside; events coloured by chart series slot |
| `html/megh-ui-datatable.js` | Optional data table on the kit's table design: search, filters, sort, pagination, page size, selection with bulk actions, column chooser, density, CSV, sticky header, server mode with loading states, cards on phones. `meghDataTable(el, { columns, rows | fetch })` or `table[data-datatable]` |
| `html/megh-ui-files.js` | Optional uploads and CSV: drag-and-drop / paste uploader with per-file progress, retry, cancel, type and size limits, image previews (`[data-uploader]` or `meghUploader(el, { url \| upload })`); a CSV import wizard that matches columns, validates and imports (`meghImport(el, { fields, onImport })`); `meghCsv.parse / stringify`; `meghDownload(data, "file.csv")` |
| `html/index.html` | Showcase of every component, plus the Theming and Integration sections with copy-paste snippets |
| `html/megh-logo.svg` | Logo for the header and sign-in page |

## How to apply it

1. **Copy the files into the app.** `.internal/` is gitignored, so an app
   must not link to it. Copy `megh-ui-future.css`, optionally
   `megh-ui-future.js`, and `megh-logo.svg`:
   - Megh views: `public/css/`, `public/js/`, `public/`, served with
     `app.useStaticFiles({ root: "public", prefix: "/static/" })`
   - Inertia (Vue, React, Svelte): `frontend/css/` and `frontend/js/`,
     imported from the entry (`frontend/app.ts`)
   - Angular: `src/styles/`, listed under `styles` / `scripts` in `angular.json`
2. **Root HTML** (`views/layouts/app.megh.html`, or `views/app.megh.html`
   for Inertia) needs, in `<head>`:
   - `<meta name="color-scheme" content="light dark">`
   - the pre-paint theme script, before the CSS, so light users get no dark flash:
     ```html
     <script>try { const t = localStorage.getItem('megh-ui-future-theme');
       if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch {}</script>
     ```
   - Space Grotesk 400–700 and JetBrains Mono 400–600 from Google Fonts.
3. **Icons.** Render the sprite (the `<svg>` of `<symbol id="i-...">` at
   the top of `html/index.html`) once per page, as a partial
   (`@include('partials.icons')`) or in the Inertia layout component.
   Use icons with `<svg class="m-icon"><use href="#i-users"/></svg>`.
   The showcase's **Icons** section lists every icon with search; click one
   to copy its markup, or **Copy sprite** for the whole `<svg>`. To add an
   icon, add a `<symbol id="i-name" viewBox="0 0 24 24">` of stroke paths
   (no fill); it shows up in the gallery by itself.
4. **Use the kit's classes; don't write component CSS.** Every class starts
   with `m-` (`m-btn`, `m-card`); state classes (`is-active`, `is-open`,
   `has-value`) keep their names and only go next to a kit class. See the showcase
   for markup. The groups:
   - Shells: `m-shell` on the root when it isn't `<body>` (Inertia `#app`),
     `m-app-header` + `m-app` (`m-sidebar` + `m-page` + optional `m-app-aside`
     panel) + `m-app-footer`; `m-shell-fixed` keeps the header put and scrolls
     sidebar, page and panel on their own; top nav: `m-page m-page-contained`
     (or `m-page-wide`); master-detail: `m-split` > `m-split-list`
     (`m-split-head`, `m-split-item`) + `m-split-detail`, with
     `data-split-open` / `data-split-back` (`m-split-back` button) on phones;
     sign-in: `m-auth` or `m-auth m-auth-split` > `m-auth-panel` + `m-auth-main`.
     `data-toggle="aside-id"` opens the panel under 1024px
   - Layout: `m-page-header`, `m-page-narrow`, `m-row`, `m-stack`, `m-field-row`,
     `m-divider`; grids `m-grid` + `m-grid-1/2/3/4/5/6`, `m-grid-auto` (`--grid-min`,
     `m-grid-auto-sm/lg`), `m-grid-12` + `m-span-1…12` / `m-span-full` with
     `-sm/-md/-lg/-xl` variants (640 / 768 / 1024 / 1280px and up, e.g.
     `m-span-12 m-span-md-6 m-span-lg-3`); `m-container` (+ `-sm/-md/-lg/-xl/-fluid`,
     `--container`)
   - Flex: `m-flex`, `m-inline-flex`, `m-flex-row/col` (+ `-reverse`,
     `m-flex-sm/md/lg-row`), `m-flex-wrap/nowrap`, `m-flex-1/auto/none`, `m-grow`,
     `m-shrink-0`, `m-items-start/center/end/stretch/baseline`,
     `m-justify-start/center/end/between/around/evenly`, `m-self-*`,
     `m-place-center`, `m-gap-0…6`, `m-order-first/last`
   - Spacing & sizing: `m-p-0…4`, `m-px-1…3`, `m-py-1…3`, `m-mt-0…4`, `m-mb-0…4`,
     `m-mx-auto`, `m-ml-auto`, `m-mr-auto`, `m-w-full`, `m-h-full`, `m-min-w-0`,
     `m-min-h-screen`, `m-max-w-sm/md/lg`, `m-sticky`, `m-hide-mobile`, `m-hide-desktop`
   - Navbar: `m-app-header` follows the theme; `m-app-header-dark` /
     `m-app-header-light` pin it. Inside: `m-header-box` (+ `m-line-1`, `m-line-2`),
     `m-brand`, `m-brand-name`, `m-brand-divider`, `m-header-nav` (`is-active`),
     `m-header-search`, `m-header-spacer`, `m-menu-toggle`. Recolour it with the
     `--header-*` tokens
   - Sidebar: `m-sidebar` with `m-sidebar-header`, `m-sidebar-nav` (scrolls) and
     `m-sidebar-footer`; `m-sidebar-link` (+ `is-active`, a `m-badge`),
     `m-sidebar-label`, `m-sidebar-text` around link text, `m-sidebar-group`
     (`<details>`) with `m-sidebar-sub`, `m-sidebar-search`, `m-sidebar-account`
     (workspace or user, with a `m-dropdown`), `m-sidebar-collapse`. With the JS:
     `data-sidebar-collapse="id"` makes an icon rail on desktop
     (`data-remember` on the sidebar saves it), and `m-sidebar-offcanvas` +
     `data-sidebar-toggle="id"` slides it in on phones. A plain sidebar of
     links still works as before
   - Scrolling: every scrollbar is themed (thin rail, gradient thumb);
     `m-scroll-area` (+ `m-scroll-fade`, `m-scroll-auto`, `m-scroll-thin`,
     `m-scroll-none`), `m-scroll-x` + `m-scroll-snap` for rows, `m-scroll-progress`
     in the header for a page progress beam
   - Actions: `m-btn` + `m-btn-primary/solid/accent/dark/success/danger/light/outline/ghost/danger-light`,
     `m-btn-sm/lg/block/icon`, `is-loading`, `m-btn-group`, `m-spinner`
   - Containers: `m-card` (+ `m-card-header/body/footer/tile/cover/brand/dark`,
     `is-hoverable`, `is-selected`), `m-stat`, `m-empty`, `m-accordion` (`<details>`)
   - Forms: `m-field`, `m-label`, `m-help`, `m-input`, `m-select`, `m-textarea`,
     `m-input-sm/lg`, `m-input-group` + `m-input-addon`, `m-input-icon`, `m-check`,
     `m-switch`, `m-range`, `m-fieldset`, `m-chip-input`, `m-dropzone`;
     states `is-danger`, `is-success`
   - Motion: tokens `--ease-out`, `--ease-in-out`, `--ease-spring`,
     `--dur-fast | --dur | --dur-slow`. Entrances `.m-anim-fade | -up | -down |
     -left | -right | -scale | -pop | -blur | -reveal | -flip | -glitch`
     (+ `.m-anim-fast | -slow`, `.m-anim-delay-1…5`, `.m-anim-infinite`); loops
     `.m-anim-glow | -float | -ping | -heartbeat | -bounce | -spin | -flicker |
     -scan | -gradient | -border | -typing` and `.m-anim-shake`; hover
     `.m-hover-lift | -glow | -scale | -tilt | -shine`; `.m-anim-stagger` on a
     list. JS: `[data-animate="up"]` (+ `data-animate-delay`) on scroll,
     `[data-count-to]` count-up, `meghAnimate(el, cls)` to replay. All of it
     stops under `prefers-reduced-motion`
   - Files (needs `megh-ui-files.js`): `.m-uploader` > `.m-dropzone`
     (`.is-compact`) + `.m-file-list` > `.file-item.is-uploading | is-done |
     is-error | is-queued`; `data-accept`, `data-max-size="5MB"`,
     `data-max-files`, `data-multiple`, `data-url` (POST with progress and
     the `csrf-token` meta); without a url the files go with the form.
     `.m-importer` (steps, column match, review with per-cell errors,
     "problems as CSV"), `.m-download-list`
   - Scroll lock: while a modal `<dialog>` (modal, drawer, command palette)
     or the off-canvas sidebar is open, `html.is-scroll-locked` stops the page
     scrolling and keeps the scrollbar's width as padding. `.m-modal-body`
     scrolls inside, with head and foot pinned. `meghScrollLock(key, on)` for
     your own overlays
   - Spinners: `.m-spinner` (ring), `.m-spinner-dual | -comet | -pulse | -orbit |
     -radar | -flip | -hud` (empty span), `.m-spinner-dots` (3 `<i>`),
     `.m-spinner-bars | -wave` (5), `.m-spinner-spokes` (8), `.m-spinner-grid` (9),
     `svg.m-spinner-arc` (one circle). Sizes `.m-spinner-sm | -lg | -xl` or
     `--size`; colours `.is-green | is-amber | is-red | is-white | is-current`
     or `--spin-color`. `.m-loading-overlay` covers a `position:relative` box;
     `.m-btn[aria-busy="true"]` for a busy button
   - Code: `.m-code-block` > (`.m-code-head` with `.m-code-dots`, `.m-code-file` or
     `.m-code-tabs` > `button[data-code-file]`, `.m-code-lang`, copy) +
     `pre.code[data-lang]` (ts js html css json sh diff console; escape `<`).
     `data-lines`, `data-highlight="2,4-6"`, `data-collapse="10"`,
     `data-base` for diffs, `pre[data-code-panel]` per tab; `.is-themed`
     follows the theme (default: dark in both). `meghHighlight(text, lang)`
     returns highlighted HTML
   - Data tables (needs `megh-ui-datatable.js`): `meghDataTable(el, {
     columns: [{ key, label, type, render, text }], rows | fetch, filters,
     selectable, bulkActions, actions, height, storageKey })`; events
     `megh:datatable-change | -bulk | -action | -row`; API `reload`,
     `setRows`, `setSearch`, `setFilter`, `goto`, `getSelection`. Plain HTML:
     `table[data-datatable]` with `th[data-type]`, `td[data-value]`
   - Kanban: `.m-board[data-board]` > `.m-board-col[data-column][data-limit]` >
     (`.m-board-list` >) `.m-board-card` (`[data-locked]`, `[data-drag-handle]`);
     `[data-count]` badge, `.m-board-col-title`, `.m-board-add`, `.m-board-tags` /
     `.m-board-tag.s-N`, `.is-done`. Drag with mouse or touch (long press),
     keyboard Space / arrows / Space / Escape. Event `megh:board-move`
     `{ card, id, from, to, fromIndex, index, revert() }`, cancelable;
     `meghBoard.refresh(board)`
   - Calendar (needs `megh-ui-calendar.js`): `meghCalendar(el, { view,
     events, calendars, actions })`; events `{ title, start, end, allDay,
     calendar | slot, location, people, notes }`; DOM events
     `megh:calendar-event | -slot | -action | -change`; API `setView`, `goto`,
     `next`, `prev`, `today`, `setEvents`, `addEvent`, `removeEvent`, `filter`.
     Styles: `.m-cal*` in megh-ui-future.css, filter list `.m-cal-legend`
   - Table loading: `table[data-skeleton="5"]` (placeholder rows while the
     tbody is empty; `th[data-skeleton="pill|avatar"]` shapes a column),
     `.m-table-wrap.is-refreshing` + `.m-table-status`, `tr.is-loading`,
     `tr.is-flash` (`.is-danger`), `tr.is-new`, `td.m-table-state` (empty /
     error), `.m-table-more`. From JS: `meghTable.skeleton(table, n)`,
     `.refresh(table, on, label)`, `.row(tr, on, 'ok' | 'error')`, `.done(table)`
   - Date & time (needs `megh-ui-pickers.js`): `data-picker` on
     `input[type=date]`, `datetime-local` or `time`; a range is
     `data-picker="range" data-range-end="end-id"` on the start input. The
     native inputs keep the ISO value, so posts, `min` / `max`, `required` and
     reset work, and without the JS the browser's picker still works. Options:
     `data-inline`, `data-clearable`, `data-placeholder`, `data-presets="past|future"`,
     `data-range-unit="night"`, `data-one-month`, `data-hour12`, `step`,
     `data-week-start`, `data-locale`, `data-disable="weekends"`
   - Content cards: `m-card-media` (picture slot; an `<img>` fills it, else a
     gradient + icon: `m-media-violet/teal/amber/rose/night`, `is-square`,
     `is-wide`) with `m-media-badges`, `m-media-action` (favourite, `data-press`),
     `m-media-caption`; `m-card-content`, `m-card-eyebrow`, `m-card-actions`; `m-price`,
     `m-rating` (`--value`), `m-score`, `m-amenities`, `m-swatches` + `m-swatch-dot`,
     `m-stepper` (`[data-stepper]`); `m-card-row` (result list), `m-card-profile` +
     `m-card-stats`, `m-ticket`, `m-quote-card`, `m-summary-line` + `m-summary-totals`
   - Auth: `m-input-action` + `[data-reveal]` (show password), `m-strength`
     (`input[data-strength]`), `req-list[data-rules-for]` (live password rules,
     incl. `match:other-id`), `m-auth-alt`, `m-auth-foot`, `m-auth-icon`
   - Page patterns: `m-toolbar`, `m-bulk-bar` + `table[data-bulk]`, `m-table-foot`,
     `m-layout-aside` (`is-left`, `is-sticky` panel), `m-record-head`,
     `m-nav-vertical`, `m-form-section` + `m-save-bar` (`form[data-dirty]`),
     `m-command` palette (`dialog[data-command]`, Ctrl/⌘+K), `m-board`
     (kanban), `m-pricing` + `m-plan`, `m-otp` (`[data-otp]`), `m-uptime` (status
     page), `m-checklist` (onboarding), `m-error-page` + `m-error-code`
   - Choices: every checkbox and radio gets the Megh look (`.m-native` opts
     out), `m-check-desc`, `m-check-sm/lg`, `m-check-list` (`is-inline`),
     `m-check-card`; `<select data-select>` (needs `megh-ui-future.js`) is a
     searchable select, add `multiple` for chips. The real `<select>` stays in
     the form, so posts, `required`, reset and `v-model` / `onChange` work. In
     Vue or React wrap it as `<div class="m-ms"><select data-select>` so the kit
     never moves a node the framework owns, and call
     `meghSelect(el).refresh()` after changing its options
   - Status: `m-badge` (+ `-brand/success/warning/danger/accent/solid/count`),
     `m-dot`, `m-chip`, `m-alert` (+ `m-alert-close`), `m-banner`, `m-toast`, `m-progress`
     (`is-green/red/indeterminate`), `m-ring` (`--value`), `m-skeleton`
   - Data: `m-table` (`m-table-compact/striped`, `m-sortable is-asc/is-desc`,
     `is-selected`, `m-num`), `m-list` (`is-unread`, `m-list-link`), `m-kv`,
     `m-timeline`, `m-steps`, `m-avatar` (+ `m-status is-online/away/busy`), `m-code-block`
   - Navigation: `m-tabs` (+ `data-tabs` panels), `m-segmented`, `m-breadcrumb`,
     `m-pagination`, `m-header-nav`, `m-dropdown` (`data-dropdown` for click),
     `m-tooltip` (`m-tooltip-bottom`), `m-popover`
   - Overlays: `m-modal` on `<dialog>` (`m-modal-sm/lg/xl/full`), `m-drawer`
     (right; `m-drawer-left/top/bottom`, `m-drawer-lg`), opened with `data-open="id"`;
     `m-dropdown` (`data-dropdown` for click; menu `is-right`, `is-up`)
   - Toasts: `meghToast(msg, { type, timeout, position })`, positions
     `top-left | top-center | top-right | bottom-left | bottom-center |
     bottom-right` (default); app-wide `<body data-toast-position="top-right">`
     or `meghToast.position`; no-JS button `data-toast="Saved"` (+
     `data-toast-type`, `data-toast-position`); `m-toast.is-static` renders in place
   - Utilities: `m-muted`, `m-mono`, `m-text-xs/sm/lg`, `m-text-accent/success/warning/danger`,
     `m-ml-auto`, `m-mt-*`, `m-mb-*`, `m-m-0`, `m-w-full`, `m-truncate`, `m-sr-only`, `m-hidden`
5. **Theme.** Dark by default. `<html data-theme="light">` or `"dark"` pins
   it; no attribute follows the OS. Keep a header toggle: with the JS, a
   button with `data-theme-toggle` (and `data-theme-label` inside) cycles
   System → Light → Dark and saves to localStorage under `megh-ui-future-theme`.
6. **Light mode rules.** Components only use the semantic tokens, which
   both themes define: `--text`, `--text-strong`, `--muted`, `--surface`,
   `--surface-2`, `--border`, `--accent`, `--tint`, `--success`, `--warning`,
   `--danger` (each with `-tint` and `-border`), `--overlay`, `--backdrop`,
   `--glow`, `--text-glow`. App CSS must do the same: never hard-code
   `#5fd4ff`, neon `rgba(...)` glows or dark backgrounds, and check every
   page in both themes. The header follows the theme (pin it with
   `.m-app-header-dark` or `.m-app-header-light`). Tooltips, code blocks,
   `.m-card-dark` and `.m-btn-dark` stay dark in both themes on purpose.
7. **Charts.** Load `megh-ui-charts.js` and call `meghChart(el, config)`, or
   put the config in `<script type="application/json">@json(chart)</script>`
   inside an element with `data-chart` (renders on load and when Inertia adds
   it). The series colours (`--series-1`…`8`: electric blue, magenta, amber,
   cyan, orange, teal, violet, lime) were checked with the dataviz palette
   validator against the kit's own card colours in both themes, and their
   order was chosen by searching every ordering, so don't reorder or swap
   them by eye. Dark mode adds neon glow and gradient fills (`--glow-r`,
   `--glow-mix`, `--fill-top`, `--bar-bottom`; set `--glow-mix: 0%` to turn
   the glow off). Column, stacked and bar charts are glass by default: a fill
   fading to the baseline (`--glass-top`, `--glass-bottom`, `--glass-stack`),
   a white sheen (`--sheen`) and a lit 2px top edge with a soft glow
   (`--cap-glow`), like `.m-bars`; pass `glass: false` for solid bars. Rules:
   one y-axis per chart; a
   fixed `slot` per entity so filters never repaint; at most 8 series (3 for
   scatter-like charts); status slots (`success`, `warning`, `danger`) only for
   status meaning; keep the legend and the table view. Without JS, `.m-hbars`
   and `.m-segments` work as plain HTML.
8. **Keep app CSS small.** It should only add page-specific layout.

When the kit changes, refresh the copies in the samples.

**v0.3 renames every class.** Each kit class now starts with `m-` (`btn` →
`m-btn`, `card-header` → `m-card-header`, `m-0` → `m-m-0`); `is-*` / `has-*`
state classes are unchanged. Markup written for v0.1 / v0.2 must be updated,
including the copies in `samples/` and the CLI templates. v0.3 also adds page
shells, layout utilities, toast positions, drawer edges and Megh view layouts.

## Megh view layouts

`html/views/` holds ready layouts for Megh views (`*.megh.html`). Copy the
folder into an app's `views/`:

| File | What it is |
|---|---|
| `layouts/app.megh.html` | Admin shell: header, off-canvas sidebar (`@section('sidebar')`), page, footer; optional `@section('aside')` panel; `@section('shell', 'm-shell-fixed')` for a fixed viewport |
| `layouts/top.megh.html` | Top-nav shell: header links in `@section('nav')`, centered page |
| `layouts/auth.megh.html` | Sign-in / sign-up: brand panel (`@section('panel')`) next to the form |
| `partials/head.megh.html` | Meta, pre-paint theme script, fonts, kit CSS/JS, `@stack('head')` |
| `partials/icons.megh.html` | The icon sprite. Generated: run `node html/views/build.mjs` after adding an icon |
| `partials/flash.megh.html` | `success` / `error` session flashes as alerts |
| `partials/theme-toggle.megh.html` | Header theme button |
| `pages/dashboard.megh.html`, `pages/login.megh.html` | Example pages on the layouts |

Every layout also has `@yield('title')`, `@yield('app')` (app name),
`@section('header')` (extra header buttons), `@section('footer')` and
`@stack('scripts')`. They expect the kit at `/static/css/megh-ui-future.css`,
`/static/js/megh-ui-future.js` and `/static/megh-logo.svg`, plus an app
`/static/css/app.css`.

## React, Angular and Vue

Typed component packages that render the same `m-` markup (no `megh-ui-future.js`; its behaviour
is rebuilt in each framework, and the widgets wrap the kit's scripts):

- `react/`: `@meghjs/meghui-react` (React 19). See `react/README.md`.
- `angular/`: `@meghjs/meghui-angular` (Angular 21 and 22, standalone, signals). See `angular/README.md`.
- `vue/`: `@meghjs/meghui-vue` (Vue 3.5, typed components, v-model, slots). See `vue/README.md`.

All share the repo version (Lerna, fixed mode). The shared spec is `FRAMEWORKS.md`. Their CSS,
icon sprite, widget scripts and `core.ts` are generated by `node sync-frameworks.mjs react|angular|vue`
from `html/` and `shared/core.ts`: edit those, then sync.
