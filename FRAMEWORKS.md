# Megh UI kit for React and Angular: shared spec

Both packages render the **same `m-` markup** as `html/index.html`, so they look
the same and use the same `megh-ui-future.css`. They do **not** load
`megh-ui-future.js`: its behaviour (modals, dropdowns, tabs, toasts, sidebar,
theme) is rebuilt the framework way. The heavier widgets (charts, data table,
pickers, calendar, uploads) are wrapped: the wrapper owns an empty host element,
the widget builds everything inside it, and the wrapper calls `destroy()` on
unmount. A framework never reconciles nodes a widget made.

| | React | Angular |
|---|---|---|
| Package | `@meghjs/meghui-react` | `@meghjs/meghui-angular` |
| Folder | `ui-kit/react` | `ui-kit/angular` |
| Peer | `react` / `react-dom` ≥ 19 | `@angular/core` / `common` / `forms` ≥ 22 |
| Build | `tsc` (ESM + `.d.ts`) | `ng-packagr` (partial Ivy, APF) |
| CSS | `import '@meghjs/meghui-react/styles.css'` | `styles: ['@meghjs/meghui-angular/styles.css']` |
| Names | `MButton`, `MCard`… | `<m-card>`, `button[mButton]`… |
| Demo | `react/demo` (Vite) | `angular/demo` (Vite + Analog plugin) |

Generated, never edited by hand (run `node sync-frameworks.mjs`):
`src/**/styles/megh-ui-future.css`, `core/core.ts` (from `shared/core.ts`),
`core/sprite.ts`, `vendor/*.ts`.

## Rules for both

- Markup and class names exactly as in `html/index.html`. Pass-through: every
  component takes `className` (React) / host `class` (Angular) and extra
  attributes land on the root element.
- SSR-safe: no `window`/`document` at import or during render; widgets load with
  `loadWidget.*()` inside an effect / `afterNextRender`.
- Accessible like the HTML kit: `aria-expanded`, `aria-controls`, `role="tab"`,
  dialog labelled by its title, Esc closes overlays, focus returns to the opener.
- Controlled + uncontrolled where it makes sense: React `open` + `onOpenChange`
  (or `defaultOpen`); Angular `model()` (`[(open)]`).
- Angular: standalone, `ChangeDetectionStrategy.OnPush`, signals (`input()`,
  `model()`, `output()`, `computed()`), zoneless-safe, no NgModules.
- Icons: `<MIconSprite/>` / `<m-icon-sprite>` renders the sprite once (put it in
  the root layout). `MIcon name="users"` / `<m-icon name="users">` →
  `<svg class="m-icon"><use href="#i-users"/></svg>`; `name` is typed `IconName`.

## Components (same set and prop names in both)

Variants are string unions; `size` is `'sm' | 'lg'` unless noted.

**Layout**
- `Shell` (`fixed?`) → `div.m-shell` (+ `m-shell-fixed`).
- `AppHeader` (`tone?: 'dark' | 'light'`) → `header.m-app-header`; children:
  `HeaderBrand` (`href`, `logo`, `name`) → `a.m-header-box.m-brand…`,
  `HeaderNav` → `nav.m-header-nav`, `HeaderSpacer`, `HeaderBox` (button/a).
- `App` → `div.m-app`. `Page` (`contained?`, `narrow?`, `wide?`) → `main.m-page`.
  `PageHeader` (`title`, `subtitle`, `actions` slot/children).
- `Sidebar` (`collapsed`, `onCollapsedChange`; `offcanvas?`, `open`,
  `onOpenChange`; `label`) → `aside.m-sidebar` (+ `is-collapsed`,
  `m-sidebar-offcanvas`, `is-open`); renders `div.m-sidebar-backdrop` while
  open, Esc / backdrop close; collapse button in `m-sidebar-footer`.
  Children: `SidebarLabel`, `SidebarLink` (`href`, `icon`, `active`, `badge`)
  with `span.m-sidebar-text`, `SidebarGroup` (`label`, `icon`, `open`) on
  `<details>`.
- `AppAside` (`title`, `open`) → `aside.m-app-aside`. `AppFooter`.
- `Split` (`detail`: boolean shows the detail pane on phones) with
  `SplitList`, `SplitItem` (`active`, onClick), `SplitDetail`, `SplitBack`.
- `AuthLayout` (`split?`, `panel` slot) → `main.m-auth` (+ `m-auth-split`).
- `Container` (`size?: 'sm'|'md'|'lg'|'xl'|'fluid'`). `Grid` (`cols?: 1–6 | 12 |
  'auto'`, `min?` for auto, `gap?`). `Col` (`span`, `sm`, `md`, `lg`, `xl`:
  1–12 | 'full'). `Stack` (`gap?: 'sm'|'lg'`). `Row` (`justify?:
  'between'|'end'`, `nowrap?`).

**Actions**: `Button` (`variant?: 'primary'|'solid'|'accent'|'dark'|'success'|
'danger'|'light'|'outline'|'ghost'|'danger-light'`, `size`, `block`, `icon`
(icon-only square), `loading` → `is-loading` + `aria-busy`, `href` renders
`<a>`). `ButtonGroup`. `Spinner` (`variant?: 'dual'|'comet'|'pulse'|'orbit'|
'radar'|'flip'|'hud'|'dots'|'bars'|'wave'`, `size?: 'sm'|'lg'|'xl'`).

**Containers**: `Card` (`hoverable`, `selected`, `tile`, `dark`) with
`CardHeader`, `CardBody`, `CardFooter`. `Stat` (`label`, `value`, `icon`,
`delta?`, `trend?: 'up'|'down'`). `Empty` (`icon`, `title`, children).
`Accordion` (`summary`, `open`) on `<details>`.

**Forms** (Angular: these work with `ngModel` / reactive forms via
`ControlValueAccessor` or as native-element directives):
`Field` (`label`, `help`, `error`, `required`, `for`) → `div.m-field` with
`label.m-label`, `p.m-help` (`is-danger` on error). `Input` (`size`, `invalid`,
`icon` → wraps in `.m-input-icon`), `Textarea`, `Select` (native, `options` or
children), `Checkbox` (`label`, `description` → `.m-check-desc`), `Radio`,
`Switch` (`label`) → `label.m-switch` + `span.m-track`, `Range`.

**Status**: `Badge` (`variant?: 'brand'|'success'|'warning'|'danger'|'accent'|
'solid'|'count'`). `Alert` (`variant?: 'info'|'success'|'warning'|'danger'`,
`icon`, `dismissible`, `onDismiss`). `Progress` (`value` 0–100, `indeterminate`,
`tone?: 'green'|'red'`). `Skeleton` (`variant?: 'text'|'title'|'circle'`).
`Avatar` (`initials`/`src`, `size`, `status?: 'online'|'away'|'busy'`). `Chip`
(`onRemove`).

**Navigation**: `Tabs` (`value`, `onChange`, `items: {value,label,icon?}[]`)
→ `nav.m-tabs` with `role=tablist`; `TabPanel` (`value`). `Segmented` (`value`,
`onChange`, `options`). `Breadcrumb` (`items: {label,href?}[]`). `Pagination`
(`page`, `pages`, `onChange`). `Dropdown` (`label`/trigger slot, `align?:
'right'`, `up?`, `open`, `onOpenChange`) → `div.m-dropdown[data-dropdown]` +
`div.m-dropdown-menu` (`is-right`, `is-up`); `DropdownItem` (`icon`, `danger`,
`href`, `shortcut` → `kbd`), `DropdownLabel`, `DropdownDivider`; outside click
and Esc close; arrow keys move focus. `Tooltip` (`text`, `placement?:
'bottom'`) adds `m-tooltip` + `data-tip` to its child/host.

**Overlays**: `Modal` (`open`, `onOpenChange`, `title`, `size?: 'sm'|'lg'|
'xl'|'full'`, `footer` slot, `closeOnBackdrop` default true) → native
`<dialog class="m-modal">` with `showModal()`, `m-modal-head/body/foot`, scroll
lock via `scrollLock`. `Drawer` (same + `side?: 'right'|'left'|'top'|'bottom'`,
`size?: 'lg'`) → `dialog.m-drawer`. `Toaster` (render once; `position?`
default) + `useToast()` (React) / `ToastService` (Angular) → `toast(message,
{ type, timeout, position })` using `ToastStore`; markup
`div.m-toast-stack.m-toast-<pos>` > `div.m-toast.is-<type>` with icon and close.

**Data**: `Table` (`columns: {key,label,align?}[]`, `rows`, `striped`,
`compact`) → `div.m-table-wrap > table.m-table`. `Kv` (`items: [label, value][]`).
`Icon`, `IconSprite`. `ThemeToggle` (header box with `m-line-1/2` labels) +
`useTheme()` / `ThemeService` (`theme`, `setTheme`, `cycle`).

**Widgets** (lazy-load the kit JS; events become callbacks / outputs):
- `Chart` (`config: ChartConfig`, `title`, `subtitle`) → `figure.m-chart` with
  `m-chart-head`; `meghChart(el, config)`; `update()` on config change.
- `DataTable` (`options: DataTableOptions`; `onChange`, `onBulk`, `onAction`,
  `onRow` from `megh:datatable-*`), exposes the instance (ref / `instance()`).
- `DatePicker` (`PickerOptions` props, `value`, `onChange(value, end?)`); builds
  the input(s) with `buildPickerInputs`, listens for `change`/`input`, sets
  `.value` when the prop changes. Angular: `ControlValueAccessor`.
- `Calendar` (`config`, `events` → `setEvents`; `onEventClick`, `onSlotClick`,
  `onAction`, `onChange` from `megh:calendar-*`).
- `Uploader` (`UploaderOptions` + `title`, `hint`, `name`; `onFileAdded`,
  `onUploaded`, `onError`, `onDone` from `megh:file-*` / `megh:upload-done`);
  markup from `buildUploaderMarkup`.

## Demo apps

Each demo shows every component in sections like the HTML showcase (layout
shells, buttons, cards, forms, overlays incl. toast positions, navigation,
status, data, widgets), with a working theme toggle. `npm run demo` serves it,
`npm run demo:build` builds it; verification is the build plus a headless
screenshot pass with no console errors.

---

# Phase 2: full parity with the HTML kit

Goal: **everything `html/index.html` shows can be built with components**, rendering the same
markup (same elements, classes, attributes, ARIA) and behaving like `megh-ui-future.js`.
`html/index.html` and `html/megh-ui-future.js` are the source of truth. When this list and the HTML
disagree, follow the HTML. Behaviour is rebuilt natively (state, events), never by loading
`megh-ui-future.js`. Shared pure logic lives in `shared/core.ts` (ported from megh-ui-future.js):
`fold`, `matchesQuery`, `passwordStrength`, `STRENGTH_LABELS`, `checkPasswordRule`, `stepValue`,
`countUp`, `formatCount`, `onceVisible`, `replayClass`, `enableMotionClass`, `tokenize`,
`highlight`, `codeLines`, `lineRange`, `copyText`, `copyToClipboard`, `escapeHtml`. Use them; do not
re-implement.

Names below are React (`MX`). Angular uses `m-x` element selectors (or attribute selectors on
native elements), with the same input names. Callbacks `onFoo` become outputs `foo`. Two-way values
use `model()` (`[(value)]`), and form controls implement `ControlValueAccessor`.

## Additions, by index.html section

**icons / colors / type**: no new components. The demo reproduces the swatches, type scale and
icon sizes, colours and accessible names with the kit classes.

**layout / sidebar / navbar**
- `MSidebar`: `remember` (string key: the collapsed state persists in localStorage, like
  `data-remember`). Collapsed-rail tooltips: hovering or focusing a link in a collapsed sidebar
  shows `.m-tip-float` with the link text, positioned like `showTip()` in megh-ui-future.js.
- `MSidebarLogo`, `MSidebarSearch` (an input in `.m-sidebar-search`), `MSidebarAccount`
  (avatar, name, meta; it can be an `MDropdown` trigger, as in the HTML).
- `MNavVertical` (`.m-nav-vertical` with links and an active state). `MLayoutAside` if the HTML
  uses `.m-layout-aside`.
- `MAppHeader tone="dark" | "light"` (`m-app-header-dark` / `-light`). Check it renders those.
- `MAppAside` toggled open on small screens (the `data-toggle` behaviour): `open`/`onOpenChange`.

**buttons**: `MToggleButton` (`aria-pressed`, `pressed`/`onPressedChange`, optional
`iconOn`/`iconOff` rendering `.m-icon-on`/`.m-icon-off`). `MToggleGroup` (exclusive: only one
pressed, `value`/`onChange`). The soft, outline and ghost variants plus every state in the HTML
(disabled, loading, block).

**cards**: every card in the section: `MCard href` (the whole card is a link, as in "Article");
parts `MCardMedia`, `MCardCover`, `MCardEyebrow`, `MCardContent`, `MCardActions`, `MCardStats`,
`MCardProfile`, `MCardSide`/`MCardRow`/`MCardStack` (layout variants), `MCardBrand`, tile footer.
Plus `MTicket` (+ stub, code, date), `MQuoteCard`, `MRating` (read-only stars, and interactive
when `onChange` is given), `MAmenities`, `MSummaryLine` and `MSummaryTotals` (cart),
`MScore`/`MDelta` if the HTML uses them. Match the product, hotel, cart, article, profile, ticket,
testimonial and empty demos exactly.

**forms / choices**
- `MFieldset` (legend), `MFormSection` (title, description, body), `MInputGroup` + `MInputAddon`,
  input sizes, `MFilterRow`, `MToolbar`.
- `MChipInput` (tags): Enter or comma adds, Backspace removes the last, × removes;
  `value: string[]`/`onChange`; markup `.m-chip-input`.
- `MPasswordInput`: `.m-input-action` with a reveal button (`aria-pressed`, label "Show
  password"/"Hide password"); `strength` (renders `.m-strength[data-level]` and
  `.m-strength-label` text from `passwordStrength`); `rules` (renders `.m-req-list` with
  `li.is-met` and the `aria-label` "<text>: done/not yet"; rule `match` compares to `matchValue`).
  Also export `MStrength` and `MReqList` on their own.
- `MOtp`: `length` (default 6), optional separator after N (`.m-otp-sep`); auto-advance, paste
  or autofill fills every box, Backspace goes back, arrow keys move, focus selects;
  `value`/`onChange`, `onComplete(code)`; `invalid` sets `is-danger`; `name` adds a hidden input.
- `MStepper`: − / + around a number input, honouring min, max and step; buttons disabled at the
  limits (`stepValue`).
- `MSearchSelect` (the `select[data-select]` widget; markup `.m-ms`, `.m-ms-trigger`,
  `.m-ms-value`, `.m-ms-menu`, `.m-ms-search`, `.m-ms-list`, `.m-ms-empty`, `.m-ms-foot`,
  `.m-ms-count`, chips, `.m-ms-clear`, exactly as `meghSelect()` builds it): `options`
  (value, label, hint, keywords, disabled, group), single or `multiple`, `searchable` (default
  true), `clearable`, `placeholder`, `max`, `chips` (how many chips before "+N"), `emptyText`,
  "Select all"/"Clear" footer when multiple, full keyboard support (arrows, Home/End, Enter,
  Esc, type-ahead) and the combobox/listbox ARIA of the original. Keep a hidden native `<select>`
  with `name` so it posts with forms. Read `meghSelect()` (megh-ui-future.js ~L375-700) and port it.
- Selectable cards (the "choices" section), and checkbox/radio sizes.

**dates**: `MDatePicker inline` (inline calendar, inline time, inline one-month range). These
come from the pickers widget's `inline` option.

**kanban**: `MBoard` (`.m-board[data-board]` markup: `.m-board-col` with `.m-board-col-head`,
`.m-board-col-title`, the count, `.m-board-list`, `.m-board-card`, `.m-board-tags`,
`.m-board-add`). Data-driven: `columns: {id, title, limit?}[]`, `cards: {id, column, ...}[]`, a
card render slot or template, `onMove({id, from, to, index})`. It can reject the move (return
false, or a Promise that resolves false = revert). Port pointer drag (ghost, edge scroll, FLIP
settle, WIP limit refusal) and keyboard (Space lifts, arrows move, Space drops, Esc cancels,
live-region announcements) from megh-ui-future.js L1014-1286. State lives in the framework;
the DOM is never moved behind its back.

**badges**: `MBanner` (dismissible, with tone), `MDot`, and every "more badges" variant.

**tables**
- `MTable`: `selectable` with `selected`/`onSelectedChange` (header checkbox with indeterminate
  state, `tr.is-selected`), `bulkBar` content rendered in `MBulkBar` (`.m-bulk-bar`, count,
  clear), `sortable` columns (`.m-sortable`, `aria-sort`, `sort`/`onSortChange`),
  `loading: 'skeleton' | 'refresh' | false` (skeleton rows matching the columns, or keep rows,
  dim them and show the beam with a status text: `meghTable.skeleton`/`refresh`), a per-row
  state (`rowState(row) => 'busy' | 'ok' | 'error'`), `empty`, `error` + `onRetry`
  (`.m-table-state`), a `footer` (`.m-table-foot`) and `.m-table-more`, and user cells
  (`.m-cell-user`). Read `meghTable` (L930-1013) for the exact markup and classes.
- `MTableStatus` if the HTML uses `.m-table-status`.

**files**: `MUploader` in a form (no url: the files go with the form), `MImporter` (the CSV import
widget, `meghImport`), `MFileList` + `MFileItem` (downloads page: thumb, name, meta, state), and
`parseCsv` re-exported from the files widget (`meghCsv`).

**nav**: `MSteps` (`.m-steps`: done, current and upcoming; vertical if the HTML has it).

**scroll**: `MScrollArea` (`x`, `snap`, `fade`, `thin`, `none`, `auto` → `.m-scroll-*`),
`MScrollProgress` if the HTML wires `.m-scroll-progress`.

**dropdowns**: `MDropdown hover` (hover or focus, no click: the "no JS" variant).

**feedback**: `MLoadingOverlay` (over a card), spinner sizes and colours, inline and in-button
spinners, `MSegments` (`.m-segments`, `-thin`), and whatever else the section shows.

**data**: `MTimeline` (+ time), `MList` (`.m-list`, `.m-list-link`, `.m-list-meta`),
`MChecklist`, `MDivider`.

**charts**: the "without JS" CSS charts (`.m-bars`/`.m-bar`, `.m-sparkline`) as `MBars` and
`MSparkline`, plus every widget chart variant shown (line, area, column, stacked, donut, and so on)
through `MChart`.

**patterns**: every pattern must be buildable, and the demo rebuilds each one:
- `MRecordHeader` (`.m-record-head`, title, meta, actions) and `MErrorPage`
  (`.m-error-page`, `.m-error-code`).
- `MCommandPalette` (`dialog.m-command`, `.m-command-input`, groups, `.m-command-item`,
  `.m-command-empty`, `.m-command-foot`). Filtering uses `matchesQuery` on label and keywords;
  groups hide when empty; arrows plus Enter; mouse hover sets the active item;
  `aria-activedescendant`; `hotkey="k"` toggles it on Ctrl/⌘+K; `open`/`onOpenChange`; items
  have `onSelect` or `href`.
- `MSaveBar` + dirty tracking (`.m-save-bar`; shown after any field changes, hidden on
  reset or submit; ignores the search inside `MSearchSelect`). React: `useDirtyForm()` or
  `<MDirtyForm>`. Angular: an `mDirty` directive on `<form>`.
- Wizard (steps + panels), pricing, verify code (`MOtp`), onboarding, status page, settings,
  register, password reset, list page, activity: these compose existing components.

**code**: `MCodeBlock` (`.m-code-block` → `.m-code-head` with `.m-code-dots`, file name,
`.m-code-lang`, copy button `.m-code-copy` showing `is-copied` for 1.2s; `pre.m-code` with
`codeLines()` output, `has-lines`, `is-marked`, and fold after N lines with the
`.m-code-fold` button "Show all N lines"/"Show less"). Multiple files become tabs
(`.m-code-tabs`, `.m-code-file`, `aria-selected`, arrow keys). Props: `code`, `lang`,
`filename`, `lines`, `highlight`, `collapse`, `base` (diff inner language),
`files: {name, lang, code}[]`. Terminal (`lang="console"`: copy takes only `$` commands) and
diff. `MCode` for inline code.

**animations**: `MAnimate` (`animate="up|fade|scale|left|right|blur"`, `delay` ms, plays once
on scroll via `onceVisible`, adds `is-in`; calls `enableMotionClass()` once); `MCountUp`
(`to`, `decimals`, `prefix`, `suffix`, `duration`; counts when visible); a `replay(el, cls)`
helper. The demo shows entrances, loops, hover, stagger, on-scroll and timing tokens.

**theming**: also a theme select (radio or segmented: System / Light / Dark) through `useTheme`
or `ThemeService`.

## Demo parity

Each framework demo has **the same 32 sections in the same order with the same ids** as
`html/index.html` (colors, type, icons, layout, buttons, cards, forms, choices, dates, calendar,
kanban, badges, tables, datatables, files, nav, navbar, sidebar, scroll, modals, drawers,
toasts, dropdowns, overlays, feedback, data, charts, patterns, code, animations, theming,
integration), and each section rebuilds every demo in that HTML section with components. The
HTML's showcase-only helpers (`kit-*` classes, the code-sample panels under each demo) are not
required. A section may show a short "usage" code block (`MCodeBlock`) instead.

Verify by screenshotting each section of the demo and the same section of `html/index.html` at
1400px, and comparing them side by side. Also check dark mode and 390px.
