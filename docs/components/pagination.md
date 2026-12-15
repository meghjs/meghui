---
title: Pagination
icon: more
group: Navigation
order: 4
---

# Pagination

Page links under a long list or table. Use it when people need to jump to a page; for a feed, a
"Load more" button is often enough.

## Pages

:::preview
<nav class="m-pagination" aria-label="Pagination"><a href="#" class="is-disabled" aria-label="Previous page">‹</a><a href="#" class="is-current" aria-current="page">1</a><a href="#">2</a><a href="#">3</a><span class="m-ellipsis">…</span><a href="#">428</a><a href="#" aria-label="Next page">›</a></nav>
:::

```html tab=html
<nav class="m-pagination" aria-label="Pagination">
  <a href="#" class="is-disabled" aria-label="Previous page">‹</a>
  <a href="?page=1" class="is-current" aria-current="page">1</a>
  <a href="?page=2">2</a>
  <a href="?page=3">3</a>
  <span class="m-ellipsis">…</span>
  <a href="?page=428">428</a>
  <a href="?page=2" aria-label="Next page">›</a>
</nav>
```

```tsx tab=react
import { useState } from 'react';
import { MPagination } from '@meghjs/meghui-react';

export function InvoicePager() {
  const [page, setPage] = useState(1);

  return (
    <>
      <MPagination page={page} pages={428} onChange={setPage} />
      <MPagination page={page} pages={428} siblings={2} onChange={setPage} />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MPagination } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-pager',
  imports: [MPagination],
  template: `
    <m-pagination [(page)]="page" [pages]="428" />
    <!-- real links, for server-rendered paging -->
    <m-pagination [page]="page()" [pages]="428" [hrefFor]="pageHref" />
  `,
})
export class InvoicePager {
  protected readonly page = signal(1);
  protected readonly pageHref = (p: number): string => `/invoices?page=${p}`;
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MPagination } from '@meghjs/meghui-vue';

const page = ref(1);
</script>

<template>
  <MPagination v-model:page="page" :pages="428" />
  <MPagination v-model:page="page" :pages="428" :siblings="2" />
</template>
```

## In a table footer

:::preview
<div class="m-card">
  <div class="m-card-footer">
    <span class="m-muted m-text-sm">Showing 1–3 of 1,284 invoices</span><span class="m-spacer"></span>
    <nav class="m-pagination" aria-label="Pagination"><a href="#" class="is-disabled" aria-label="Previous page">‹</a><a href="#" class="is-current" aria-current="page">1</a><a href="#">2</a><a href="#">3</a><span class="m-ellipsis">…</span><a href="#">428</a><a href="#" aria-label="Next page">›</a></nav>
  </div>
</div>
:::

```html tab=html
<div class="m-card-footer">
  <span class="m-muted m-text-sm">Showing 1–3 of 1,284 invoices</span><span class="m-spacer"></span>
  <nav class="m-pagination" aria-label="Pagination">
    <a href="#" class="is-disabled" aria-label="Previous page">‹</a>
    <a href="?page=1" class="is-current" aria-current="page">1</a>
    <a href="?page=2">2</a>
    <span class="m-ellipsis">…</span>
    <a href="?page=428">428</a>
    <a href="?page=2" aria-label="Next page">›</a>
  </nav>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MPagination } from '@meghjs/meghui-react';

export function InvoiceFooter({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  const pages = Math.ceil(total / 3);

  return (
    <div className="m-card-footer">
      <span className="m-muted m-text-sm">Showing {page * 3 - 2}–{Math.min(page * 3, total)} of {total} invoices</span>
      <span className="m-spacer" />
      <MPagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
```

```ts tab=angular
import { Component, computed, input, signal } from '@angular/core';
import { MPagination } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-footer',
  imports: [MPagination],
  template: `
    <div class="m-card-footer">
      <span class="m-muted m-text-sm">Showing {{ page() * 3 - 2 }}–{{ last() }} of {{ total() }} invoices</span>
      <span class="m-spacer"></span>
      <m-pagination [(page)]="page" [pages]="pages()" />
    </div>
  `,
})
export class InvoiceFooter {
  readonly total = input.required<number>();
  protected readonly page = signal(1);
  protected readonly pages = computed(() => Math.ceil(this.total() / 3));
  protected readonly last = computed(() => Math.min(this.page() * 3, this.total()));
}
```

```vue tab=vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { MPagination } from '@meghjs/meghui-vue';

const props = defineProps<{ total: number }>();
const page = ref(1);
const pages = computed(() => Math.ceil(props.total / 3));
</script>

<template>
  <div class="m-card-footer">
    <span class="m-muted m-text-sm">Showing {{ page * 3 - 2 }}–{{ Math.min(page * 3, total) }} of {{ total }} invoices</span>
    <span class="m-spacer"></span>
    <MPagination v-model:page="page" :pages="pages" />
  </div>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-pagination` of `a` links, `.is-current`, `.is-disabled`, `span.m-ellipsis` |
| React | `MPagination`: `page`, `pages`, `onChange`, `siblings` (1), plus `<nav>` props |
| Angular | `<m-pagination>`: `[(page)]`, `pages`, `hrefFor` (page → URL) |
| Vue | `MPagination`: `v-model:page`, `pages`, `siblings` (1); `@change` |
