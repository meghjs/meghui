---
title: CSS class reference
icon: layers
---

# CSS class reference

Every class in `megh-ui-future.css`, by area. The React and Angular components render exactly
this markup, so this page is also what you'll see in the DOM there. All classes start with `m-`;
state classes (`is-*`, `has-*`) don't.

> For examples of each component in HTML, React, Angular, Vue and WPF, open it under
> **Components** in the sidebar, starting with [Button](button.html).

## Page shells

| Classes | What |
|---|---|
| `m-shell` (+ `m-shell-fixed`) | Root of the app when it isn't `<body>`; fixed: header stays, panes scroll on their own |
| `m-app-header` (+ `m-app-header-dark` / `-light`) | Top bar; follows the theme unless pinned. Recolour with `--header-*` |
| `m-header-box`, `m-line-1`, `m-line-2` | A header button or link, with optional two-line label |
| `m-brand`, `m-brand-name`, `m-brand-divider` | Logo and product name |
| `m-header-nav` (`is-active`), `m-header-search`, `m-header-spacer`, `m-menu-toggle` | Header links, search box, flexible gap, phone menu button |
| `m-app` > `m-sidebar` + `m-page` (+ `m-app-aside`) + `m-app-footer` | The body of an admin app |
| `m-page-contained`, `m-page-wide`, `m-page-narrow`, `m-page-header` | Centred page widths, page title row |
| `m-split` > `m-split-list` (`m-split-head`, `m-split-item`) + `m-split-detail` | Master-detail; `data-split-open` / `m-split-back` on phones |
| `m-auth` (+ `m-auth-split`) > `m-auth-panel` + `m-auth-main` | Sign-in and sign-up pages |

## Sidebar

`m-sidebar` with `m-sidebar-header`, `m-sidebar-nav` (scrolls), `m-sidebar-footer`;
`m-sidebar-link` (+ `is-active`, a `m-badge`), `m-sidebar-text`, `m-sidebar-label`,
`m-sidebar-group` (`<details>`) with `m-sidebar-sub`, `m-sidebar-search`, `m-sidebar-account`,
`m-sidebar-collapse`.

- Icon rail on desktop: `data-sidebar-collapse="id"`; `data-remember` saves it.
- Off-canvas on phones: `m-sidebar-offcanvas` + `data-sidebar-toggle="id"`.

## Layout

| Classes | What |
|---|---|
| `m-container` (+ `-sm` `-md` `-lg` `-xl` `-fluid`) | Centred max-width container (`--container`) |
| `m-grid` + `m-grid-1` … `m-grid-6` | Equal columns |
| `m-grid-auto` (+ `-sm` / `-lg`, `--grid-min`) | As many columns as fit |
| `m-grid-12` + `m-span-1` … `m-span-12`, `m-span-full` | 12-column grid; breakpoints `-sm/-md/-lg/-xl` (640 / 768 / 1024 / 1280px), e.g. `m-span-12 m-span-md-6 m-span-lg-3` |
| `m-row`, `m-stack`, `m-field-row`, `m-divider` | Horizontal row, vertical stack, form row, divider |
| `m-flex`, `m-flex-row/col`, `m-flex-wrap`, `m-flex-1`, `m-grow`, `m-shrink-0` | Flexbox |
| `m-items-*`, `m-justify-*`, `m-self-*`, `m-place-center`, `m-gap-0` … `m-gap-6` | Alignment and gaps |
| `m-p-0…4`, `m-px-1…3`, `m-py-1…3`, `m-mt-0…4`, `m-mb-0…4`, `m-m-0`, `m-mx-auto`, `m-ml-auto` | Spacing |
| `m-w-full`, `m-h-full`, `m-min-w-0`, `m-max-w-sm/md/lg`, `m-sticky` | Sizing |
| `m-hide-mobile`, `m-hide-desktop` | Responsive visibility |

## Actions

| Classes | What |
|---|---|
| `m-btn` | Default button |
| `m-btn-primary` `-solid` `-accent` `-dark` `-success` `-danger` `-light` `-outline` `-ghost` `-danger-light` | Variants |
| `m-btn-sm`, `m-btn-lg`, `m-btn-block`, `m-btn-icon` | Size, full width, square icon-only |
| `is-loading`, `aria-busy="true"`, `disabled` | States |
| `m-btn-group` | Joined buttons |
| `m-spinner` (+ `-dual` `-comet` `-pulse` `-orbit` `-radar` `-flip` `-hud` `-dots` `-bars` `-wave` `-spokes` `-grid`, `svg.m-spinner-arc`) | Loading spinners; `-sm` `-lg` `-xl`; `is-green` `is-amber` `is-red` `is-white` `is-current` |

## Containers and cards

| Classes | What |
|---|---|
| `m-card` > `m-card-header`, `m-card-body`, `m-card-footer` | Card |
| `m-card-tile`, `m-card-cover`, `m-card-brand`, `m-card-dark`, `is-hoverable`, `is-selected` | Card variants |
| `m-card-media` (`is-square`, `is-wide`, `m-media-violet/teal/amber/rose/night`), `m-media-badges`, `m-media-action`, `m-media-caption` | Picture slot |
| `m-card-content`, `m-card-eyebrow`, `m-card-actions`, `m-card-row`, `m-card-profile`, `m-card-stats` | Content card parts and layouts |
| `m-price`, `m-rating` (`--value`), `m-score`, `m-amenities`, `m-swatches`, `m-stepper` | Commerce and listing parts |
| `m-ticket`, `m-quote-card`, `m-summary-line`, `m-summary-totals` | Ticket, testimonial, cart summary |
| `m-stat`, `m-empty`, `m-accordion` (`<details>`) | Stat tile, empty state, accordion |

## Forms

| Classes | What |
|---|---|
| `m-field` > `m-label`, control, `m-help` | A labelled field |
| `m-input`, `m-select`, `m-textarea` (+ `m-input-sm` / `-lg`) | Controls |
| `is-danger`, `is-success` | Validation state (on the control and `m-help`) |
| `m-input-group` + `m-input-addon`, `m-input-icon`, `m-input-action` | Addons, leading icon, trailing button |
| `m-check`, `m-check-desc`, `m-check-sm/lg`, `m-check-list` (`is-inline`), `m-check-card` | Checkboxes and radios (all native ones get the look; `m-native` opts out) |
| `m-switch`, `m-range`, `m-fieldset`, `m-form-section`, `m-save-bar` | Switch, slider, fieldset, settings section, unsaved-changes bar |
| `m-chip-input`, `m-dropzone`, `m-otp`, `m-strength`, `m-req-list` | Tags, file drop, one-time code, password strength and rules |
| `select[data-select]` → `m-ms` | Searchable select (needs the JS) |

## Status and feedback

| Classes | What |
|---|---|
| `m-badge` (+ `-brand` `-success` `-warning` `-danger` `-accent` `-solid` `-count`) | Badge |
| `m-dot`, `m-chip` | Status dot, removable chip |
| `m-alert` (+ `m-alert-info` `-success` `-warning` `-danger`, `m-alert-close`), `m-banner` | Inline alert, page banner |
| `m-toast` (`is-static`) | Toast (usually from `meghToast`) |
| `m-progress` (`is-green`, `is-red`, `is-indeterminate`), `m-ring` (`--value`) | Progress bar and ring |
| `m-skeleton`, `m-loading-overlay` | Loading placeholders |
| `m-avatar` (+ `m-status is-online/away/busy`) | Avatar |

## Navigation

| Classes | What |
|---|---|
| `m-tabs` (+ `data-tabs`), `m-segmented` | Tabs, segmented control |
| `m-breadcrumb`, `m-pagination`, `m-steps`, `m-nav-vertical` | Breadcrumb, pages, wizard steps, vertical menu |
| `m-dropdown` > `m-dropdown-menu` (`is-right`, `is-up`), `m-menu-label` | Menu (hover; `data-dropdown` for click) |
| `m-tooltip` (+ `m-tooltip-bottom`, text in `data-tip`), `m-popover` | Tooltip, popover |

## Overlays

| Classes | What |
|---|---|
| `dialog.m-modal` > `m-modal-head`, `m-modal-body`, `m-modal-foot` | Modal; `m-modal-sm` `-lg` `-xl` `-full`; open with `data-open="id"` |
| `dialog.m-drawer` (+ `m-drawer-left` `-top` `-bottom`, `m-drawer-lg`) | Drawer |
| `dialog.m-command` (`data-command`) | Command palette, Ctrl/⌘+K |

## Data

| Classes | What |
|---|---|
| `m-table-wrap` > `table.m-table` (+ `m-table-compact`, `m-table-striped`) | Table |
| `m-sortable` (`is-asc`, `is-desc`), `is-selected`, `m-num`, `m-cell-user` | Sortable header, selected row, numeric cell, user cell |
| `table[data-skeleton="5"]`, `is-refreshing`, `tr.is-loading/is-flash/is-new`, `m-table-state`, `m-table-more`, `m-table-foot`, `m-bulk-bar` | Table loading, empty and bulk states |
| `m-list` (`is-unread`, `m-list-link`), `m-kv`, `m-timeline`, `m-checklist` | Lists, key-value, timeline, checklist |
| `m-board` > `m-board-col` > `m-board-card` | Kanban |
| `m-code-block`, `pre.m-code[data-lang]` | Code blocks with highlighting |

## Charts without JavaScript

`m-bars` / `m-bar`, `m-hbars`, `m-segments`, `m-sparkline`, `m-chart-legend`. Widget charts render
into `figure.m-chart` (see [HTML & CSS](html.html#charts-megh-ui-chartsjs)).

## Page patterns

`m-toolbar`, `m-filter-row`, `m-record-head`, `m-layout-aside` (`is-left`, `is-sticky`),
`m-pricing` + `m-plan`, `m-uptime`, `m-error-page` + `m-error-code`.

## Motion

| Classes | What |
|---|---|
| `m-anim-fade` `-up` `-down` `-left` `-right` `-scale` `-pop` `-blur` `-reveal` `-flip` `-glitch` | Entrances (+ `m-anim-fast/slow`, `m-anim-delay-1…5`) |
| `m-anim-glow` `-float` `-ping` `-heartbeat` `-bounce` `-spin` `-flicker` `-scan` `-gradient` `-border` `-typing`, `m-anim-shake` | Loops and effects |
| `m-hover-lift` `-glow` `-scale` `-tilt` `-shine` | Hover effects |
| `m-anim-stagger` | Staggers a list's children |
| `[data-animate="up"]`, `[data-count-to]` | On scroll, count-up (needs the JS) |

## Scrolling

`m-scroll-area` (+ `m-scroll-fade`, `-auto`, `-thin`, `-none`), `m-scroll-x` + `m-scroll-snap`,
`m-scroll-progress`. Every scrollbar is themed.

## Utilities

`m-muted`, `m-mono`, `m-text-xs/sm/lg`, `m-text-accent/success/warning/danger`, `m-truncate`,
`m-sr-only`, `m-hidden`.

## Upgrading from v0.2

v0.3 prefixed every class with `m-` (`btn` → `m-btn`, `card-header` → `m-card-header`,
`m-0` → `m-m-0`). `is-*` / `has-*` state classes are unchanged.
