---
title: Uploader
icon: upload
group: Widgets
order: 4
---

# Uploader

The uploader takes files by drag and drop, browse or paste, and lists them with progress, retry
and remove. Use it for attachments, avatars and document uploads. It needs `megh-ui-files.js`.

## Upload to a URL

Wrap a `.m-dropzone` label (with its file input) in a `data-uploader` element. With `data-url`
each file is posted as it's added; `data-accept`, `data-max-size` and `data-max-files` reject
the wrong files with a message, and a `[data-uploader-hint]` span spells the limits out.

:::preview
<div class="m-uploader">
  <label class="m-dropzone">
    <svg class="m-icon"><use href="#i-upload"/></svg>
    <strong>Drop invoices here, paste, or browse</strong>
    <span class="m-text-sm">IMAGE, PDF · up to 5.0 MB · 5 files max</span>
    <input type="file" multiple>
  </label>
  <ul class="m-file-list">
    <li class="m-file-item is-done">
      <span class="m-file-thumb is-pdf"><svg class="m-icon"><use href="#i-file"/></svg></span>
      <div class="m-file-body"><span class="m-file-name">invoice-1043.pdf</span><span class="m-file-meta">215 KB · uploaded</span><div class="m-progress" hidden><span></span></div></div>
      <span class="m-file-state"><svg class="m-icon"><use href="#i-check"/></svg></span>
      <button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Remove invoice-1043.pdf"><svg class="m-icon"><use href="#i-x"/></svg></button>
    </li>
    <li class="m-file-item is-error">
      <span class="m-file-thumb is-sheet"><svg class="m-icon"><use href="#i-file"/></svg></span>
      <div class="m-file-body"><span class="m-file-name">payroll-export.xlsx</span><span class="m-file-meta">This file type isn't allowed</span><div class="m-progress" hidden><span></span></div></div>
      <span class="m-file-state"><svg class="m-icon"><use href="#i-alert-circle"/></svg></span>
      <button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Remove payroll-export.xlsx"><svg class="m-icon"><use href="#i-x"/></svg></button>
    </li>
  </ul>
</div>
:::

```html tab=html
<script src="megh-ui-files.js" defer></script>

<div class="m-uploader" data-uploader data-url="/api/invoices/upload" data-accept="image/*,.pdf"
     data-max-size="5MB" data-max-files="5" data-multiple>
  <label class="m-dropzone">
    <svg class="m-icon"><use href="#i-upload"/></svg>
    <strong>Drop invoices here, paste, or browse</strong>
    <span class="m-text-sm" data-uploader-hint></span>
    <input type="file" name="files">
  </label>
</div>
```

```tsx tab=react
import { MUploader } from '@meghjs/meghui-react';

<MUploader
  url="/api/invoices/upload"
  accept="image/*,.pdf"
  maxSize="5MB"
  maxFiles={5}
  multiple
  title="Drop invoices here, paste, or browse"
  onUploaded={({ file, result }) => console.log(file, result)}
  onError={({ file, error }) => console.warn(file, error)}
/>
```

```html tab=angular
<m-uploader
  [options]="{ url: '/api/invoices/upload', accept: 'image/*,.pdf', maxSize: '5MB', maxFiles: 5, multiple: true }"
  title="Drop invoices here, paste, or browse"
  (uploaded)="onUploaded($event)"
  (uploadError)="onError($event)" />
```

```vue tab=vue
<script setup lang="ts">
import { ref, onMounted } from 'vue';

const el = ref<HTMLElement>();
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-files.js');
  (window as any).meghUploader(el.value, { url: '/api/invoices/upload', accept: 'image/*,.pdf', maxSize: '5MB', maxFiles: 5, multiple: true });
});
</script>

<template>
  <div ref="el" class="m-uploader" @megh:file-uploaded="onUploaded($event.detail)">
    <label class="m-dropzone">
      <svg class="m-icon"><use href="#i-upload" /></svg>
      <strong>Drop invoices here, paste, or browse</strong>
      <span class="m-text-sm" data-uploader-hint></span>
      <input type="file" name="files">
    </label>
  </div>
</template>
```

The file goes in the `file` form field (change it with `data-field` / `field`); `headers` adds
request headers. Uploads start as files are added; set `data-auto="false"` / `auto: false` and
call `start()` yourself.

## Your own upload function

Pass `upload(file, { onProgress, signal })` instead of a URL to send files your way (a signed
URL, an SDK). Call `onProgress` with 0–1, resolve with the result, and stop when `signal`
aborts (the user removed the file).

```html tab=html
<div class="m-uploader" id="avatars">
  <label class="m-dropzone"><svg class="m-icon"><use href="#i-image"/></svg><strong>Drop a photo</strong><span class="m-text-sm" data-uploader-hint></span><input type="file"></label>
</div>
<script>
  const up = meghUploader(document.getElementById('avatars'), {
    accept: 'image/*', maxSize: '2MB', maxFiles: 1,
    upload: async (file, { onProgress, signal }) => {
      const { url } = await fetch('/api/avatars/sign', { method: 'POST', signal }).then((r) => r.json());
      await fetch(url, { method: 'PUT', body: file, signal });
      onProgress(1);
      return { url };
    },
  });
  document.getElementById('avatars').addEventListener('megh:upload-done', (e) => saveProfile(e.detail.files));
</script>
```

```tsx tab=react
<MUploader
  accept="image/*"
  maxSize="2MB"
  maxFiles={1}
  icon="image"
  title="Drop a photo"
  upload={async (file, { onProgress, signal }) => {
    const { url } = await fetch('/api/avatars/sign', { method: 'POST', signal }).then((r) => r.json());
    await fetch(url, { method: 'PUT', body: file, signal });
    onProgress(1);
    return { url };
  }}
  onDone={({ files }) => saveProfile(files)}
/>
```

```html tab=angular
<m-uploader icon="image" title="Drop a photo"
  [options]="{ accept: 'image/*', maxSize: '2MB', maxFiles: 1, upload: uploadAvatar }"
  (done)="saveProfile($event.files)" />
```

```vue tab=vue
<script setup lang="ts">
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-files.js');
  (window as any).meghUploader(el.value, { accept: 'image/*', maxSize: '2MB', maxFiles: 1, upload: uploadAvatar });
});
</script>
```

## Attachments in a form

Without a URL or `upload`, the files stay in the `<input>` and go with the form on submit. Give
the input a `name`. `is-compact` makes a one-line drop zone.

:::preview
<div class="m-uploader">
  <label class="m-dropzone is-compact"><svg class="m-icon"><use href="#i-paperclip"/></svg><span><strong>Attach files</strong> <span class="m-text-sm">up to 2.0 MB · 3 files max</span></span><input type="file" multiple></label>
</div>
:::

```html tab=html
<form method="post" action="/tickets" enctype="multipart/form-data">
  <div data-uploader data-max-files="3" data-max-size="2MB" data-multiple>
    <label class="m-dropzone is-compact">
      <svg class="m-icon"><use href="#i-paperclip"/></svg>
      <span><strong>Attach files</strong> <span class="m-text-sm" data-uploader-hint></span></span>
      <input type="file" name="attachments">
    </label>
  </div>
</form>
```

```tsx tab=react
<form method="post" action="/tickets" encType="multipart/form-data">
  <MUploader name="attachments" compact icon="paperclip" title="Attach files" maxFiles={3} maxSize="2MB" multiple />
</form>
```

```html tab=angular
<form method="post" action="/tickets" enctype="multipart/form-data">
  <m-uploader name="attachments" compact icon="paperclip" title="Attach files"
    [options]="{ maxFiles: 3, maxSize: '2MB', multiple: true }" />
</form>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-uploader[data-uploader]` with `data-url`, `data-accept`, `data-max-size`, `data-max-files`, `data-multiple`, `data-auto`, `data-field`, `data-paste`; `.m-dropzone` (+ `is-compact`), `[data-uploader-hint]`. `meghUploader(el, options)`: `url` or `upload`, `accept`, `maxSize`, `maxFiles`, `multiple`, `auto`, `field`, `headers`, `paste`. Events `megh:file-added`, `-uploaded`, `-error`, `-removed`, `megh:upload-done`. API `files`, `add()`, `start()`, `clear()` |
| React | `MUploader`: the options above as props, plus `title`, `hint`, `name`, `compact`, `icon`, `className`, `onFileAdded`, `onUploaded`, `onError`, `onRemoved`, `onDone`; ref is the uploader instance |
| Angular | `m-uploader`: `options`, `title`, `hint`, `name`, `compact`, `icon`; outputs `fileAdded`, `uploaded`, `uploadError`, `removed`, `done`; `instance()` signal |
