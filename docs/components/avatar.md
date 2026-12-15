---
title: Avatar
icon: user
group: Feedback
order: 6
---

# Avatar

An avatar stands for a person: initials on the Megh gradient, or their photo. Add a status dot for
presence, and overlap several in a stack to show who is on a team or a ticket.

## Sizes, tones and status

:::preview
<div class="m-row" style="gap:1rem">
  <span class="m-avatar m-avatar-sm">HI</span>
  <span class="m-avatar">TH</span>
  <span class="m-avatar m-avatar-lg">MJ</span>
  <span class="m-avatar m-avatar-dark">JS</span>
  <span class="m-avatar m-avatar-red">MK</span>
  <span class="m-avatar m-avatar-muted">LP</span>
  <span class="m-avatar">HI<span class="m-status is-online"></span></span>
  <span class="m-avatar">JS<span class="m-status is-away"></span></span>
  <span class="m-avatar">MK<span class="m-status is-busy"></span></span>
</div>
:::

```html tab=html
<span class="m-avatar m-avatar-sm">HI</span>
<span class="m-avatar">TH</span>
<span class="m-avatar m-avatar-lg">MJ</span>
<span class="m-avatar m-avatar-dark">JS</span>
<span class="m-avatar m-avatar-red">MK</span>
<span class="m-avatar m-avatar-muted">LP</span>
<span class="m-avatar">HI<span class="m-status is-online"></span></span>
<span class="m-avatar"><img src="/avatars/jin.jpg" alt="Jin Song"></span>
```

```tsx tab=react
import { MAvatar } from '@meghjs/meghui-react';

export function AvatarKinds() {
  return (
    <>
      <MAvatar initials="HI" size="sm" />
      <MAvatar initials="TH" />
      <MAvatar initials="MJ" size="lg" />
      <MAvatar initials="JS" tone="dark" />
      <MAvatar initials="MK" tone="red" />
      <MAvatar initials="LP" tone="muted" />
      <MAvatar initials="HI" status="online" />
      <MAvatar src="/avatars/jin.jpg" alt="Jin Song" />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MAvatar } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-avatar-kinds',
  imports: [MAvatar],
  template: `
    <m-avatar initials="HI" size="sm" />
    <m-avatar initials="TH" />
    <m-avatar initials="MJ" size="lg" />
    <m-avatar initials="JS" tone="dark" />
    <m-avatar initials="MK" tone="red" />
    <m-avatar initials="LP" tone="muted" />
    <m-avatar initials="HI" status="online" />
    <m-avatar src="/avatars/jin.jpg" alt="Jin Song" />
  `,
})
export class AvatarKinds {}
```

```vue tab=vue
<script setup lang="ts">
import { MAvatar } from '@meghjs/meghui-vue';
</script>

<template>
  <MAvatar initials="HI" size="sm" />
  <MAvatar initials="TH" />
  <MAvatar initials="MJ" size="lg" />
  <MAvatar initials="JS" tone="dark" />
  <MAvatar initials="MK" tone="red" />
  <MAvatar initials="LP" tone="muted" />
  <MAvatar initials="HI" status="online" />
  <MAvatar src="/avatars/jin.jpg" alt="Jin Song" />
</template>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Avatar}" Content="TH"/>
<ContentControl Style="{StaticResource Megh.Avatar.Large}" Content="MJ"/>
```

Status is `is-online`, `is-away` or `is-busy`.

## Avatar stack

:::preview
<span class="m-avatar-stack"><span class="m-avatar">HI</span><span class="m-avatar m-avatar-dark">JS</span><span class="m-avatar m-avatar-red">MK</span><span class="m-avatar m-avatar-muted">+5</span></span>
:::

```html tab=html
<span class="m-avatar-stack">
  <span class="m-avatar">HI</span>
  <span class="m-avatar m-avatar-dark">JS</span>
  <span class="m-avatar m-avatar-red">MK</span>
  <span class="m-avatar m-avatar-muted">+5</span>
</span>
```

```tsx tab=react
import { MAvatar, MAvatarStack } from '@meghjs/meghui-react';

interface Watcher {
  id: number;
  initials: string;
  tone?: 'red' | 'dark' | 'muted';
}

export function TicketWatchers({ watchers, max = 3 }: { watchers: Watcher[]; max?: number }) {
  const extra = watchers.length - max;
  return (
    <MAvatarStack>
      {watchers.slice(0, max).map((w) => <MAvatar key={w.id} initials={w.initials} tone={w.tone} />)}
      {extra > 0 && <MAvatar initials={`+${extra}`} tone="muted" />}
    </MAvatarStack>
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MAvatar, MAvatarStack } from '@meghjs/meghui-angular';

interface Watcher {
  id: number;
  initials: string;
  tone?: 'red' | 'dark' | 'muted';
}

@Component({
  selector: 'app-ticket-watchers',
  imports: [MAvatar, MAvatarStack],
  template: `
    <span mAvatarStack>
      @for (w of shown(); track w.id) {
        <m-avatar [initials]="w.initials" [tone]="w.tone" />
      }
      @if (extra() > 0) {
        <m-avatar [initials]="'+' + extra()" tone="muted" />
      }
    </span>
  `,
})
export class TicketWatchers {
  readonly watchers = input.required<Watcher[]>();
  readonly max = input(3);
  protected readonly shown = computed(() => this.watchers().slice(0, this.max()));
  protected readonly extra = computed(() => this.watchers().length - this.max());
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MAvatar, MAvatarStack } from '@meghjs/meghui-vue';

interface Watcher {
  id: number;
  initials: string;
  tone?: 'red' | 'dark' | 'muted';
}

const props = withDefaults(defineProps<{ watchers: Watcher[]; max?: number }>(), { max: 3 });
const extra = computed(() => props.watchers.length - props.max);
</script>

<template>
  <MAvatarStack>
    <MAvatar v-for="w in watchers.slice(0, max)" :key="w.id" :initials="w.initials" :tone="w.tone" />
    <MAvatar v-if="extra > 0" :initials="`+${extra}`" tone="muted" />
  </MAvatarStack>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-avatar` + `m-avatar-sm` / `-lg`, `m-avatar-dark` / `-red` / `-muted`; `<img>` inside for a photo; `m-status` + `is-online` / `is-away` / `is-busy`; `m-avatar-stack` |
| React | `MAvatar`: `initials`, `src`, `alt`, `size` (`sm` / `lg`), `tone` (`red` / `dark` / `muted`), `status` (`online` / `away` / `busy`); `MAvatarStack` |
| Angular | `m-avatar`: `initials`, `src`, `alt`, `size`, `tone`, `status`; `[mAvatarStack]` |
| Vue | `MAvatar`: `initials`, `src`, `alt`, `size` (`sm` / `lg`), `tone` (`red` / `dark` / `muted`), `status` (`online` / `away` / `busy`), default slot after the initials; `MAvatarStack` |
| WPF | `ContentControl` + `Megh.Avatar` / `Megh.Avatar.Large` with the initials as `Content` |
