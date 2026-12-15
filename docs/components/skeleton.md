---
title: Skeleton
icon: align-left
group: Feedback
order: 5
---

# Skeleton

A skeleton holds the shape of content while it loads, so the page doesn't jump when the data
arrives. Match the layout you are waiting for: a circle for an avatar, a title bar, a few text lines.

## Loading a card

:::preview
<div class="m-card m-card-body" style="max-width:420px">
  <div class="m-row m-row-nowrap" style="gap:.75rem;margin-bottom:1rem"><span class="m-skeleton m-skeleton-circle"></span><div class="m-w-full"><span class="m-skeleton m-skeleton-text" style="width:40%"></span><span class="m-skeleton m-skeleton-text" style="width:25%"></span></div></div>
  <span class="m-skeleton m-skeleton-title"></span>
  <span class="m-skeleton m-skeleton-text"></span>
  <span class="m-skeleton m-skeleton-text"></span>
  <span class="m-skeleton m-skeleton-text" style="width:70%"></span>
</div>
:::

```html tab=html
<div class="m-card m-card-body" aria-busy="true">
  <div class="m-row m-row-nowrap">
    <span class="m-skeleton m-skeleton-circle"></span>
    <div class="m-w-full">
      <span class="m-skeleton m-skeleton-text" style="width:40%"></span>
      <span class="m-skeleton m-skeleton-text" style="width:25%"></span>
    </div>
  </div>
  <span class="m-skeleton m-skeleton-title"></span>
  <span class="m-skeleton m-skeleton-text"></span>
  <span class="m-skeleton m-skeleton-text" style="width:70%"></span>
</div>
```

```tsx tab=react
import { MCard, MSkeleton } from '@meghjs/meghui-react';

export function PostSkeleton() {
  return (
    <MCard body aria-busy="true">
      <div className="m-row m-row-nowrap">
        <MSkeleton variant="circle" />
        <div className="m-w-full">
          <MSkeleton width="40%" />
          <MSkeleton width="25%" />
        </div>
      </div>
      <MSkeleton variant="title" />
      <MSkeleton />
      <MSkeleton width="70%" />
    </MCard>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MCard, MSkeleton } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-post-skeleton',
  imports: [MCard, MSkeleton],
  template: `
    <m-card body aria-busy="true">
      <div class="m-row m-row-nowrap">
        <m-skeleton variant="circle" />
        <div class="m-w-full">
          <m-skeleton variant="text" width="40%" />
          <m-skeleton variant="text" width="25%" />
        </div>
      </div>
      <m-skeleton variant="title" />
      <m-skeleton variant="text" />
      <m-skeleton variant="text" width="70%" />
    </m-card>
  `,
})
export class PostSkeleton {}
```

```vue tab=vue
<script setup lang="ts">
import { MCard, MSkeleton } from '@meghjs/meghui-vue';
</script>

<template>
  <MCard body aria-busy="true">
    <div class="m-row m-row-nowrap">
      <MSkeleton variant="circle" />
      <div class="m-w-full">
        <MSkeleton width="40%" />
        <MSkeleton width="25%" />
      </div>
    </div>
    <MSkeleton variant="title" />
    <MSkeleton />
    <MSkeleton width="70%" />
  </MCard>
</template>
```

A bare `m-skeleton` with a height makes a block, for a chart or an image:
`<span class="m-skeleton" style="height:120px"></span>`. Skeletons are hidden from screen readers;
put `aria-busy="true"` on the container while it loads.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-skeleton` + `m-skeleton-text` / `-title` / `-circle`; size with `style="width:…"` |
| React | `variant` (`text` default, `title`, `circle`), `width`, plus every `<span>` prop |
| Angular | `variant` (`text`, `title`, `circle`), `width` |
| Vue | `variant` (`text` default, `title`, `circle`), `width` |
