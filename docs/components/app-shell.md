---
title: App shell
icon: dashboard
group: Layout
order: 1
---

# App shell

The app shell is the frame of a page: a header, the app row (sidebar, page and an optional side
panel) and a footer. `<body>` already is the column; put `m-shell` on the root when it is something
else, such as Inertia's `#app` or a framework layout component.

## Admin shell

:::preview
<div class="docs-block" style="height:360px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
<div class="m-shell m-shell-fixed" style="height:100%;min-height:0">
  <header class="m-app-header">
    <a href="#" class="m-header-box m-brand"><img src="assets/megh-logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Admin</span></a>
    <div class="m-header-spacer"></div>
    <button class="m-header-box" type="button" aria-label="Notifications"><svg class="m-icon" style="font-size:18px"><use href="#i-bell"/></svg></button>
  </header>
  <div class="m-app">
    <aside class="m-sidebar" aria-label="Main">
      <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-layers"/></svg> <span class="m-sidebar-text">Jobs</span></a>
      <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-cpu"/></svg> <span class="m-sidebar-text">Workers</span></a>
      <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-settings"/></svg> <span class="m-sidebar-text">Settings</span></a>
    </aside>
    <div class="m-page">
      <div class="m-page-header"><div><h3 class="m-page-title" style="margin:0 0 .25rem">Jobs</h3><p class="m-page-subtitle">Queued, running and failed</p></div></div>
      <div class="m-grid m-grid-3">
        <div class="m-card m-card-body"><div class="m-stat-label">Queued</div><div class="m-stat-value">128</div></div>
        <div class="m-card m-card-body"><div class="m-stat-label">Running</div><div class="m-stat-value">12</div></div>
        <div class="m-card m-card-body"><div class="m-stat-label">Failed</div><div class="m-stat-value">3</div></div>
      </div>
    </div>
  </div>
  <footer class="m-app-footer"><span>© Megh</span><span class="m-spacer"></span><a href="#">Status</a></footer>
</div>
</div>
:::

```html tab=html
<div class="m-shell">
  <header class="m-app-header">
    <a href="/" class="m-header-box m-brand"><img src="/logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Admin</span></a>
    <div class="m-header-spacer"></div>
    <button class="m-header-box" type="button" aria-label="Notifications"><svg class="m-icon"><use href="#i-bell"/></svg></button>
  </header>
  <div class="m-app">
    <aside class="m-sidebar" aria-label="Main">
      <a href="/jobs" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-layers"/></svg> <span class="m-sidebar-text">Jobs</span></a>
      <a href="/workers" class="m-sidebar-link"><svg class="m-icon"><use href="#i-cpu"/></svg> <span class="m-sidebar-text">Workers</span></a>
    </aside>
    <main class="m-page">…</main>
  </div>
  <footer class="m-app-footer"><span>© Megh</span><span class="m-spacer"></span><a href="/status">Status</a></footer>
</div>
```

```tsx tab=react
import {
  MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MHeaderBox, MApp, MSidebar, MSidebarLink,
  MPage, MPageHeader, MAppFooter, MIcon,
} from '@meghjs/meghui-react';

export function AdminShell() {
  return (
    <MShell>
      <MAppHeader>
        <MHeaderBrand logo="/logo.svg" name="Admin" />
        <MHeaderSpacer />
        <MHeaderBox aria-label="Notifications"><MIcon name="bell" /></MHeaderBox>
      </MAppHeader>
      <MApp>
        <MSidebar>
          <MSidebarLink href="/jobs" icon="layers" active>Jobs</MSidebarLink>
          <MSidebarLink href="/workers" icon="cpu">Workers</MSidebarLink>
        </MSidebar>
        <MPage>
          <MPageHeader title="Jobs" subtitle="Queued, running and failed" />
        </MPage>
      </MApp>
      <MAppFooter><span>© Megh</span><span className="m-spacer" /><a href="/status">Status</a></MAppFooter>
    </MShell>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import {
  MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MHeaderBox, MApp, MSidebar, MSidebarLink,
  MPage, MPageHeader, MAppFooter, MSpacer, MIcon,
} from '@meghjs/meghui-angular';

@Component({
  selector: 'app-admin-shell',
  imports: [MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MHeaderBox, MApp, MSidebar, MSidebarLink, MPage, MPageHeader, MAppFooter, MSpacer, MIcon],
  template: `
    <m-shell>
      <header mAppHeader>
        <m-header-brand logo="/logo.svg" name="Admin" />
        <m-header-spacer />
        <button mHeaderBox type="button" aria-label="Notifications"><m-icon name="bell" /></button>
      </header>
      <m-app>
        <aside mSidebar>
          <a mSidebarLink href="/jobs" icon="layers" active>Jobs</a>
          <a mSidebarLink href="/workers" icon="cpu">Workers</a>
        </aside>
        <main mPage>
          <m-page-header title="Jobs" subtitle="Queued, running and failed" />
        </main>
      </m-app>
      <footer mAppFooter><span>© Megh</span><span mSpacer></span><a href="/status">Status</a></footer>
    </m-shell>
  `,
})
export class AdminShell {}
```

```vue tab=vue
<script setup lang="ts">
import {
  MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MHeaderBox, MApp, MSidebar, MSidebarLink,
  MPage, MPageHeader, MAppFooter, MIcon,
} from '@meghjs/meghui-vue';
</script>

<template>
  <MShell>
    <MAppHeader>
      <MHeaderBrand logo="/logo.svg" name="Admin" />
      <MHeaderSpacer />
      <MHeaderBox aria-label="Notifications"><MIcon name="bell" /></MHeaderBox>
    </MAppHeader>
    <MApp>
      <MSidebar>
        <MSidebarLink href="/jobs" icon="layers" active>Jobs</MSidebarLink>
        <MSidebarLink href="/workers" icon="cpu">Workers</MSidebarLink>
      </MSidebar>
      <MPage>
        <MPageHeader title="Jobs" subtitle="Queued, running and failed" />
      </MPage>
    </MApp>
    <MAppFooter><span>© Megh</span><span class="m-spacer" /><a href="/status">Status</a></MAppFooter>
  </MShell>
</template>
```

```xml tab=wpf
<Window … Style="{StaticResource Megh.Window}">
  <DockPanel>
    <ContentControl DockPanel.Dock="Top" Style="{StaticResource Megh.HeaderBar}">
      <DockPanel>
        <StackPanel Orientation="Horizontal" DockPanel.Dock="Left">
          <Image Source="{DynamicResource Megh.Logo}" Height="34"/>
          <Rectangle Style="{StaticResource Megh.BrandDivider}"/>
          <TextBlock Style="{StaticResource Megh.BrandName}" Text="Admin"/>
        </StackPanel>
        <Button Style="{StaticResource Megh.HeaderBox}" megh:Ui.Icon="bell" ToolTip="Notifications" HorizontalAlignment="Right"/>
      </DockPanel>
    </ContentControl>
    <Border Style="{StaticResource Megh.Sidebar}" DockPanel.Dock="Left">
      <StackPanel>
        <RadioButton Style="{StaticResource Megh.SidebarLink}" GroupName="nav" megh:Ui.Icon="layers" Content="Jobs" IsChecked="True"/>
        <RadioButton Style="{StaticResource Megh.SidebarLink}" GroupName="nav" megh:Ui.Icon="cpu" Content="Workers"/>
      </StackPanel>
    </Border>
    <ScrollViewer VerticalScrollBarVisibility="Auto">
      <ContentControl x:Name="Page" Margin="36,28,36,48"/>
    </ScrollViewer>
  </DockPanel>
</Window>
```

Add `m-shell-fixed` (React and Vue `fixed`, Angular `fixed`) for a full-height app where the header and
footer stay put and the sidebar, page and panel each scroll on their own, as in the preview.

## Header

:::preview
<div class="docs-block m-stack">
<header class="m-app-header" style="position:static">
  <a href="#" class="m-header-box m-brand"><img src="assets/megh-logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Shop</span></a>
  <nav class="m-header-nav" aria-label="Shop"><a href="#" class="is-active">Dashboard</a><a href="#">Orders</a><a href="#">Catalog</a></nav>
  <div class="m-header-spacer"></div>
  <form class="m-header-search m-hide-mobile" action="#" style="flex-basis:220px"><input type="search" placeholder="Search orders" aria-label="Search orders"><button type="submit" aria-label="Search"><svg class="m-icon"><use href="#i-search"/></svg></button></form>
  <button class="m-header-box" type="button" aria-label="Notifications"><svg class="m-icon" style="font-size:18px"><use href="#i-bell"/></svg><span class="m-badge m-badge-count m-badge-accent">3</span></button>
</header>
<header class="m-app-header m-app-header-dark" style="position:static">
  <a href="#" class="m-header-box m-brand"><img src="assets/megh-logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Ops</span></a>
  <nav class="m-header-nav" aria-label="Ops"><a href="#" class="is-active">Queues</a><a href="#">Workers</a></nav>
  <div class="m-header-spacer"></div>
  <a href="#" class="m-header-box"><span class="m-avatar">HI</span><span class="m-hide-mobile"><span class="m-line-1">Signed in</span><span class="m-line-2">Humasha</span></span></a>
</header>
</div>
:::

```html tab=html
<header class="m-app-header m-app-header-dark">
  <a href="/" class="m-header-box m-brand"><img src="/logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Shop</span></a>
  <nav class="m-header-nav" aria-label="Main"><a href="/" class="is-active">Dashboard</a><a href="/orders">Orders</a></nav>
  <div class="m-header-spacer"></div>
  <form class="m-header-search" action="/search">
    <input type="search" name="q" placeholder="Search orders" aria-label="Search orders">
    <button type="submit" aria-label="Search"><svg class="m-icon"><use href="#i-search"/></svg></button>
  </form>
  <button class="m-header-box" type="button" aria-label="Notifications">
    <svg class="m-icon"><use href="#i-bell"/></svg><span class="m-badge m-badge-count m-badge-accent">3</span>
  </button>
</header>
```

```tsx tab=react
import { MAppHeader, MHeaderBrand, MHeaderNav, MHeaderSpacer, MHeaderSearch, MHeaderBox, MBadge, MIcon } from '@meghjs/meghui-react';

export function ShopHeader({ unread, onSearch }: { unread: number; onSearch: (query: string) => void }) {
  return (
    <MAppHeader tone="dark">
      <MHeaderBrand logo="/logo.svg" name="Shop" />
      <MHeaderNav>
        <a href="/" className="is-active">Dashboard</a>
        <a href="/orders">Orders</a>
      </MHeaderNav>
      <MHeaderSpacer />
      <MHeaderSearch placeholder="Search orders" onSearch={onSearch} />
      <MHeaderBox aria-label="Notifications">
        <MIcon name="bell" /><MBadge count variant="accent">{unread}</MBadge>
      </MHeaderBox>
    </MAppHeader>
  );
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MAppHeader, MHeaderBrand, MHeaderNav, MHeaderSpacer, MHeaderSearch, MHeaderBox, MBadge, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-shop-header',
  imports: [MAppHeader, MHeaderBrand, MHeaderNav, MHeaderSpacer, MHeaderSearch, MHeaderBox, MBadge, MIcon],
  template: `
    <header mAppHeader tone="dark">
      <m-header-brand logo="/logo.svg" name="Shop" />
      <nav mHeaderNav aria-label="Main">
        <a href="/" class="is-active">Dashboard</a>
        <a href="/orders">Orders</a>
      </nav>
      <m-header-spacer />
      <form mHeaderSearch (submit)="$event.preventDefault(); search.emit(q.value)">
        <input #q type="search" placeholder="Search orders" aria-label="Search orders" />
        <button type="submit" aria-label="Search"><m-icon name="search" /></button>
      </form>
      <button mHeaderBox type="button" aria-label="Notifications">
        <m-icon name="bell" /><m-badge count variant="accent">{{ unread() }}</m-badge>
      </button>
    </header>
  `,
})
export class ShopHeader {
  readonly unread = input(0);
  readonly search = output<string>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MAppHeader, MHeaderBrand, MHeaderNav, MHeaderSpacer, MHeaderSearch, MHeaderBox, MBadge, MIcon } from '@meghjs/meghui-vue';

defineProps<{ unread: number }>();
const emit = defineEmits<{ search: [query: string] }>();
</script>

<template>
  <MAppHeader tone="dark">
    <MHeaderBrand logo="/logo.svg" name="Shop" />
    <MHeaderNav>
      <a href="/" class="is-active">Dashboard</a>
      <a href="/orders">Orders</a>
    </MHeaderNav>
    <MHeaderSpacer />
    <MHeaderSearch placeholder="Search orders" @search="emit('search', $event)" />
    <MHeaderBox aria-label="Notifications">
      <MIcon name="bell" /><MBadge count variant="accent">{{ unread }}</MBadge>
    </MHeaderBox>
  </MAppHeader>
</template>
```

```xml tab=wpf
<ContentControl DockPanel.Dock="Top" Style="{StaticResource Megh.HeaderBar}">
  <DockPanel>
    <StackPanel Orientation="Horizontal" DockPanel.Dock="Left">
      <Image Source="{DynamicResource Megh.Logo}" Height="34"/>
      <Rectangle Style="{StaticResource Megh.BrandDivider}"/>
      <TextBlock Style="{StaticResource Megh.BrandName}" Text="Shop"/>
    </StackPanel>
    <Button Style="{StaticResource Megh.HeaderBox}" megh:Ui.Icon="bell" ToolTip="Notifications" DockPanel.Dock="Right"/>
    <TextBox Width="320" HorizontalAlignment="Center" megh:Ui.Icon="search" megh:Ui.Placeholder="Search orders" megh:Ui.Size="Small"
             Background="{DynamicResource Megh.HeaderInputBg}" BorderBrush="{DynamicResource Megh.HeaderInputBorder}"/>
  </DockPanel>
</ContentControl>
```

The header follows the theme. `m-app-header-dark` and `-light` pin it in both themes. Two stacked
lines in a header box use `m-line-1` and `m-line-2`.

## Page header and widths

:::preview
<div class="docs-block">
  <div class="m-page-header">
    <div><h3 class="m-page-title" style="margin:0 0 .25rem">Invoices</h3><p class="m-page-subtitle">312 this year, 4 overdue</p></div>
    <div class="m-row"><button class="m-btn"><svg class="m-icon"><use href="#i-download"/></svg> Export</button><button class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-plus"/></svg> New invoice</button></div>
  </div>
</div>
:::

```html tab=html
<main class="m-page m-page-contained">
  <div class="m-page-header">
    <div>
      <h1 class="m-page-title">Invoices</h1>
      <p class="m-page-subtitle">312 this year, 4 overdue</p>
    </div>
    <button class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-plus"/></svg> New invoice</button>
  </div>
</main>
```

```tsx tab=react
import { MPage, MPageHeader, MButton } from '@meghjs/meghui-react';

export function InvoicesPage({ onCreate }: { onCreate: () => void }) {
  return (
    <MPage contained>
      <MPageHeader
        title="Invoices"
        subtitle="312 this year, 4 overdue"
        actions={<MButton variant="primary" icon="plus" onClick={onCreate}>New invoice</MButton>}
      />
    </MPage>
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MPage, MPageHeader, MButton, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoices-page',
  imports: [MPage, MPageHeader, MButton, MIcon],
  template: `
    <main mPage contained>
      <m-page-header title="Invoices" subtitle="312 this year, 4 overdue">
        <button mButton variant="primary" (click)="create.emit()"><m-icon name="plus" /> New invoice</button>
      </m-page-header>
    </main>
  `,
})
export class InvoicesPage {
  readonly create = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MPage, MPageHeader, MButton } from '@meghjs/meghui-vue';

const emit = defineEmits<{ create: [] }>();
</script>

<template>
  <MPage contained>
    <MPageHeader title="Invoices" subtitle="312 this year, 4 overdue">
      <template #actions>
        <MButton variant="primary" icon="plus" @click="emit('create')">New invoice</MButton>
      </template>
    </MPageHeader>
  </MPage>
</template>
```

`m-page-contained` centers the page at 1200px (or `--container`), for top-nav apps. `m-page-narrow`
is 760px for forms and settings, `m-page-wide` is 1440px. In React, `MPageHeader`'s `before` goes
above the title (a breadcrumb); in Vue use the `#before` slot (and `#actions` for the buttons); in
Angular, give that element `mPageCrumb`.

## Side panel

:::preview
<div class="docs-block" style="height:300px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
<div class="m-shell m-shell-fixed" style="height:100%;min-height:0">
  <header class="m-app-header">
    <a href="#" class="m-header-box m-brand"><img src="assets/megh-logo.svg" alt="Megh"><span class="m-brand-divider"></span><span class="m-brand-name">Ops</span></a>
    <div class="m-header-spacer"></div>
    <button class="m-header-box m-hide-desktop" type="button" data-toggle="shell-demo-aside" aria-expanded="false" aria-label="Details"><svg class="m-icon" style="font-size:18px"><use href="#i-info"/></svg></button>
  </header>
  <div class="m-app">
    <div class="m-page">
      <h3 class="m-page-title" style="margin:0 0 .25rem">Live jobs</h3>
      <p class="m-page-subtitle">The page and the panel scroll on their own</p>
      <div class="m-stack"><div class="m-card m-card-body">send-invoice #4410</div><div class="m-card m-card-body">resize-image #4411</div><div class="m-card m-card-body">sync-users #4412</div></div>
    </div>
    <aside class="m-app-aside" id="shell-demo-aside" aria-label="Details">
      <p class="m-app-aside-title">Details</p>
      <dl class="m-kv"><dt>Queue</dt><dd>email</dd><dt>Workers</dt><dd>4</dd><dt>Failed</dt><dd>0</dd></dl>
    </aside>
  </div>
</div>
</div>
:::

```html tab=html
<div class="m-app">
  <aside class="m-sidebar">…</aside>
  <main class="m-page">…</main>
  <aside class="m-app-aside" id="details" aria-label="Details">
    <p class="m-app-aside-title">Details</p>
    …
  </aside>
</div>

<!-- in the header: shows the panel below 1024px -->
<button class="m-header-box m-hide-desktop" type="button" data-toggle="details" aria-expanded="false" aria-label="Details">
  <svg class="m-icon"><use href="#i-info"/></svg>
</button>
```

```tsx tab=react
import { useState } from 'react';
import { MApp, MPage, MAppAside, MKv } from '@meghjs/meghui-react';

export function JobsWithDetails() {
  const [details, setDetails] = useState(false);

  return (
    <MApp>
      <MPage>
        <h1 className="m-page-title">Live jobs</h1>
        <button className="m-btn m-hide-desktop" type="button" onClick={() => setDetails(true)}>Details</button>
      </MPage>
      <MAppAside title="Details" open={details} onOpenChange={setDetails}>
        <MKv items={[['Queue', 'email'], ['Workers', '4'], ['Failed', '0']]} />
      </MAppAside>
    </MApp>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MApp, MPage, MAppAside, MKv } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-jobs-with-details',
  imports: [MApp, MPage, MAppAside, MKv],
  template: `
    <m-app>
      <main mPage>
        <h1 class="m-page-title">Live jobs</h1>
        <button class="m-btn m-hide-desktop" type="button" (click)="details.set(true)">Details</button>
      </main>
      <aside mAppAside title="Details" [(open)]="details">
        <m-kv [items]="info" />
      </aside>
    </m-app>
  `,
})
export class JobsWithDetails {
  protected readonly details = signal(false);
  protected readonly info: [string, string][] = [['Queue', 'email'], ['Workers', '4'], ['Failed', '0']];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MApp, MPage, MAppAside, MKv } from '@meghjs/meghui-vue';

const details = ref(false);
</script>

<template>
  <MApp>
    <MPage>
      <h1 class="m-page-title">Live jobs</h1>
      <button class="m-btn m-hide-desktop" type="button" @click="details = true">Details</button>
    </MPage>
    <MAppAside v-model:open="details" title="Details">
      <MKv :items="[['Queue', 'email'], ['Workers', '4'], ['Failed', '0']]" />
    </MAppAside>
  </MApp>
</template>
```

The panel is hidden under 1024px until it gets `is-open` (`data-toggle="id"`, React `open`,
Angular `[(open)]`, Vue `v-model:open`); Esc closes it in React, Angular and Vue.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-shell`, `m-shell-fixed`, `m-app-header` + `m-app-header-dark` / `-light`, `m-header-box`, `m-brand`, `m-brand-name`, `m-brand-divider`, `m-header-nav`, `m-header-search`, `m-header-spacer`, `m-app`, `m-page` + `m-page-contained` / `-narrow` / `-wide`, `m-page-header`, `m-page-title`, `m-page-subtitle`, `m-app-aside`, `m-app-aside-title`, `m-app-footer`, `data-toggle="id"` |
| React | `MShell` (`fixed`), `MAppHeader` (`tone`), `MHeaderBrand` (`logo`, `logoAlt`, `name`, `href`), `MHeaderNav`, `MHeaderSearch` (`placeholder`, `onSearch`, `inputProps`), `MHeaderSpacer`, `MHeaderBox` (a button, or a link with `href`), `MApp`, `MPage` (`contained`, `narrow`, `wide`), `MPageHeader` (`title`, `subtitle`, `before`, `actions`), `MAppAside` (`title`, `open`, `onOpenChange`), `MAppFooter` |
| Angular | `m-shell` (`fixed`), `header[mAppHeader]` (`tone`), `m-header-brand` (`href`, `logo`, `alt`, `name`), `nav[mHeaderNav]`, `form[mHeaderSearch]`, `m-header-spacer`, `[mHeaderBox]`, `m-app`, `main[mPage]` (`contained`, `narrow`, `wide`), `m-page-header` (`title`, `subtitle`, `[mPageCrumb]` slot), `aside[mAppAside]` (`title`, `[(open)]`), `footer[mAppFooter]` |
| Vue | `MShell` (`fixed`), `MAppHeader` (`tone`), `MHeaderBrand` (`logo`, `logo-alt`, `name`, `href`; `#name` slot), `MHeaderNav`, `MHeaderSearch` (`placeholder`, `input-props`; `@search`), `MHeaderSpacer`, `MHeaderBox` (a button, or a link with `href`), `MApp`, `MPage` (`contained`, `narrow`, `wide`), `MPageHeader` (`title`, `subtitle`; `#before`, `#title`, `#subtitle`, `#actions` slots), `MAppAside` (`title`, `v-model:open`), `MAppFooter` |
| WPF | `Megh.Window`, `Megh.HeaderBar`, `Megh.HeaderBox`, `Megh.BrandName`, `Megh.BrandDivider`, `Megh.Logo`, `Megh.Sidebar` |
