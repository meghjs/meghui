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

export function InvoiceUploader({ onUploaded }: { onUploaded: (file: File, result: unknown) => void }) {
  return (
    <MUploader
      url="/api/invoices/upload"
      accept="image/*,.pdf"
      maxSize="5MB"
      maxFiles={5}
      multiple
      headers={{ 'X-Requested-With': 'fetch' }}
      title="Drop invoices here, paste, or browse"
      onUploaded={({ file, result }) => onUploaded(file, result)}
      onError={({ file, error }) => console.warn(file.name, error)}
    />
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MUploader, type UploaderOptions } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-uploader',
  imports: [MUploader],
  template: `
    <m-uploader [options]="options" title="Drop invoices here, paste, or browse"
      (uploaded)="uploaded.emit({ file: $event.file, result: $event.result })"
      (uploadError)="onError($event.error)" />
  `,
})
export class InvoiceUploader {
  readonly uploaded = output<{ file: File; result: unknown }>();
  protected readonly options: UploaderOptions = {
    url: '/api/invoices/upload', accept: 'image/*,.pdf', maxSize: '5MB', maxFiles: 5, multiple: true,
    headers: { 'X-Requested-With': 'fetch' },
  };

  onError(error: string) {
    console.warn(error);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { MUploader } from '@meghjs/meghui-vue';

const emit = defineEmits<{ uploaded: [file: File, result: unknown] }>();
</script>

<template>
  <MUploader
    url="/api/invoices/upload"
    accept="image/*,.pdf"
    max-size="5MB"
    :max-files="5"
    multiple
    :headers="{ 'X-Requested-With': 'fetch' }"
    title="Drop invoices here, paste, or browse"
    @uploaded="({ file, result }) => emit('uploaded', file, result)"
    @error="({ file, error }) => console.warn(file.name, error)"
  />
</template>
```

The file goes in the `file` form field (change it with `data-field` / `field`); `headers` adds
request headers. Uploads start as files are added; set `data-auto="false"` / `auto: false` and
call `start()` yourself.

## Your own upload function

Pass `upload(file, { onProgress, signal })` instead of a URL to send files your way (a signed
URL, an SDK). Call `onProgress` with 0–1, resolve with the result, and stop when `signal`
aborts (the user removed the file). Below, `auto: false` holds the files until the instance's
`start()` runs; the instance is the `ref` in React, `instance()` in Angular, and `instance()` on
a template ref in Vue (or the `@ready` argument).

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
import { useRef } from 'react';
import { MUploader, MButton, type UploaderInstance, type UploaderOptions } from '@meghjs/meghui-react';

const uploadAvatar: UploaderOptions['upload'] = async (file, { onProgress, signal }) => {
  const { url } = (await fetch('/api/avatars/sign', { method: 'POST', signal }).then((r) => r.json())) as { url: string };
  await fetch(url, { method: 'PUT', body: file, signal });
  onProgress(1);
  return { url };
};

export function AvatarUploader({ onSaved }: { onSaved: (files: unknown[]) => void }) {
  // ref: the uploader instance (files, add, start, clear)
  const uploader = useRef<UploaderInstance>(null);

  return (
    <>
      <MUploader ref={uploader} accept="image/*" maxSize="2MB" maxFiles={1} auto={false}
        icon="image" title="Drop a photo" upload={uploadAvatar} onDone={({ files }) => onSaved(files)} />
      <MButton variant="primary" onClick={() => uploader.current?.start()}>Save photo</MButton>
      <MButton variant="ghost" onClick={() => uploader.current?.clear()}>Clear</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, output, viewChild } from '@angular/core';
import { MButton, MUploader, type UploaderOptions } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-avatar-uploader',
  imports: [MUploader, MButton],
  template: `
    <m-uploader icon="image" title="Drop a photo" [options]="options" (done)="saved.emit($event.files)" />
    <button mButton variant="primary" (click)="uploader().instance()?.start()">Save photo</button>
    <button mButton variant="ghost" (click)="uploader().instance()?.clear()">Clear</button>
  `,
})
export class AvatarUploader {
  readonly saved = output<unknown[]>();
  // instance() is the uploader API, null until the script loads
  protected readonly uploader = viewChild.required(MUploader);
  protected readonly options: UploaderOptions = {
    accept: 'image/*', maxSize: '2MB', maxFiles: 1, auto: false,
    upload: async (file, { onProgress, signal }) => {
      const { url } = (await fetch('/api/avatars/sign', { method: 'POST', signal }).then((r) => r.json())) as { url: string };
      await fetch(url, { method: 'PUT', body: file, signal });
      onProgress(1);
      return { url };
    },
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MUploader, type UploaderOptions } from '@meghjs/meghui-vue';

const emit = defineEmits<{ saved: [files: unknown[]] }>();
// template ref: instance() returns the uploader API (null until the script loads)
const uploader = ref<InstanceType<typeof MUploader> | null>(null);

const uploadAvatar: UploaderOptions['upload'] = async (file, { onProgress, signal }) => {
  const { url } = (await fetch('/api/avatars/sign', { method: 'POST', signal }).then((r) => r.json())) as { url: string };
  await fetch(url, { method: 'PUT', body: file, signal });
  onProgress(1);
  return { url };
};
</script>

<template>
  <MUploader ref="uploader" accept="image/*" max-size="2MB" :max-files="1" :auto="false" icon="image" title="Drop a photo"
    :upload="uploadAvatar" @done="({ files }) => emit('saved', files)" />
  <MButton variant="primary" @click="uploader?.instance()?.start()">Save photo</MButton>
  <MButton variant="ghost" @click="uploader?.instance()?.clear()">Clear</MButton>
</template>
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
import { MUploader, MButton } from '@meghjs/meghui-react';

export function TicketForm() {
  return (
    <form method="post" action="/tickets" encType="multipart/form-data">
      <MUploader name="attachments" compact icon="paperclip" title="Attach files" maxFiles={3} maxSize="2MB" multiple />
      <MButton variant="primary" type="submit">Send</MButton>
    </form>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MButton, MUploader, type UploaderOptions } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-ticket-form',
  imports: [MUploader, MButton],
  template: `
    <form method="post" action="/tickets" enctype="multipart/form-data">
      <m-uploader name="attachments" compact icon="paperclip" title="Attach files" [options]="options" />
      <button mButton variant="primary" type="submit">Send</button>
    </form>
  `,
})
export class TicketForm {
  protected readonly options: UploaderOptions = { maxFiles: 3, maxSize: '2MB', multiple: true };
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton, MUploader } from '@meghjs/meghui-vue';
</script>

<template>
  <form method="post" action="/tickets" enctype="multipart/form-data">
    <MUploader name="attachments" compact icon="paperclip" title="Attach files" :max-files="3" max-size="2MB" multiple />
    <MButton variant="primary" type="submit">Send</MButton>
  </form>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-uploader[data-uploader]` with `data-url`, `data-accept`, `data-max-size`, `data-max-files`, `data-multiple`, `data-auto`, `data-field`, `data-paste`; `.m-dropzone` (+ `is-compact`), `[data-uploader-hint]`. `meghUploader(el, options)`: `url` or `upload`, `accept`, `maxSize`, `maxFiles`, `multiple`, `auto`, `field`, `headers`, `paste`. Events `megh:file-added`, `-uploaded`, `-error`, `-removed`, `megh:upload-done`. API `files`, `add()`, `start()`, `clear()` |
| React | `MUploader`: the options above as props, plus `title`, `hint`, `name`, `compact`, `icon`, `className`, `onFileAdded`, `onUploaded`, `onError`, `onRemoved`, `onDone` (each detail's `file` is a `File`); ref is the uploader instance; changing an option or the look rebuilds it (and drops added files) |
| Angular | `m-uploader`: `options`, `title`, `hint`, `name`, `compact`, `icon`; outputs `fileAdded`, `uploaded`, `uploadError`, `removed`, `done`; `instance()` signal; changing `options` or the look rebuilds it (and drops added files) |
| Vue | `MUploader`: the options above as props (`url`, `upload`, `accept`, `max-size`, `max-files`, `multiple`, `auto`, `field`, `headers`, `paste`), plus `title`, `hint`, `name`, `compact`, `icon`; `@file-added`, `@uploaded`, `@error`, `@removed`, `@done` (each detail's `file` is a `File`), `@ready` (the uploader instance); template ref `instance()`; changing a prop rebuilds it (and drops added files) |
