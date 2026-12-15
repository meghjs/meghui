---
title: Data table
icon: table
group: Widgets
order: 2
---

# Data table

The data table adds search, filters, sorting, paging, selection with a bulk bar, a column menu,
density and CSV export to a `.m-table`. Use it for lists people search and act on: users,
jobs, invoices. It needs `megh-ui-datatable.js`.

## Enhance a plain table

A `table[data-datatable]` gets the toolbar, sorting and paging with no code. `th[data-type]`
sorts numbers and dates, and `td[data-value]` gives a sort value that differs from the text.
Without the script it stays an ordinary table, as below.

:::preview
<div class="m-card">
  <table class="m-table" data-datatable data-page-size="5" data-export="workers">
    <thead><tr><th>Worker</th><th>Queue</th><th data-skeleton="pill">State</th><th class="m-num" data-type="number">Jobs today</th></tr></thead>
    <tbody>
      <tr><td>worker-1</td><td>email</td><td><span class="m-badge m-badge-success">running</span></td><td class="m-num" data-value="1840">1,840</td></tr>
      <tr><td>worker-2</td><td>reports</td><td><span class="m-badge m-badge-warning">retrying</span></td><td class="m-num" data-value="312">312</td></tr>
      <tr><td>worker-3</td><td>thumbnails</td><td><span class="m-badge m-badge-danger">stopped</span></td><td class="m-num" data-value="0">0</td></tr>
    </tbody>
  </table>
</div>
:::

```html tab=html
<script src="megh-ui-datatable.js" defer></script>

<div class="m-card">
  <table class="m-table" data-datatable data-page-size="10" data-selectable data-export="workers">
    <thead><tr><th>Worker</th><th>Queue</th><th data-skeleton="pill">State</th><th class="m-num" data-type="number">Jobs today</th></tr></thead>
    <tbody>
      <tr><td>worker-1</td><td>email</td><td><span class="m-badge m-badge-success">running</span></td><td class="m-num" data-value="1840">1,840</td></tr>
      <tr><td>worker-2</td><td>reports</td><td><span class="m-badge m-badge-warning">retrying</span></td><td class="m-num" data-value="312">312</td></tr>
    </tbody>
  </table>
</div>
```

```tsx tab=react
import { MDataTable } from '@meghjs/meghui-react';

<MDataTable className="m-card" options={{
  pageSize: 10,
  columns: [
    { key: 'name', label: 'Worker' },
    { key: 'queue', label: 'Queue' },
    { key: 'jobs', label: 'Jobs today', type: 'number' },
  ],
  rows: workers,
}} />
```

```html tab=angular
<m-data-table class="m-card" [options]="{
  pageSize: 10,
  columns: [{ key: 'name', label: 'Worker' }, { key: 'queue', label: 'Queue' }, { key: 'jobs', label: 'Jobs today', type: 'number' }],
  rows: workers
}" />
```

```vue tab=vue
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps<{ workers: object[] }>();
const el = ref<HTMLElement>();
let table: { setRows(r: object[]): void; destroy(): void } | undefined;

onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-datatable.js');
  table = (window as any).meghDataTable(el.value, {
    pageSize: 10,
    columns: [{ key: 'name', label: 'Worker' }, { key: 'queue', label: 'Queue' }, { key: 'jobs', label: 'Jobs today', type: 'number' }],
    rows: props.workers,
  });
});
onBeforeUnmount(() => table?.destroy());
</script>

<template>
  <div ref="el" class="m-card"></div>
</template>
```

```xml tab=wpf
<megh:MeghDataTable ItemsSource="{Binding Workers}" PageSize="10" ExportFileName="workers">
  <DataGridTextColumn Header="WORKER" Binding="{Binding Name}" Width="*"/>
  <DataGridTextColumn Header="QUEUE" Binding="{Binding Queue}"/>
  <DataGridTextColumn Header="JOBS TODAY" Binding="{Binding JobsToday}"/>
</megh:MeghDataTable>
```

## In memory or from the server

Pass `rows` and search, filters, sort and paging run in the browser; `setRows(rows)` swaps the
data and keeps the rest. Pass `fetch` instead and the table asks for one page at a time: it gets
`{ page, pageSize, sort, dir, search, filters, signal }` and returns `{ rows, total }`. Search is
debounced, a newer request aborts the older one, and a throw shows the error state.

```html tab=html
<div class="m-card" id="jobs"></div>
<script>
  const jobs = meghDataTable(document.getElementById('jobs'), {
    pageSize: 25, height: 420, sort: { key: 'finished', dir: 'desc' }, search: 'Search job or id…',
    empty: { title: 'No jobs yet', text: 'Dispatched jobs show up here.' },
    columns: [
      { key: 'job', label: 'Job', className: 'm-mono' },
      { key: 'queue', label: 'Queue' },
      { key: 'attempts', label: 'Attempts', type: 'number' },
      { key: 'finished', label: 'Finished', type: 'date' },
    ],
    fetch: async ({ page, pageSize, sort, dir, search, filters, signal }) => {
      const q = new URLSearchParams({ page, size: pageSize, q: search, ...filters, ...(sort ? { sort: `${sort}:${dir}` } : {}) });
      const res = await fetch(`/api/jobs?${q}`, { signal });
      if (!res.ok) throw new Error(`GET /api/jobs answered ${res.status}`);
      return res.json();   // { rows, total }
    },
  });
  jobs.reload();
</script>
```

```tsx tab=react
<MDataTable className="m-card" options={{
  pageSize: 25, height: 420, search: 'Search job or id…',
  columns: [
    { key: 'job', label: 'Job', className: 'm-mono' },
    { key: 'queue', label: 'Queue' },
    { key: 'finished', label: 'Finished', type: 'date' },
  ],
  fetch: async ({ page, pageSize, sort, dir, search, signal }) => {
    const res = await fetch(`/api/jobs?page=${page}&size=${pageSize}&q=${search}&sort=${sort ?? ''}:${dir ?? ''}`, { signal });
    return res.json();   // { rows, total }
  },
}} onChange={(state) => console.log(state.total)} />
```

```html tab=angular
<m-data-table class="m-card" [options]="jobsTable" (stateChange)="total = $event.total" />
<!-- in the class: jobsTable = { pageSize: 25, columns, fetch: ({ page, pageSize, search, signal }) => this.api.jobs(page, pageSize, search, signal) } -->
```

```vue tab=vue
<script setup lang="ts">
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-datatable.js');
  table = (window as any).meghDataTable(el.value, {
    pageSize: 25, height: 420, columns,
    fetch: async ({ page, pageSize, search, signal }) =>
      (await fetch(`/api/jobs?page=${page}&size=${pageSize}&q=${search}`, { signal })).json(),
  });
});
onBeforeUnmount(() => table?.destroy());
</script>
```

```csharp tab=wpf
// Server mode: set FetchAsync instead of ItemsSource.
Jobs.FetchAsync = async (query, token) =>
{
    var page = await api.GetJobsAsync(query.Page, query.PageSize, query.SortKey, query.SortDirection,
                                      query.Search, query.Filters, token);
    return new TablePage(page.Rows, page.Total);
};
```

## Filters, bulk actions and row actions

`filters` adds selects to the toolbar. `selectable` adds a checkbox column and a bulk bar with
your `bulkActions`; "Select all N" picks every match across pages (in server mode `ids` is
`null` and `allMatching` is `true`). `actions` are toolbar buttons. For per-row buttons, render
them in a column and listen for clicks on the host: a click on a button, link or input inside a
row never fires the row click.

```html tab=html
<div class="m-card" id="users"></div>
<script>
  const el = document.getElementById('users');
  const table = meghDataTable(el, {
    rows: users, selectable: true, search: 'Search name or email…',
    filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }],
    actions: [{ id: 'invite', label: 'Invite user', primary: true }],
    bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend', danger: true }],
    columns: [
      { key: 'name', label: 'User', hideable: false },
      { key: 'role', label: 'Role' },
      { key: 'joined', label: 'Joined', type: 'date' },
      { key: 'edit', label: '', sortable: false, hideable: false, align: 'right',
        render: (r) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` },
    ],
  });
  el.addEventListener('megh:datatable-bulk', (e) => suspend(e.detail.ids));     // { action, ids, rows, allMatching }
  el.addEventListener('megh:datatable-action', (e) => openInvite());           // { action }
  el.addEventListener('megh:datatable-row', (e) => openUser(e.detail.row));    // { row, id }
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-edit]'); if (b) editUser(b.dataset.edit); });
</script>
```

```tsx tab=react
<MDataTable
  className="m-card"
  options={{
    rows: users, selectable: true,
    filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }],
    actions: [{ id: 'invite', label: 'Invite user', primary: true }],
    bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend', danger: true }],
    columns: [
      { key: 'name', label: 'User', hideable: false },
      { key: 'role', label: 'Role' },
      { key: 'edit', label: '', sortable: false, hideable: false, align: 'right',
        render: (r) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` },
    ],
  }}
  onBulk={({ action, ids }) => runBulk(action, ids)}
  onAction={() => setInviteOpen(true)}
  onRowClick={({ row }) => openUser(row)}
  onClick={(e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-edit]'); if (b) editUser(b.dataset.edit!); }}
/>
```

```html tab=angular
<m-data-table class="m-card"
  [options]="{ rows: users, selectable: true, filters, actions, bulkActions, columns }"
  (bulk)="runBulk($event.action, $event.ids)"
  (action)="openInvite()"
  (rowClick)="openUser($event.row)"
  (click)="onEdit($event)" />
```

```vue tab=vue
<script setup lang="ts">
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-datatable.js');
  table = (window as any).meghDataTable(el.value, { rows: users, selectable: true, filters, actions, bulkActions, columns });
});
onBeforeUnmount(() => table?.destroy());
</script>

<template>
  <div ref="el" class="m-card"
       @megh:datatable-bulk="runBulk($event.detail)"
       @megh:datatable-row="openUser($event.detail.row)"></div>
</template>
```

```xml tab=wpf
<megh:MeghDataTable ItemsSource="{Binding Users}" IsSelectable="True"
                    ActionInvoked="OnAction" BulkAction="OnBulk" RowClicked="OnRow">
  <megh:MeghDataTable.Filters>
    <megh:TableFilter Key="Role" Label="All roles" Values="Admin,Editor,Viewer"/>
  </megh:MeghDataTable.Filters>
  <megh:MeghDataTable.Actions>
    <megh:TableAction Id="invite" Label="Invite user" Icon="plus" IsPrimary="True"/>
  </megh:MeghDataTable.Actions>
  <megh:MeghDataTable.BulkActions>
    <megh:TableAction Id="suspend" Label="Suspend" IsDanger="True"/>
  </megh:MeghDataTable.BulkActions>
  <DataGridTextColumn Header="USER" Binding="{Binding Name}" Width="*"/>
  <DataGridTextColumn Header="ROLE" Binding="{Binding Role}"/>
</megh:MeghDataTable>
```

## Remember the layout

`storageKey` saves hidden columns, density and page size in `localStorage`, so the table looks
the same next visit. `columnsMenu`, `density` and `exportCsv` (`true` or a file name) turn the
toolbar buttons on or off; `dense: true` starts with compact rows.

```html tab=html
<script>
  meghDataTable(document.getElementById('invoices'), {
    rows: invoices, storageKey: 'invoices-table', exportCsv: 'invoices', dense: true,
    columns: [{ key: 'number', label: 'Invoice' }, { key: 'customer', label: 'Customer' }, { key: 'total', label: 'Total', type: 'number' }],
  });
</script>
```

```tsx tab=react
<MDataTable className="m-card" options={{ rows: invoices, storageKey: 'invoices-table', exportCsv: 'invoices', dense: true, columns }} />
```

```html tab=angular
<m-data-table class="m-card" [options]="{ rows: invoices, storageKey: 'invoices-table', exportCsv: 'invoices', dense: true, columns }" />
```

```vue tab=vue
<script setup lang="ts">
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-datatable.js');
  table = (window as any).meghDataTable(el.value, { rows: invoices, storageKey: 'invoices-table', exportCsv: 'invoices', columns });
});
onBeforeUnmount(() => table?.destroy());
</script>
```

```xml tab=wpf
<!-- No storageKey in WPF: bind IsDense, PageSize and ExportFileName yourself. -->
<megh:MeghDataTable ItemsSource="{Binding Invoices}" IsDense="True" ExportFileName="invoices">
  <DataGridTextColumn Header="INVOICE" Binding="{Binding Number}"/>
  <DataGridTextColumn Header="CUSTOMER" Binding="{Binding Customer}" Width="*"/>
</megh:MeghDataTable>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `table.m-table[data-datatable]` with `data-page-size`, `data-selectable`, `data-search`, `data-export`; `th[data-type]`, `th[data-key]`, `th[data-sortable="false"]`, `th[data-skeleton]`, `td[data-value]`. `meghDataTable(el, options)`: `columns` (`key`, `label`, `type`, `align`, `sortable`, `hideable`, `hidden`, `width`, `skeleton`, `render`, `text`, `className`), `rows` or `fetch`, `rowId`, `pageSize`, `pageSizes`, `sort`, `search`, `filters`, `selectable`, `bulkActions`, `actions`, `columnsMenu`, `density`, `exportCsv`, `dense`, `height`, `storageKey`, `empty`. Events `megh:datatable-change`, `-bulk`, `-action`, `-row`. API `reload()`, `setRows()`, `setSearch()`, `setFilter()`, `goto()`, `getSelection()`, `clearSelection()`, `state`, `destroy()` |
| React | `MDataTable`: `options`, `onChange`, `onBulk`, `onAction`, `onRowClick`, plus every `<div>` prop; ref is the table instance |
| Angular | `m-data-table`: `options` (required), `rows`; outputs `stateChange`, `bulk`, `action`, `rowClick`; `instance()` signal |
| WPF | `MeghDataTable`: `ItemsSource` or `FetchAsync`, `Columns` (content), `Filters` (`TableFilter`), `Actions` / `BulkActions` (`TableAction`), `PageSize`, `PageSizes`, `ShowSearch`, `SearchPlaceholder`, `IsSelectable`, `ShowColumnsMenu`, `ShowDensity`, `ShowExport`, `IsDense`, `ExportFileName`, `EmptyTitle`, `EmptyText`, `RowIdPath`; events `ActionInvoked`, `BulkAction`, `RowClicked`, `QueryChanged`; `Reload()`, `GoTo()`, `SetSearch()`, `SetFilter()`, `GetSelection()`, `ClearSelection()` |
