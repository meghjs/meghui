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
flags bad values on the review step, and can skip the rows with problems.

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
import { MImporter } from '@meghjs/meghui-react';

<MImporter
  entity="users"
  fields={[
    { key: 'name', label: 'Name', required: true, aliases: ['full name'] },
    { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail'] },
    { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
    { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date'] },
  ]}
  onImport={async (rows, { onProgress, signal }) => {
    const res = await fetch('/api/users/import', { method: 'POST', body: JSON.stringify(rows), signal });
    onProgress(1);
    return res.json();
  }}
  onDone={({ rows }) => toast(`Imported ${rows.length} users`)}
/>
```

```html tab=angular
<m-importer [options]="{ entity: 'users', fields, onImport: importUsers }" (done)="imported($event.rows)" />
<!-- in the class: importUsers = (rows, { onProgress, signal }) => this.api.importUsers(rows, signal) -->
```

```vue tab=vue
<script setup lang="ts">
import { ref, onMounted } from 'vue';

const el = ref<HTMLElement>();
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-files.js');
  (window as any).meghImport(el.value, { entity: 'users', fields, onImport: importUsers });
});
</script>

<template>
  <div ref="el" @megh:import-done="imported($event.detail.rows)"></div>
</template>
```

## Template, limits and restarting

The first step offers a template CSV built from your fields; `templateName` names it and
`templateRow` adds an example row. `maxRows` (50,000) caps the file, `previewRows` (8) sets how
many rows the review shows, and `entity` names the rows in the buttons ("Import 12 users"). The
instance has `reset()` and `loadText(text, name)`, to start over or import text you already have.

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
import { MImporter, MButton, type ImporterInstance } from '@meghjs/meghui-react';

const imp = useRef<ImporterInstance>(null);

<MImporter ref={imp} entity="users" fields={fields} onImport={importUsers}
  maxRows={5000} previewRows={10} templateName="users-template"
  templateRow={{ name: 'Lena Park', email: 'lena@example.com', role: 'Editor', joined: '2026-06-01' }} />
<MButton onClick={() => imp.current?.reset()}>Start over</MButton>
```

```html tab=angular
<m-importer #imp [options]="{ entity: 'users', fields, onImport: importUsers, maxRows: 5000, previewRows: 10, templateName: 'users-template', templateRow }" />
<button mButton (click)="imp.instance()?.reset()">Start over</button>
```

```vue tab=vue
<script setup lang="ts">
let imp: { reset(): void; loadText(text: string, name?: string): void } | undefined;
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-files.js');
  imp = (window as any).meghImport(el.value, { entity: 'users', fields, onImport: importUsers, maxRows: 5000, templateName: 'users-template' });
});
</script>

<template>
  <div ref="el"></div>
  <button class="m-btn" @click="imp?.reset()">Start over</button>
</template>
```

## CSV and download helpers

`parse` handles quotes, `""` escapes, CRLF and a BOM, and detects `,` `;` tab or `|`; it returns
`{ headers, rows, delimiter }`. `stringify` turns rows back into CSV. The download helper saves a
string, a Blob, or rows as CSV, TSV or JSON by the file's extension.

```html tab=html
<script>
  const { headers, rows, delimiter } = meghCsv.parse(text);
  const csv = meghCsv.stringify(invoices, ['number', 'customer', 'total']);
  meghDownload(invoices, 'invoices.csv');
  meghDownload(invoices, 'invoices.json');
</script>
```

```tsx tab=react
import { parseCsv, stringifyCsv, download } from '@meghjs/meghui-react';

const { headers, rows } = await parseCsv(text);
const csv = await stringifyCsv(invoices, ['number', 'customer', 'total']);
await download(invoices, 'invoices.csv');
```

```html tab=angular
<button mButton (click)="exportInvoices()">Export CSV</button>
<!--
  import { parseCsv, stringifyCsv, meghDownload } from '@meghjs/meghui-angular';
  const { headers, rows } = await parseCsv(text);
  exportInvoices() { return meghDownload(this.invoices, 'invoices.csv'); }
-->
```

```vue tab=vue
<script setup lang="ts">
async function exportInvoices() {
  await import('@meghjs/meghui/megh-ui-files.js');
  (window as any).meghDownload(invoices, 'invoices.csv');
}
</script>

<template>
  <button class="m-btn" @click="exportInvoices">Export CSV</button>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `meghImport(el, options)`: `fields` (`key`, `label`, `required`, `type`: `text` / `email` / `number` / `date` / `enum`, `options`, `aliases`), `onImport`, `entity`, `maxRows`, `templateName`, `templateRow`, `previewRows`. Event `megh:import-done` (`rows`, `result`, `skipped`). API `reset()`, `loadText()`, `step`. Helpers `meghCsv.parse(text, { delimiter, header })`, `meghCsv.stringify(rows, columns, delimiter)`, `meghDownload(data, filename, { type, columns })` |
| React | `MImporter`: the options above as props, plus `className`, `onDone`; ref has `reset`, `loadText`, `step`. `parseCsv()`, `stringifyCsv()`, `download()` |
| Angular | `m-importer`: `options` (required); output `done`; `instance()` signal. `parseCsv()`, `stringifyCsv()`, `meghDownload()` |
