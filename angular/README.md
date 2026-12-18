# @meghjs/meghui-angular

The Megh UI kit for Angular 21 and 22: standalone, OnPush, signal-based components
that render the kit's `m-` markup from `megh-ui-future.css`. They are zoneless-safe
and SSR-safe.

**Docs:** https://meghjs.github.io/meghui/angular.html · every component page has an Angular tab.

## Install

```bash
npm install @meghjs/meghui-angular
```

Peer dependencies: `@angular/core`, `@angular/common` and `@angular/forms` ^21 or ^22.

### CSS

Import the kit stylesheet once. In `angular.json` styles:

```json
"styles": ["@meghjs/meghui-angular/styles.css"]
```

With Vite or Analog, import it from `main.ts` instead:

```ts
import '@meghjs/meghui-angular/styles.css';
```

The kit uses Space Grotesk and JetBrains Mono. To avoid a theme flash, add the
fonts and the pre-paint script to `index.html`:

```html
<script>try{const t=localStorage.getItem('megh-ui-future-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch{}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap">
```

### Icons

Put `<m-icon-sprite />` once in the root component. It inlines the 345-icon SVG
sprite on the client. After that, `<m-icon name="users" />` renders
`<svg class="m-icon"><use href="#i-users"/></svg>`. `ICON_NAMES` and the
`IconName` type list every icon.

## Use

```ts
import { M_UI } from '@meghjs/meghui-angular';

@Component({ imports: [M_UI], template: `<button mButton variant="primary">Save</button>` })
export class Page {}
```

Each group also has its own array: `M_LAYOUT`, `M_ELEMENTS`, `M_FORMS`,
`M_NAVIGATION`, `M_OVERLAYS`, `M_DATA` and `M_WIDGETS`. You can also import
single classes such as `MCard` or `MModal`.

Element components (`<m-card>`, `<m-modal>`…) carry the kit class on the host
element itself, so the kit's child selectors keep working. Native controls stay
native and take attribute directives (`button[mButton]`, `input[mInput]`…).

## Components

| Group | Selectors |
| --- | --- |
| Shell | `m-shell [fixed]`, `header[mAppHeader] tone`, `m-header-brand href logo name`, `nav[mHeaderNav]`, `form[mHeaderSearch]`, `m-header-spacer`, `[mHeaderBox]`, `m-app`, `main[mPage] contained/narrow/wide`, `m-page-header title subtitle` (`[mPageCrumb]` slot), `footer[mAppFooter]`, `m-scroll-progress` |
| Sidebar | `aside[mSidebar] [(collapsed)] [(open)] offcanvas collapsible remember label` (`#nav="mSidebar"`), `[mSidebarHeader]`, `[mSidebarLogo]`, `m-sidebar-search kbd`, `[mSidebarFooter]`, `button[mSidebarAccount]`, `button[mSidebarCollapse]`, `button[mSidebarToggle]`, `[mSidebarLabel]`, `a[mSidebarLink] icon active badge`, `m-sidebar-group label icon open`, `aside[mAppAside] title [(open)]`, `[mLayoutAside]` |
| Split / auth | `m-split [(detail)] listWidth`, `[mSplitList]`, `[mSplitHead]`, `button[mSplitItem] active`, `[mSplitDetail]`, `button[mSplitBack]`, `main[mAuth] split` + `[mAuthPanel]` |
| Grid | `m-container size`, `m-grid cols gap min`, `m-col span sm md lg xl`, `m-stack gap`, `m-row justify nowrap`, `[mSpacer]`, `m-divider` |
| Actions | `button[mButton]` / `a[mButton]` `variant size block icon loading disabled`, `[mButtonGroup]`, `[mToggleGroup] [(value)]` + `button[mToggle]`, `m-spinner variant (incl. arc) size tone` |
| Cards | `m-card hoverable selected tile dark body`, `m-card-header title` + `[mCardActions]`, `m-card-body`, `m-card-footer`, `[mCardMedia] square tone` + `[mMediaBadges]` `[mMediaAction]` `[mMediaCaption]`, `[mCardContent]`, `[mCardEyebrow]`, `[mCardCover]`, `[mCardSide]`, `[mCardTileFooter]`, `m-price`, `m-score`, `[mRatingRow]`, `[mSwatches]` + `[mSwatch]`, `m-amenities`, `m-card-stats`, `[mSummaryLine]`, `m-summary-totals`, `m-ticket-date`, `m-ticket-stub`, `m-quote-card`, `m-stat`, `m-empty`, `m-accordion` |
| Forms | `m-field label for help error required`, `[mFieldRow]`, `fieldset[mFieldset]`, `m-form-section`, `input[mInput] size invalid`, `textarea[mTextarea]`, `select[mSelect]`, `input[mRange]`, `m-input-icon icon`, `[mInputGroup]` + `[mInputAddon]`, `m-checkbox`, `m-radio`, `m-switch`, `[mCheckList] inline`, `m-check-card` |
| Rich inputs (CVA) | `m-search-select options multiple searchable clearable max chips placeholder [(value)]`, `m-chip-input`, `m-password-input strength rules` + `m-strength` (meter + label as siblings, like the kit), `m-req-list`, `m-otp length separator invalid (complete)`, `m-stepper min max step`, `m-rating`, `m-dropzone` |
| Status | `m-badge`, `m-alert`, `m-banner`, `m-progress`, `m-ring value small tone`, `m-skeleton`, `m-avatar`, `[mAvatarStack]`, `m-chip`, `m-delta`, `m-loading-overlay`, `m-steps`, `m-uptime`, `m-error-page` |
| Navigation | `m-tabs items [(value)]` (item `badge`; items with `href` render link tabs, `<a>` in `nav.m-tabs`) + `m-tab-panel`, `m-segmented`, `m-breadcrumb`, `m-pagination`, `nav[mNavVertical]` + `a[mNavLink]` + `[mMenuLabel]`, `m-dropdown label icon align up trigger [(open)]` + `[mDropdownTrigger]` (your own button as trigger), `[mDropdownItem] icon shortcut danger`, `[mDropdownLabel]`, `m-dropdown-divider`, `[mTooltip]`, `[mScrollArea] fade auto thin x snap` |
| Overlays | `m-modal`, `m-modal-panel title closable size bodyClass (close)` (the modal's look in place; footer in `<ng-container mModalFooter>`), `m-drawer`, `m-toaster`, `m-toast`, `[mPopover]`, `m-command-palette items [(open)] hotkey (select)` |
| Data | `m-table columns rows selectable [(selected)] [(sort)] loading rowState rowClass` + `ng-template[mCell]` / `[mTableState]`, `m-bulk-bar`, `m-cell-user`, `[mTableMore]`, `[mTableFoot]`, `[mToolbar]`, `[mFilterRow]`, `m-kv`, `m-record-header`, `ul[mTimeline]`, `ul[mList]`, `ol[mChecklist]`, `ul[mFileList]` + `li[mFileItem] progress` |
| Charts (CSS) | `m-bars`, `m-hbars`, `m-segments`, `m-sparkline`, `m-chart-legend` |
| Board | `m-board columns [(cards)] accept addable (move) (add)` + `ng-template[mBoardCard]`: drag and drop, keyboard (Space, arrows, Space / Escape), WIP limits, locked cards, `revert()` |
| Forms state | `form[mDirty]` + `m-save-bar` (sticky bar while the form differs from its saved state) |
| Code | `m-code-block code lang filename lines highlight collapse base files dots copy themed`, `m-code` (inline) |
| Motion | `[mAnimate]` (`m-anim-*` on scroll into view), `[mCountUp]` |
| Theme | `m-theme-toggle showLabel` (the kit's `button.m-header-box[data-theme-toggle]`: moon icon, Theme / System),  `m-theme-select`, `ThemeService` |
| Widgets | `m-chart`, `m-data-table`, `m-date-picker ariaLabel`, `m-calendar`, `m-uploader compact icon` (`compact icon="paperclip"` gives the kit's "Attach files" zone), `m-importer` |

The React package uses some other names for the same parts. They are exported
as aliases: `MDownloadList` / `MDownloadItem` (= `MFileList` / `MFileItem`),
`MNavItem` (= `MNavLink`), `MDirtyForm` (= `MDirty`), `MToggleButton`
(= `MToggle`, also `button[mToggleButton]`).

### Examples

```html
<m-field label="Email" for="email" [error]="emailError()" required>
  <input mInput id="email" type="email" [(ngModel)]="email" [invalid]="!!emailError()" />
</m-field>
<m-checkbox label="Broadcast" description="Every replica handles it" formControlName="broadcast" />
<m-switch label="Notifications" [(ngModel)]="notify" />

<m-modal [(open)]="inviting" title="Invite a teammate">
  They get an email with a link.
  <div mModalFooter><button mButton (click)="inviting.set(false)">Cancel</button></div>
</m-modal>

<m-dropdown label="Actions" align="right">
  <button mDropdownItem icon="edit" shortcut="F2">Rename</button>
  <m-dropdown-divider />
  <button mDropdownItem icon="trash" danger>Delete</button>
</m-dropdown>

<m-table [columns]="cols" [rows]="users" striped>
  <ng-template mCell="status" let-row><m-badge variant="success">{{ row.status }}</m-badge></ng-template>
</m-table>
```

Form controls work with `ngModel` and reactive forms. Checkbox, radio, switch
and date picker implement `ControlValueAccessor`. The native-control directives
leave the element native, so Angular's own value accessors apply to them.

### Toasts and theme

```ts
const toast = inject(ToastService);
toast.show('Saved', { type: 'success', position: 'top-right', timeout: 4000 });
toast.danger('Connection lost');           // also success(), warning()
```

Put `<m-toaster />` once in the root. It supports six positions: `top-left`,
`top-center`, `top-right`, `bottom-left`, `bottom-center` and `bottom-right`.

```ts
const theme = inject(ThemeService);
theme.theme();       // signal: 'system' | 'light' | 'dark'
theme.set('dark');
theme.cycle();
```

`<m-theme-toggle />` is the header button that cycles the theme.

### Modals and drawers

Modals and drawers are native `<dialog>` elements opened with `showModal()`.
That gives you the top layer, a focus trap and Esc. While a dialog is open the
page scroll is locked, and the layout doesn't shift when the scrollbar
disappears. A backdrop click closes it, unless `[closeOnBackdrop]="false"` is
set. Focus goes back to the element that opened it.

## Widgets

The chart, data table, picker, calendar, uploader and importer are the kit's own scripts.
Each one is loaded on demand in its own lazy chunk, and only in the browser.
Each component renders a host element that the widget owns, so Angular never
touches its DOM. The widget is destroyed with the component.

```html
<m-chart title="Requests" subtitle="per day" [config]="{ type: 'line', labels, series }">
  <m-segmented mChartActions [options]="['7d', '14d']" [(value)]="range" />
</m-chart>

<m-data-table [options]="{ columns, rows, selectable: true, bulkActions, pageSize: 10 }"
  (bulk)="onBulk($event)" (rowClick)="open($event.row)" (stateChange)="…" (action)="…" />

<m-date-picker kind="date" [(ngModel)]="due" clearable />          <!-- value: ISO string -->
<m-date-picker kind="range" presets="past" formControlName="period" /> <!-- value: { start, end } -->

<m-calendar [config]="{ view: 'week' }" [events]="events" (eventClick)="…" (slotClick)="…" />

<m-uploader [options]="{ url: '/upload', accept: 'image/*', maxSize: '5MB', multiple: true }"
  title="Drop files here" hint="PNG, up to 5 MB" (uploaded)="…" (uploadError)="…" />
```

- `m-chart`'s `figcaption.m-chart-head` holds the title and subtitle directly;
  they move into a `<div>` beside `.m-chart-actions` only when `[mChartActions]`
  content is given.
- Changing `config` on a chart updates it in place.
- On the data table and the calendar:
  - a new `options` / `config` object rebuilds the widget;
  - a new `rows` / `events` value only swaps the data.
- Each widget exposes its instance as the signal `instance()`, for calls like
  `reload()`, `setView()` and `start()`.
- `m-importer [options]="{ fields, onImport }"` runs the CSV import flow
  (upload, map columns, review, import); `parseCsv()` is exported too.
- `MCalendar.instance()?.filter(e => …)` takes a predicate, or `null` to show
  everything.
- `meghDownload(rows, 'users.csv')` saves data as CSV, TSV or JSON, picked by
  the file extension.

## SSR

- Nothing touches `window` or `document` when the package is imported, or in a
  constructor.
- Browser work runs only in the browser:
  - the sprite, widgets, dialog `showModal()`, the sidebar backdrop and theme
    reads all run in `afterNextRender` / `afterRenderEffect`;
  - `ThemeService` checks `isPlatformBrowser`.
- On the server, widgets render an empty host and fill in after hydration. Size
  their container if you want to avoid layout shift.
- Generated ids (`nextId`) come from a per-process counter. With hydration, give
  ids explicitly where it matters, e.g. `m-checkbox id="terms"` and inputs
  inside `m-field`.

## Develop

```bash
npm run sync        # regenerate src/lib/{core,vendor,styles,assets} from ../shared and ../html
npm run build       # ng-packagr → dist/
npm run typecheck   # tsc (library) + ngc strict templates (demo)
npm run demo        # Vite dev server on :5191 (library from source)
npm run demo:build  # demo/dist
```

The demo mirrors `../html/index.html`: the same 32 sections, in the same order
and with the same ids, built from the Angular components only (it never loads
`megh-ui-future.js`).

`src/lib/core`, `src/lib/vendor`, `src/lib/styles` and `src/lib/assets` are generated: don't edit
them.
