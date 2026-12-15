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
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-react';

export interface Worker { name: string; queue: string; jobs: number }

export function WorkerTable({ workers }: { workers: Worker[] }) {
  const options: DataTableOptions<Worker> = {
    pageSize: 10,
    exportCsv: 'workers',
    columns: [
      { key: 'name', label: 'Worker' },
      { key: 'queue', label: 'Queue' },
      { key: 'jobs', label: 'Jobs today', type: 'number' },
    ],
    rows: workers,
  };
  // a new rows array swaps the data and keeps paging and search
  return <MDataTable className="m-card" options={options} />;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-angular';

export interface Worker { name: string; queue: string; jobs: number }

@Component({
  selector: 'app-worker-table',
  imports: [MDataTable],
  // [rows] alone swaps the data; a new [options] object rebuilds the table
  template: `<m-data-table class="m-card" [options]="options" [rows]="workers()" />`,
})
export class WorkerTable {
  readonly workers = input.required<Worker[]>();
  protected readonly options: DataTableOptions<Worker> = {
    pageSize: 10,
    exportCsv: 'workers',
    columns: [
      { key: 'name', label: 'Worker' },
      { key: 'queue', label: 'Queue' },
      { key: 'jobs', label: 'Jobs today', type: 'number' },
    ],
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-vue';

export interface Worker { name: string; queue: string; jobs: number }

const props = defineProps<{ workers: Worker[] }>();

// new rows swap the data; any other option change rebuilds the table
const options = computed<DataTableOptions<Worker>>(() => ({
  pageSize: 10,
  exportCsv: 'workers',
  columns: [
    { key: 'name', label: 'Worker' },
    { key: 'queue', label: 'Queue' },
    { key: 'jobs', label: 'Jobs today', type: 'number' },
  ],
  rows: props.workers,
}));
</script>

<template>
  <MDataTable class="m-card" :options="options" />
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
debounced, a newer request aborts the older one, and a throw shows the error state. The instance
(`reload()`, `goto()`, `setSearch()`, `setFilter()`, `getSelection()`) is the `ref` in React,
`instance()` in Angular, and `instance()` on a template ref in Vue (or the `@ready` argument).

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
import { useRef, useState } from 'react';
import { MDataTable, MButton, type DataTableInstance, type DataTableOptions } from '@meghjs/meghui-react';

interface Job { id: string; job: string; queue: string; finished: string }

const options: DataTableOptions<Job> = {
  pageSize: 25, height: 420, search: 'Search job or id…', sort: { key: 'finished', dir: 'desc' },
  columns: [
    { key: 'job', label: 'Job', className: 'm-mono' },
    { key: 'queue', label: 'Queue' },
    { key: 'finished', label: 'Finished', type: 'date' },
  ],
  fetch: async ({ page, pageSize, sort, dir, search, signal }) => {
    const q = new URLSearchParams({ page: String(page), size: String(pageSize), q: search, sort: `${sort ?? ''}:${dir ?? ''}` });
    const res = await fetch(`/api/jobs?${q}`, { signal });
    if (!res.ok) throw new Error(`GET /api/jobs answered ${res.status}`);
    return (await res.json()) as { rows: Job[]; total: number };
  },
};

export function JobTable() {
  // ref: the table instance (reload, goto, setSearch, getSelection …)
  const table = useRef<DataTableInstance>(null);
  const [total, setTotal] = useState(0);

  return (
    <>
      <MButton size="sm" icon="refresh" onClick={() => table.current?.reload()}>Reload ({total})</MButton>
      <MDataTable ref={table} className="m-card" options={options} onChange={(state) => setTotal(state.total)} />
    </>
  );
}
```

```ts tab=angular
import { Component, signal, viewChild } from '@angular/core';
import { MButton, MDataTable, type DataTableOptions } from '@meghjs/meghui-angular';

interface Job { id: string; job: string; queue: string; finished: string }

@Component({
  selector: 'app-job-table',
  imports: [MDataTable, MButton],
  template: `
    <button mButton size="sm" (click)="table().instance()?.reload()">Reload ({{ total() }})</button>
    <m-data-table class="m-card" [options]="options" (stateChange)="total.set($event.total)" />
  `,
})
export class JobTable {
  // instance() is the table API, null until the script loads
  protected readonly table = viewChild.required(MDataTable);
  protected readonly total = signal(0);
  protected readonly options: DataTableOptions<Job> = {
    pageSize: 25, height: 420, search: 'Search job or id…', sort: { key: 'finished', dir: 'desc' },
    columns: [
      { key: 'job', label: 'Job', className: 'm-mono' },
      { key: 'queue', label: 'Queue' },
      { key: 'finished', label: 'Finished', type: 'date' },
    ],
    fetch: async ({ page, pageSize, search, signal }) => {
      const q = new URLSearchParams({ page: String(page), size: String(pageSize), q: search });
      const res = await fetch(`/api/jobs?${q}`, { signal });
      if (!res.ok) throw new Error(`GET /api/jobs answered ${res.status}`);
      return (await res.json()) as { rows: Job[]; total: number };
    },
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MDataTable, type DataTableOptions } from '@meghjs/meghui-vue';

interface Job { id: string; job: string; queue: string; finished: string }

// template ref: instance() returns the table API (null until the script loads)
const table = ref<InstanceType<typeof MDataTable> | null>(null);
const total = ref(0);
const options: DataTableOptions<Job> = {
  pageSize: 25, height: 420, search: 'Search job or id…', sort: { key: 'finished', dir: 'desc' },
  columns: [
    { key: 'job', label: 'Job', className: 'm-mono' },
    { key: 'queue', label: 'Queue' },
    { key: 'finished', label: 'Finished', type: 'date' },
  ],
  fetch: async ({ page, pageSize, search, signal }) => {
    const q = new URLSearchParams({ page: String(page), size: String(pageSize), q: search });
    const res = await fetch(`/api/jobs?${q}`, { signal });
    if (!res.ok) throw new Error(`GET /api/jobs answered ${res.status}`);
    return (await res.json()) as { rows: Job[]; total: number };
  },
};
</script>

<template>
  <MButton size="sm" @click="table?.instance()?.reload()">Reload ({{ total }})</MButton>
  <MDataTable ref="table" class="m-card" :options="options" @change="(state) => (total = state.total)" />
</template>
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
your `bulkActions`; "Select all N" picks every match across pages: then `allMatching` is `true`
and `rows` and `ids` are `null`, so act on the current query instead. `actions` are toolbar
buttons. For per-row buttons, render them in a column and listen for clicks on the host: a click
on a button, link or input inside a row never fires the row click. In React and Vue the table is
typed from `options`, so the row in `onRowClick` / `@row-click` is a `User` without a cast.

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
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-react';

export interface User { id: string; name: string; role: 'Admin' | 'Editor' | 'Viewer' }

export function UserTable({ users, onInvite, onOpen, onEdit, onBulk }: {
  users: User[];
  onInvite: () => void;
  onOpen: (user: User) => void;
  onEdit: (id: string) => void;
  onBulk: (action: string, ids: unknown[] | null) => void;
}) {
  const options: DataTableOptions<User> = {
    rows: users, selectable: true, search: 'Search name…',
    filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }],
    actions: [{ id: 'invite', label: 'Invite user', primary: true }],
    bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend', danger: true }],
    columns: [
      { key: 'name', label: 'User', hideable: false },
      { key: 'role', label: 'Role' },
      { key: 'edit', label: '', sortable: false, hideable: false, align: 'right',
        render: (r) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` },
    ],
  };
  return (
    <MDataTable
      className="m-card"
      options={options}
      onBulk={({ action, ids }) => onBulk(action, ids)}
      onAction={() => onInvite()}
      onRowClick={({ row }) => onOpen(row)}
      onClick={(e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-edit]'); if (b) onEdit(b.dataset.edit!); }}
    />
  );
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-angular';

export interface User { id: string; name: string; role: 'Admin' | 'Editor' | 'Viewer' }

@Component({
  selector: 'app-user-table',
  imports: [MDataTable],
  template: `
    <m-data-table class="m-card" [options]="options" [rows]="users()"
      (bulk)="bulk.emit($event)" (action)="invite.emit()" (rowClick)="open.emit($event.row)" (click)="onClick($event)" />
  `,
})
export class UserTable {
  readonly users = input.required<User[]>();
  readonly invite = output<void>();
  readonly open = output<User>();
  readonly edit = output<string>();
  readonly bulk = output<{ action: string; ids: unknown[] | null; allMatching: boolean }>();

  protected readonly options: DataTableOptions<User> = {
    selectable: true, search: 'Search name…',
    filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }],
    actions: [{ id: 'invite', label: 'Invite user', primary: true }],
    bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend', danger: true }],
    columns: [
      { key: 'name', label: 'User', hideable: false },
      { key: 'role', label: 'Role' },
      { key: 'edit', label: '', sortable: false, hideable: false, align: 'right',
        render: (r) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` },
    ],
  };

  onClick(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-edit]');
    if (b) this.edit.emit(b.dataset['edit']!);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-vue';

export interface User { id: string; name: string; role: 'Admin' | 'Editor' | 'Viewer' }

const props = defineProps<{ users: User[] }>();
const emit = defineEmits<{ invite: []; open: [user: User]; edit: [id: string]; bulk: [action: string, ids: unknown[] | null] }>();

const options = computed<DataTableOptions<User>>(() => ({
  rows: props.users, selectable: true, search: 'Search name…',
  filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }],
  actions: [{ id: 'invite', label: 'Invite user', primary: true }],
  bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend', danger: true }],
  columns: [
    { key: 'name', label: 'User', hideable: false },
    { key: 'role', label: 'Role' },
    { key: 'edit', label: '', sortable: false, hideable: false, align: 'right',
      render: (r) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` },
  ],
}));

function onClick(e: MouseEvent) {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-edit]');
  if (b) emit('edit', b.dataset.edit!);
}
</script>

<template>
  <MDataTable class="m-card" :options="options"
    @bulk="({ action, ids }) => emit('bulk', action, ids)" @action="emit('invite')"
    @row-click="({ row }) => emit('open', row)" @click="onClick" />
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
import { MDataTable, type DataTableColumn } from '@meghjs/meghui-react';

export interface Invoice { number: string; customer: string; total: number }

const columns: DataTableColumn<Invoice>[] = [
  { key: 'number', label: 'Invoice' },
  { key: 'customer', label: 'Customer' },
  { key: 'total', label: 'Total', type: 'number' },
];

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  return (
    <MDataTable className="m-card"
      options={{ rows: invoices, storageKey: 'invoices-table', exportCsv: 'invoices', dense: true, columns }} />
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MDataTable, type DataTableOptions } from '@meghjs/meghui-angular';

export interface Invoice { number: string; customer: string; total: number }

@Component({
  selector: 'app-invoice-table',
  imports: [MDataTable],
  template: `<m-data-table class="m-card" [options]="options" [rows]="invoices()" />`,
})
export class InvoiceTable {
  readonly invoices = input.required<Invoice[]>();
  protected readonly options: DataTableOptions<Invoice> = {
    storageKey: 'invoices-table', exportCsv: 'invoices', dense: true,
    columns: [
      { key: 'number', label: 'Invoice' },
      { key: 'customer', label: 'Customer' },
      { key: 'total', label: 'Total', type: 'number' },
    ],
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MDataTable, type DataTableColumn, type DataTableOptions } from '@meghjs/meghui-vue';

export interface Invoice { number: string; customer: string; total: number }

const props = defineProps<{ invoices: Invoice[] }>();
const columns: DataTableColumn<Invoice>[] = [
  { key: 'number', label: 'Invoice' },
  { key: 'customer', label: 'Customer' },
  { key: 'total', label: 'Total', type: 'number' },
];
const options = computed<DataTableOptions<Invoice>>(() => ({
  rows: props.invoices, storageKey: 'invoices-table', exportCsv: 'invoices', dense: true, columns,
}));
</script>

<template>
  <MDataTable class="m-card" :options="options" />
</template>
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
| React | `MDataTable`: `options`, `onChange`, `onBulk` (`rows` / `ids` are `null` when `allMatching`), `onAction`, `onRowClick` (rows typed from `options`), plus every `<div>` prop; ref is the table instance. New `options.rows` swap the data, other option changes rebuild |
| Angular | `m-data-table`: `options` (required), `rows`; outputs `stateChange`, `bulk`, `action`, `rowClick`; `instance()` signal |
| Vue | `MDataTable`: `options` (required); `@change`, `@bulk`, `@action`, `@row-click` (each gets the detail, then the `CustomEvent`; rows typed from `options`), `@ready` (the table instance); template ref `instance()`. New `options.rows` swap the data, other option changes rebuild |
| WPF | `MeghDataTable`: `ItemsSource` or `FetchAsync`, `Columns` (content), `Filters` (`TableFilter`), `Actions` / `BulkActions` (`TableAction`), `PageSize`, `PageSizes`, `ShowSearch`, `SearchPlaceholder`, `IsSelectable`, `ShowColumnsMenu`, `ShowDensity`, `ShowExport`, `IsDense`, `ExportFileName`, `EmptyTitle`, `EmptyText`, `RowIdPath`; events `ActionInvoked`, `BulkAction`, `RowClicked`, `QueryChanged`; `Reload()`, `GoTo()`, `SetSearch()`, `SetFilter()`, `GetSelection()`, `ClearSelection()` |
