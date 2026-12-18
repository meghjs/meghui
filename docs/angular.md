---
title: Angular
icon: code
---

# Angular

`@meghjs/meghui-angular` is Megh UI for Angular 21 and 22: standalone, `OnPush`, signal-based
components that render the kit's `m-` markup. They are zoneless-safe and SSR-safe, and they don't
load `megh-ui-future.js`: behaviour is rebuilt with signals. The widgets wrap the kit's scripts and
load lazily.

## Install

```sh
npm install @meghjs/meghui-angular
```

Peer dependencies: `@angular/core`, `@angular/common` and `@angular/forms` 22 or later.

## Set up

1. **Styles.** In `angular.json`:

   ```json
   "styles": ["@meghjs/meghui-angular/styles.css"]
   ```

   With Vite or Analog, import it from `main.ts` instead: `import '@meghjs/meghui-angular/styles.css';`

2. **Fonts and theme.** Add the fonts and the pre-paint script to `index.html`
   (see [Getting started](getting-started.html)).

3. **Root component.** Render the icon sprite and the toaster once:

```ts
import { Component } from '@angular/core';
import { M_UI } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-root',
  imports: [M_UI],
  template: `
    <m-icon-sprite />
    <m-toaster />
    <m-shell>
      <header mAppHeader>
        <m-header-brand href="/" logo="/logo.svg" name="Admin" />
        <m-header-spacer />
        <m-theme-toggle />
      </header>
      <m-app>
        <aside mSidebar offcanvas remember>
          <p mSidebarLabel>Main</p>
          <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
        </aside>
        <main mPage>
          <m-page-header title="Dashboard" />
          <router-outlet />
        </main>
      </m-app>
    </m-shell>
  `,
})
export class App {}
```

## Importing

`M_UI` is everything. Smaller groups: `M_LAYOUT`, `M_ELEMENTS`, `M_FORMS`, `M_NAVIGATION`,
`M_OVERLAYS`, `M_DATA`, `M_WIDGETS`. Or import single classes (`MCard`, `MModal`).

## Conventions

- **Elements and attributes.** Components with their own markup are elements (`<m-card>`,
  `<m-modal>`) and carry the kit class on the host. Native controls stay native and take attribute
  directives (`button[mButton]`, `input[mInput]`, `select[mSelect]`), so Angular's own value
  accessors still apply.
- **Signals.** Inputs are `input()`, two-way values are `model()` (`[(value)]`, `[(open)]`), events
  are `output()`.
- **Icons:** `<m-icon name="users" />`; `name` is typed `IconName`.

## Forms

```html
<m-field label="Email" for="email" [error]="emailError()" required>
  <input mInput id="email" type="email" [(ngModel)]="email" [invalid]="!!emailError()" />
</m-field>

<m-checkbox label="Broadcast" description="Every replica handles it" formControlName="broadcast" />
<m-switch label="Notifications" [(ngModel)]="notify" />
<m-search-select [options]="regions" multiple clearable placeholder="Regions" formControlName="regions" />
<m-date-picker kind="range" presets="past" formControlName="period" />   <!-- value: { start, end } -->
```

Everything works with `ngModel` and reactive forms: the rich inputs (`m-checkbox`, `m-radio`,
`m-switch`, `m-search-select`, `m-chip-input`, `m-password-input`, `m-otp`, `m-stepper`,
`m-rating`, `m-date-picker`) implement `ControlValueAccessor`.

## Overlays and feedback

```html
<button mButton variant="primary" (click)="inviting.set(true)">Invite</button>

<m-modal [(open)]="inviting" title="Invite a teammate">
  They get an email with a link.
  <div mModalFooter><button mButton (click)="inviting.set(false)">Cancel</button></div>
</m-modal>

<m-dropdown label="Actions" align="right">
  <button mDropdownItem icon="edit" shortcut="F2">Rename</button>
  <m-dropdown-divider />
  <button mDropdownItem icon="trash" danger>Delete</button>
</m-dropdown>
```

```ts
const toast = inject(ToastService);
toast.show('Saved', { type: 'success', position: 'top-right', timeout: 4000 });
toast.danger('Connection lost');        // also success(), warning()
```

Modals and drawers are native `<dialog>`s opened with `showModal()`: top layer, focus trap, Esc,
scroll lock without layout shift, and focus returns to the opener. A backdrop click closes them
unless `[closeOnBackdrop]="false"`.

## Tables

```html
<m-table [columns]="cols" [rows]="users" striped selectable [(selected)]="picked">
  <ng-template mCell="status" let-row><m-badge variant="success">{{ row.status }}</m-badge></ng-template>
</m-table>
```

Also `[(sort)]`, `loading`, `rowState`, `m-bulk-bar`, `m-cell-user`. For search, filters, paging and
server data, use `m-data-table`.

## Widgets

```html
<m-chart title="Requests" subtitle="per day" [config]="{ type: 'line', labels, series }" />

<m-data-table [options]="{ columns, rows, selectable: true, bulkActions, pageSize: 10 }"
              (bulk)="onBulk($event)" (rowClick)="open($event.row)" />

<m-calendar [config]="{ view: 'week' }" [events]="events" (eventClick)="…" (slotClick)="…" />

<m-uploader [options]="{ url: '/upload', accept: 'image/*', maxSize: '5MB', multiple: true }"
            title="Drop files here" hint="PNG, up to 5 MB" (uploaded)="…" (uploadError)="…" />
```

- Each widget loads its script on demand, in its own chunk, only in the browser.
- The widget owns its host element, so Angular never touches its DOM; it's destroyed with the
  component.
- Changing a chart's `config` updates it in place. A new `options` / `config` object on the data
  table or calendar rebuilds it; new `rows` / `events` only swap the data.
- `instance()` (a signal) gives you the widget for calls like `reload()` or `setView()`.
- `m-importer [options]="{ fields, onImport }"` is the CSV import wizard; `parseCsv()` and
  `meghDownload(rows, 'users.csv')` are exported too.

## Theme

```ts
const theme = inject(ThemeService);
theme.theme();      // signal: 'system' | 'light' | 'dark'
theme.set('dark');
theme.cycle();
```

`<m-theme-toggle />` is the header button; `<m-theme-select />` is a System / Light / Dark picker.

## Server rendering

Nothing touches `window` or `document` at import or in constructors. Browser work (the sprite,
widgets, `showModal()`, theme reads) runs in `afterNextRender` / `afterRenderEffect`, and
`ThemeService` checks `isPlatformBrowser`. On the server, widgets render an empty host and fill in
after hydration; give their container a size to avoid layout shift. With hydration, set explicit
ids where it matters (`<m-checkbox id="terms">`, inputs inside `m-field`).

## All components

| Group | Selectors |
|---|---|
| Shell | `m-shell`, `header[mAppHeader]`, `m-header-brand`, `nav[mHeaderNav]`, `form[mHeaderSearch]`, `m-header-spacer`, `[mHeaderBox]`, `m-app`, `main[mPage]`, `m-page-header`, `footer[mAppFooter]`, `m-scroll-progress` |
| Sidebar | `aside[mSidebar]` (`[(collapsed)]`, `[(open)]`, `offcanvas`, `remember`), `[mSidebarHeader]`, `[mSidebarLogo]`, `m-sidebar-search`, `[mSidebarFooter]`, `button[mSidebarAccount]`, `button[mSidebarCollapse]`, `button[mSidebarToggle]`, `[mSidebarLabel]`, `a[mSidebarLink]`, `m-sidebar-group`, `aside[mAppAside]`, `[mLayoutAside]` |
| Split / auth | `m-split`, `[mSplitList]`, `[mSplitHead]`, `button[mSplitItem]`, `[mSplitDetail]`, `button[mSplitBack]`, `main[mAuth]` + `[mAuthPanel]` |
| Grid | `m-container`, `m-grid`, `m-col`, `m-stack`, `m-row`, `[mSpacer]`, `m-divider` |
| Actions | `button[mButton]` / `a[mButton]`, `[mButtonGroup]`, `[mToggleGroup]` + `button[mToggle]`, `m-spinner` |
| Cards | `m-card`, `m-card-header`, `m-card-body`, `m-card-footer`, `[mCardMedia]`, `[mCardContent]`, `[mCardEyebrow]`, `[mCardCover]`, `m-price`, `m-score`, `m-amenities`, `m-card-stats`, `m-summary-totals`, `m-quote-card`, `m-stat`, `m-empty`, `m-accordion` |
| Forms | `m-field`, `[mFieldRow]`, `fieldset[mFieldset]`, `m-form-section`, `input[mInput]`, `textarea[mTextarea]`, `select[mSelect]`, `input[mRange]`, `m-input-icon`, `[mInputGroup]` + `[mInputAddon]`, `m-checkbox`, `m-radio`, `m-switch`, `[mCheckList]`, `m-check-card` |
| Rich inputs | `m-search-select`, `m-chip-input`, `m-password-input`, `m-strength`, `m-req-list`, `m-otp`, `m-stepper`, `m-rating`, `m-dropzone` |
| Status | `m-badge`, `m-alert`, `m-banner`, `m-progress`, `m-ring`, `m-skeleton`, `m-avatar`, `[mAvatarStack]`, `m-chip`, `m-delta`, `m-loading-overlay`, `m-steps`, `m-uptime`, `m-error-page` |
| Navigation | `m-tabs` + `m-tab-panel`, `m-segmented`, `m-breadcrumb`, `m-pagination`, `nav[mNavVertical]`, `m-dropdown` + `[mDropdownItem]`, `[mDropdownLabel]`, `m-dropdown-divider`, `[mTooltip]`, `[mScrollArea]` |
| Overlays | `m-modal`, `m-modal-panel`, `m-drawer`, `m-toaster`, `m-toast`, `[mPopover]`, `m-command-palette` |
| Data | `m-table` + `ng-template[mCell]`, `m-bulk-bar`, `m-cell-user`, `[mTableMore]`, `[mTableFoot]`, `[mToolbar]`, `[mFilterRow]`, `m-kv`, `m-record-header`, `ul[mTimeline]`, `ul[mList]`, `ol[mChecklist]`, `ul[mFileList]` + `li[mFileItem]` |
| CSS charts | `m-bars`, `m-hbars`, `m-segments`, `m-sparkline`, `m-chart-legend` |
| Board | `m-board` + `ng-template[mBoardCard]` |
| Form state | `form[mDirty]` + `m-save-bar` |
| Code | `m-code-block`, `m-code` |
| Motion | `[mAnimate]`, `[mCountUp]` |
| Theme | `m-theme-toggle`, `m-theme-select`, `ThemeService` |
| Widgets | `m-chart`, `m-data-table`, `m-date-picker`, `m-calendar`, `m-uploader`, `m-importer` |

The React package's names are exported as aliases too: `MDownloadList` / `MDownloadItem`,
`MNavItem`, `MDirtyForm`, `MToggleButton`.
