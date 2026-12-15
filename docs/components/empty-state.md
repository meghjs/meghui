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

<MEmpty className="m-card" icon="inbox" title="No invoices yet">
  <p className="m-muted">Invoices you send will show here.</p>
  <MButton variant="primary" icon="plus">New invoice</MButton>
</MEmpty>
```

```html tab=angular
<m-empty card icon="inbox" title="No invoices yet" text="Invoices you send will show here.">
  <button mButton variant="primary"><m-icon name="plus" /> New invoice</button>
</m-empty>
```

In React a plain string child becomes the muted line: `<MEmpty icon="users" title="No users yet">People who sign up will show here.</MEmpty>`.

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
<MCard>
  <MCardHeader title="Workers" />
  <MEmpty icon="server" title="No workers running">
    <p className="m-muted">Start one with <code>megh worker:run</code>.</p>
  </MEmpty>
</MCard>
```

```html tab=angular
<m-card>
  <m-card-header title="Workers" />
  <m-empty icon="server" title="No workers running">
    <p class="m-muted">Start one with <code>megh worker:run</code>.</p>
  </m-empty>
</m-card>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-empty` (add `m-card` to make it a card) with an `m-stat-icon`, an `<h3>` and a `<p class="m-muted">` |
| React | `icon`, `title`, children (a string becomes the muted line), plus every `<div>` prop |
| Angular | `icon`, `title`, `text`, `card` |
