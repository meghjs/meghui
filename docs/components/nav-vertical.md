---
title: Vertical nav
icon: menu
group: Navigation
order: 8
---

# Vertical nav

A stacked list of links with icons and section labels. Use it for a settings page's side menu, next to
the form it switches between. For the app's main navigation, use the sidebar.

## Settings menu

:::preview
<nav class="m-nav-vertical m-card m-card-body" aria-label="Settings" style="max-width:240px">
  <span class="m-menu-label">Workspace</span>
  <a href="#" class="is-active" aria-current="page"><svg class="m-icon"><use href="#i-settings"/></svg> General</a>
  <a href="#"><svg class="m-icon"><use href="#i-users"/></svg> Members</a>
  <a href="#"><svg class="m-icon"><use href="#i-credit-card"/></svg> Billing</a>
  <a href="#"><svg class="m-icon"><use href="#i-key"/></svg> API keys</a>
  <span class="m-menu-label">Account</span>
  <a href="#"><svg class="m-icon"><use href="#i-bell"/></svg> Notifications</a>
  <a href="#"><svg class="m-icon"><use href="#i-shield"/></svg> Security</a>
  <a href="#" class="is-danger"><svg class="m-icon"><use href="#i-log-out"/></svg> Sign out</a>
</nav>
:::

```html tab=html
<nav class="m-nav-vertical m-card m-card-body" aria-label="Settings">
  <span class="m-menu-label">Workspace</span>
  <a href="/settings" class="is-active" aria-current="page"><svg class="m-icon"><use href="#i-settings"/></svg> General</a>
  <a href="/settings/members"><svg class="m-icon"><use href="#i-users"/></svg> Members</a>
  <a href="/settings/billing"><svg class="m-icon"><use href="#i-credit-card"/></svg> Billing</a>
  <span class="m-menu-label">Account</span>
  <a href="/settings/security"><svg class="m-icon"><use href="#i-shield"/></svg> Security</a>
  <a href="/logout" class="is-danger"><svg class="m-icon"><use href="#i-log-out"/></svg> Sign out</a>
</nav>
```

```tsx tab=react
import { MNavItem, MNavLabel, MNavVertical } from '@meghjs/meghui-react';

<MNavVertical className="m-card m-card-body" aria-label="Settings">
  <MNavLabel>Workspace</MNavLabel>
  <MNavItem href="/settings" icon="settings" active>General</MNavItem>
  <MNavItem href="/settings/members" icon="users">Members</MNavItem>
  <MNavItem href="/settings/billing" icon="credit-card">Billing</MNavItem>
  <MNavLabel>Account</MNavLabel>
  <MNavItem href="/settings/security" icon="shield">Security</MNavItem>
  <MNavItem href="/logout" icon="log-out" danger>Sign out</MNavItem>
</MNavVertical>
```

```html tab=angular
<nav mNavVertical class="m-card m-card-body" aria-label="Settings">
  <span mMenuLabel>Workspace</span>
  <a mNavLink href="/settings" icon="settings" active>General</a>
  <a mNavLink href="/settings/members" icon="users">Members</a>
  <a mNavLink href="/settings/billing" icon="credit-card">Billing</a>
  <span mMenuLabel>Account</span>
  <a mNavLink href="/settings/security" icon="shield">Security</a>
  <a mNavLink href="/logout" icon="log-out" danger>Sign out</a>
</nav>
```

Put it in `.m-layout-aside.is-left` to sit it beside the settings form (React `MLayoutAside left`,
Angular `mLayoutAside left`).

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-nav-vertical` of `a` links, `.is-active` (or `aria-current="page"`), `.is-danger`, `.m-menu-label` |
| React | `MNavVertical` (`<nav>` props); `MNavItem`: `icon`, `active`, `danger`, plus `<a>` props; `MNavLabel` |
| Angular | `nav[mNavVertical]`; `a[mNavLink]` / `button[mNavLink]`: `icon`, `active`, `danger`; `[mMenuLabel]` |
