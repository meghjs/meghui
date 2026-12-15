---
title: Dropzone
icon: upload
group: Forms
order: 11
---

# Dropzone

A dropzone is a large target around a file input: people click it to browse or drop a file on it.
It is still a real `<input type="file">`, so it posts with the form.

## Drop a file

:::preview
<div class="m-field">
  <span class="m-label">Import customers</span>
  <label class="m-dropzone">
    <svg class="m-icon"><use href="#i-upload"/></svg>
    <span><strong>Drop a CSV here</strong> or click to choose one</span>
    <span class="m-text-xs m-mono">.csv up to 10 MB</span>
    <input type="file" accept=".csv">
  </label>
</div>
:::

```html tab=html
<label class="m-dropzone">
  <svg class="m-icon"><use href="#i-upload"/></svg>
  <span><strong>Drop a CSV here</strong> or click to choose one</span>
  <span class="m-text-xs m-mono">.csv up to 10 MB</span>
  <input type="file" name="customers" accept=".csv">
</label>
```

```tsx tab=react
import { useState } from 'react';
import { MDropzone } from '@meghjs/meghui-react';

export function CustomerImport() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <>
      <MDropzone accept=".csv" name="customers" onFiles={(files) => setFile(files[0] ?? null)}>
        <span><strong>Drop a CSV here</strong> or click to choose one</span>
        <span className="m-text-xs m-mono">.csv up to 10 MB</span>
      </MDropzone>
      {file && <p className="m-help">{file.name}</p>}
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MDropzone } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-customer-import',
  imports: [MDropzone],
  template: `
    <m-dropzone accept=".csv" name="customers" title="Drop a CSV here" text="or click to choose one"
      hint=".csv up to 10 MB" (files)="file.set($event[0] ?? null)" />
    @if (file(); as f) { <p class="m-help">{{ f.name }}</p> }
  `,
})
export class CustomerImport {
  protected readonly file = signal<File | null>(null);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MDropzone } from '@meghjs/meghui-vue';

const file = ref<File | null>(null);

function onFiles(files: File[]) {
  file.value = files[0] ?? null;
}
</script>

<template>
  <MDropzone accept=".csv" name="customers" @files="onFiles">
    <span><strong>Drop a CSV here</strong> or click to choose one</span>
    <span class="m-text-xs m-mono">.csv up to 10 MB</span>
  </MDropzone>
  <p v-if="file" class="m-help">{{ file.name }}</p>
</template>
```

The React, Angular and Vue components add `is-dragover` while a file is over the zone and hand you
the picked or dropped files.

## Compact, several files

:::preview
<div class="m-field">
  <span class="m-label">Attachments</span>
  <label class="m-dropzone is-compact"><svg class="m-icon"><use href="#i-paperclip"/></svg><span><strong>Attach files</strong> <span class="m-text-sm">up to 3, 2 MB each</span></span><input type="file" multiple></label>
</div>
:::

```html tab=html
<label class="m-dropzone is-compact">
  <svg class="m-icon"><use href="#i-paperclip"/></svg>
  <span><strong>Attach files</strong> <span class="m-text-sm">up to 3, 2 MB each</span></span>
  <input type="file" name="attachments" multiple>
</label>
```

```tsx tab=react
import { useState } from 'react';
import { MDropzone } from '@meghjs/meghui-react';

export function Attachments() {
  const [attachments, setAttachments] = useState<File[]>([]);

  return (
    <>
      <MDropzone compact icon="paperclip" multiple name="attachments" onFiles={setAttachments}>
        <span><strong>Attach files</strong> <span className="m-text-sm">up to 3, 2 MB each</span></span>
      </MDropzone>
      <p className="m-help">{attachments.length} attached</p>
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MDropzone } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-attachments',
  imports: [MDropzone],
  template: `
    <m-dropzone icon="paperclip" multiple name="attachments" title="Attach files" text="up to 3, 2 MB each"
      (files)="attachments.set($event)" />
    <p class="m-help">{{ attachments().length }} attached</p>
  `,
})
export class Attachments {
  protected readonly attachments = signal<File[]>([]);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MDropzone } from '@meghjs/meghui-vue';

const attachments = ref<File[]>([]);
</script>

<template>
  <MDropzone compact icon="paperclip" multiple name="attachments" @files="attachments = $event">
    <span><strong>Attach files</strong> <span class="m-text-sm">up to 3, 2 MB each</span></span>
  </MDropzone>
  <p class="m-help">{{ attachments.length }} attached</p>
</template>
```

Angular has no compact input: its `m-dropzone` always renders the full-size zone.
For upload progress, retries and a file list, wrap the dropzone in the [uploader](uploader.html) (`[data-uploader]`).

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-dropzone` around an `m-icon`, text and `input[type=file]`; `is-compact`, `is-dragover` |
| React | `MDropzone`: `icon` (default `upload`), `compact`, `accept`, `multiple`, `name`, `onFiles`; children are the text |
| Angular | `m-dropzone`: `icon`, `title`, `text`, `hint`, `accept`, `multiple`, `name`, `(files)` |
| Vue | `MDropzone`: `icon` (default `upload`), `compact`, `accept`, `multiple`, `name`; `@files` (`File[]`); the default slot is the text |
