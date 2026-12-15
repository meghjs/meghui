---
title: List
icon: list
group: Data display
order: 4
---

# List

A list stacks short rows in a card: recent activity, notifications, log lines. Each row can be a link,
carry a time or count on the right, and be marked unread. The checklist is a numbered list of steps for
onboarding.

## Activity

:::preview
<div class="m-card" style="max-width:420px">
  <div class="m-card-header"><h3>Recent activity</h3><span class="m-badge m-badge-brand m-ml-auto">Live</span></div>
  <ul class="m-list">
    <li><span class="m-avatar m-avatar-sm">HI</span><span><strong>Humasha</strong> signed up</span><span class="m-list-meta">2m</span></li>
    <li><span class="m-avatar m-avatar-sm m-avatar-red">MK</span><span><strong>Marco</strong> was banned</span><span class="m-list-meta">18m</span></li>
    <li><span class="m-avatar m-avatar-sm m-avatar-dark">JS</span><span><strong>Jin</strong> became Editor</span><span class="m-list-meta">1h</span></li>
  </ul>
</div>
:::

```html tab=html
<ul class="m-list">
  <li><span class="m-avatar m-avatar-sm">HI</span><span><strong>Humasha</strong> signed up</span><span class="m-list-meta">2m</span></li>
  <li><span class="m-avatar m-avatar-sm m-avatar-red">MK</span><span><strong>Marco</strong> was banned</span><span class="m-list-meta">18m</span></li>
</ul>
```

```tsx tab=react
import { MAvatar, MList, MListItem } from '@meghjs/meghui-react';

interface Activity { id: number; initials: string; tone?: 'red' | 'dark'; name: string; action: string; ago: string }

export function RecentActivity({ items }: { items: Activity[] }) {
  return (
    <MList>
      {items.map((a) => (
        <MListItem key={a.id} meta={a.ago}>
          <MAvatar size="sm" tone={a.tone} initials={a.initials} />
          <span><strong>{a.name}</strong> {a.action}</span>
        </MListItem>
      ))}
    </MList>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MAvatar, MList, MListMeta } from '@meghjs/meghui-angular';

interface Activity { id: number; initials: string; tone?: 'red' | 'dark'; name: string; action: string; ago: string }

@Component({
  selector: 'app-recent-activity',
  imports: [MAvatar, MList, MListMeta],
  template: `
    <ul mList>
      @for (a of items(); track a.id) {
        <li>
          <m-avatar size="sm" [tone]="a.tone" [initials]="a.initials" />
          <span><strong>{{ a.name }}</strong> {{ a.action }}</span>
          <span mListMeta>{{ a.ago }}</span>
        </li>
      }
    </ul>
  `,
})
export class RecentActivity {
  readonly items = input<Activity[]>([]);
}
```

```vue tab=vue
<script setup lang="ts">
import { MAvatar, MList, MListItem } from '@meghjs/meghui-vue';

interface Activity { id: number; initials: string; tone?: 'red' | 'dark'; name: string; action: string; ago: string }

defineProps<{ items: Activity[] }>();
</script>

<template>
  <MList>
    <MListItem v-for="a in items" :key="a.id" :meta="a.ago">
      <MAvatar size="sm" :tone="a.tone" :initials="a.initials" />
      <span><strong>{{ a.name }}</strong> {{ a.action }}</span>
    </MListItem>
  </MList>
</template>
```

## Links and unread rows

:::preview
<div class="m-card" style="max-width:420px">
  <div class="m-card-header"><h3>Notifications</h3><span class="m-badge m-badge-count m-badge-accent m-ml-auto">2</span></div>
  <ul class="m-list">
    <li class="is-unread"><a href="#" class="m-list-link"><span class="m-stat-icon is-red" style="width:2rem;height:2rem;font-size:.95rem;border-radius:8px"><svg class="m-icon"><use href="#i-alert"/></svg></span><span>Job <strong>SyncStock</strong> failed 5 times</span><span class="m-list-meta">1m</span></a></li>
    <li class="is-unread"><a href="#" class="m-list-link"><span class="m-stat-icon" style="width:2rem;height:2rem;font-size:.95rem;border-radius:8px"><svg class="m-icon"><use href="#i-zap"/></svg></span><span>Megh 0.8.1 is out</span><span class="m-list-meta">2h</span></a></li>
    <li><a href="#" class="m-list-link"><span class="m-stat-icon is-green" style="width:2rem;height:2rem;font-size:.95rem;border-radius:8px"><svg class="m-icon"><use href="#i-check"/></svg></span><span>Backup finished</span><span class="m-list-meta">1d</span></a></li>
  </ul>
</div>
:::

```html tab=html
<ul class="m-list">
  <li class="is-unread">
    <a href="/jobs/sync-stock" class="m-list-link">
      <span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-alert"/></svg></span>
      <span>Job <strong>SyncStock</strong> failed 5 times</span>
      <span class="m-list-meta">1m</span>
    </a>
  </li>
  <li><a href="/backups" class="m-list-link"><span>Backup finished</span><span class="m-list-meta">1d</span></a></li>
</ul>
```

```tsx tab=react
import { MList, MListItem, MStatIcon } from '@meghjs/meghui-react';

export function Notifications({ failures }: { failures: number }) {
  return (
    <MList>
      <MListItem href="/jobs/sync-stock" unread meta="1m">
        <MStatIcon icon="alert" tone="red" /><span>Job <strong>SyncStock</strong> failed {failures} times</span>
      </MListItem>
      <MListItem href="/backups" meta="1d">
        <MStatIcon icon="check" tone="green" /><span>Backup finished</span>
      </MListItem>
    </MList>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MIcon, MList, MListItem, MListLink, MListMeta } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-notifications',
  imports: [MIcon, MList, MListItem, MListLink, MListMeta],
  template: `
    <ul mList>
      <li mListItem unread>
        <a mListLink href="/jobs/sync-stock">
          <span class="m-stat-icon is-red"><m-icon name="alert" /></span>
          <span>Job <strong>SyncStock</strong> failed {{ failures() }} times</span>
          <span mListMeta>1m</span>
        </a>
      </li>
      <li mListItem><a mListLink href="/backups"><span>Backup finished</span><span mListMeta>1d</span></a></li>
    </ul>
  `,
})
export class Notifications {
  readonly failures = input(0);
}
```

```vue tab=vue
<script setup lang="ts">
import { MList, MListItem, MStatIcon } from '@meghjs/meghui-vue';

defineProps<{ failures: number }>();
</script>

<template>
  <MList>
    <MListItem href="/jobs/sync-stock" unread meta="1m">
      <MStatIcon icon="alert" tone="red" /><span>Job <strong>SyncStock</strong> failed {{ failures }} times</span>
    </MListItem>
    <MListItem href="/backups" meta="1d">
      <MStatIcon icon="check" tone="green" /><span>Backup finished</span>
    </MListItem>
  </MList>
</template>
```

## Checklist

:::preview
<div class="m-card" style="max-width:460px">
  <div class="m-card-header"><h3>Get started</h3><span class="m-spacer"></span><span class="m-muted m-text-xs m-mono">2 of 4</span></div>
  <ol class="m-checklist">
    <li class="is-done"><div><strong>Create a workspace</strong><p>Shop Events, ap-southeast-5</p></div></li>
    <li class="is-done"><div><strong>Connect a transport</strong><p>Redis at redis://cache:6379</p></div></li>
    <li class="is-active"><div><strong>Start a worker</strong><p>Run <code>megh worker:run</code> next to your app.</p></div><button class="m-btn m-btn-primary m-btn-sm" data-copy="megh worker:run">Copy command</button></li>
    <li><div><strong>Invite your team</strong><p>Members see jobs, failures and alerts.</p></div></li>
  </ol>
</div>
:::

```html tab=html
<ol class="m-checklist">
  <li class="is-done"><div><strong>Create a workspace</strong><p>Shop Events, ap-southeast-5</p></div></li>
  <li class="is-active">
    <div><strong>Start a worker</strong><p>Run <code>megh worker:run</code> next to your app.</p></div>
    <button class="m-btn m-btn-primary m-btn-sm" data-copy="megh worker:run">Copy command</button>
  </li>
  <li><div><strong>Invite your team</strong><p>Members see jobs, failures and alerts.</p></div></li>
</ol>
```

```tsx tab=react
import { MButton, MChecklist } from '@meghjs/meghui-react';

export function GetStarted({ onCopyCommand }: { onCopyCommand: () => void }) {
  return (
    <MChecklist items={[
      { title: 'Create a workspace', description: 'Shop Events, ap-southeast-5', done: true },
      { title: 'Start a worker', description: 'Run megh worker:run next to your app.', active: true,
        action: <MButton variant="primary" size="sm" onClick={onCopyCommand}>Copy command</MButton> },
      { title: 'Invite your team', description: 'Members see jobs, failures and alerts.' },
    ]} />
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MButton, MChecklist, MChecklistItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-get-started',
  imports: [MButton, MChecklist, MChecklistItem],
  template: `
    <ol mChecklist>
      <li mChecklistItem title="Create a workspace" text="Shop Events, ap-southeast-5" state="done"></li>
      <li mChecklistItem title="Start a worker" text="Run megh worker:run next to your app." state="active">
        <button mButton variant="primary" size="sm" (click)="copyCommand.emit()">Copy command</button>
      </li>
      <li mChecklistItem title="Invite your team" text="Members see jobs, failures and alerts."></li>
    </ol>
  `,
})
export class GetStarted {
  readonly copyCommand = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton, MChecklist, type ChecklistStep } from '@meghjs/meghui-vue';

const emit = defineEmits<{ copyCommand: [] }>();

const steps: ChecklistStep[] = [
  { title: 'Create a workspace', description: 'Shop Events, ap-southeast-5', done: true },
  { title: 'Start a worker', description: 'Run megh worker:run next to your app.', active: true },
  { title: 'Invite your team', description: 'Members see jobs, failures and alerts.' },
];
</script>

<template>
  <MChecklist :items="steps">
    <template #action="{ item }">
      <MButton v-if="item.active" variant="primary" size="sm" @click="emit('copyCommand')">Copy command</MButton>
    </template>
  </MChecklist>
</template>
```

Done steps get a tick, the active step is highlighted, and the rest are numbered. In Vue, the
`#description` and `#action` slots (`{ item, index }`) render a step's description or button.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `ul.m-list`, `li.is-unread`, `a.m-list-link`, `.m-list-meta`; `ol.m-checklist`, `li.is-done` / `.is-active` |
| React | `MList` (every `<ul>` prop); `MListItem`: `href`, `unread`, `meta`; `MChecklist`: `items` (`title`, `description`, `done`, `active`, `action`) |
| Angular | `ul[mList]` / `ol[mList]`, `li[mListItem]` (`unread`), `[mListLink]`, `[mListMeta]`; `ol[mChecklist]`, `li[mChecklistItem]`: `title`, `text`, `state` (`done` / `active`) |
| Vue | `MList`; `MListItem`: `href`, `unread`, `meta` (or `#meta`); `MChecklist`: `items` (`title`, `description`, `done`, `active`, `action`); slots `#description`, `#action` (`{ item, index }`) |
