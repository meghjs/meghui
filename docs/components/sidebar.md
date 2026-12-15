---
title: Sidebar
icon: panel-left
group: Layout
order: 2
---

# Sidebar

The sidebar is the app's main navigation on the left of the [app shell](app-shell.html). It holds
links, section labels and groups that fold, and it can collapse to an icon rail on desktop or slide
in on phones.

## Links, labels and groups

:::preview
<div class="docs-block" style="display:flex;height:380px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
  <aside class="m-sidebar" aria-label="Demo navigation" style="position:relative;top:0;max-height:none;align-self:stretch">
    <p class="m-sidebar-label">Main</p>
    <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-dashboard"/></svg> <span class="m-sidebar-text">Dashboard</span></a>
    <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-inbox"/></svg> <span class="m-sidebar-text">Orders</span> <span class="m-badge m-badge-count m-badge-accent">12</span></a>
    <details class="m-sidebar-group" open>
      <summary class="m-sidebar-link"><svg class="m-icon"><use href="#i-package"/></svg> <span class="m-sidebar-text">Catalog</span></summary>
      <div class="m-sidebar-sub"><a href="#">Products</a><a href="#" class="is-active">Categories</a><a href="#">Stock <span class="m-badge m-badge-warning">Low</span></a></div>
    </details>
    <p class="m-sidebar-label">Behind the scenes</p>
    <details class="m-sidebar-group">
      <summary class="m-sidebar-link"><svg class="m-icon"><use href="#i-layers"/></svg> <span class="m-sidebar-text">Queues</span> <span class="m-badge m-badge-danger">3</span></summary>
      <div class="m-sidebar-sub"><a href="#">email</a><a href="#">reports</a><a href="#">Failed jobs</a></div>
    </details>
    <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-settings"/></svg> <span class="m-sidebar-text">Settings</span></a>
  </aside>
</div>
:::

```html tab=html
<aside class="m-sidebar" aria-label="Main">
  <p class="m-sidebar-label">Main</p>
  <a href="/" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-dashboard"/></svg> <span class="m-sidebar-text">Dashboard</span></a>
  <a href="/orders" class="m-sidebar-link"><svg class="m-icon"><use href="#i-inbox"/></svg> <span class="m-sidebar-text">Orders</span> <span class="m-badge m-badge-count m-badge-accent">12</span></a>
  <details class="m-sidebar-group" open>
    <summary class="m-sidebar-link"><svg class="m-icon"><use href="#i-package"/></svg> <span class="m-sidebar-text">Catalog</span></summary>
    <div class="m-sidebar-sub">
      <a href="/products">Products</a>
      <a href="/categories" class="is-active">Categories</a>
    </div>
  </details>
</aside>
```

```tsx tab=react
import { MSidebar, MSidebarLabel, MSidebarLink, MSidebarGroup, MBadge } from '@meghjs/meghui-react';

export function ShopSidebar({ openOrders }: { openOrders: number }) {
  return (
    <MSidebar>
      <MSidebarLabel>Main</MSidebarLabel>
      <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
      <MSidebarLink href="/orders" icon="inbox" badge={<MBadge count variant="accent">{openOrders}</MBadge>}>Orders</MSidebarLink>
      <MSidebarGroup label="Catalog" icon="package" defaultOpen>
        <a href="/products">Products</a>
        <a href="/categories" className="is-active">Categories</a>
      </MSidebarGroup>
    </MSidebar>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MSidebar, MSidebarLabel, MSidebarLink, MSidebarGroup, MBadge } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-shop-sidebar',
  imports: [MSidebar, MSidebarLabel, MSidebarLink, MSidebarGroup, MBadge],
  template: `
    <aside mSidebar>
      <p mSidebarLabel>Main</p>
      <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
      <a mSidebarLink href="/orders" icon="inbox">Orders <m-badge count variant="accent">{{ openOrders() }}</m-badge></a>
      <m-sidebar-group label="Catalog" icon="package" open>
        <a href="/products">Products</a>
        <a href="/categories" class="is-active">Categories</a>
      </m-sidebar-group>
    </aside>
  `,
})
export class ShopSidebar {
  readonly openOrders = input(0);
}
```

```vue tab=vue
<script setup lang="ts">
import { MSidebar, MSidebarLabel, MSidebarLink, MSidebarGroup, MBadge } from '@meghjs/meghui-vue';

defineProps<{ openOrders: number }>();
</script>

<template>
  <MSidebar>
    <MSidebarLabel>Main</MSidebarLabel>
    <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
    <MSidebarLink href="/orders" icon="inbox">
      Orders
      <template #badge><MBadge count variant="accent">{{ openOrders }}</MBadge></template>
    </MSidebarLink>
    <MSidebarGroup label="Catalog" icon="package" default-open>
      <a href="/products">Products</a>
      <a href="/categories" class="is-active">Categories</a>
    </MSidebarGroup>
  </MSidebar>
</template>
```

```xml tab=wpf
<Border Style="{StaticResource Megh.Sidebar}" DockPanel.Dock="Left">
  <StackPanel>
    <TextBlock Style="{StaticResource Megh.SidebarLabel}" Text="MAIN"/>
    <RadioButton Style="{StaticResource Megh.SidebarLink}" GroupName="nav" megh:Ui.Icon="dashboard" Content="Dashboard" IsChecked="True"/>
    <RadioButton Style="{StaticResource Megh.SidebarLink}" GroupName="nav" megh:Ui.Icon="inbox" Content="Orders"/>
    <RadioButton Style="{StaticResource Megh.SidebarLink}" GroupName="nav" megh:Ui.Icon="package" Content="Catalog"/>
  </StackPanel>
</Border>
```

Wrap link text in `m-sidebar-text` so the icon rail can hide it; screen readers still read it.

## Header, search and account

:::preview
<div class="docs-block" style="display:flex;height:340px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
  <aside class="m-sidebar" aria-label="Workspace navigation" style="position:relative;top:0;max-height:none;align-self:stretch">
    <div class="m-sidebar-header">
      <button class="m-sidebar-account" type="button"><span class="m-sidebar-logo">SH</span><span class="m-sidebar-text"><strong>Shop Events</strong><small>Production</small></span><svg class="m-icon"><use href="#i-chevron-down"/></svg></button>
    </div>
    <nav class="m-sidebar-nav">
      <label class="m-sidebar-search"><svg class="m-icon"><use href="#i-search"/></svg><input class="m-input" type="search" placeholder="Search" aria-label="Search the app"><kbd>/</kbd></label>
      <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-dashboard"/></svg> <span class="m-sidebar-text">Dashboard</span></a>
      <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-zap"/></svg> <span class="m-sidebar-text">Events</span></a>
    </nav>
    <div class="m-sidebar-footer">
      <button class="m-sidebar-account" type="button"><span class="m-avatar m-avatar-sm">HI</span><span class="m-sidebar-text"><strong>Humasha Iqra</strong><small>humasha@example.com</small></span><svg class="m-icon"><use href="#i-more"/></svg></button>
    </div>
  </aside>
</div>
:::

```html tab=html
<aside class="m-sidebar" aria-label="Main">
  <div class="m-sidebar-header">
    <button class="m-sidebar-account" type="button">
      <span class="m-sidebar-logo">SH</span>
      <span class="m-sidebar-text"><strong>Shop Events</strong><small>Production</small></span>
      <svg class="m-icon"><use href="#i-chevron-down"/></svg>
    </button>
  </div>
  <nav class="m-sidebar-nav">
    <label class="m-sidebar-search">
      <svg class="m-icon"><use href="#i-search"/></svg>
      <input class="m-input" type="search" placeholder="Search" aria-label="Search the app"><kbd>/</kbd>
    </label>
    …links…
  </nav>
  <div class="m-sidebar-footer">…</div>
</aside>
```

```tsx tab=react
import { useState } from 'react';
import { MSidebar, MSidebarAccount, MSidebarLogo, MSidebarSearch, MSidebarLink, MAvatar } from '@meghjs/meghui-react';

export function WorkspaceSidebar() {
  const [query, setQuery] = useState('');

  return (
    <MSidebar
      header={<MSidebarAccount avatar={<MSidebarLogo>SH</MSidebarLogo>} name="Shop Events" meta="Production" />}
      footerEnd={<MSidebarAccount avatar={<MAvatar initials="HI" size="sm" />} name="Humasha Iqra" meta="humasha@example.com" icon="more" />}
    >
      <MSidebarSearch kbd="/" aria-label="Search the app" value={query} onChange={(e) => setQuery(e.target.value)} />
      <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
    </MSidebar>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MSidebar, MSidebarHeader, MSidebarFooter, MSidebarAccount, MSidebarLogo, MSidebarSearch, MSidebarLink, MAvatar } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-workspace-sidebar',
  imports: [MSidebar, MSidebarHeader, MSidebarFooter, MSidebarAccount, MSidebarLogo, MSidebarSearch, MSidebarLink, MAvatar],
  template: `
    <aside mSidebar>
      <div mSidebarHeader>
        <button mSidebarAccount title="Shop Events" subtitle="Production"><span mSidebarLogo>SH</span></button>
      </div>
      <m-sidebar-search kbd="/" ariaLabel="Search the app" [(value)]="query" />
      <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
      <div mSidebarFooter>
        <button mSidebarAccount title="Humasha Iqra" subtitle="humasha@example.com" icon="more"><m-avatar initials="HI" size="sm" /></button>
      </div>
    </aside>
  `,
})
export class WorkspaceSidebar {
  protected readonly query = signal('');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSidebar, MSidebarAccount, MSidebarLogo, MSidebarSearch, MSidebarLink, MAvatar } from '@meghjs/meghui-vue';

const query = ref('');
</script>

<template>
  <MSidebar>
    <template #header>
      <MSidebarAccount name="Shop Events" meta="Production">
        <template #avatar><MSidebarLogo>SH</MSidebarLogo></template>
      </MSidebarAccount>
    </template>
    <MSidebarSearch v-model="query" kbd="/" aria-label="Search the app" />
    <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
    <template #footerEnd>
      <MSidebarAccount name="Humasha Iqra" meta="humasha@example.com" icon="more">
        <template #avatar><MAvatar initials="HI" size="sm" /></template>
      </MSidebarAccount>
    </template>
  </MSidebar>
</template>
```

The header and footer stay pinned while `m-sidebar-nav` scrolls. Use the account button as the
trigger of a dropdown for a workspace switcher or a user menu.

## Collapse to an icon rail

:::preview
<div class="docs-block" style="display:flex;height:300px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
  <aside class="m-sidebar is-collapsed" id="sidebar-demo-rail" aria-label="Rail navigation" style="position:relative;top:0;max-height:none;align-self:stretch">
    <nav class="m-sidebar-nav">
      <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-layers"/></svg> <span class="m-sidebar-text">Jobs</span></a>
      <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-cpu"/></svg> <span class="m-sidebar-text">Workers</span> <span class="m-badge m-badge-danger">2</span></a>
      <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-clock"/></svg> <span class="m-sidebar-text">Schedules</span></a>
    </nav>
    <div class="m-sidebar-footer">
      <button class="m-sidebar-collapse" type="button" data-sidebar-collapse="sidebar-demo-rail" aria-expanded="false" aria-label="Expand sidebar"><svg class="m-icon"><use href="#i-chevrons-left"/></svg> <span class="m-sidebar-text">Collapse</span></button>
    </div>
  </aside>
  <div class="m-page" style="padding:1.25rem 1.5rem"><p class="m-muted m-m-0">Hover an icon for its name. The button at the bottom expands the sidebar again.</p></div>
</div>
:::

```html tab=html
<aside class="m-sidebar" id="nav" data-remember aria-label="Main">
  <nav class="m-sidebar-nav">…</nav>
  <div class="m-sidebar-footer">
    <button class="m-sidebar-collapse" type="button" data-sidebar-collapse="nav" aria-expanded="true" aria-label="Collapse sidebar">
      <svg class="m-icon"><use href="#i-chevrons-left"/></svg> <span class="m-sidebar-text">Collapse</span>
    </button>
  </div>
</aside>
```

```tsx tab=react
import { useState } from 'react';
import { MSidebar, MSidebarLink } from '@meghjs/meghui-react';

export function RailSidebar() {
  const [rail, setRail] = useState(false);

  return (
    <>
      {/* remembered in localStorage, with the built-in collapse button */}
      <MSidebar collapsible remember>
        <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
      </MSidebar>

      {/* or controlled */}
      <MSidebar collapsed={rail} onCollapsedChange={setRail}>
        <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
        <MSidebarLink href="/orders" icon="inbox">Orders</MSidebarLink>
      </MSidebar>
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MSidebar, MSidebarLink, MSidebarFooter, MSidebarCollapse } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-rail-sidebar',
  imports: [MSidebar, MSidebarLink, MSidebarFooter, MSidebarCollapse],
  template: `
    <!-- remembered in localStorage, with the built-in collapse button -->
    <aside mSidebar collapsible remember>
      <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
    </aside>

    <!-- or controlled, with the button where you want it -->
    <aside mSidebar [(collapsed)]="rail">
      <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
      <a mSidebarLink href="/orders" icon="inbox">Orders</a>
      <div mSidebarFooter><button mSidebarCollapse></button></div>
    </aside>
  `,
})
export class RailSidebar {
  protected readonly rail = signal(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSidebar, MSidebarLink } from '@meghjs/meghui-vue';

const rail = ref(false);
</script>

<template>
  <!-- remembered in localStorage, with the built-in collapse button -->
  <MSidebar collapsible remember>
    <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
  </MSidebar>

  <!-- or controlled -->
  <MSidebar v-model:collapsed="rail">
    <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
    <MSidebarLink href="/orders" icon="inbox">Orders</MSidebarLink>
  </MSidebar>
</template>
```

`is-collapsed` is the rail, on desktop only: names show in a floating tip and badges turn into dots.
A click on a group in the rail expands the sidebar and opens the group. `data-remember` (React, Vue and
Angular `remember`) keeps the choice in localStorage across visits.

## Off-canvas on phones

:::preview
<div class="docs-block" style="height:280px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
<div class="m-shell m-shell-fixed" style="height:100%;min-height:0">
  <header class="m-app-header">
    <button class="m-header-box m-menu-toggle" type="button" data-sidebar-toggle="sidebar-demo-phone" aria-expanded="false" aria-label="Menu"><svg class="m-icon" style="font-size:20px"><use href="#i-menu"/></svg></button>
    <a href="#" class="m-header-box m-brand"><img src="assets/megh-logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Admin</span></a>
  </header>
  <div class="m-app">
    <aside class="m-sidebar m-sidebar-offcanvas" id="sidebar-demo-phone" aria-label="Phone navigation">
      <nav class="m-sidebar-nav">
        <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-users"/></svg> <span class="m-sidebar-text">Users</span></a>
        <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-receipt"/></svg> <span class="m-sidebar-text">Invoices</span></a>
      </nav>
    </aside>
    <div class="m-page"><p class="m-muted m-m-0">Narrow the window below 768px: the menu button appears and the sidebar slides in.</p></div>
  </div>
</div>
</div>
:::

```html tab=html
<header class="m-app-header">
  <button class="m-header-box m-menu-toggle" type="button" data-sidebar-toggle="nav" aria-expanded="false" aria-label="Menu">
    <svg class="m-icon"><use href="#i-menu"/></svg>
  </button>
  …
</header>
<div class="m-app">
  <aside class="m-sidebar m-sidebar-offcanvas" id="nav" aria-label="Main">…</aside>
  <main class="m-page">…</main>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MAppHeader, MHeaderBox, MIcon, MApp, MSidebar, MSidebarLink, MPage } from '@meghjs/meghui-react';

export function MobileNav() {
  const [menu, setMenu] = useState(false);

  return (
    <>
      <MAppHeader>
        <MHeaderBox className="m-menu-toggle" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <MIcon name="menu" />
        </MHeaderBox>
      </MAppHeader>
      <MApp>
        <MSidebar offcanvas open={menu} onOpenChange={setMenu}>
          <MSidebarLink href="/users" icon="users" active>Users</MSidebarLink>
          <MSidebarLink href="/invoices" icon="receipt">Invoices</MSidebarLink>
        </MSidebar>
        <MPage><h1 className="m-page-title">Users</h1></MPage>
      </MApp>
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MAppHeader, MSidebarToggle, MApp, MSidebar, MSidebarLink, MPage } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-mobile-nav',
  imports: [MAppHeader, MSidebarToggle, MApp, MSidebar, MSidebarLink, MPage],
  template: `
    <header mAppHeader>
      <button [mSidebarToggle]="nav"></button>
    </header>
    <m-app>
      <aside mSidebar #nav="mSidebar" offcanvas>
        <a mSidebarLink href="/users" icon="users" active>Users</a>
        <a mSidebarLink href="/invoices" icon="receipt">Invoices</a>
      </aside>
      <main mPage><h1 class="m-page-title">Users</h1></main>
    </m-app>
  `,
})
export class MobileNav {}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MAppHeader, MHeaderBox, MIcon, MApp, MSidebar, MSidebarLink, MPage } from '@meghjs/meghui-vue';

const menu = ref(false);
</script>

<template>
  <MAppHeader>
    <MHeaderBox class="m-menu-toggle" aria-label="Menu" :aria-expanded="menu" @click="menu = !menu">
      <MIcon name="menu" />
    </MHeaderBox>
  </MAppHeader>
  <MApp>
    <MSidebar v-model:open="menu" offcanvas>
      <MSidebarLink href="/users" icon="users" active>Users</MSidebarLink>
      <MSidebarLink href="/invoices" icon="receipt">Invoices</MSidebarLink>
    </MSidebar>
    <MPage><h1 class="m-page-title">Users</h1></MPage>
  </MApp>
</template>
```

Below 768px an off-canvas sidebar slides in from the left over a backdrop. The backdrop, Esc or a
click on a link closes it. Without `m-sidebar-offcanvas` the links wrap into a row instead.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-sidebar`, `m-sidebar-header` / `-nav` / `-footer`, `m-sidebar-label`, `m-sidebar-link` + `is-active`, `m-sidebar-text`, `m-sidebar-group` + `m-sidebar-sub`, `m-sidebar-search`, `m-sidebar-account`, `m-sidebar-logo`, `m-sidebar-collapse`, `is-collapsed`, `m-sidebar-offcanvas`, `m-menu-toggle`, `data-sidebar-collapse="id"`, `data-remember`, `data-sidebar-toggle="id"` |
| React | `MSidebar` (`collapsed`, `defaultCollapsed`, `onCollapsedChange`, `collapsible`, `remember`, `offcanvas`, `open`, `defaultOpen`, `onOpenChange`, `header`, `footer`, `footerEnd`, `plain`), `MSidebarLabel`, `MSidebarLink` (`icon`, `active`, `badge`), `MSidebarGroup` (`label`, `icon`, `badge`, `defaultOpen`), `MSidebarSearch` (`kbd`), `MSidebarAccount` (`avatar`, `name`, `meta`, `icon`), `MSidebarLogo` |
| Angular | `aside[mSidebar]` (`[(collapsed)]`, `[(open)]`, `offcanvas`, `collapsible`, `remember`, `label`; `exportAs: mSidebar`), `[mSidebarHeader]`, `[mSidebarFooter]`, `[mSidebarLabel]`, `a[mSidebarLink]` (`icon`, `active`), `m-sidebar-group` (`label`, `icon`, `open`), `m-sidebar-search` (`placeholder`, `ariaLabel`, `kbd`, `[(value)]`), `button[mSidebarAccount]` (`title`, `subtitle`, `icon`), `[mSidebarLogo]`, `button[mSidebarCollapse]` (`text`), `button[mSidebarToggle]` (`label`) |
| Vue | `MSidebar` (`v-model:collapsed`, `default-collapsed`, `collapsible`, `remember`, `offcanvas`, `v-model:open`, `default-open`, `header`, `footer`, `footer-end`, `plain`; `#header`, `#footer`, `#footerEnd` slots), `MSidebarLabel`, `MSidebarLink` (`icon`, `active`, `badge`; `#badge` slot), `MSidebarGroup` (`label`, `icon`, `badge`, `default-open`; `#label`, `#badge` slots), `MSidebarSearch` (`kbd`, `placeholder`, `v-model`; `@change`), `MSidebarAccount` (`avatar`, `name`, `meta`, `icon`; `#avatar`, `#name`, `#meta` slots), `MSidebarLogo` |
| WPF | `Megh.Sidebar` (Border), `Megh.SidebarLink` (RadioButton, `megh:Ui.Icon`), `Megh.SidebarLabel` |
