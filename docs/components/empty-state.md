---
title: Empty state
icon: inbox
group: Containers
order: 4
---

# Empty state

An empty state fills the space where a list would be when it has nothing yet. Say what will show up
here and offer the one action that fills it.

## In a card

:::preview
<div class="m-card m-empty">
  <span class="m-stat-icon"><svg class="m-icon"><use href="#i-inbox"/></svg></span>
  <h3>No invoices yet</h3>
  <p class="m-muted">Invoices you send will show here.</p>
  <button class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-plus"/></svg> New invoice</button>
</div>
:::

```html tab=html
<div class="m-card m-empty">
  <span class="m-stat-icon"><svg class="m-icon"><use href="#i-inbox"/></svg></span>
  <h3>No invoices yet</h3>
  <p class="m-muted">Invoices you send will show here.</p>
  <button class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-plus"/></svg> New invoice</button>
</div>
```

```tsx tab=react
import { MEmpty, MButton } from '@meghjs/meghui-react';

export function NoInvoices({ onCreate }: { onCreate: () => void }) {
  return (
    <MEmpty className="m-card" icon="inbox" title="No invoices yet">
      <p className="m-muted">Invoices you send will show here.</p>
      <MButton variant="primary" icon="plus" onClick={onCreate}>New invoice</MButton>
    </MEmpty>
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MEmpty, MButton, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-no-invoices',
  imports: [MEmpty, MButton, MIcon],
  template: `
    <m-empty card icon="inbox" title="No invoices yet" text="Invoices you send will show here.">
      <button mButton variant="primary" (click)="create.emit()"><m-icon name="plus" /> New invoice</button>
    </m-empty>
  `,
})
export class NoInvoices {
  readonly create = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MEmpty, MButton } from '@meghjs/meghui-vue';

const emit = defineEmits<{ create: [] }>();
</script>

<template>
  <MEmpty class="m-card" icon="inbox" title="No invoices yet">
    <p class="m-muted">Invoices you send will show here.</p>
    <MButton variant="primary" icon="plus" @click="emit('create')">New invoice</MButton>
  </MEmpty>
</template>
```

In React and Vue a plain text child becomes the muted line: `<MEmpty icon="users" title="No users yet">People who sign up will show here.</MEmpty>`.

## Inside an existing card

Leave out `m-card` when the empty state sits inside a card that already has a header.

:::preview
<div class="m-card">
  <div class="m-card-header"><h3>Workers</h3></div>
  <div class="m-empty">
    <span class="m-stat-icon"><svg class="m-icon"><use href="#i-server"/></svg></span>
    <h3>No workers running</h3>
    <p class="m-muted">Start one with <code>megh worker:run</code>.</p>
  </div>
</div>
:::

```html tab=html
<div class="m-card">
  <div class="m-card-header"><h3>Workers</h3></div>
  <div class="m-empty">
    <span class="m-stat-icon"><svg class="m-icon"><use href="#i-server"/></svg></span>
    <h3>No workers running</h3>
    <p class="m-muted">Start one with <code>megh worker:run</code>.</p>
  </div>
</div>
```

```tsx tab=react
import { MCard, MCardHeader, MEmpty } from '@meghjs/meghui-react';

export function WorkersCard() {
  return (
    <MCard>
      <MCardHeader title="Workers" />
      <MEmpty icon="server" title="No workers running">
        <p className="m-muted">Start one with <code>megh worker:run</code>.</p>
      </MEmpty>
    </MCard>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MCard, MCardHeader, MEmpty } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-workers-card',
  imports: [MCard, MCardHeader, MEmpty],
  template: `
    <m-card>
      <m-card-header title="Workers" />
      <m-empty icon="server" title="No workers running">
        <p class="m-muted">Start one with <code>megh worker:run</code>.</p>
      </m-empty>
    </m-card>
  `,
})
export class WorkersCard {}
```

```vue tab=vue
<script setup lang="ts">
import { MCard, MCardHeader, MEmpty } from '@meghjs/meghui-vue';
</script>

<template>
  <MCard>
    <MCardHeader title="Workers" />
    <MEmpty icon="server" title="No workers running">
      <p class="m-muted">Start one with <code>megh worker:run</code>.</p>
    </MEmpty>
  </MCard>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-empty` (add `m-card` to make it a card) with an `m-stat-icon`, an `<h3>` and a `<p class="m-muted">` |
| React | `icon`, `title`, children (a string becomes the muted line), plus every `<div>` prop |
| Angular | `icon`, `title`, `text`, `card` |
| Vue | `icon`, `title` (or `#title` slot), default slot (plain text becomes the muted line); add `class="m-card"` for a card |
