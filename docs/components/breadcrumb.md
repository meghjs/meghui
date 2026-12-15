---
title: Breadcrumb
icon: chevrons-right
group: Navigation
order: 3
---

# Breadcrumb

A trail of links from the top of the app to the current page. Use it on pages more than one level deep,
such as a user's detail page under Users.

## Trail

:::preview
<nav class="m-breadcrumb" aria-label="Breadcrumb"><a href="#">Dashboard</a><span class="m-sep">/</span><a href="#">Users</a><span class="m-sep">/</span><span class="m-current" aria-current="page">Humasha Iqra</span></nav>
:::

```html tab=html
<nav class="m-breadcrumb" aria-label="Breadcrumb">
  <a href="/">Dashboard</a><span class="m-sep">/</span>
  <a href="/users">Users</a><span class="m-sep">/</span>
  <span class="m-current" aria-current="page">Humasha Iqra</span>
</nav>
```

```tsx tab=react
import { MBreadcrumb } from '@meghjs/meghui-react';

export function UserBreadcrumb({ userName }: { userName: string }) {
  return (
    <MBreadcrumb items={[
      { label: 'Dashboard', href: '/' },
      { label: 'Users', href: '/users' },
      { label: userName },
    ]} />
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MBreadcrumb, type Crumb } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-user-breadcrumb',
  imports: [MBreadcrumb],
  template: `<m-breadcrumb [items]="crumbs()" />`,
})
export class UserBreadcrumb {
  readonly userName = input.required<string>();
  protected readonly crumbs = computed<Crumb[]>(() => [
    { label: 'Dashboard', href: '/' },
    { label: 'Users', href: '/users' },
    { label: this.userName() },
  ]);
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MBreadcrumb } from '@meghjs/meghui-vue';

const props = defineProps<{ userName: string }>();
const crumbs = computed(() => [
  { label: 'Dashboard', href: '/' },
  { label: 'Users', href: '/users' },
  { label: props.userName },
]);
</script>

<template>
  <MBreadcrumb :items="crumbs" />
</template>
```

The last item is the current page and is not a link.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-breadcrumb` with `a` links, `.m-sep` separators and `.m-current` for the last item |
| React | `MBreadcrumb`: `items` (`{ label, href? }`), plus `<nav>` props |
| Angular | `<m-breadcrumb>`: `items` (`{ label, href? }`) |
| Vue | `MBreadcrumb`: `items` (`{ label, href? }`) |
