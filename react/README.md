# @meghjs/meghui-react

The Megh UI kit (v0.3, `m-` classes) as typed React 19 components. They render the same markup as
`../html/index.html`, so the CSS is shared; the behaviour that `megh-ui-future.js` adds to plain HTML
(dropdowns, tabs, the sidebar, dialogs, toasts, the theme toggle) is written in React here instead.
The widgets (chart, data table, picker, calendar, uploader) wrap the kit's own scripts.

**Docs:** https://meghjs.github.io/meghui/react.html · every component page has a React tab.

## Install

```sh
npm install @meghjs/meghui-react
```

Peer dependencies: `react` and `react-dom` 19+. The package includes the stylesheet, so you don't
install `@meghjs/meghui` next to it.

## Use

```tsx
import '@meghjs/meghui-react/styles.css';
import { MIconSprite, MToaster, MShell, MAppHeader, MHeaderBrand, MApp, MSidebar, MSidebarLink,
         MPage, MPageHeader, MButton, useToast } from '@meghjs/meghui-react';

export function App() {
  return (
    <MToaster position="top-right">
      <MIconSprite />                      {/* once: the <symbol>s every MIcon uses */}
      <MShell>
        <MAppHeader><MHeaderBrand logo="/logo.svg" name="Admin" /></MAppHeader>
        <MApp>
          <MSidebar offcanvas><MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink></MSidebar>
          <MPage><MPageHeader title="Dashboard" actions={<Save />} /></MPage>
        </MApp>
      </MShell>
    </MToaster>
  );
}
function Save() {
  const toast = useToast();
  return <MButton variant="primary" onClick={() => toast.success('Saved')}>Save</MButton>;
}
```

Put the pre-paint theme script in your `<head>` (exported as `THEME_PREPAINT_SCRIPT`) so dark mode
does not flash.

## Components

Every section of `../html/index.html` is covered (the demo rebuilds all 32, same ids and order).

| Area | Components |
| --- | --- |
| Layout | `MShell` `MAppHeader` `MHeaderBrand` `MHeaderNav` `MHeaderSearch` `MHeaderSpacer` `MHeaderBox` `MApp` `MPage` `MPageHeader` `MAppFooter` `MAppAside` `MSplit` `MSplitList` `MSplitItem` `MSplitDetail` `MSplitBack` `MAuthLayout` `MContainer` `MGrid` `MCol` `MStack` `MRow` `MLayoutAside` `MNavVertical` `MNavItem` `MNavLabel` |
| Sidebar | `MSidebar` (rail with `collapsed`, `remember` in localStorage, floating name tip on the rail, rail group click expands, `offcanvas`, `plain`) `MSidebarLabel` `MSidebarLink` `MSidebarGroup` `MSidebarLogo` `MSidebarSearch` `MSidebarAccount` |
| Actions | `MButton` (`href`, `icon`, `iconAfter`, `active`, `loading`) `MButtonGroup` `MToggleButton` (`aria-pressed`) `MToggleGroup` (exclusive) `MSpinner` (all 14 variants, `bare`) |
| Cards | `MCard` (`as`, `href`, `layout` stack/row/profile, `brand`, `dark`, `tile`) `MCardHeader` `MCardBody` `MCardFooter` `MCardMedia` `MMediaAction` `MCardCover` `MCardContent` `MCardEyebrow` `MCardActions` `MCardSide` `MCardTileFooter` `MCardStats` `MPrice` `MRating` (read-only or picker) `MRatingRow` `MSwatches` `MAmenities` `MScore` `MDelta` `MSummaryLine` `MSummaryTotals` `MTicket` `MQuoteCard` `MStat` `MEmpty` `MAccordion` |
| Forms | `MField` (error, success, `group`) `MInput` `MTextarea` `MSelect` `MCheckbox` `MRadio` (`indeterminate`) `MSwitch` `MRange` `MFieldRow` `MFieldset` `MFormSection` `MInputGroup` `MInputAddon` `MFilterRow` `MToolbar` `MCheckList` `MCheckCard` `MDropzone` `MChipInput` |
| Smart inputs | `MSearchSelect` (single / multiple, search, groups, hints, `max`, clearable, full keyboard + combobox ARIA, hidden native select for forms) `MPasswordInput` (reveal, `strength`, `rules`) `MStrength` `MReqList` `MOtp` (paste, autofill, `onComplete`) `MStepper` |
| Status | `MBadge` (`dot`, `solid`) `MAlert` `MBanner` `MProgress` `MRing` `MSkeleton` `MAvatar` `MAvatarStack` `MChip` `MDot` `MStatIcon` `MLoadingOverlay` |
| Navigation | `MTabs` + `MTabPanel` `MSegmented` `MBreadcrumb` `MPagination` `MDropdown` (click or `hover`) `MDropdownItem` `MDropdownLabel` `MDropdownDivider` `MTooltip` `MSteps` |
| Overlays | `MModal` `MModalPanel` (static preview) `MDrawer` (native `<dialog>`) `MToaster` + `useToast()` / `toast()` `MToast` `MPopover` `MCommandPalette` (Ctrl/⌘ + `hotkey`) |
| Tables | `MTable` (`selectable`, `sortable` columns, `loading` skeleton/refresh, `rowState` loading/ok/error/new, `empty`, `wrap`) `MTableState` `MTableStatus` `MTableMore` `MTableFoot` `MBulkBar` `MCellUser` |
| Board | `MBoard` (kanban: pointer drag with ghost, edge scroll, FLIP, WIP limits, locked cards, keyboard Space/arrows/Esc with live announcements, `onMove` can revert) |
| Data display | `MKv` `MTimeline` `MList` `MListItem` `MChecklist` `MDivider` `MScrollArea` `MUptime` `MPricing` `MPlan` `MRecordHeader` `MErrorPage` `MBars` `MHBars` `MSegments` `MChartLegend` |
| Forms state | `MDirtyForm` + `MSaveBar` (unsaved changes bar) |
| Code | `MCode` (highlight ts/js/html/css/json/sh/diff/console, lines, marked lines, fold) `MCodeBlock` (head bar, file tabs, `themed`, `bare`) `MCopyButton` |
| Motion | `MAnimate` (scroll reveal) `MCountUp` `useReplay()` `replay()` |
| Theme | `MThemeToggle` + `useTheme()` `THEME_PREPAINT_SCRIPT` |
| Widgets | `MChart` `MDataTable` `MDatePicker` `MCalendar` `MUploader` `MImporter` (CSV import wizard) `MDownloadList` `MDownloadItem` `download()` `parseCsv()` `stringifyCsv()` |

Pure helpers from the shared core are exported too: `passwordStrength` `checkPasswordRule` `stepValue`
`fold` `matchesQuery` `highlight` `codeLines` `copyText` `copyToClipboard` `countUp` `formatCount` `reducedMotion`.

Stateful components are controlled or uncontrolled: `value`/`onChange` or `defaultValue`
(`MTabs`, `MSegmented`, `MSearchSelect`, `MOtp`, `MStepper`, `MChipInput`, `MToggleGroup`, `MSwatches`); `selected` / `sort` on `MTable`, `cards` on `MBoard`; `open`/`onOpenChange` (`MDropdown`, `MCommandPalette`, `MSidebar` offcanvas; `collapsed` on `MSidebar`; `MModal` and
`MDrawer` are always controlled). Widget components forward a ref to the widget instance
(`chartRef.current.update(…)`, `tableRef.current.reload()`), and their `megh:*` events become props
(`onBulk`, `onEventClick`, `onUploaded`…).

**SSR:** nothing touches `window` during render. Widgets load their script with a dynamic
`import()` in an effect, so each one is its own chunk and is fetched only when a page uses it.

## Develop

```bash
npm install
npm run typecheck     # src + demo
npm run build         # sync from ../html and ../shared, then tsc → dist/
npm run demo          # Vite demo on http://localhost:5181
npm run demo:build && npm run demo:preview   # production build on :5182
node scripts/ssr-check.mjs                   # renders a full tree with react-dom/server (after build)
```

`src/styles`, `src/assets` (the logos), `src/core/core.ts`, `src/core/sprite.ts` and `src/vendor/*` are **generated** by
`../sync-frameworks.mjs` (run by `build` and `sync`). Edit `../html/*` or `../shared/core.ts`, not
the copies.
