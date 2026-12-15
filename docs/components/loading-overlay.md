---
title: Loading overlay
icon: loader
group: Feedback
order: 9
---

# Loading overlay

A loading overlay covers a card while it reloads, with a spinner and a line about what is
happening. The old numbers stay visible underneath, dimmed and blurred. Use a skeleton instead for
the first load, when there is nothing to show yet.

## Over a card

:::preview
<div class="m-card" style="position:relative;max-width:360px">
  <div class="m-card-body"><strong>Revenue this month</strong><div class="m-hero-figure" style="font-size:1.9rem">$48.2K</div><span class="m-muted m-text-sm">Up 12% on last month</span></div>
  <div class="m-loading-overlay" role="status"><span class="m-spinner-comet m-spinner-lg"></span><span>Refreshing</span><span class="m-muted">Fetching the latest numbers</span></div>
</div>
:::

```html tab=html
<div class="m-card" style="position:relative">
  <div class="m-card-body">…</div>
  <div class="m-loading-overlay" role="status" hidden>
    <span class="m-spinner-comet m-spinner-lg"></span>
    <span>Refreshing</span>
    <span class="m-muted">Fetching the latest numbers</span>
  </div>
</div>
<!-- show it with overlay.hidden = false, hide it again when the data is in -->
```

```tsx tab=react
import { MCard, MCardBody, MLoadingOverlay } from '@meghjs/meghui-react';

export function RevenueCard({ revenue, refreshing }: { revenue: string; refreshing: boolean }) {
  return (
    <MCard style={{ position: 'relative' }}>
      <MCardBody>
        <strong>Revenue this month</strong>
        <div className="m-hero-figure">{revenue}</div>
      </MCardBody>
      {refreshing && <MLoadingOverlay title="Refreshing" description="Fetching the latest numbers" />}
    </MCard>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MCard, MCardBody, MLoadingOverlay } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-revenue-card',
  imports: [MCard, MCardBody, MLoadingOverlay],
  template: `
    <m-card style="position:relative">
      <m-card-body>
        <strong>Revenue this month</strong>
        <div class="m-hero-figure">{{ revenue() }}</div>
      </m-card-body>
      <m-loading-overlay [show]="refreshing()" title="Refreshing" text="Fetching the latest numbers" />
    </m-card>
  `,
})
export class RevenueCard {
  readonly revenue = input.required<string>();
  readonly refreshing = input(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { MCard, MCardBody, MLoadingOverlay } from '@meghjs/meghui-vue';

defineProps<{ revenue: string; refreshing: boolean }>();
</script>

<template>
  <MCard style="position: relative">
    <MCardBody>
      <strong>Revenue this month</strong>
      <div class="m-hero-figure">{{ revenue }}</div>
    </MCardBody>
    <MLoadingOverlay v-if="refreshing" title="Refreshing" description="Fetching the latest numbers" />
  </MCard>
</template>
```

The overlay fills the nearest positioned parent, so give the card `position: relative`. The default
spinner is the comet; pass another with `spinner` (a node in React, a name such as `ring`, `dual` or
`orbit` in Angular, the `#spinner` slot in Vue).

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-loading-overlay` with `role="status"`, a spinner and text spans; `hidden` hides it |
| React | `title`, `description`, `spinner` (node), plus every `<div>` prop |
| Angular | `show`, `title` (default "Loading"), `text`, `spinner` (`ring`, `comet`, `dual`, `pulse`, `orbit`, `radar`) |
| Vue | `title`, `description`; slots `#spinner`, `#title`, `#description` |
