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
import { MAvatar, MPopover } from '@meghjs/meghui-react';

interface Member {
  name: string;
  initials: string;
  role: string;
  lastSignIn: string;
}

export function ProfileCard({ member }: { member: Member }) {
  return (
    <MPopover>
      <div className="m-row">
        <MAvatar initials={member.initials} status="online" />
        <div><strong className="m-text-strong">{member.name}</strong><div className="m-muted m-text-sm">{member.role} · online</div></div>
      </div>
      <p className="m-muted m-text-sm m-m-0">Last sign-in {member.lastSignIn}.</p>
    </MPopover>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MAvatar, MPopover } from '@meghjs/meghui-angular';

interface Member {
  name: string;
  initials: string;
  role: string;
  lastSignIn: string;
}

@Component({
  selector: 'app-profile-card',
  imports: [MAvatar, MPopover],
  template: `
    <div mPopover>
      <div class="m-row">
        <m-avatar [initials]="member().initials" status="online" />
        <div><strong class="m-text-strong">{{ member().name }}</strong><div class="m-muted m-text-sm">{{ member().role }} · online</div></div>
      </div>
      <p class="m-muted m-text-sm m-m-0">Last sign-in {{ member().lastSignIn }}.</p>
    </div>
  `,
})
export class ProfileCard {
  readonly member = input.required<Member>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MAvatar, MPopover } from '@meghjs/meghui-vue';

interface Member {
  name: string;
  initials: string;
  role: string;
  lastSignIn: string;
}

defineProps<{ member: Member }>();
</script>

<template>
  <MPopover>
    <div class="m-row">
      <MAvatar :initials="member.initials" status="online" />
      <div><strong class="m-text-strong">{{ member.name }}</strong><div class="m-muted m-text-sm">{{ member.role }} · online</div></div>
    </div>
    <p class="m-muted m-text-sm m-m-0">Last sign-in {{ member.lastSignIn }}.</p>
  </MPopover>
</template>
```

## Placing it

`.m-popover` on its own is `position: absolute`, with the arrow at its top left: put it inside a
`position: relative` parent, under the trigger, and show or hide it yourself. `.is-static` keeps it in the
flow of the page, as above. `MPopover` (React and Vue) and `mPopover` (Angular) always render the static card.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-popover` (absolute), `is-static` (in the flow) |
| React | `MPopover`: every `<div>` prop |
| Angular | `[mPopover]` on any element |
| Vue | `MPopover`: default slot; `class` and other attributes go on the card |
