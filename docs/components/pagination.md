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
import { MPagination } from '@meghjs/meghui-react';

<MPagination page={page} pages={428} onChange={setPage} />
<MPagination page={page} pages={428} siblings={2} onChange={setPage} />
```

```html tab=angular
<m-pagination [(page)]="page" [pages]="428" />
<!-- real links, for server-rendered paging -->
<m-pagination [page]="page" [pages]="428" [hrefFor]="pageHref" />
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
  <nav class="m-pagination" aria-label="Pagination">…</nav>
</div>
```

```tsx tab=react
<div className="m-card-footer">
  <span className="m-muted m-text-sm">Showing 1–3 of 1,284 invoices</span><span className="m-spacer" />
  <MPagination page={page} pages={428} onChange={setPage} />
</div>
```

```html tab=angular
<div class="m-card-footer">
  <span class="m-muted m-text-sm">Showing 1–3 of 1,284 invoices</span><span class="m-spacer"></span>
  <m-pagination [(page)]="page" [pages]="428" />
</div>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-pagination` of `a` links, `.is-current`, `.is-disabled`, `span.m-ellipsis` |
| React | `MPagination`: `page`, `pages`, `onChange`, `siblings` (1), plus `<nav>` props |
| Angular | `<m-pagination>`: `[(page)]`, `pages`, `hrefFor` (page → URL) |
