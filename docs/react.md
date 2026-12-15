---
title: React
icon: code
---

# React

`@meghjs/meghui-react` is Megh UI as typed React 19 components. They render the kit's `m-` markup
and ship its stylesheet. Behaviour (dropdowns, tabs, sidebar, dialogs, toasts, theme) is written
in React, so you never load `megh-ui-future.js`. The heavy widgets (chart, data table, date picker,
calendar, uploader) wrap the kit's own scripts and load lazily.

## Install

```sh
npm install @meghjs/meghui-react
```

Peer dependencies: `react` and `react-dom` 19 or later.

## Set up

1. Import the stylesheet once, in your entry file:

   ```ts
   import '@meghjs/meghui-react/styles.css';
   ```

2. Add the fonts and the pre-paint theme script to `index.html` (see
   [Getting started](getting-started.html)). The script is also exported as
   `THEME_PREPAINT_SCRIPT` for server-rendered apps.

3. Wrap the app in `MToaster` and render `MIconSprite` once:

```tsx
import '@meghjs/meghui-react/styles.css';
import {
  MToaster, MIconSprite, MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MThemeToggle,
  MApp, MSidebar, MSidebarLabel, MSidebarLink, MPage, MPageHeader, MButton, useToast,
} from '@meghjs/meghui-react';

export function App() {
  return (
    <MToaster position="top-right">
      <MIconSprite />
      <MShell>
        <MAppHeader>
          <MHeaderBrand href="/" logo="/logo.svg" name="Admin" />
          <MHeaderSpacer />
          <MThemeToggle />
        </MAppHeader>
        <MApp>
          <MSidebar offcanvas remember="nav">
            <MSidebarLabel>Main</MSidebarLabel>
            <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
            <MSidebarLink href="/users" icon="users">Users</MSidebarLink>
          </MSidebar>
          <MPage>
            <MPageHeader title="Dashboard" actions={<SaveButton />} />
          </MPage>
        </MApp>
      </MShell>
    </MToaster>
  );
}

function SaveButton() {
  const toast = useToast();
  return <MButton variant="primary" icon="check" onClick={() => toast.success('Saved')}>Save</MButton>;
}
```

## Conventions

- **Names:** every component is `M` + the kit name: `MButton`, `MCard`, `MModal`.
- **Pass-through:** every component takes `className`, and other props land on its root element.
- **Icons:** props called `icon` take an `IconName` (typed), e.g. `icon="trash"`.
- **Controlled or uncontrolled:** stateful components take `value` + `onChange`, or
  `defaultValue`: `MTabs`, `MSegmented`, `MSearchSelect`, `MOtp`, `MStepper`, `MChipInput`,
  `MToggleGroup`. Overlays use `open` + `onOpenChange`; `MModal` and `MDrawer` are always
  controlled.
- **Variants** are string unions: `variant="primary"`, `size="sm"`.

## Forms

```tsx
<MField label="Email" htmlFor="email" error={errors.email} required>
  <MInput id="email" type="email" icon="mail" value={email} onChange={(e) => setEmail(e.target.value)} />
</MField>

<MField label="Role">
  <MSelect options={['Member', 'Editor', 'Admin']} value={role} onChange={(e) => setRole(e.target.value)} />
</MField>

<MCheckbox label="Broadcast" description="Every replica handles it" checked={b} onChange={(e) => setB(e.target.checked)} />
<MSwitch label="Notifications" checked={on} onChange={(e) => setOn(e.target.checked)} />
```

`MField` connects its label, help and error to the control inside it (ids and `aria-*`), and
marks the control invalid when `error` is set. Inputs are native elements with `forwardRef`, so
they work with React Hook Form, Formik or plain state.

Smart inputs: `MSearchSelect` (searchable single or multiple select, keeps a hidden native
`<select name>` for forms), `MPasswordInput` (show/hide, `strength`, `rules`), `MOtp`
(`onComplete`), `MStepper`, `MChipInput`, `MDatePicker`.

## Overlays and feedback

```tsx
const [open, setOpen] = useState(false);

<MButton onClick={() => setOpen(true)}>Invite</MButton>
<MModal open={open} onOpenChange={setOpen} title="Invite a teammate"
        footer={<><MButton onClick={() => setOpen(false)}>Cancel</MButton><MButton variant="primary">Send</MButton></>}>
  They get an email with a link.
</MModal>
```

- `MModal` and `MDrawer` (`side="left"`…) are native `<dialog>`s: focus trap, Esc, scroll lock,
  focus returns to the opener. Props: `size`, `closeOnBackdrop`, `closeButton`.
- Toasts: `useToast()` returns `show(message, options)`, `success`, `warning`, `danger`. Positions
  `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`.
- `MCommandPalette` (Ctrl/⌘ + `hotkey`), `MDropdown` + `MDropdownItem`, `MTooltip`, `MPopover`.

## Navigation and data

```tsx
<MTabs items={[{ value: 'overview', label: 'Overview' }, { value: 'logs', label: 'Logs', icon: 'file-text' }]}
       value={tab} onChange={setTab} />
<MTabPanel value="overview">…</MTabPanel>

<MTable
  columns={[
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status', render: (r) => <MBadge variant="success">{r.status}</MBadge> },
    { key: 'cpu', label: 'CPU', align: 'right' },
  ]}
  rows={workers}
  rowKey={(r) => r.id}
  selectable selected={selected} onSelectedChange={setSelected}
  striped
/>
```

`MTable` also supports sortable columns (`sort` / `onSortChange`), `loading` (`'skeleton'` or
`'refresh'`), per-row states, `empty`, and a bulk bar. For search, filters, paging and server data,
use the `MDataTable` widget.

## Widgets

```tsx
const chart = useRef<ChartInstance>(null);

<MChart title="Requests" subtitle="per day" ref={chart}
        config={{ type: 'line', labels, series: [{ name: 'web-1', values }] }} />

<MDataTable options={{ columns, rows, selectable: true, bulkActions: [{ id: 'delete', label: 'Delete', danger: true }] }}
            onBulk={({ action, ids }) => remove(ids)} onRowClick={({ row }) => open(row)} />

<MDatePicker kind="range" presets="past" value={from} endValue={to} onChange={(f, t) => setRange(f, t)} />
<MCalendar config={{ view: 'week' }} events={events} onEventClick={…} />
<MUploader options={{ url: '/upload', accept: 'image/*', maxSize: '5MB', multiple: true }} onUploaded={…} />
```

- Each widget's script is a dynamic `import()` in an effect, so it's its own chunk and only loads
  on pages that use it.
- A ref gives you the widget instance (`chart.current.update(…)`, `table.current.reload()`).
- The kit's `megh:*` DOM events become props (`onBulk`, `onEventClick`, `onUploaded`…).

Also: `MImporter` (CSV import wizard), `download()`, `parseCsv()`, `stringifyCsv()`.

## Theme

```tsx
const { theme, setTheme, cycle } = useTheme();   // 'system' | 'light' | 'dark'
<MThemeToggle />                                  // the header button
```

## Server rendering

Nothing touches `window` or `document` during render, so the components work with Next.js,
Remix and React Router's SSR. Widgets render an empty host on the server and fill in after
hydration. With Next.js App Router, use the components from client components (`'use client'`).

## All components

| Area | Components |
|---|---|
| Layout | `MShell` `MAppHeader` `MHeaderBrand` `MHeaderNav` `MHeaderSearch` `MHeaderSpacer` `MHeaderBox` `MApp` `MPage` `MPageHeader` `MAppFooter` `MAppAside` `MSplit` `MSplitList` `MSplitItem` `MSplitDetail` `MSplitBack` `MAuthLayout` `MContainer` `MGrid` `MCol` `MStack` `MRow` `MLayoutAside` `MNavVertical` `MNavItem` `MNavLabel` |
| Sidebar | `MSidebar` (`collapsed`, `remember`, `offcanvas`) `MSidebarLabel` `MSidebarLink` `MSidebarGroup` `MSidebarLogo` `MSidebarSearch` `MSidebarAccount` |
| Actions | `MButton` (`href`, `icon`, `iconAfter`, `loading`) `MButtonGroup` `MToggleButton` `MToggleGroup` `MSpinner` |
| Cards | `MCard` `MCardHeader` `MCardBody` `MCardFooter` `MCardMedia` `MCardCover` `MCardContent` `MCardEyebrow` `MCardActions` `MCardStats` `MPrice` `MRating` `MSwatches` `MAmenities` `MScore` `MDelta` `MSummaryLine` `MSummaryTotals` `MTicket` `MQuoteCard` `MStat` `MEmpty` `MAccordion` |
| Forms | `MField` `MInput` `MTextarea` `MSelect` `MCheckbox` `MRadio` `MSwitch` `MRange` `MFieldRow` `MFieldset` `MFormSection` `MInputGroup` `MInputAddon` `MFilterRow` `MToolbar` `MCheckList` `MCheckCard` `MDropzone` `MChipInput` |
| Smart inputs | `MSearchSelect` `MPasswordInput` `MStrength` `MReqList` `MOtp` `MStepper` |
| Status | `MBadge` `MAlert` `MBanner` `MProgress` `MRing` `MSkeleton` `MAvatar` `MAvatarStack` `MChip` `MDot` `MStatIcon` `MLoadingOverlay` |
| Navigation | `MTabs` `MTabPanel` `MSegmented` `MBreadcrumb` `MPagination` `MDropdown` `MDropdownItem` `MDropdownLabel` `MDropdownDivider` `MTooltip` `MSteps` |
| Overlays | `MModal` `MDrawer` `MToaster` `useToast` `MToast` `MPopover` `MCommandPalette` |
| Tables | `MTable` `MTableState` `MTableStatus` `MTableMore` `MTableFoot` `MBulkBar` `MCellUser` |
| Board | `MBoard` (kanban, drag and keyboard, `onMove` can revert) |
| Display | `MKv` `MTimeline` `MList` `MListItem` `MChecklist` `MDivider` `MScrollArea` `MUptime` `MPricing` `MPlan` `MRecordHeader` `MErrorPage` `MBars` `MHBars` `MSegments` `MChartLegend` |
| Form state | `MDirtyForm` + `MSaveBar` |
| Code | `MCode` `MCodeBlock` `MCopyButton` |
| Motion | `MAnimate` `MCountUp` `useReplay` `replay` |
| Theme | `MThemeToggle` `useTheme` `THEME_PREPAINT_SCRIPT` |
| Widgets | `MChart` `MDataTable` `MDatePicker` `MCalendar` `MUploader` `MImporter` `MDownloadList` `MDownloadItem` |

Helpers: `passwordStrength`, `checkPasswordRule`, `stepValue`, `fold`, `matchesQuery`, `highlight`,
`codeLines`, `copyText`, `copyToClipboard`, `countUp`, `formatCount`, `reducedMotion`, `download`,
`parseCsv`, `stringifyCsv`.
