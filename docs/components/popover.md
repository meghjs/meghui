---
title: Popover
icon: message
group: Overlays
order: 3
---

# Popover

A popover is a small floating card with an arrow, for extra details about the thing it points at: a user,
a job, a price. For one line of help text use a tooltip; for a list of actions use a dropdown.

## Profile card

:::preview
<div class="m-popover is-static">
  <div class="m-row" style="margin-bottom:.5rem"><span class="m-avatar">HI<span class="m-status is-online"></span></span><div><strong class="m-text-strong">Humasha Iqra</strong><div class="m-muted m-text-sm">Admin · online</div></div></div>
  <p class="m-muted m-text-sm m-m-0">Last sign-in 2 minutes ago from Kuala Lumpur.</p>
</div>
:::

```html tab=html
<div class="m-popover is-static">
  <div class="m-row">
    <span class="m-avatar">HI<span class="m-status is-online"></span></span>
    <div><strong class="m-text-strong">Humasha Iqra</strong><div class="m-muted m-text-sm">Admin · online</div></div>
  </div>
  <p class="m-muted m-text-sm m-m-0">Last sign-in 2 minutes ago from Kuala Lumpur.</p>
</div>
```

```tsx tab=react
import { MPopover, MAvatar } from '@meghjs/meghui-react';

<MPopover>
  <div className="m-row">
    <MAvatar initials="HI" status="online" />
    <div><strong className="m-text-strong">Humasha Iqra</strong><div className="m-muted m-text-sm">Admin · online</div></div>
  </div>
  <p className="m-muted m-text-sm m-m-0">Last sign-in 2 minutes ago from Kuala Lumpur.</p>
</MPopover>
```

```html tab=angular
<div mPopover>
  <div class="m-row">
    <m-avatar initials="HI" status="online" />
    <div><strong class="m-text-strong">Humasha Iqra</strong><div class="m-muted m-text-sm">Admin · online</div></div>
  </div>
  <p class="m-muted m-text-sm m-m-0">Last sign-in 2 minutes ago from Kuala Lumpur.</p>
</div>
```

## Placing it

`.m-popover` on its own is `position: absolute`, with the arrow at its top left: put it inside a
`position: relative` parent, under the trigger, and show or hide it yourself. `.is-static` keeps it in the
flow of the page, as above. `MPopover` and `mPopover` always render the static card.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-popover` (absolute), `is-static` (in the flow) |
| React | `MPopover`: every `<div>` prop |
| Angular | `[mPopover]` on any element |
