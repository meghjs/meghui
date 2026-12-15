---
title: Drawer
icon: panel-left
group: Overlays
order: 2
---

# Drawer

A drawer is a panel that slides in from an edge of the screen. Use it for filters, settings or a record's
details, when the user should keep the page in view. It is a native `<dialog>`, like the modal.

## Right (default)

:::preview
<button class="m-btn" data-open="doc-drawer-filters"><svg class="m-icon"><use href="#i-filter"/></svg> Filters</button>

<dialog class="m-drawer" id="doc-drawer-filters" aria-labelledby="doc-drawer-filters-title">
  <div class="m-modal-head"><h3 id="doc-drawer-filters-title">Filters</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-modal-body m-stack">
    <div class="m-field"><span class="m-label">State</span>
      <label class="m-check"><input type="checkbox" checked> Running</label>
      <label class="m-check"><input type="checkbox"> Retrying</label>
      <label class="m-check"><input type="checkbox"> Failed</label>
    </div>
    <div class="m-field"><label class="m-label" for="doc-drawer-queue">Queue</label><select class="m-select" id="doc-drawer-queue"><option>Any</option><option>email</option><option>reports</option></select></div>
  </div>
  <div class="m-modal-foot"><button class="m-btn m-btn-ghost" data-close>Reset</button><button class="m-btn m-btn-primary" data-close>Apply filters</button></div>
</dialog>
:::

```html tab=html
<button class="m-btn" data-open="filters"><svg class="m-icon"><use href="#i-filter"/></svg> Filters</button>

<dialog class="m-drawer" id="filters" aria-labelledby="filters-title">
  <div class="m-modal-head">
    <h3 id="filters-title">Filters</h3>
    <button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button>
  </div>
  <div class="m-modal-body m-stack">…</div>
  <div class="m-modal-foot">
    <button class="m-btn m-btn-ghost" data-close>Reset</button>
    <button class="m-btn m-btn-primary" data-close>Apply filters</button>
  </div>
</dialog>
```

```tsx tab=react
import { useState } from 'react';
import { MButton, MCheckbox, MDrawer, MField, MSelect } from '@meghjs/meghui-react';

interface JobFilters { failedOnly: boolean; queue: string }
const NO_FILTERS: JobFilters = { failedOnly: false, queue: '' };

export function FiltersDrawer({ onApply }: { onApply: (filters: JobFilters) => void }) {
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState<JobFilters>(NO_FILTERS);

  function apply() {
    onApply(filters);
    setOpen(false);
  }

  return (
    <>
      <MButton icon="filter" onClick={() => setOpen(true)}>Filters</MButton>
      <MDrawer
        open={open}
        onOpenChange={setOpen}
        title="Filters"
        bodyClassName="m-stack"
        footer={<>
          <MButton variant="ghost" onClick={() => setFilters(NO_FILTERS)}>Reset</MButton>
          <MButton variant="primary" onClick={apply}>Apply filters</MButton>
        </>}
      >
        <MCheckbox label="Failed jobs only" checked={filters.failedOnly} onChange={(e) => setFilters({ ...filters, failedOnly: e.target.checked })} />
        <MField label="Queue">
          <MSelect options={['email', 'reports']} placeholder="Any" value={filters.queue} onChange={(e) => setFilters({ ...filters, queue: e.target.value })} />
        </MField>
      </MDrawer>
    </>
  );
}
```

```ts tab=angular
import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MButton, MCheckbox, MDrawer, MField, MIcon, MModalFooter, MSelect } from '@meghjs/meghui-angular';

interface JobFilters { failedOnly: boolean; queue: string }

@Component({
  selector: 'app-filters-drawer',
  imports: [FormsModule, MButton, MCheckbox, MDrawer, MField, MIcon, MModalFooter, MSelect],
  template: `
    <button mButton (click)="open.set(true)"><m-icon name="filter" /> Filters</button>
    <m-drawer [(open)]="open" title="Filters" bodyClass="m-stack">
      <m-checkbox label="Failed jobs only" [(ngModel)]="failedOnly" />
      <m-field label="Queue" for="filter-queue">
        <select mSelect id="filter-queue" [(ngModel)]="queue">
          <option value="">Any</option>
          <option value="email">email</option>
          <option value="reports">reports</option>
        </select>
      </m-field>
      <div mModalFooter>
        <button mButton variant="ghost" (click)="reset()">Reset</button>
        <button mButton variant="primary" (click)="apply()">Apply filters</button>
      </div>
    </m-drawer>
  `,
})
export class FiltersDrawer {
  readonly applied = output<JobFilters>();
  protected readonly open = signal(false);
  protected failedOnly = false;
  protected queue = '';

  reset() {
    this.failedOnly = false;
    this.queue = '';
  }

  apply() {
    this.applied.emit({ failedOnly: this.failedOnly, queue: this.queue });
    this.open.set(false);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { MButton, MCheckbox, MDrawer, MField, MSelect } from '@meghjs/meghui-vue';

interface JobFilters { failedOnly: boolean; queue: string }

const emit = defineEmits<{ apply: [filters: JobFilters] }>();
const open = ref(false);
const filters = reactive<JobFilters>({ failedOnly: false, queue: '' });

function reset() {
  Object.assign(filters, { failedOnly: false, queue: '' });
}

function apply() {
  emit('apply', { ...filters });
  open.value = false;
}
</script>

<template>
  <MButton icon="filter" @click="open = true">Filters</MButton>
  <MDrawer v-model:open="open" title="Filters" body-class="m-stack">
    <MCheckbox v-model="filters.failedOnly" label="Failed jobs only" />
    <MField label="Queue">
      <MSelect v-model="filters.queue" :options="['email', 'reports']" placeholder="Any" />
    </MField>
    <template #footer>
      <MButton variant="ghost" @click="reset">Reset</MButton>
      <MButton variant="primary" @click="apply">Apply filters</MButton>
    </template>
  </MDrawer>
</template>
```

```csharp tab=wpf
// Slides in from the right; same API as MeghDialog, Width defaults to 420.
await new MeghDrawer { Header = "Filters", Content = panel, Footer = buttons }.ShowAsync();
```

## Other edges and sizes

:::preview
<button class="m-btn" data-open="doc-drawer-left"><svg class="m-icon"><use href="#i-panel-left"/></svg> Left: menu</button>
<button class="m-btn" data-open="doc-drawer-bottom"><svg class="m-icon"><use href="#i-share"/></svg> Bottom: share</button>

<dialog class="m-drawer m-drawer-left" id="doc-drawer-left" aria-labelledby="doc-drawer-left-title">
  <div class="m-modal-head"><h3 id="doc-drawer-left-title">Menu</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-modal-body">
    <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-dashboard"/></svg> Dashboard</a>
    <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-layers"/></svg> Jobs</a>
    <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-server"/></svg> Workers</a>
  </div>
</dialog>

<dialog class="m-drawer m-drawer-bottom" id="doc-drawer-bottom" aria-labelledby="doc-drawer-bottom-title">
  <div class="m-modal-head"><h3 id="doc-drawer-bottom-title">Share report</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-modal-body"><div class="m-input-group"><input class="m-input" value="https://megh.app/r/8812" readonly aria-label="Link"><button class="m-btn" data-copy="https://megh.app/r/8812"><svg class="m-icon"><use href="#i-copy"/></svg> Copy</button></div></div>
  <div class="m-modal-foot"><button class="m-btn m-btn-primary" data-close>Done</button></div>
</dialog>
:::

```html tab=html
<dialog class="m-drawer m-drawer-left" id="menu">…</dialog>
<dialog class="m-drawer m-drawer-bottom" id="share">…</dialog>
<dialog class="m-drawer m-drawer-top" id="search">…</dialog>
<dialog class="m-drawer m-drawer-lg" id="job-detail">…</dialog>
```

```tsx tab=react
import { useState } from 'react';
import { MButton, MDrawer, MInput } from '@meghjs/meghui-react';

export function ReportDrawers({ shareUrl, lastError }: { shareUrl: string; lastError: string }) {
  const [menu, setMenu] = useState(false);
  const [share, setShare] = useState(false);
  const [detail, setDetail] = useState(false);

  return (
    <>
      <MButton icon="panel-left" onClick={() => setMenu(true)}>Menu</MButton>
      <MButton icon="share" onClick={() => setShare(true)}>Share</MButton>
      <MButton onClick={() => setDetail(true)}>Job details</MButton>
      <MDrawer open={menu} onOpenChange={setMenu} side="left" title="Menu">
        <a href="/" className="m-sidebar-link">Dashboard</a>
        <a href="/jobs" className="m-sidebar-link">Jobs</a>
      </MDrawer>
      <MDrawer open={share} onOpenChange={setShare} side="bottom" title="Share report">
        <MInput value={shareUrl} readOnly aria-label="Link" />
      </MDrawer>
      <MDrawer open={detail} onOpenChange={setDetail} size="lg" title="SendReceipt#8812">
        <pre className="m-mono">{lastError}</pre>
      </MDrawer>
    </>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MButton, MDrawer, MIcon, MInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-report-drawers',
  imports: [MButton, MDrawer, MIcon, MInput],
  template: `
    <button mButton (click)="menu.set(true)"><m-icon name="panel-left" /> Menu</button>
    <button mButton (click)="share.set(true)"><m-icon name="share" /> Share</button>
    <button mButton (click)="detail.set(true)">Job details</button>
    <m-drawer [(open)]="menu" side="left" title="Menu">
      <a href="/" class="m-sidebar-link">Dashboard</a>
      <a href="/jobs" class="m-sidebar-link">Jobs</a>
    </m-drawer>
    <m-drawer [(open)]="share" side="bottom" title="Share report">
      <input mInput [value]="shareUrl()" readonly aria-label="Link" />
    </m-drawer>
    <m-drawer [(open)]="detail" size="lg" title="SendReceipt#8812">
      <pre class="m-mono">{{ lastError() }}</pre>
    </m-drawer>
  `,
})
export class ReportDrawers {
  readonly shareUrl = input.required<string>();
  readonly lastError = input.required<string>();
  protected readonly menu = signal(false);
  protected readonly share = signal(false);
  protected readonly detail = signal(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MDrawer, MInput } from '@meghjs/meghui-vue';

defineProps<{ shareUrl: string; lastError: string }>();
const menu = ref(false);
const share = ref(false);
const detail = ref(false);
</script>

<template>
  <MButton icon="panel-left" @click="menu = true">Menu</MButton>
  <MButton icon="share" @click="share = true">Share</MButton>
  <MButton @click="detail = true">Job details</MButton>
  <MDrawer v-model:open="menu" side="left" title="Menu">
    <a href="/" class="m-sidebar-link">Dashboard</a>
    <a href="/jobs" class="m-sidebar-link">Jobs</a>
  </MDrawer>
  <MDrawer v-model:open="share" side="bottom" title="Share report">
    <MInput :model-value="shareUrl" readonly aria-label="Link" />
  </MDrawer>
  <MDrawer v-model:open="detail" size="lg" title="SendReceipt#8812">
    <pre class="m-mono">{{ lastError }}</pre>
  </MDrawer>
</template>
```

```csharp tab=wpf
// Always from the right; set Width for a wider panel.
await new MeghDrawer { Header = "SendReceipt#8812", Content = detail, Width = 640 }.ShowAsync();
```

`.m-drawer-lg` makes a side drawer 640px wide. WPF drawers always slide in from the right.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dialog.m-drawer` + `m-drawer-left` / `-top` / `-bottom`, `m-drawer-lg`; `m-modal-head`, `m-modal-body`, `m-modal-foot`; `data-open="id"`, `data-close` |
| React | `MDrawer`: `open`, `onOpenChange`, `title`, `footer`, `side`, `size`, `closeOnBackdrop`, `closeButton`, `bodyClassName` |
| Angular | `<m-drawer>`: `[(open)]`, `title`, `side`, `size`, `closeOnBackdrop`, `showClose`, `bodyClass`; footer in `[mModalFooter]` |
| Vue | `MDrawer`: `v-model:open`, `title` (or `#title` slot), `side`, `size`, `closeOnBackdrop`, `closeButton`, `bodyClass`; footer in the `#footer` slot |
| WPF | `MeghDrawer` (same as `MeghDialog`): `Header`, `Content`, `Footer`, `CloseOnBackdrop`, `CloseOnEscape`, `ShowCloseButton`, `ShowAsync()`, `Close(result)` |
