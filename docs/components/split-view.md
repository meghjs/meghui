---
title: Split view
icon: columns
group: Layout
order: 4
---

# Split view

A split view puts a list next to the item it opened: an inbox, tickets, failed jobs. The list keeps
its own scroll and the detail pane fills the rest. On phones it shows one pane at a time.

## List and detail

:::preview
<div class="docs-block" style="height:320px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card)">
<div class="m-shell m-shell-fixed" style="height:100%;min-height:0">
  <div class="m-app">
    <div class="m-split" style="--split-w:260px">
      <nav class="m-split-list" aria-label="Failed jobs">
        <div class="m-split-head"><strong>Failed jobs</strong><span class="m-spacer"></span><span class="m-badge m-badge-count m-badge-danger">3</span></div>
        <button type="button" class="m-split-item is-active" data-split-open><strong>send-invoice #4410</strong><br><span class="m-text-sm m-muted">SMTP timeout after 30s</span></button>
        <button type="button" class="m-split-item" data-split-open><strong>resize-image #4398</strong><br><span class="m-text-sm m-muted">File not found</span></button>
        <button type="button" class="m-split-item" data-split-open><strong>sync-users #4371</strong><br><span class="m-text-sm m-muted">Rate limited by the API</span></button>
      </nav>
      <article class="m-split-detail">
        <button type="button" class="m-btn m-btn-sm m-btn-ghost m-split-back" data-split-back><svg class="m-icon"><use href="#i-arrow-left"/></svg> Back</button>
        <h3 style="margin-top:0">send-invoice #4410</h3>
        <p class="m-muted">Failed on attempt 3 of 3 on worker-2.</p>
        <button class="m-btn m-btn-primary m-btn-sm"><svg class="m-icon"><use href="#i-refresh"/></svg> Retry</button>
      </article>
    </div>
  </div>
</div>
</div>
:::

```html tab=html
<div class="m-split">
  <nav class="m-split-list" aria-label="Failed jobs">
    <div class="m-split-head"><strong>Failed jobs</strong></div>
    <button type="button" class="m-split-item is-active" data-split-open>send-invoice #4410</button>
    <button type="button" class="m-split-item" data-split-open>resize-image #4398</button>
  </nav>
  <article class="m-split-detail">
    <button type="button" class="m-btn m-btn-sm m-btn-ghost m-split-back" data-split-back>
      <svg class="m-icon"><use href="#i-arrow-left"/></svg> Back
    </button>
    …
  </article>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MSplit, MSplitList, MSplitItem, MSplitDetail, MSplitBack } from '@meghjs/meghui-react';

interface Job { id: number; name: string; error: string }

export function FailedJobs({ jobs }: { jobs: Job[] }) {
  const [open, setOpen] = useState<Job | null>(null);

  return (
    <MSplit>
      <MSplitList header={<strong>Failed jobs</strong>} aria-label="Failed jobs">
        {jobs.map((j) => (
          <MSplitItem key={j.id} active={open?.id === j.id} onClick={() => setOpen(j)}>{j.name}</MSplitItem>
        ))}
      </MSplitList>
      <MSplitDetail>
        <MSplitBack />
        {open ? <><h3>{open.name}</h3><p>{open.error}</p></> : <p>Pick a job.</p>}
      </MSplitDetail>
    </MSplit>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MSplit, MSplitList, MSplitHead, MSplitItem, MSplitDetail, MSplitBack } from '@meghjs/meghui-angular';

interface Job { id: number; name: string; error: string }

@Component({
  selector: 'app-failed-jobs',
  imports: [MSplit, MSplitList, MSplitHead, MSplitItem, MSplitDetail, MSplitBack],
  template: `
    <m-split [(detail)]="showDetail">
      <nav mSplitList aria-label="Failed jobs">
        <div mSplitHead><strong>Failed jobs</strong></div>
        @for (j of jobs(); track j.id) {
          <button mSplitItem [active]="open()?.id === j.id" (click)="open.set(j)">{{ j.name }}</button>
        }
      </nav>
      <article mSplitDetail>
        <button mSplitBack>Back</button>
        @if (open(); as job) { <h3>{{ job.name }}</h3><p>{{ job.error }}</p> } @else { <p>Pick a job.</p> }
      </article>
    </m-split>
  `,
})
export class FailedJobs {
  readonly jobs = input<Job[]>([]);
  protected readonly open = signal<Job | null>(null);
  protected readonly showDetail = signal(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSplit, MSplitList, MSplitItem, MSplitDetail, MSplitBack } from '@meghjs/meghui-vue';

interface Job { id: number; name: string; error: string }

defineProps<{ jobs: Job[] }>();
const open = ref<Job | null>(null);
const showDetail = ref(false);
</script>

<template>
  <MSplit v-model:detail="showDetail">
    <MSplitList aria-label="Failed jobs">
      <template #header><strong>Failed jobs</strong></template>
      <MSplitItem v-for="j in jobs" :key="j.id" :active="open?.id === j.id" @click="open = j">{{ j.name }}</MSplitItem>
    </MSplitList>
    <MSplitDetail>
      <MSplitBack />
      <template v-if="open"><h3>{{ open.name }}</h3><p>{{ open.error }}</p></template>
      <p v-else>Pick a job.</p>
    </MSplitDetail>
  </MSplit>
</template>
```

On phones `is-detail` on `m-split` swaps the list for the detail pane. In HTML, `data-split-open`
on an item sets it (and moves `is-active`) and `data-split-back` clears it. In React, Angular and Vue,
clicking a split item shows the detail pane and the back button shows the list again. Bind
`[(detail)]` in Angular or `v-model:detail` in Vue, or pass `detail` with `onDetailChange` in React,
to read or set it yourself. The back button shows on phones only.

## List width

:::preview
<div class="docs-block" style="height:200px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-card);display:flex">
  <div class="m-split" style="--split-w:180px">
    <nav class="m-split-list" aria-label="Users">
      <button type="button" class="m-split-item is-active">Humasha Iqra</button>
      <button type="button" class="m-split-item">Jon Sato</button>
      <button type="button" class="m-split-item">Mira Khan</button>
    </nav>
    <article class="m-split-detail"><strong>Humasha Iqra</strong><p class="m-muted m-text-sm">Admin · last seen 2 minutes ago</p></article>
  </div>
</div>
:::

```html tab=html
<div class="m-split" style="--split-w: 180px">…</div>
```

```tsx tab=react
import { MSplit, MSplitList, MSplitItem, MSplitDetail } from '@meghjs/meghui-react';

export function SettingsSplit() {
  return (
    <MSplit listWidth="180px">
      <MSplitList aria-label="Settings">
        <MSplitItem active>Profile</MSplitItem>
        <MSplitItem>Billing</MSplitItem>
      </MSplitList>
      <MSplitDetail><h3>Profile</h3></MSplitDetail>
    </MSplit>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MSplit, MSplitList, MSplitItem, MSplitDetail } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-settings-split',
  imports: [MSplit, MSplitList, MSplitItem, MSplitDetail],
  template: `
    <m-split listWidth="180px">
      <nav mSplitList aria-label="Settings">
        <button mSplitItem active>Profile</button>
        <button mSplitItem>Billing</button>
      </nav>
      <article mSplitDetail><h3>Profile</h3></article>
    </m-split>
  `,
})
export class SettingsSplit {}
```

```vue tab=vue
<script setup lang="ts">
import { MSplit, MSplitList, MSplitItem, MSplitDetail } from '@meghjs/meghui-vue';
</script>

<template>
  <MSplit list-width="180px">
    <MSplitList aria-label="Settings">
      <MSplitItem active>Profile</MSplitItem>
      <MSplitItem>Billing</MSplitItem>
    </MSplitList>
    <MSplitDetail><h3>Profile</h3></MSplitDetail>
  </MSplit>
</template>
```

The list is 340px wide by default.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-split` + `is-detail`, `--split-w`; `m-split-list`, `m-split-head`, `m-split-item` + `is-active`, `m-split-detail`, `m-split-back`; `data-split-open`, `data-split-back` |
| React | `MSplit` (`detail`, `defaultDetail`, `onDetailChange`, `listWidth`), `MSplitList` (`header`), `MSplitItem` (`active`, plus every `<button>` prop), `MSplitDetail`, `MSplitBack` (children default "Back") |
| Angular | `m-split` (`[(detail)]`, `listWidth`), `[mSplitList]`, `[mSplitHead]`, `button[mSplitItem]` / `a[mSplitItem]` (`active`), `[mSplitDetail]`, `button[mSplitBack]` |
| Vue | `MSplit` (`v-model:detail`, `list-width`), `MSplitList` (`header`; `#header` slot), `MSplitItem` (`active`, `type`; `@click`), `MSplitDetail`, `MSplitBack` (default slot "Back"; `@click`) |
