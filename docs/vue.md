---
title: Vue
icon: code
badge: Soon
---

# Vue

> **Coming next.** A `@meghjs/meghui-vue` package (Vue 3, `<script setup>`, typed components)
> is planned, with the same component set as [React](react.html) and [Angular](angular.html).
> This page will become its guide.

Until then, Vue apps use the kit directly: the stylesheet, plus the behaviour script.

## Use the kit in Vue today

```sh
npm install @meghjs/meghui
```

```ts
// main.ts
import '@meghjs/meghui/styles.css';
import '@meghjs/meghui';          // optional: dropdowns, dialogs, tabs, toasts, theme toggle
```

Add the fonts and the pre-paint theme script to `index.html` (see
[Getting started](getting-started.html)), then write the kit's classes in your templates:

```vue
<template>
  <div class="m-card">
    <div class="m-card-header"><h3>Workers</h3></div>
    <div class="m-card-body">
      <div class="m-field">
        <label class="m-label" for="name">Name</label>
        <input class="m-input" id="name" v-model="name" :class="{ 'is-danger': error }">
        <p v-if="error" class="m-help is-danger">{{ error }}</p>
      </div>
    </div>
    <div class="m-card-footer">
      <button class="m-btn m-btn-primary" :class="{ 'is-loading': saving }" @click="save">Save</button>
    </div>
  </div>
</template>
```

The script's listeners are delegated from `document`, so they keep working as Vue adds and removes
elements.

## Things to watch

- **Icons:** put the sprite from `@meghjs/meghui/megh-icons.svg` in your root layout once
  (`v-html`, or an SVG loader), then `<svg class="m-icon"><use href="#i-users"/></svg>`.
- **Searchable select:** wrap it so the script never moves a node Vue owns, and refresh it after
  the options change:

  ```vue
  <div class="m-ms"><select ref="sel" data-select v-model="region">…</select></div>
  ```

  ```ts
  watch(regions, () => nextTick(() => meghSelect(sel.value).refresh()));
  ```

- **Widgets** (charts, data table, pickers, calendar, uploads): give the widget an element Vue
  renders empty, create it in `onMounted`, and destroy it in `onBeforeUnmount`:

  ```ts
  const el = ref<HTMLElement>();
  let chart: { update(c: object): void; destroy(): void } | undefined;
  onMounted(async () => {
    await import('@meghjs/meghui/megh-ui-charts.js');
    chart = (window as any).meghChart(el.value, config.value);
  });
  watch(config, (c) => chart?.update(c), { deep: true });
  onBeforeUnmount(() => chart?.destroy());
  ```

- **Modals:** open native dialogs with `data-open="id"`, or call `dialogRef.value.showModal()`.
- **Toasts:** `meghToast('Saved', { type: 'success' })` from anywhere.

The [HTML & CSS guide](html.html) documents every attribute and widget option.
