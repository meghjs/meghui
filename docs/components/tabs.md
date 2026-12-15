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
<div class="m-tab-panel" id="tab-logs" role="tabpanel" hidden><span class="m-mono m-text-sm">[12:04:11] worker started</span></div>
<div class="m-tab-panel" id="tab-env" role="tabpanel" hidden><span class="m-mono m-text-sm">NODE_ENV=production</span></div>
```

```tsx tab=react
import { useState } from 'react';
import { MTabPanel, MTabs, type TabItem } from '@meghjs/meghui-react';

const tabs: TabItem[] = [
  { value: 'overview', label: 'Overview', icon: 'dashboard' },
  { value: 'logs', label: 'Logs', icon: 'terminal', badge: 3 },
  { value: 'env', label: 'Environment' },
];

export function JobTabs({ logLine, env }: { logLine: string; env: string }) {
  const [tab, setTab] = useState('overview');

  return (
    <MTabs items={tabs} value={tab} onChange={setTab} aria-label="Job">
      <MTabPanel value="overview">4 web replicas and 1 worker are running.</MTabPanel>
      <MTabPanel value="logs"><span className="m-mono m-text-sm">{logLine}</span></MTabPanel>
      <MTabPanel value="env"><span className="m-mono m-text-sm">{env}</span></MTabPanel>
    </MTabs>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MTabPanel, MTabs, type TabItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-job-tabs',
  imports: [MTabPanel, MTabs],
  template: `
    <m-tabs [items]="tabs" [(value)]="tab" label="Job">
      <m-tab-panel value="overview">4 web replicas and 1 worker are running.</m-tab-panel>
      <m-tab-panel value="logs"><span class="m-mono m-text-sm">{{ logLine() }}</span></m-tab-panel>
      <m-tab-panel value="env"><span class="m-mono m-text-sm">{{ env() }}</span></m-tab-panel>
    </m-tabs>
  `,
})
export class JobTabs {
  readonly logLine = input('');
  readonly env = input('');
  protected readonly tab = signal<string | undefined>('overview');
  protected readonly tabs: TabItem[] = [
    { value: 'overview', label: 'Overview', icon: 'dashboard' },
    { value: 'logs', label: 'Logs', icon: 'terminal', badge: 3 },
    { value: 'env', label: 'Environment' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MTabPanel, MTabs, type TabItem } from '@meghjs/meghui-vue';

defineProps<{ logLine: string; env: string }>();
const tab = ref('overview');
const tabs: TabItem[] = [
  { value: 'overview', label: 'Overview', icon: 'dashboard' },
  { value: 'logs', label: 'Logs', icon: 'terminal', badge: 3 },
  { value: 'env', label: 'Environment' },
];
</script>

<template>
  <MTabs v-model="tab" :items="tabs" aria-label="Job">
    <MTabPanel value="overview">4 web replicas and 1 worker are running.</MTabPanel>
    <MTabPanel value="logs"><span class="m-mono m-text-sm">{{ logLine }}</span></MTabPanel>
    <MTabPanel value="env"><span class="m-mono m-text-sm">{{ env }}</span></MTabPanel>
  </MTabs>
</template>
```

```xml tab=wpf
<TabControl>
  <TabItem Header="Overview" megh:Ui.Icon="dashboard">…</TabItem>
  <TabItem Header="Logs" megh:Ui.Icon="terminal">…</TabItem>
  <TabItem Header="Environment">…</TabItem>
</TabControl>
```

In HTML, `data-tabs` shows the panel named by the clicked tab's `aria-controls`. The React, Angular and
Vue components add arrow-key, Home and End navigation.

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
import { MTabs, type TabItem } from '@meghjs/meghui-react';

// Items with an href render as links: no panels.
const tabs: TabItem[] = [
  { value: 'profile', label: 'Profile', href: '/settings/profile' },
  { value: 'security', label: 'Security', href: '/settings/security' },
  { value: 'sessions', label: 'Sessions', href: '/settings/sessions' },
];

export function SettingsTabs({ current }: { current: string }) {
  return <MTabs items={tabs} value={current} aria-label="Settings" />;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MTabs, type TabItem } from '@meghjs/meghui-angular';

// Items with an href render as links: no panels.
@Component({
  selector: 'app-settings-tabs',
  imports: [MTabs],
  template: `<m-tabs [items]="tabs" [value]="current()" label="Settings" />`,
})
export class SettingsTabs {
  readonly current = input('profile');
  protected readonly tabs: TabItem[] = [
    { value: 'profile', label: 'Profile', href: '/settings/profile' },
    { value: 'security', label: 'Security', href: '/settings/security' },
    { value: 'sessions', label: 'Sessions', href: '/settings/sessions' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { MTabs, type TabItem } from '@meghjs/meghui-vue';

// Items with an href render as links: no panels.
defineProps<{ current: string }>();
const tabs: TabItem[] = [
  { value: 'profile', label: 'Profile', href: '/settings/profile' },
  { value: 'security', label: 'Security', href: '/settings/security' },
  { value: 'sessions', label: 'Sessions', href: '/settings/sessions' },
];
</script>

<template>
  <MTabs :model-value="current" :items="tabs" aria-label="Settings" />
</template>
```

When any item has an `href`, the tabs render as `<a>` links and the current one gets
`aria-current="page"`. There is no tablist and no panels; each link loads its own page.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-tabs` of `a` or `button`, `.is-active` (or `aria-selected="true"`); `data-tabs` + `aria-controls` toggles `.m-tab-panel`s |
| React | `MTabs`: `items` (`value`, `label`, `icon`, `disabled`, `badge`, `href`), `value`, `defaultValue`, `onChange`, `idPrefix`, children `MTabPanel` (`value`) |
| Angular | `<m-tabs>`: `items` (`value`, `label`, `icon`, `badge`, `href`), `[(value)]`, `label`; `<m-tab-panel value>` |
| Vue | `MTabs`: `items` (`value`, `label`, `icon`, `disabled`, `badge`, `href`), `v-model`, `id-prefix`, `@change`, slot `label-<value>`; default slot of `MTabPanel` (`value`) |
| WPF | `TabControl` / `TabItem` are styled; `megh:Ui.Icon` on a `TabItem` |
