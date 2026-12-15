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
import { MDropzone } from '@meghjs/meghui-react';

<MDropzone accept=".csv" name="customers" onFiles={(files) => setFile(files[0])}>
  <span><strong>Drop a CSV here</strong> or click to choose one</span>
  <span className="m-text-xs m-mono">.csv up to 10 MB</span>
</MDropzone>
```

```html tab=angular
<m-dropzone accept=".csv" name="customers" title="Drop a CSV here" text="or click to choose one"
  hint=".csv up to 10 MB" (files)="file.set($event[0])" />
```

```vue tab=vue
<template>
  <label class="m-dropzone">
    <svg class="m-icon"><use href="#i-upload"/></svg>
    <span><strong>Drop a CSV here</strong> or click to choose one</span>
    <span class="m-text-xs m-mono">.csv up to 10 MB</span>
    <input type="file" name="customers" accept=".csv" @change="file = ($event.target as HTMLInputElement).files?.[0]">
  </label>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const file = ref<File>();
</script>
```

The React and Angular components add `is-dragover` while a file is over the zone and hand you the
picked or dropped files.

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
<MDropzone compact icon="paperclip" multiple name="attachments" onFiles={setAttachments}>
  <span><strong>Attach files</strong> <span className="m-text-sm">up to 3, 2 MB each</span></span>
</MDropzone>
```

```html tab=angular
<m-dropzone icon="paperclip" multiple name="attachments" title="Attach files" text="up to 3, 2 MB each"
  (files)="attachments.set($event)" />
```

For upload progress, retries and a file list, wrap the dropzone in the [uploader](uploader.html) (`[data-uploader]`).

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-dropzone` around an `m-icon`, text and `input[type=file]`; `is-compact`, `is-dragover` |
| React | `MDropzone`: `icon` (default `upload`), `compact`, `accept`, `multiple`, `name`, `onFiles`; children are the text |
| Angular | `m-dropzone`: `icon`, `title`, `text`, `hint`, `accept`, `multiple`, `name`, `(files)` |
