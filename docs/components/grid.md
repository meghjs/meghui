---
title: Grid
icon: grid
group: Layout
order: 3
---

# Grid

Layout helpers for the inside of a page: a centered container, a grid with fixed, auto or
12-column tracks, a vertical stack and a wrapping row. Breakpoints are mobile first: a `-sm`, `-md`,
`-lg` or `-xl` class applies from 640, 768, 1024 or 1280px up.

## Columns

:::preview
<div class="docs-block m-stack">
  <div class="m-grid m-grid-3">
    <div class="m-card m-card-body"><div class="m-stat-label">Users</div><div class="m-stat-value">1,284</div></div>
    <div class="m-card m-card-body"><div class="m-stat-label">Invoices</div><div class="m-stat-value">312</div></div>
    <div class="m-card m-card-body"><div class="m-stat-label">Failed jobs</div><div class="m-stat-value">3</div></div>
  </div>
  <div class="m-grid m-grid-auto m-grid-auto-sm m-gap-2">
    <span class="m-chip">email</span><span class="m-chip">reports</span><span class="m-chip">exports</span><span class="m-chip">webhooks</span><span class="m-chip">billing</span>
  </div>
</div>
:::

```html tab=html
<div class="m-grid m-grid-3">
  <div class="m-card m-card-body">Users</div>
  <div class="m-card m-card-body">Invoices</div>
  <div class="m-card m-card-body">Failed jobs</div>
</div>

<!-- as many columns of at least 160px as fit -->
<div class="m-grid m-grid-auto m-grid-auto-sm m-gap-2">…</div>

<!-- 1 column on phones, 2 from 640px, 4 from 1024px -->
<div class="m-grid m-grid-1 m-grid-sm-2 m-grid-lg-4">…</div>
```

```tsx tab=react
import { MGrid, MCard, MChip } from '@meghjs/meghui-react';

export function QueueOverview({ queues }: { queues: string[] }) {
  return (
    <>
      <MGrid cols={3}>
        <MCard body>Users</MCard>
        <MCard body>Invoices</MCard>
        <MCard body>Failed jobs</MCard>
      </MGrid>
      <MGrid cols="auto" min="160px" gap={2}>
        {queues.map((q) => <MChip key={q}>{q}</MChip>)}
      </MGrid>
    </>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MGrid, MCard, MChip } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-queue-overview',
  imports: [MGrid, MCard, MChip],
  template: `
    <m-grid [cols]="3">
      <m-card body>Users</m-card>
      <m-card body>Invoices</m-card>
      <m-card body>Failed jobs</m-card>
    </m-grid>
    <m-grid cols="auto" min="160px" [gap]="2">
      @for (q of queues(); track q) { <m-chip>{{ q }}</m-chip> }
    </m-grid>
  `,
})
export class QueueOverview {
  readonly queues = input<string[]>([]);
}
```

```vue tab=vue
<script setup lang="ts">
import { MGrid, MCard, MChip } from '@meghjs/meghui-vue';

defineProps<{ queues: string[] }>();
</script>

<template>
  <MGrid :cols="3">
    <MCard body>Users</MCard>
    <MCard body>Invoices</MCard>
    <MCard body>Failed jobs</MCard>
  </MGrid>
  <MGrid cols="auto" min="160px" :gap="2">
    <MChip v-for="q in queues" :key="q">{{ q }}</MChip>
  </MGrid>
</template>
```

`m-grid-1` to `-6` and `-12` set the columns; `m-grid-auto` fills columns of at least `--grid-min`
(240px, `m-grid-auto-sm` 160px, `-lg` 320px). Gaps go from `m-gap-0` to `m-gap-6`. Three and four
columns drop to two under 960px.

## 12-column spans

:::preview
<div class="docs-block">
  <div class="m-grid m-grid-12">
    <div class="m-card m-card-body m-span-12 m-span-md-8">Invoice lines</div>
    <div class="m-card m-card-body m-span-12 m-span-md-4">Totals</div>
    <div class="m-card m-card-body m-span-6 m-span-lg-3">Paid</div>
    <div class="m-card m-card-body m-span-6 m-span-lg-3">Due</div>
    <div class="m-card m-card-body m-span-6 m-span-lg-3">Overdue</div>
    <div class="m-card m-card-body m-span-6 m-span-lg-3">Drafts</div>
  </div>
</div>
:::

```html tab=html
<div class="m-grid m-grid-12">
  <div class="m-span-12 m-span-md-8">Invoice lines</div>
  <div class="m-span-12 m-span-md-4">Totals</div>
  <div class="m-span-full">Notes</div>
</div>
```

```tsx tab=react
import { MGrid, MCol, MCard } from '@meghjs/meghui-react';

export function InvoiceLayout() {
  return (
    <MGrid cols={12}>
      <MCol span={12} md={8}><MCard body>Invoice lines</MCard></MCol>
      <MCol span={12} md={4}><MCard body>Totals</MCard></MCol>
      <MCol span="full"><MCard body>Notes</MCard></MCol>
    </MGrid>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MGrid, MCol, MCard } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-layout',
  imports: [MGrid, MCol, MCard],
  template: `
    <m-grid [cols]="12">
      <m-col [span]="12" [md]="8"><m-card body>Invoice lines</m-card></m-col>
      <m-col [span]="12" [md]="4"><m-card body>Totals</m-card></m-col>
      <m-col span="full"><m-card body>Notes</m-card></m-col>
    </m-grid>
  `,
})
export class InvoiceLayout {}
```

```vue tab=vue
<script setup lang="ts">
import { MGrid, MCol, MCard } from '@meghjs/meghui-vue';
</script>

<template>
  <MGrid :cols="12">
    <MCol :span="12" :md="8"><MCard body>Invoice lines</MCard></MCol>
    <MCol :span="12" :md="4"><MCard body>Totals</MCard></MCol>
    <MCol span="full"><MCard body>Notes</MCard></MCol>
  </MGrid>
</template>
```

## Stack, row and spacer

:::preview
<div class="docs-block m-stack" style="max-width:420px">
  <div class="m-row"><span class="m-badge m-badge-success">Paid</span><span class="m-badge">INV-1042</span><span class="m-spacer"></span><strong>$1,280.00</strong></div>
  <div class="m-row m-row-end"><button class="m-btn">Cancel</button><button class="m-btn m-btn-primary">Send invoice</button></div>
</div>
:::

```html tab=html
<div class="m-stack">
  <div class="m-row">
    <span class="m-badge m-badge-success">Paid</span>
    <span class="m-spacer"></span>
    <strong>$1,280.00</strong>
  </div>
  <div class="m-row m-row-end">
    <button class="m-btn">Cancel</button>
    <button class="m-btn m-btn-primary">Send invoice</button>
  </div>
</div>
```

```tsx tab=react
import { MStack, MRow, MButton, MBadge } from '@meghjs/meghui-react';

export function InvoiceFooter({ total, onSend }: { total: string; onSend: () => void }) {
  return (
    <MStack>
      <MRow>
        <MBadge variant="success">Paid</MBadge>
        <span className="m-spacer" />
        <strong>{total}</strong>
      </MRow>
      <MRow justify="end">
        <MButton>Cancel</MButton>
        <MButton variant="primary" onClick={onSend}>Send invoice</MButton>
      </MRow>
    </MStack>
  );
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MStack, MRow, MSpacer, MButton, MBadge } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-footer',
  imports: [MStack, MRow, MSpacer, MButton, MBadge],
  template: `
    <m-stack>
      <m-row>
        <m-badge variant="success">Paid</m-badge>
        <span mSpacer></span>
        <strong>{{ total() }}</strong>
      </m-row>
      <m-row justify="end">
        <button mButton>Cancel</button>
        <button mButton variant="primary" (click)="send.emit()">Send invoice</button>
      </m-row>
    </m-stack>
  `,
})
export class InvoiceFooter {
  readonly total = input.required<string>();
  readonly send = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MStack, MRow, MButton, MBadge } from '@meghjs/meghui-vue';

defineProps<{ total: string }>();
const emit = defineEmits<{ send: [] }>();
</script>

<template>
  <MStack>
    <MRow>
      <MBadge variant="success">Paid</MBadge>
      <span class="m-spacer" />
      <strong>{{ total }}</strong>
    </MRow>
    <MRow justify="end">
      <MButton>Cancel</MButton>
      <MButton variant="primary" @click="emit('send')">Send invoice</MButton>
    </MRow>
  </MStack>
</template>
```

`m-stack` is a column with gaps (`m-stack-sm`, `-lg`). `m-row` wraps and centers its items;
`m-row-between`, `m-row-end` and `m-row-nowrap` change that. `m-spacer` pushes what follows to the end.

## Container

:::preview
<div class="docs-block" style="border:1px dashed var(--border);border-radius:var(--radius-card);padding:12px 0">
  <div class="m-container m-container-sm"><div class="m-card m-card-body">Centered, at most 640px wide</div></div>
</div>
:::

```html tab=html
<div class="m-container m-container-sm">…</div>
```

```tsx tab=react
import { MContainer, MCard } from '@meghjs/meghui-react';

export function NarrowSection() {
  return (
    <MContainer size="sm">
      <MCard body>Centered, at most 640px wide</MCard>
    </MContainer>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MContainer, MCard } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-narrow-section',
  imports: [MContainer, MCard],
  template: `
    <m-container size="sm">
      <m-card body>Centered, at most 640px wide</m-card>
    </m-container>
  `,
})
export class NarrowSection {}
```

```vue tab=vue
<script setup lang="ts">
import { MContainer, MCard } from '@meghjs/meghui-vue';
</script>

<template>
  <MContainer size="sm">
    <MCard body>Centered, at most 640px wide</MCard>
  </MContainer>
</template>
```

`m-container` is 1200px; `-sm` 640, `-md` 960, `-lg` 1200, `-xl` 1440 and `-fluid` has no cap. Or set
`--container` yourself.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-container` + `-sm` / `-md` / `-lg` / `-xl` / `-fluid`, `--container`; `m-grid` + `m-grid-1…6` / `-12` / `-auto` (`-auto-sm`, `-auto-lg`, `--grid-min`), `m-grid-{bp}-1…6` / `-12`; `m-span-1…12`, `m-span-full`, `m-span-{bp}-1…12`; `m-gap-0…6`; `m-stack` + `-sm` / `-lg`; `m-row` + `-between` / `-end` / `-nowrap`; `m-spacer` |
| React | `MContainer` (`size`), `MGrid` (`cols`, `min`, `gap`), `MCol` (`span`, `sm`, `md`, `lg`, `xl`), `MStack` (`gap`), `MRow` (`justify`, `nowrap`) |
| Angular | `m-container` (`size`), `m-grid` (`cols`, `min`, `gap`), `m-col` (`span`, `sm`, `md`, `lg`, `xl`), `m-stack` (`gap`), `m-row` (`justify`, `nowrap`), `[mSpacer]`; each also as an attribute (`[mGrid]`, `[mCol]`, …) |
| Vue | `MContainer` (`size`), `MGrid` (`cols`, `min`, `gap`), `MCol` (`span`, `sm`, `md`, `lg`, `xl`), `MStack` (`gap`), `MRow` (`justify`, `nowrap`); use `class="m-spacer"` for the spacer |
