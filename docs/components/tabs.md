---
title: Tabs
icon: layers
group: Navigation
order: 1
---

# Tabs

Tabs switch between views of the same thing, such as a job's overview, logs and settings. The active
tab has a glowing underline. Use tabs with panels inside one page, or as links between pages.

## Tabs with panels

:::preview
<div class="m-card m-card-body">
  <nav class="m-tabs" data-tabs role="tablist">
    <button role="tab" aria-selected="true" aria-controls="tb-overview" class="is-active">Overview</button>
    <button role="tab" aria-selected="false" aria-controls="tb-logs">Logs</button>
    <button role="tab" aria-selected="false" aria-controls="tb-env">Environment</button>
  </nav>
  <div class="m-tab-panel" id="tb-overview" role="tabpanel">4 web replicas and 1 worker are running.</div>
  <div class="m-tab-panel" id="tb-logs" role="tabpanel" hidden><span class="m-mono m-text-sm">[12:04:11] worker started · queues: email, reports</span></div>
  <div class="m-tab-panel" id="tb-env" role="tabpanel" hidden><span class="m-mono m-text-sm">NODE_ENV=production</span></div>
</div>
:::

```html tab=html
<nav class="m-tabs" data-tabs role="tablist">
  <button role="tab" aria-selected="true" aria-controls="tab-overview" class="is-active">Overview</button>
  <button role="tab" aria-selected="false" aria-controls="tab-logs">Logs</button>
  <button role="tab" aria-selected="false" aria-controls="tab-env">Environment</button>
</nav>
<div class="m-tab-panel" id="tab-overview" role="tabpanel">4 web replicas and 1 worker are running.</div>
<div class="m-tab-panel" id="tab-logs" role="tabpanel" hidden>…</div>
<div class="m-tab-panel" id="tab-env" role="tabpanel" hidden>…</div>
```

```tsx tab=react
import { MTabPanel, MTabs } from '@meghjs/meghui-react';

<MTabs
  items={[
    { value: 'overview', label: 'Overview', icon: 'dashboard' },
    { value: 'logs', label: 'Logs', icon: 'terminal' },
    { value: 'env', label: 'Environment' },
  ]}
  value={tab}
  onChange={setTab}
>
  <MTabPanel value="overview">4 web replicas and 1 worker are running.</MTabPanel>
  <MTabPanel value="logs">…</MTabPanel>
  <MTabPanel value="env">…</MTabPanel>
</MTabs>
```

```html tab=angular
<!-- tabs = [{ value: 'overview', label: 'Overview', icon: 'dashboard' }, { value: 'logs', label: 'Logs', badge: 3 }, …] -->
<m-tabs [items]="tabs" [(value)]="tab" label="Job">
  <m-tab-panel value="overview">4 web replicas and 1 worker are running.</m-tab-panel>
  <m-tab-panel value="logs">…</m-tab-panel>
  <m-tab-panel value="env">…</m-tab-panel>
</m-tabs>
```

```xml tab=wpf
<TabControl>
  <TabItem Header="Overview" megh:Ui.Icon="dashboard">…</TabItem>
  <TabItem Header="Logs" megh:Ui.Icon="terminal">…</TabItem>
  <TabItem Header="Environment">…</TabItem>
</TabControl>
```

In HTML, `data-tabs` shows the panel named by the clicked tab's `aria-controls`. The React and Angular
components add arrow-key, Home and End navigation.

## Link tabs

:::preview
<nav class="m-tabs"><a href="#" class="is-active">Profile</a><a href="#">Security</a><a href="#">Sessions</a><a href="#">API tokens</a></nav>
:::

```html tab=html
<nav class="m-tabs">
  <a href="/settings/profile" class="is-active" aria-current="page">Profile</a>
  <a href="/settings/security">Security</a>
  <a href="/settings/sessions">Sessions</a>
  <a href="/settings/tokens">API tokens</a>
</nav>
```

```tsx tab=react
// MTabs always draws tab buttons; for page links use the classes.
<nav className="m-tabs">
  <a href="/settings/profile" className="is-active" aria-current="page">Profile</a>
  <a href="/settings/security">Security</a>
</nav>
```

```html tab=angular
<!-- items with an href render as links: no panels -->
<m-tabs [items]="[
  { value: 'profile', label: 'Profile', href: '/settings/profile' },
  { value: 'security', label: 'Security', href: '/settings/security' }
]" value="profile" />
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-tabs` of `a` or `button`, `.is-active` (or `aria-selected="true"`); `data-tabs` + `aria-controls` toggles `.m-tab-panel`s |
| React | `MTabs`: `items` (`value`, `label`, `icon`, `disabled`), `value`, `defaultValue`, `onChange`, `idPrefix`, children `MTabPanel` (`value`) |
| Angular | `<m-tabs>`: `items` (`value`, `label`, `icon`, `badge`, `href`), `[(value)]`, `label`; `<m-tab-panel value>` |
| WPF | `TabControl` / `TabItem` are styled; `megh:Ui.Icon` on a `TabItem` |
