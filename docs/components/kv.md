---
title: Key-value list
icon: align-left
group: Data display
order: 2
---

# Key-value list

A key-value list shows the facts of one record as label and value pairs: an order, a job, a worker. Labels
sit in a narrow mono column on the left, values on the right.

## Record details

:::preview
<div class="m-card" style="max-width:420px">
  <div class="m-card-header"><h3>Order #1042</h3><span class="m-badge m-badge-success m-ml-auto">Paid</span></div>
  <div class="m-card-body">
    <dl class="m-kv">
      <dt>Customer</dt><dd>Humasha Iqra</dd>
      <dt>Total</dt><dd class="m-mono">RM 249.00</dd>
      <dt>Items</dt><dd>3 · <a href="#">view</a></dd>
      <dt>Handled by</dt><dd class="m-mono m-text-sm">web-2:41 · worker-1</dd>
      <dt>Placed</dt><dd>8 Dec 2026, 12:04</dd>
    </dl>
  </div>
</div>
:::

```html tab=html
<dl class="m-kv">
  <dt>Customer</dt><dd>Humasha Iqra</dd>
  <dt>Total</dt><dd class="m-mono">RM 249.00</dd>
  <dt>Items</dt><dd>3 · <a href="/orders/1042/items">view</a></dd>
  <dt>Placed</dt><dd>8 Dec 2026, 12:04</dd>
</dl>
```

```tsx tab=react
import { MKv } from '@meghjs/meghui-react';

interface Order { id: number; customer: string; total: string; items: number; placed: string }

export function OrderDetails({ order }: { order: Order }) {
  return (
    <MKv items={[
      ['Customer', order.customer],
      ['Total', <span className="m-mono">{order.total}</span>],
      ['Items', <>{order.items} · <a href={`/orders/${order.id}/items`}>view</a></>],
      ['Placed', order.placed],
    ]} />
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MKv } from '@meghjs/meghui-angular';

interface Order { id: number; customer: string; total: string; items: number; placed: string }

@Component({
  selector: 'app-order-details',
  imports: [MKv],
  template: `<m-kv [items]="rows()" />`,
})
export class OrderDetails {
  readonly order = input.required<Order>();
  protected readonly rows = computed<Array<[string, string | number]>>(() => [
    ['Customer', this.order().customer],
    ['Total', this.order().total],
    ['Items', this.order().items],
    ['Placed', this.order().placed],
  ]);
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MKv } from '@meghjs/meghui-vue';

interface Order { id: number; customer: string; total: string; items: number; placed: string }

const props = defineProps<{ order: Order }>();
const rows = computed<Array<[string, string | number]>>(() => [
  ['Customer', props.order.customer],
  ['Total', props.order.total],
  ['Items', props.order.items],
  ['Placed', props.order.placed],
]);
</script>

<template>
  <MKv :items="rows">
    <template #value="{ term, value }">
      <span v-if="term === 'Total'" class="m-mono">{{ value }}</span>
      <template v-else-if="term === 'Items'">{{ value }} · <a :href="`/orders/${order.id}/items`">view</a></template>
      <template v-else>{{ value }}</template>
    </template>
  </MKv>
</template>
```

Values wrap anywhere, so long ids and URLs don't push the card wider. In Angular `m-kv` takes plain text
and numbers; for links or badges in a value, write the `dl.m-kv` markup yourself. In Vue, the `#term` and
`#value` slots (`{ term, value, index }`) render a pair's label or value.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dl.m-kv` with `dt` / `dd` pairs |
| React | `MKv`: `items` (`[label, value]` pairs of any node), plus every `<dl>` prop |
| Angular | `<m-kv>`: `items` (`[string, string \| number]` pairs) |
| Vue | `MKv`: `items` (`[label, value]` pairs); slots `#term`, `#value` (`{ term, value, index }`) |
