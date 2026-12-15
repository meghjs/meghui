---
title: Importer
icon: file-text
group: Widgets
order: 5
---

# Importer

The importer is a four-step CSV import wizard: upload, match columns, review, import. Use it
when people bring their own spreadsheets of users, products or invoices. It ships in
`megh-ui-files.js`, with CSV parse and download helpers.

## Import wizard

List the `fields` you want and give `onImport`, which receives the checked rows and returns
`{ created, updated? }`. The wizard matches CSV headers to fields by key, label and `aliases`,
flags bad values on the review step, and can skip the rows with problems. When the import
finishes, `done` reports `{ rows, result, skipped }`: the rows imported, what `onImport`
resolved with, and how many invalid rows were skipped.

:::preview
<div class="m-importer">
  <div class="m-importer-head">
    <ol class="m-steps"><li class="is-active" aria-current="step">Upload</li><li>Match columns</li><li>Review</li><li>Import</li></ol>
  </div>
  <div class="m-importer-body">
    <div class="m-importer-drop">
      <label class="m-dropzone">
        <svg class="m-icon"><use href="#i-upload"/></svg>
        <strong>Drop a CSV file here or browse</strong>
        <span class="m-text-sm">CSV or TSV, first row is the header · up to 50,000 rows</span>
        <input type="file" accept=".csv,.tsv,.txt,text/csv">
      </label>
      <div class="m-row">
        <p class="m-text-sm m-muted m-m-0">Columns: <code>Name</code><span class="m-text-danger" title="required">*</span> <code>Email</code><span class="m-text-danger" title="required">*</span> <code>Role</code> <code>Joined</code></p>
        <span class="m-spacer"></span>
        <button class="m-btn m-btn-ghost m-btn-sm"><svg class="m-icon"><use href="#i-download"/></svg> Download a template</button>
      </div>
    </div>
  </div>
</div>
:::

```html tab=html
<script src="megh-ui-files.js" defer></script>

<div id="import-users"></div>
<script>
  const el = document.getElementById('import-users');
  const imp = meghImport(el, {
    entity: 'users',
    fields: [
      { key: 'name', label: 'Name', required: true, aliases: ['full name'] },
      { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail'] },
      { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
      { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date'] },
    ],
    onImport: async (rows, { onProgress, signal }) => {
      const res = await fetch('/api/users/import', { method: 'POST', body: JSON.stringify(rows), signal });
      onProgress(1);
      return res.json();   // { created, updated }
    },
  });
  el.addEventListener('megh:import-done', (e) => meghToast(`Imported ${e.detail.rows.length} users`, { type: 'success' }));
</script>
```

```tsx tab=react
import { useState } from 'react';
import { MImporter, type ImportField, type ImporterOptions } from '@meghjs/meghui-react';

const fields: ImportField[] = [
  { key: 'name', label: 'Name', required: true, aliases: ['full name'] },
  { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail'] },
  { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
  { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date'] },
];

const importUsers: ImporterOptions['onImport'] = async (rows, { onProgress, signal }) => {
  const res = await fetch('/api/users/import', { method: 'POST', body: JSON.stringify(rows), signal });
  onProgress(1);
  return (await res.json()) as { created: number; updated?: number };
};

export function UserImport() {
  const [imported, setImported] = useState<number | null>(null);
  return (
    <>
      <MImporter entity="users" fields={fields} onImport={importUsers} onDone={({ rows }) => setImported(rows.length)} />
      {imported != null && <p className="m-text-sm">Imported {imported} users.</p>}
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MImporter, type ImporterOptions } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-user-import',
  imports: [MImporter],
  template: `
    <m-importer [options]="options" (done)="imported.set($event.rows.length)" />
    @if (imported() != null) { <p class="m-text-sm">Imported {{ imported() }} users.</p> }
  `,
})
export class UserImport {
  protected readonly imported = signal<number | null>(null);
  protected readonly options: ImporterOptions = {
    entity: 'users',
    fields: [
      { key: 'name', label: 'Name', required: true, aliases: ['full name'] },
      { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail'] },
      { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
      { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date'] },
    ],
    onImport: async (rows, { onProgress, signal }) => {
      const res = await fetch('/api/users/import', { method: 'POST', body: JSON.stringify(rows), signal });
      onProgress(1);
      return (await res.json()) as { created: number; updated?: number };
    },
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MImporter, type ImportField, type ImporterOptions } from '@meghjs/meghui-vue';

const fields: ImportField[] = [
  { key: 'name', label: 'Name', required: true, aliases: ['full name'] },
  { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail'] },
  { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
  { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date'] },
];
const imported = ref<number | null>(null);

const importUsers: ImporterOptions['onImport'] = async (rows, { onProgress, signal }) => {
  const res = await fetch('/api/users/import', { method: 'POST', body: JSON.stringify(rows), signal });
  onProgress(1);
  return (await res.json()) as { created: number; updated?: number };
};
</script>

<template>
  <MImporter entity="users" :fields="fields" :on-import="importUsers" @done="({ rows }) => (imported = rows.length)" />
  <p v-if="imported != null" class="m-text-sm">Imported {{ imported }} users.</p>
</template>
```

## Template, limits and restarting

The first step offers a template CSV built from your fields; `templateName` names it and
`templateRow` adds an example row. `maxRows` (50,000) caps the file, `previewRows` (8) sets how
many rows the review shows, and `entity` names the rows in the buttons ("Import 12 users"). The
instance has `reset()` and `loadText(text, name)`, to start over or import text you already have:
the `ref` in React, `instance()` in Angular, and `instance()` on a template ref (or the `@ready`
argument) in Vue. In React and Vue a changed option (`fields`, `entity`, `maxRows` …) starts the
wizard again with it, though a new `onImport` function alone does not; in Angular a new `options`
object does.

```html tab=html
<script>
  const imp = meghImport(document.getElementById('import-users'), {
    entity: 'users', fields, onImport, maxRows: 5000, previewRows: 10,
    templateName: 'users-template',
    templateRow: { name: 'Lena Park', email: 'lena@example.com', role: 'Editor', joined: '2026-06-01' },
  });
  imp.reset();
  imp.loadText('Name,Email\nJon Sato,jon@example.com', 'pasted.csv');
</script>
```

```tsx tab=react
import { useRef } from 'react';
import { MImporter, MButton, type ImportField, type ImporterInstance, type ImporterOptions } from '@meghjs/meghui-react';

export function UserImportWizard({ fields, onImport, pasted }: {
  fields: ImportField[];
  onImport: ImporterOptions['onImport'];
  pasted: string;
}) {
  // ref: the importer instance (reset, loadText, step)
  const imp = useRef<ImporterInstance>(null);

  return (
    <>
      <MImporter ref={imp} entity="users" fields={fields} onImport={onImport}
        maxRows={5000} previewRows={10} templateName="users-template"
        templateRow={{ name: 'Lena Park', email: 'lena@example.com', role: 'Editor', joined: '2026-06-01' }} />
      <MButton onClick={() => imp.current?.reset()}>Start over</MButton>
      <MButton variant="ghost" onClick={() => imp.current?.loadText(pasted, 'pasted.csv')}>Use pasted text</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, computed, input, viewChild } from '@angular/core';
import { MButton, MImporter, type ImportField, type ImporterOptions } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-user-import-wizard',
  imports: [MImporter, MButton],
  template: `
    <m-importer [options]="options()" />
    <button mButton (click)="imp().instance()?.reset()">Start over</button>
    <button mButton variant="ghost" (click)="imp().instance()?.loadText(pasted(), 'pasted.csv')">Use pasted text</button>
  `,
})
export class UserImportWizard {
  readonly fields = input.required<ImportField[]>();
  readonly onImport = input.required<ImporterOptions['onImport']>();
  readonly pasted = input('');
  // instance() is the importer API, null until the script loads
  protected readonly imp = viewChild.required(MImporter);
  protected readonly options = computed<ImporterOptions>(() => ({
    entity: 'users', fields: this.fields(), onImport: this.onImport(),
    maxRows: 5000, previewRows: 10, templateName: 'users-template',
    templateRow: { name: 'Lena Park', email: 'lena@example.com', role: 'Editor', joined: '2026-06-01' },
  }));
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MImporter, type ImportField, type ImporterOptions } from '@meghjs/meghui-vue';

defineProps<{ fields: ImportField[]; onImport: ImporterOptions['onImport']; pasted: string }>();

// template ref: instance() returns the importer API (null until the script loads)
const imp = ref<InstanceType<typeof MImporter> | null>(null);
const templateRow = { name: 'Lena Park', email: 'lena@example.com', role: 'Editor', joined: '2026-06-01' };
</script>

<template>
  <MImporter ref="imp" entity="users" :fields="fields" :on-import="onImport"
    :max-rows="5000" :preview-rows="10" template-name="users-template" :template-row="templateRow" />
  <MButton @click="imp?.instance()?.reset()">Start over</MButton>
  <MButton variant="ghost" @click="imp?.instance()?.loadText(pasted, 'pasted.csv')">Use pasted text</MButton>
</template>
```

## CSV and download helpers

`parse` handles quotes, `""` escapes, CRLF and a BOM, and detects `,` `;` tab or `|`; it returns
`{ headers, rows, delimiter }`. `stringify` turns rows back into CSV. The download helper saves a
string, a Blob, or rows as CSV, TSV or JSON by the file's extension. In the frameworks these load
`megh-ui-files.js` on demand and return promises: `parseCsv()`, `stringifyCsv()` and `download()`
(`meghDownload()` in Angular).

```html tab=html
<script>
  const { headers, rows, delimiter } = meghCsv.parse(text);
  const csv = meghCsv.stringify(invoices, ['number', 'customer', 'total']);
  meghDownload(invoices, 'invoices.csv');
  meghDownload(invoices, 'invoices.json');
</script>
```

```tsx tab=react
import { MButton, download, parseCsv, stringifyCsv } from '@meghjs/meghui-react';

export interface Invoice { number: string; customer: string; total: number }

export function InvoiceExport({ invoices, onParsed }: {
  invoices: Invoice[];
  onParsed: (headers: string[], rows: string[][]) => void;
}) {
  async function onFile(file: File) {
    const { headers, rows } = await parseCsv(await file.text());
    onParsed(headers, rows);
  }
  async function copyCsv() {
    await navigator.clipboard.writeText(await stringifyCsv(invoices, ['number', 'customer', 'total']));
  }

  return (
    <>
      <input type="file" accept=".csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); }} />
      <MButton icon="download" onClick={() => download(invoices, 'invoices.csv')}>Export CSV</MButton>
      <MButton variant="ghost" onClick={copyCsv}>Copy as CSV</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MButton, meghDownload, parseCsv, stringifyCsv } from '@meghjs/meghui-angular';

export interface Invoice { number: string; customer: string; total: number }

@Component({
  selector: 'app-invoice-export',
  imports: [MButton],
  template: `
    <input type="file" accept=".csv" (change)="onFile($event)" />
    <button mButton (click)="exportCsv()">Export CSV</button>
    <button mButton variant="ghost" (click)="copyCsv()">Copy as CSV</button>
  `,
})
export class InvoiceExport {
  readonly invoices = input.required<Invoice[]>();
  readonly parsed = output<{ headers: string[]; rows: string[][] }>();

  async onFile(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) this.parsed.emit(await parseCsv(await file.text()));
  }
  exportCsv() {
    return meghDownload(this.invoices(), 'invoices.csv');
  }
  async copyCsv() {
    await navigator.clipboard.writeText(await stringifyCsv(this.invoices(), ['number', 'customer', 'total']));
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton, download, parseCsv, stringifyCsv } from '@meghjs/meghui-vue';

export interface Invoice { number: string; customer: string; total: number }

const props = defineProps<{ invoices: Invoice[] }>();
const emit = defineEmits<{ parsed: [headers: string[], rows: string[][]] }>();

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const { headers, rows } = await parseCsv(await file.text());
  emit('parsed', headers, rows);
}
async function copyCsv() {
  await navigator.clipboard.writeText(await stringifyCsv(props.invoices, ['number', 'customer', 'total']));
}
</script>

<template>
  <input type="file" accept=".csv" @change="onFile" />
  <MButton icon="download" @click="download(invoices, 'invoices.csv')">Export CSV</MButton>
  <MButton variant="ghost" @click="copyCsv">Copy as CSV</MButton>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `meghImport(el, options)`: `fields` (`key`, `label`, `required`, `type`: `text` / `email` / `number` / `date` / `enum`, `options`, `aliases`), `onImport`, `entity`, `maxRows`, `templateName`, `templateRow`, `previewRows`. Event `megh:import-done` (`rows`, `result`, `skipped`). API `reset()`, `loadText()`, `step`. Helpers `meghCsv.parse(text, { delimiter, header })`, `meghCsv.stringify(rows, columns, delimiter)`, `meghDownload(data, filename, { type, columns })` |
| React | `MImporter`: the options above as props (a changed option starts the wizard again), plus `className`, `onDone` (`{ rows, result, skipped }`); ref has `reset`, `loadText`, `step`. `parseCsv()`, `stringifyCsv()`, `download()` |
| Angular | `m-importer`: `options` (required; a new object starts the wizard again); output `done` (`{ rows, result, skipped }`); `instance()` signal. `parseCsv()`, `stringifyCsv()`, `meghDownload()` |
| Vue | `MImporter`: `fields` and `on-import` (required), `entity`, `max-rows`, `template-name`, `template-row`, `preview-rows` (a changed prop starts the wizard again); `@done` (`{ rows, result, skipped }`), `@ready` (the importer instance); template ref `instance()`. `parseCsv()`, `stringifyCsv()`, `download()` |
