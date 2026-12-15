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
import { MBanner } from '@meghjs/meghui-react';

<MBanner icon="eye">
  <span>You're viewing the app as <strong>Humasha Iqra</strong>.</span> <a href="/impersonate/stop">Stop</a>
</MBanner>
<MBanner icon="clock" className="is-warning">Maintenance tonight, 23:00 to 23:30 UTC.</MBanner>
<MBanner icon="credit-card" className="is-danger">
  <span>Invoice #2031 is 14 days overdue.</span> <a href="/billing">Pay now</a>
</MBanner>
```

```html tab=angular
<m-banner icon="eye">
  You're viewing the app as <strong>Humasha Iqra</strong>.
  <a href="/impersonate/stop">Stop</a>
</m-banner>
<m-banner icon="clock" tone="warning" dismissible (dismiss)="hideMaintenance()">Maintenance tonight, 23:00 to 23:30 UTC.</m-banner>
<m-banner icon="credit-card" tone="danger">Invoice #2031 is 14 days overdue. <a href="/billing">Pay now</a></m-banner>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Banner}" megh:Ui.Icon="eye">
  <TextBlock>You're viewing the app as <Bold>Humasha Iqra</Bold>. <Hyperlink Command="{Binding StopImpersonating}">Stop</Hyperlink></TextBlock>
</ContentControl>
```

The banner has square corners so it can sit flush under the header. To place it inside the page
instead, round it with `style="border-radius:var(--radius-btn)"` (`rounded` in Angular).

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-banner` + `is-warning` / `is-danger`; a `data-dismiss` button inside removes it |
| React | `icon`, plus every `<div>` prop (`className="is-warning"` for a tone) |
| Angular | `icon`, `tone` (`warning` / `danger`), `rounded`, `dismissible`, `(dismiss)`; links and buttons are projected after the text |
| WPF | `ContentControl Style="{StaticResource Megh.Banner}"`, `megh:Ui.Icon` |
