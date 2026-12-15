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

export function BadgeVariants() {
  return (
    <>
      <MBadge>Default</MBadge>
      <MBadge variant="brand">Admin</MBadge>
      <MBadge variant="solid">v0.8.0</MBadge>
      <MBadge variant="success">Paid</MBadge>
      <MBadge variant="warning">Pending</MBadge>
      <MBadge variant="danger">Overdue</MBadge>
      <MBadge variant="accent">New</MBadge>
      <MBadge variant="danger" solid>−20%</MBadge>
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MBadge } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-badge-variants',
  imports: [MBadge],
  template: `
    <m-badge>Default</m-badge>
    <m-badge variant="brand">Admin</m-badge>
    <m-badge solid>v0.8.0</m-badge>
    <m-badge variant="success">Paid</m-badge>
    <m-badge variant="warning">Pending</m-badge>
    <m-badge variant="danger">Overdue</m-badge>
    <m-badge variant="accent">New</m-badge>
    <m-badge variant="danger" solid>−20%</m-badge>
  `,
})
export class BadgeVariants {}
```

```vue tab=vue
<script setup lang="ts">
import { MBadge } from '@meghjs/meghui-vue';
</script>

<template>
  <MBadge>Default</MBadge>
  <MBadge variant="brand">Admin</MBadge>
  <MBadge variant="solid">v0.8.0</MBadge>
  <MBadge variant="success">Paid</MBadge>
  <MBadge variant="warning">Pending</MBadge>
  <MBadge variant="danger">Overdue</MBadge>
  <MBadge variant="accent">New</MBadge>
  <MBadge variant="danger" solid>−20%</MBadge>
</template>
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
import { MBadge } from '@meghjs/meghui-react';

type JobState = 'running' | 'queued' | 'failed';
const TONE = { running: 'success', queued: 'warning', failed: 'danger' } as const;

export function JobStateBadge({ state }: { state: JobState }) {
  return <MBadge variant={TONE[state]} dot>{state}</MBadge>;
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MBadge, MDot } from '@meghjs/meghui-angular';

type JobState = 'running' | 'queued' | 'failed';
const TONE = { running: 'success', queued: 'warning', failed: 'danger' } as const;

@Component({
  selector: 'app-job-state-badge',
  imports: [MBadge, MDot],
  template: `<m-badge [variant]="tone()"><span mDot></span> {{ state() }}</m-badge>`,
})
export class JobStateBadge {
  readonly state = input.required<JobState>();
  protected readonly tone = computed(() => TONE[this.state()]);
}
```

```vue tab=vue
<script setup lang="ts">
import { MBadge } from '@meghjs/meghui-vue';

type JobState = 'running' | 'queued' | 'failed';
const TONE = { running: 'success', queued: 'warning', failed: 'danger' } as const;

defineProps<{ state: JobState }>();
</script>

<template>
  <MBadge :variant="TONE[state]" dot>{{ state }}</MBadge>
</template>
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
import { MBadge } from '@meghjs/meghui-react';

export function InboxCount({ unread }: { unread: number }) {
  if (unread === 0) return null;
  return <MBadge count variant="accent" aria-label={`${unread} unread`}>{unread > 99 ? '99+' : unread}</MBadge>;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MBadge } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-inbox-count',
  imports: [MBadge],
  template: `
    @if (unread() > 0) {
      <m-badge count variant="accent" [attr.aria-label]="unread() + ' unread'">{{ unread() > 99 ? '99+' : unread() }}</m-badge>
    }
  `,
})
export class InboxCount {
  readonly unread = input.required<number>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MBadge } from '@meghjs/meghui-vue';

defineProps<{ unread: number }>();
</script>

<template>
  <MBadge v-if="unread > 0" count variant="accent" :aria-label="`${unread} unread`">{{ unread > 99 ? '99+' : unread }}</MBadge>
</template>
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
| Vue | `MBadge`: `variant` (`brand`, `success`, `warning`, `danger`, `accent`, `solid`), `solid`, `count`, `dot`; `MDot` |
| WPF | `ContentControl` + `Megh.Badge` / `.Brand` / `.Accent` / `.Success` / `.Warning` / `.Danger` / `.Solid` / `.Count`, `megh:Ui.Icon`; `Ellipse Style="{StaticResource Megh.Dot}"` |
