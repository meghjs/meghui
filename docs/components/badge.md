---
title: Badge
icon: tag
group: Feedback
order: 3
---

# Badge

A badge is a short label on a row or a title: a role, a job state, an HTTP status. Add a pulsing dot
for live states, or use the round count badge for unread numbers.

## Variants

:::preview
<span class="m-badge">Default</span>
<span class="m-badge m-badge-brand">Admin</span>
<span class="m-badge m-badge-solid">v0.8.0</span>
<span class="m-badge m-badge-success">Paid</span>
<span class="m-badge m-badge-warning">Pending</span>
<span class="m-badge m-badge-danger">Overdue</span>
<span class="m-badge m-badge-accent">New</span>
<span class="m-badge m-badge-danger m-badge-solid">−20%</span>
:::

```html tab=html
<span class="m-badge">Default</span>
<span class="m-badge m-badge-brand">Admin</span>
<span class="m-badge m-badge-solid">v0.8.0</span>
<span class="m-badge m-badge-success">Paid</span>
<span class="m-badge m-badge-warning">Pending</span>
<span class="m-badge m-badge-danger">Overdue</span>
<span class="m-badge m-badge-accent">New</span>
<span class="m-badge m-badge-danger m-badge-solid">−20%</span>
```

```tsx tab=react
import { MBadge } from '@meghjs/meghui-react';

<MBadge>Default</MBadge>
<MBadge variant="brand">Admin</MBadge>
<MBadge variant="solid">v0.8.0</MBadge>
<MBadge variant="success">Paid</MBadge>
<MBadge variant="warning">Pending</MBadge>
<MBadge variant="danger">Overdue</MBadge>
<MBadge variant="accent">New</MBadge>
<MBadge variant="danger" solid>−20%</MBadge>
```

```html tab=angular
<m-badge>Default</m-badge>
<m-badge variant="brand">Admin</m-badge>
<m-badge solid>v0.8.0</m-badge>
<m-badge variant="success">Paid</m-badge>
<m-badge variant="warning">Pending</m-badge>
<m-badge variant="danger">Overdue</m-badge>
<m-badge variant="accent">New</m-badge>
<m-badge variant="danger" solid>−20%</m-badge>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Badge}" Content="DEFAULT"/>
<ContentControl Style="{StaticResource Megh.Badge.Brand}" Content="ADMIN"/>
<ContentControl Style="{StaticResource Megh.Badge.Solid}" Content="V0.8.0"/>
<ContentControl Style="{StaticResource Megh.Badge.Success}" Content="PAID"/>
<ContentControl Style="{StaticResource Megh.Badge.Warning}" Content="PENDING"/>
<ContentControl Style="{StaticResource Megh.Badge.Danger}" Content="OVERDUE"/>
<ContentControl Style="{StaticResource Megh.Badge.Accent}" Content="NEW"/>
```

WPF has no `text-transform`, so write badge text in capitals there.

## Status dot

:::preview
<span class="m-badge m-badge-success"><span class="m-dot"></span> Running</span>
<span class="m-badge m-badge-warning"><span class="m-dot"></span> Queued</span>
<span class="m-badge m-badge-danger"><span class="m-dot"></span> Failed</span>
:::

```html tab=html
<span class="m-badge m-badge-success"><span class="m-dot"></span> Running</span>
<span class="m-badge m-badge-warning"><span class="m-dot"></span> Queued</span>
<span class="m-badge m-badge-danger"><span class="m-dot"></span> Failed</span>
```

```tsx tab=react
import { MBadge, MDot } from '@meghjs/meghui-react';

<MBadge variant="success" dot>Running</MBadge>
<MBadge variant="warning" dot>Queued</MBadge>
<MBadge variant="danger" dot>Failed</MBadge>
<MDot />
```

```html tab=angular
<m-badge variant="success"><span mDot></span> Running</m-badge>
<m-badge variant="warning"><span mDot></span> Queued</m-badge>
<m-badge variant="danger"><span mDot></span> Failed</m-badge>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Badge.Success}">
  <StackPanel Orientation="Horizontal">
    <Ellipse Style="{StaticResource Megh.Dot}" Margin="0,0,5,0"/>
    <TextBlock Text="RUNNING"/>
  </StackPanel>
</ContentControl>
```

The dot takes the colour of the text around it, so it also works on its own next to a label.

## Counts

:::preview
<span class="m-badge m-badge-count m-badge-accent">9</span>
<span class="m-badge m-badge-count m-badge-solid">24</span>
<span class="m-badge m-badge-count">3</span>
:::

```html tab=html
<span class="m-badge m-badge-count m-badge-accent">9</span>
<span class="m-badge m-badge-count m-badge-solid">24</span>
<span class="m-badge m-badge-count">3</span>
```

```tsx tab=react
<MBadge count variant="accent">9</MBadge>
<MBadge count variant="solid">24</MBadge>
<MBadge count>3</MBadge>
```

```html tab=angular
<m-badge count variant="accent">9</m-badge>
<m-badge count solid>24</m-badge>
<m-badge count>3</m-badge>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Badge.Count}" Content="9"/>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-badge` + `m-badge-brand` / `-success` / `-warning` / `-danger` / `-accent` / `-solid`, `m-badge-count`; `m-dot` |
| React | `MBadge`: `variant` (`brand`, `success`, `warning`, `danger`, `accent`, `solid`), `solid`, `count`, `dot`, plus every `<span>` prop; `MDot` |
| Angular | `m-badge` / `[mBadge]`: `variant` (`brand`, `success`, `warning`, `danger`, `accent`), `solid`, `count`; `[mDot]` |
| WPF | `ContentControl` + `Megh.Badge` / `.Brand` / `.Accent` / `.Success` / `.Warning` / `.Danger` / `.Solid` / `.Count`, `megh:Ui.Icon`; `Ellipse Style="{StaticResource Megh.Dot}"` |
