---
title: Banner
icon: flag
group: Feedback
order: 2
---

# Banner

A banner is a full-width strip above the page for a state that covers the whole app: viewing as
another user, planned maintenance, an unpaid invoice. Keep it to one line with one action.

## Notice strip

:::preview
<div class="m-stack">
  <div class="m-banner"><svg class="m-icon"><use href="#i-eye"/></svg> <span>You're viewing the app as <strong>Humasha Iqra</strong>.</span> <a href="#">Stop</a></div>
  <div class="m-banner is-warning"><svg class="m-icon"><use href="#i-clock"/></svg> <span>Maintenance tonight, 23:00 to 23:30 UTC.</span></div>
  <div class="m-banner is-danger"><svg class="m-icon"><use href="#i-credit-card"/></svg> <span>Invoice #2031 is 14 days overdue.</span> <a href="#">Pay now</a></div>
</div>
:::

```html tab=html
<div class="m-banner" role="status">
  <svg class="m-icon"><use href="#i-eye"/></svg>
  <span>You're viewing the app as <strong>Humasha Iqra</strong>.</span>
  <a href="/impersonate/stop">Stop</a>
</div>
<div class="m-banner is-warning" role="status">
  <svg class="m-icon"><use href="#i-clock"/></svg> <span>Maintenance tonight, 23:00 to 23:30 UTC.</span>
</div>
<div class="m-banner is-danger" role="status">
  <svg class="m-icon"><use href="#i-credit-card"/></svg> <span>Invoice #2031 is 14 days overdue.</span>
  <a href="/billing">Pay now</a>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MBanner } from '@meghjs/meghui-react';

export function AccountBanners({ viewingAs, overdueInvoice }: { viewingAs?: string; overdueInvoice?: number }) {
  const [maintenanceSeen, setMaintenanceSeen] = useState(false);

  return (
    <>
      {viewingAs && (
        <MBanner icon="eye">
          <span>You're viewing the app as <strong>{viewingAs}</strong>.</span> <a href="/impersonate/stop">Stop</a>
        </MBanner>
      )}
      {!maintenanceSeen && (
        <MBanner icon="clock" tone="warning" dismissible onDismiss={() => setMaintenanceSeen(true)}>
          Maintenance tonight, 23:00 to 23:30 UTC.
        </MBanner>
      )}
      {overdueInvoice != null && (
        <MBanner icon="credit-card" tone="danger">
          <span>Invoice #{overdueInvoice} is 14 days overdue.</span> <a href="/billing">Pay now</a>
        </MBanner>
      )}
    </>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MBanner } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-account-banners',
  imports: [MBanner],
  template: `
    @if (viewingAs(); as name) {
      <m-banner icon="eye">
        You're viewing the app as <strong>{{ name }}</strong>.
        <a href="/impersonate/stop">Stop</a>
      </m-banner>
    }
    @if (!maintenanceSeen()) {
      <m-banner icon="clock" tone="warning" dismissible (dismiss)="maintenanceSeen.set(true)">Maintenance tonight, 23:00 to 23:30 UTC.</m-banner>
    }
    @if (overdueInvoice() != null) {
      <m-banner icon="credit-card" tone="danger">Invoice #{{ overdueInvoice() }} is 14 days overdue. <a href="/billing">Pay now</a></m-banner>
    }
  `,
})
export class AccountBanners {
  readonly viewingAs = input<string>();
  readonly overdueInvoice = input<number>();
  protected readonly maintenanceSeen = signal(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MBanner } from '@meghjs/meghui-vue';

defineProps<{ viewingAs?: string; overdueInvoice?: number }>();

const maintenanceSeen = ref(false);
</script>

<template>
  <MBanner v-if="viewingAs" icon="eye">
    <span>You're viewing the app as <strong>{{ viewingAs }}</strong>.</span> <a href="/impersonate/stop">Stop</a>
  </MBanner>
  <MBanner v-if="!maintenanceSeen" icon="clock" tone="warning" dismissible @dismiss="maintenanceSeen = true">
    Maintenance tonight, 23:00 to 23:30 UTC.
  </MBanner>
  <MBanner v-if="overdueInvoice != null" icon="credit-card" tone="danger">
    <span>Invoice #{{ overdueInvoice }} is 14 days overdue.</span> <a href="/billing">Pay now</a>
  </MBanner>
</template>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Banner}" megh:Ui.Icon="eye">
  <TextBlock>You're viewing the app as <Bold>Humasha Iqra</Bold>. <Hyperlink Command="{Binding StopImpersonating}">Stop</Hyperlink></TextBlock>
</ContentControl>
```

The banner has square corners so it can sit flush under the header. To place it inside the page
instead, round it with `style="border-radius:var(--radius-btn)"`, or `rounded` in React, Angular and Vue.
A `dismissible` banner hides itself when its × is pressed; keep the dismissed state yourself, as above,
if it should stay gone.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-banner` + `is-warning` / `is-danger`; a `data-dismiss` button inside removes it |
| React | `icon`, `tone` (`warning` / `danger`), `rounded`, `dismissible`, `onDismiss`, plus every `<div>` prop; renders `role="status"` |
| Angular | `icon`, `tone` (`warning` / `danger`), `rounded`, `dismissible`, `(dismiss)`; links and buttons are projected after the text |
| Vue | `icon`, `tone` (`warning` / `danger`), `rounded`, `dismissible`, `@dismiss`; default slot; renders `role="status"` |
| WPF | `ContentControl Style="{StaticResource Megh.Banner}"`, `megh:Ui.Icon` |
