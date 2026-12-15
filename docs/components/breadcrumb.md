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

<MBreadcrumb items={[
  { label: 'Dashboard', href: '/' },
  { label: 'Users', href: '/users' },
  { label: 'Humasha Iqra' },
]} />
```

```html tab=angular
<m-breadcrumb [items]="[
  { label: 'Dashboard', href: '/' },
  { label: 'Users', href: '/users' },
  { label: 'Humasha Iqra' }
]" />
```

The last item is the current page and is not a link.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-breadcrumb` with `a` links, `.m-sep` separators and `.m-current` for the last item |
| React | `MBreadcrumb`: `items` (`{ label, href? }`), plus `<nav>` props |
| Angular | `<m-breadcrumb>`: `items` (`{ label, href? }`) |
