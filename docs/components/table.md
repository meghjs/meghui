---
title: Table
icon: table
group: Data display
order: 1
---

# Table

A table lists records in rows and columns: jobs, users, invoices. Put it in a card inside `.m-table-wrap`,
which scrolls sideways on small screens. For search, filters, pages and CSV export in one widget, use the
data table instead.

## Basic table

:::preview
<div class="m-card">
  <div class="m-table-wrap">
    <table class="m-table">
      <thead><tr><th class="m-sortable is-asc">Name</th><th>Role</th><th>Status</th><th class="m-num m-sortable">Logins</th></tr></thead>
      <tbody>
        <tr><td><div class="m-cell-user"><span class="m-avatar m-avatar-sm">HI</span><div><strong>Humasha Iqra</strong><div class="m-muted" style="font-size:12px">humasha@example.com</div></div></div></td><td><span class="m-badge m-badge-brand">Admin</span></td><td><span class="m-badge m-badge-success"><span class="m-dot"></span> Active</span></td><td class="m-num">412</td></tr>
        <tr><td><div class="m-cell-user"><span class="m-avatar m-avatar-sm m-avatar-dark">JS</span><div><strong>Jin Sato</strong><div class="m-muted" style="font-size:12px">jin@example.com</div></div></div></td><td><span class="m-badge m-badge-brand">Editor</span></td><td><span class="m-badge m-badge-success"><span class="m-dot"></span> Active</span></td><td class="m-num">96</td></tr>
        <tr><td><div class="m-cell-user"><span class="m-avatar m-avatar-sm m-avatar-red">MK</span><div><strong>Marco Klein</strong><div class="m-muted" style="font-size:12px">marco@example.com</div></div></div></td><td><span class="m-badge">Member</span></td><td><span class="m-badge m-badge-warning"><span class="m-dot"></span> Pending</span></td><td class="m-num">3</td></tr>
      </tbody>
    </table>
  </div>
</div>
:::

```html tab=html
<div class="m-card">
  <div class="m-table-wrap">
    <table class="m-table">
      <thead><tr><th class="m-sortable is-asc">Name</th><th>Role</th><th class="m-num m-sortable">Logins</th></tr></thead>
      <tbody>
        <tr>
          <td><div class="m-cell-user"><span class="m-avatar m-avatar-sm">HI</span><div><strong>Humasha Iqra</strong><div class="m-muted">humasha@example.com</div></div></div></td>
          <td><span class="m-badge m-badge-brand">Admin</span></td>
          <td class="m-num">412</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

```tsx tab=react
import { MBadge, MCellUser, MTable, type TableColumn } from '@meghjs/meghui-react';

interface User { id: number; initials: string; name: string; email: string; role: string; logins: number }

const columns: TableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true, render: (u) => <MCellUser avatar={u.initials} name={u.name} meta={u.email} /> },
  { key: 'role', label: 'Role', render: (u) => <MBadge variant="brand">{u.role}</MBadge> },
  { key: 'logins', label: 'Logins', align: 'right', sortable: true },
];

export function UserTable({ users }: { users: User[] }) {
  return <MTable columns={columns} rows={users} rowKey={(u) => u.id} defaultSort={{ key: 'name', dir: 'asc' }} />;
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MBadge, MCell, MCellUser, MTable, type TableColumn, type TableSort } from '@meghjs/meghui-angular';

interface User { id: number; initials: string; name: string; email: string; role: string; logins: number }

@Component({
  selector: 'app-user-table',
  imports: [MBadge, MCell, MCellUser, MTable],
  template: `
    <m-table [columns]="columns" [rows]="users()" [(sort)]="sort">
      <ng-template mCell="name" let-u>
        <m-cell-user [initials]="u.initials" [name]="u.name" [email]="u.email" />
      </ng-template>
      <ng-template mCell="role" let-u><m-badge variant="brand">{{ u.role }}</m-badge></ng-template>
    </m-table>
  `,
})
export class UserTable {
  readonly users = input<User[]>([]);
  protected readonly sort = signal<TableSort | null>({ key: 'name', dir: 'asc' });
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'logins', label: 'Logins', align: 'right', sortable: true },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { MBadge, MCellUser, MTable, type TableColumn } from '@meghjs/meghui-vue';

interface User { id: number; initials: string; name: string; email: string; role: string; logins: number }

defineProps<{ users: User[] }>();
const columns: TableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role' },
  { key: 'logins', label: 'Logins', align: 'right', sortable: true },
];
</script>

<template>
  <MTable :columns="columns" :rows="users" :row-key="(u: User) => u.id" :default-sort="{ key: 'name', dir: 'asc' }">
    <template #cell-name="{ row }">
      <MCellUser :avatar="row.initials" :name="row.name" :meta="row.email" />
    </template>
    <template #cell-role="{ row }">
      <MBadge variant="brand">{{ row.role }}</MBadge>
    </template>
  </MTable>
</template>
```

```xml tab=wpf
<DataGrid ItemsSource="{Binding Users}" AutoGenerateColumns="False">
  <DataGrid.Columns>
    <DataGridTextColumn Header="NAME" Binding="{Binding Name}" Width="*"/>
    <DataGridTextColumn Header="ROLE" Binding="{Binding Role}"/>
    <DataGridTextColumn Header="LOGINS" Binding="{Binding Logins}" ElementStyle="{StaticResource Megh.Cell.Num}"/>
  </DataGrid.Columns>
</DataGrid>
```

`.m-num` right-aligns a column with tabular numbers. In plain HTML `.m-sortable` with `is-asc` or `is-desc`
only draws the arrow: sort the rows yourself. React, Angular and Vue sort the rows for you.

## Striped, compact and selectable

:::preview
<div class="m-card">
  <div class="m-table-wrap">
    <table class="m-table m-table-compact m-table-striped">
      <thead><tr><th class="m-col-check"><input type="checkbox" aria-label="Select all"></th><th>Job</th><th>Queue</th><th>State</th><th class="m-num">Took</th></tr></thead>
      <tbody>
        <tr class="is-selected"><td class="m-col-check"><input type="checkbox" checked aria-label="Select SendReceipt#8812"></td><td class="m-mono">SendReceipt#8812</td><td>email</td><td><span class="m-badge m-badge-success">done</span></td><td class="m-num">212 ms</td></tr>
        <tr><td class="m-col-check"><input type="checkbox" aria-label="Select BuildReport#311"></td><td class="m-mono">BuildReport#311</td><td>reports</td><td><span class="m-badge m-badge-brand"><span class="m-dot"></span> running</span></td><td class="m-num">—</td></tr>
        <tr><td class="m-col-check"><input type="checkbox" aria-label="Select SyncStock#90"></td><td class="m-mono">SyncStock#90</td><td>default</td><td><span class="m-badge m-badge-danger">failed</span></td><td class="m-num">30.0 s</td></tr>
      </tbody>
    </table>
  </div>
</div>
:::

```html tab=html
<table class="m-table m-table-compact m-table-striped">
  <thead><tr><th class="m-col-check"><input type="checkbox" aria-label="Select all"></th><th>Job</th><th>State</th></tr></thead>
  <tbody>
    <tr class="is-selected">
      <td class="m-col-check"><input type="checkbox" checked aria-label="Select SendReceipt#8812"></td>
      <td class="m-mono">SendReceipt#8812</td>
      <td><span class="m-badge m-badge-success">done</span></td>
    </tr>
  </tbody>
</table>
```

```tsx tab=react
import { useState } from 'react';
import { MTable, type TableColumn } from '@meghjs/meghui-react';

interface Job { id: string; queue: string; state: string; took: string }

const columns: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State' },
  { key: 'took', label: 'Took', align: 'right' },
];

export function JobTable({ jobs }: { jobs: Job[] }) {
  const [selected, setSelected] = useState<Array<string | number>>([]);

  return (
    <MTable
      columns={columns}
      rows={jobs}
      rowKey={(j) => j.id}
      striped
      compact
      selectable
      selected={selected}
      onSelectedChange={setSelected}
    />
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MTable, type TableColumn } from '@meghjs/meghui-angular';

interface Job { id: string; queue: string; state: string; took: string }

@Component({
  selector: 'app-job-table',
  imports: [MTable],
  template: `<m-table [columns]="columns" [rows]="jobs()" striped compact selectable [(selected)]="selected" labelKey="id" />`,
})
export class JobTable {
  readonly jobs = input<Job[]>([]);
  protected readonly selected = signal<unknown[]>([]);
  protected readonly columns: TableColumn[] = [
    { key: 'id', label: 'Job', mono: true },
    { key: 'queue', label: 'Queue' },
    { key: 'state', label: 'State' },
    { key: 'took', label: 'Took', align: 'right' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MTable, type TableColumn } from '@meghjs/meghui-vue';

interface Job { id: string; queue: string; state: string; took: string }

defineProps<{ jobs: Job[] }>();
const selected = ref<Array<string | number>>([]);
const columns: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State' },
  { key: 'took', label: 'Took', align: 'right' },
];
</script>

<template>
  <MTable
    v-model:selected="selected"
    :columns="columns"
    :rows="jobs"
    :row-key="(j: Job) => j.id"
    striped
    compact
    selectable
  />
</template>
```

```xml tab=wpf
<DataGrid Style="{StaticResource Megh.DataGrid.Striped}" ItemsSource="{Binding Jobs}"/>
```

## Bulk actions

:::preview
<div class="m-card">
  <div class="m-bulk-bar" id="doc-table-bulk" hidden role="region" aria-label="Bulk actions">
    <strong data-bulk-count>0</strong> selected
    <span class="m-spacer"></span>
    <button class="m-btn m-btn-sm"><svg class="m-icon"><use href="#i-refresh"/></svg> Retry</button>
    <button class="m-btn m-btn-sm m-btn-danger-light"><svg class="m-icon"><use href="#i-trash"/></svg> Delete</button>
    <button class="m-btn m-btn-ghost m-btn-sm" data-bulk-clear>Clear</button>
  </div>
  <div class="m-table-wrap">
    <table class="m-table" data-bulk="doc-table-bulk">
      <thead><tr><th class="m-col-check"><input type="checkbox" aria-label="Select all jobs"></th><th>Job</th><th>Queue</th><th class="m-num">Attempts</th></tr></thead>
      <tbody>
        <tr><td class="m-col-check"><input type="checkbox" aria-label="Select SendReceipt#8813"></td><td class="m-mono">SendReceipt#8813</td><td>email</td><td class="m-num">2</td></tr>
        <tr><td class="m-col-check"><input type="checkbox" aria-label="Select SyncCatalog#77"></td><td class="m-mono">SyncCatalog#77</td><td>default</td><td class="m-num">5</td></tr>
        <tr><td class="m-col-check"><input type="checkbox" aria-label="Select ResizeImage#4410"></td><td class="m-mono">ResizeImage#4410</td><td>thumbnails</td><td class="m-num">1</td></tr>
      </tbody>
    </table>
  </div>
</div>
:::

```html tab=html
<div class="m-bulk-bar" id="jobs-bulk" hidden role="region" aria-label="Bulk actions">
  <strong data-bulk-count>0</strong> selected
  <span class="m-spacer"></span>
  <button class="m-btn m-btn-sm">Retry</button>
  <button class="m-btn m-btn-ghost m-btn-sm" data-bulk-clear>Clear</button>
</div>
<table class="m-table" data-bulk="jobs-bulk">
  <thead><tr><th class="m-col-check"><input type="checkbox" aria-label="Select all jobs"></th><th>Job</th></tr></thead>
  <tbody>
    <tr><td class="m-col-check"><input type="checkbox" aria-label="Select SendReceipt#8813"></td><td class="m-mono">SendReceipt#8813</td></tr>
  </tbody>
</table>
```

```tsx tab=react
import { useState } from 'react';
import { MBulkBar, MButton, MTable, type TableColumn } from '@meghjs/meghui-react';

interface Job { id: string; queue: string; attempts: number }

const columns: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'attempts', label: 'Attempts', align: 'right' },
];

interface FailedJobsProps {
  jobs: Job[];
  onRetry: (ids: Array<string | number>) => void;
  onDelete: (ids: Array<string | number>) => void;
}

export function FailedJobs({ jobs, onRetry, onDelete }: FailedJobsProps) {
  const [selected, setSelected] = useState<Array<string | number>>([]);

  return (
    <>
      <MBulkBar count={selected.length} onClear={() => setSelected([])}>
        <MButton size="sm" icon="refresh" onClick={() => onRetry(selected)}>Retry</MButton>
        <MButton size="sm" variant="danger-light" icon="trash" onClick={() => onDelete(selected)}>Delete</MButton>
      </MBulkBar>
      <MTable columns={columns} rows={jobs} rowKey={(j) => j.id} selectable selected={selected} onSelectedChange={setSelected} />
    </>
  );
}
```

```ts tab=angular
import { Component, input, output, signal } from '@angular/core';
import { MBulkBar, MButton, MIcon, MTable, type TableColumn } from '@meghjs/meghui-angular';

interface Job { id: string; queue: string; attempts: number }

@Component({
  selector: 'app-failed-jobs',
  imports: [MBulkBar, MButton, MIcon, MTable],
  template: `
    <m-bulk-bar [count]="selected().length" (clear)="selected.set([])">
      <button mButton size="sm" (click)="retry.emit(selected())"><m-icon name="refresh" /> Retry</button>
      <button mButton size="sm" variant="danger-light" (click)="remove.emit(selected())"><m-icon name="trash" /> Delete</button>
    </m-bulk-bar>
    <m-table [columns]="columns" [rows]="jobs()" selectable [(selected)]="selected" labelKey="id" />
  `,
})
export class FailedJobs {
  readonly jobs = input<Job[]>([]);
  readonly retry = output<unknown[]>();
  readonly remove = output<unknown[]>();
  protected readonly selected = signal<unknown[]>([]);
  protected readonly columns: TableColumn[] = [
    { key: 'id', label: 'Job', mono: true },
    { key: 'queue', label: 'Queue' },
    { key: 'attempts', label: 'Attempts', align: 'right' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MBulkBar, MButton, MTable, type TableColumn } from '@meghjs/meghui-vue';

interface Job { id: string; queue: string; attempts: number }

defineProps<{ jobs: Job[] }>();
const emit = defineEmits<{ retry: [ids: Array<string | number>]; delete: [ids: Array<string | number>] }>();
const selected = ref<Array<string | number>>([]);
const columns: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'attempts', label: 'Attempts', align: 'right' },
];
</script>

<template>
  <MBulkBar :count="selected.length" @clear="selected = []">
    <MButton size="sm" icon="refresh" @click="emit('retry', selected)">Retry</MButton>
    <MButton size="sm" variant="danger-light" icon="trash" @click="emit('delete', selected)">Delete</MButton>
  </MBulkBar>
  <MTable v-model:selected="selected" :columns="columns" :rows="jobs" :row-key="(j: Job) => j.id" selectable />
</template>
```

```xml tab=wpf
<megh:MeghDataTable ItemsSource="{Binding Jobs}" IsSelectable="True" BulkAction="OnBulk">
  <megh:MeghDataTable.BulkActions>
    <megh:TableAction Id="retry" Label="Retry" Icon="refresh"/>
    <megh:TableAction Id="delete" Label="Delete" Icon="trash" IsDanger="True"/>
  </megh:MeghDataTable.BulkActions>
  <DataGridTextColumn Header="JOB" Binding="{Binding Name}" Width="*"/>
</megh:MeghDataTable>
```

`table[data-bulk="bar-id"]`: the header checkbox selects every row, and the bar shows while any row is
ticked, with the count in `[data-bulk-count]`. `[data-bulk-clear]` unticks them all.

## Empty, failed and loading

:::preview
<div class="m-card">
  <div class="m-table-wrap">
    <table class="m-table">
      <thead><tr><th>Job</th><th>Queue</th><th>State</th><th class="m-num">Took</th></tr></thead>
      <tbody><tr><td class="m-table-state" colspan="4">
        <span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-alert"/></svg></span>
        <strong>Couldn't load jobs</strong>
        The queue service didn't answer in time. Your data is safe.
        <div class="m-row"><button class="m-btn m-btn-primary m-btn-sm"><svg class="m-icon"><use href="#i-refresh"/></svg> Try again</button></div>
      </td></tr></tbody>
    </table>
  </div>
</div>
:::

```html tab=html
<tbody><tr><td class="m-table-state" colspan="4">
  <span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-alert"/></svg></span>
  <strong>Couldn't load jobs</strong>
  The queue service didn't answer in time.
  <div class="m-row"><button class="m-btn m-btn-primary m-btn-sm">Try again</button></div>
</td></tr></tbody>

<!-- first load: placeholder rows while the tbody is empty -->
<table class="m-table" data-skeleton="5"><thead><tr><th>Job</th><th>State</th></tr></thead><tbody></tbody></table>
<!-- reload with rows on screen -->
<script>
  meghTable.refresh(table, true, 'Updating…');
  loadJobs().then(() => meghTable.done(table));
</script>
```

```tsx tab=react
import { MButton, MTable, MTableState, type TableColumn } from '@meghjs/meghui-react';

interface Job { id: string; queue: string; state: string; took: string }

const columns: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State', skeleton: 'pill' },
  { key: 'took', label: 'Took', align: 'right' },
];

interface JobListProps {
  jobs: Job[];
  firstLoad: boolean;
  reloading: boolean;
  failed: boolean;
  savingId?: string;
  onReload: () => void;
}

export function JobList({ jobs, firstLoad, reloading, failed, savingId, onReload }: JobListProps) {
  return (
    <MTable
      columns={columns}
      rows={jobs}
      rowKey={(j) => j.id}
      loading={firstLoad ? 'skeleton' : reloading ? 'refresh' : false}
      rowState={savingId ? { [savingId]: 'loading' } : undefined}
      empty={failed
        ? <MTableState danger icon="alert" title="Couldn't load jobs" actions={<MButton variant="primary" size="sm" onClick={onReload}>Try again</MButton>}>The queue service didn't answer in time.</MTableState>
        : <MTableState title="No jobs yet">Dispatch one to see it here.</MTableState>}
    />
  );
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MTable, type TableColumn } from '@meghjs/meghui-angular';

interface Job { id: string; queue: string; state: string; took: string }

@Component({
  selector: 'app-job-list',
  imports: [MTable],
  template: `
    <m-table
      [columns]="columns"
      [rows]="jobs()"
      [loading]="loading()"
      [error]="error()"
      errorTitle="Couldn't load jobs"
      (retry)="reload.emit()"
      emptyIcon="search"
      emptyTitle="No jobs yet"
      emptyText="Dispatch one to see it here." />
  `,
})
export class JobList {
  readonly jobs = input<Job[]>([]);
  readonly loading = input<'skeleton' | 'refresh' | false>(false);
  readonly error = input<string | null>(null);
  readonly reload = output<void>();
  protected readonly columns: TableColumn[] = [
    { key: 'id', label: 'Job', mono: true },
    { key: 'queue', label: 'Queue' },
    { key: 'state', label: 'State', skeleton: 'pill' },
    { key: 'took', label: 'Took', align: 'right' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MButton, MTable, MTableState, type RowState, type TableColumn } from '@meghjs/meghui-vue';

interface Job { id: string; queue: string; state: string; took: string }

const props = defineProps<{
  jobs: Job[];
  firstLoad: boolean;
  reloading: boolean;
  failed: boolean;
  savingId?: string;
}>();
const emit = defineEmits<{ reload: [] }>();

const columns: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State', skeleton: 'pill' },
  { key: 'took', label: 'Took', align: 'right' },
];
const loading = computed(() => (props.firstLoad ? 'skeleton' : props.reloading ? 'refresh' : false));
const rowState = computed<Record<string, RowState>>(() => (props.savingId ? { [props.savingId]: 'loading' } : {}));
</script>

<template>
  <MTable :columns="columns" :rows="jobs" :row-key="(j: Job) => j.id" :loading="loading" :row-state="rowState">
    <template #empty>
      <MTableState v-if="failed" danger icon="alert" title="Couldn't load jobs">
        The queue service didn't answer in time.
        <template #actions>
          <MButton variant="primary" size="sm" @click="emit('reload')">Try again</MButton>
        </template>
      </MTableState>
      <MTableState v-else title="No jobs yet">Dispatch one to see it here.</MTableState>
    </template>
  </MTable>
</template>
```

```xml tab=wpf
<megh:MeghDataTable ItemsSource="{Binding Jobs}" EmptyTitle="No jobs yet" EmptyText="Dispatch one to see it here."/>
```

`th[data-skeleton="pill"|"avatar"]` shapes a column's placeholders. `meghTable.row(tr, true)` marks one row
as saving, and `meghTable.row(tr, false, 'ok' | 'error')` ends it with a green or red flash. `tr.is-new`
slides a new row in.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-table-wrap`, `table.m-table` + `m-table-striped`, `m-table-compact`; `m-num`, `m-mono`, `m-sortable` + `is-asc` / `is-desc`, `m-col-check`, `tr.is-selected`, `tr.is-new`, `m-cell-user`, `td.m-table-state`; `table[data-bulk]`, `.m-bulk-bar`, `[data-bulk-count]`, `[data-bulk-clear]`; `table[data-skeleton]`, `meghTable.skeleton / refresh / row / done` |
| React | `MTable`: `columns` (`key`, `label`, `align`, `render`, `className`, `cellClassName`, `sortable`, `skeleton`), `rows`, `rowKey`, `striped`, `compact`, `selectable`, `selected`, `defaultSelected`, `onSelectedChange`, `sort`, `defaultSort`, `onSortChange`, `sortRows`, `loading`, `skeletonRows`, `refreshLabel`, `rowState`, `empty`, `onRowClick`, `caption`, `wrap`; `MTableState`, `MBulkBar` (`count`, `onClear`, `noun`), `MCellUser`, `MTableMore` |
| Angular | `<m-table>`: `columns` (`key`, `label`, `align`, `mono`, `sortable`, `skeleton`, `srOnly`, `class`), `rows`, `rowKey`, `striped`, `compact`, `selectable`, `[(selected)]`, `labelKey`, `[(sort)]`, `sortLocal`, `(sorted)`, `loading`, `skeletonRows`, `rowState`, `rowClass`, `error`, `(retry)`, `emptyTitle`, `emptyText`, `emptyIcon`; `ng-template[mCell]`, `ng-template[mTableState]`; `<m-bulk-bar>` (`count`, `(clear)`), `<m-cell-user>`, `[mTableMore]`, `[mTableFoot]` |
| Vue | `MTable`: `columns` (`key`, `label`, `align`, `render`, `className`, `cellClassName`, `sortable`, `skeleton`), `rows`, `row-key`, `striped`, `compact`, `selectable`, `v-model:selected`, `default-selected`, `v-model:sort`, `default-sort`, `sort-rows`, `loading`, `skeleton-rows`, `refresh-label`, `row-state`, `row-class-name`, `row-props`, `empty`, `caption`, `wrap`, `@row-click`; slots `cell-<key>` (`{ row }`), `empty`, `caption`, `after`; `MTableState` (`icon`, `danger`, `title`, slot `actions`), `MBulkBar` (`count`, `noun`, `@clear`), `MCellUser` (`avatar`, `avatar-tone`, `name`, `meta`), `MTableMore` (`@more`) |
| WPF | `DataGrid` (styled by default), `Megh.DataGrid.Striped`, `Megh.Cell.Num`, `Megh.Cell.Strong`; `MeghDataTable`: `IsSelectable`, `BulkActions`, `BulkAction`, `IsDense`, `EmptyTitle`, `EmptyText` |
