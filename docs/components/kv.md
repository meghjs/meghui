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

<MKv items={[
  ['Customer', 'Humasha Iqra'],
  ['Total', <span className="m-mono">RM 249.00</span>],
  ['Items', <>3 · <a href="/orders/1042/items">view</a></>],
  ['Placed', '8 Dec 2026, 12:04'],
]} />
```

```html tab=angular
<m-kv [items]="[
  ['Customer', 'Humasha Iqra'],
  ['Total', 'RM 249.00'],
  ['Items', 3],
  ['Placed', '8 Dec 2026, 12:04'],
]" />
```

Values wrap anywhere, so long ids and URLs don't push the card wider. In Angular `m-kv` takes plain text
and numbers; for links or badges in a value, write the `dl.m-kv` markup yourself.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dl.m-kv` with `dt` / `dd` pairs |
| React | `MKv`: `items` (`[label, value]` pairs of any node), plus every `<dl>` prop |
| Angular | `<m-kv>`: `items` (`[string, string \| number]` pairs) |
