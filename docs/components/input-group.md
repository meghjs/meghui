---
title: Input group
icon: columns
group: Forms
order: 9
---

# Input group

An input group joins an input to fixed text or a button on either side: a URL prefix, a unit, or
a copy or search button.

## Addons

:::preview
<div class="m-field">
  <label class="m-label" for="ig-host">Host</label>
  <div class="m-input-group"><span class="m-input-addon">https://</span><input class="m-input" id="ig-host" value="shop.example.com"></div>
</div>
<div class="m-field">
  <label class="m-label" for="ig-timeout">Job timeout</label>
  <div class="m-input-group"><input class="m-input" id="ig-timeout" type="number" value="30"><span class="m-input-addon">seconds</span></div>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="host">Host</label>
  <div class="m-input-group">
    <span class="m-input-addon">https://</span>
    <input class="m-input" id="host" value="shop.example.com">
  </div>
</div>
<div class="m-field">
  <label class="m-label" for="timeout">Job timeout</label>
  <div class="m-input-group">
    <input class="m-input" id="timeout" type="number" value="30">
    <span class="m-input-addon">seconds</span>
  </div>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MInput, MInputAddon, MInputGroup } from '@meghjs/meghui-react';

export function EndpointFields() {
  const [host, setHost] = useState<string>('shop.example.com');
  const [timeoutSecs, setTimeoutSecs] = useState<number>(30);

  return (
    <>
      <MField label="Host">
        <MInputGroup>
          <MInputAddon>https://</MInputAddon>
          <MInput value={host} onChange={(e) => setHost(e.target.value)} />
        </MInputGroup>
      </MField>
      <MField label="Job timeout">
        <MInputGroup>
          <MInput type="number" value={timeoutSecs} onChange={(e) => setTimeoutSecs(e.target.valueAsNumber)} />
          <MInputAddon>seconds</MInputAddon>
        </MInputGroup>
      </MField>
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MField, MInput, MInputAddon, MInputGroup } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-endpoint-fields',
  imports: [ReactiveFormsModule, MField, MInput, MInputAddon, MInputGroup],
  template: `
    <form [formGroup]="form">
      <m-field label="Host" for="host">
        <div mInputGroup>
          <span mInputAddon>https://</span>
          <input mInput id="host" formControlName="host" />
        </div>
      </m-field>
      <m-field label="Job timeout" for="timeout">
        <div mInputGroup>
          <input mInput id="timeout" type="number" formControlName="timeout" />
          <span mInputAddon>seconds</span>
        </div>
      </m-field>
    </form>
  `,
})
export class EndpointFields {
  protected readonly form = new FormGroup({
    host: new FormControl('shop.example.com', { nonNullable: true }),
    timeout: new FormControl(30, { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MInput, MInputAddon, MInputGroup } from '@meghjs/meghui-vue';

const host = ref('shop.example.com');
const timeoutSecs = ref<number | ''>(30);
</script>

<template>
  <MField label="Host">
    <MInputGroup>
      <MInputAddon>https://</MInputAddon>
      <MInput v-model="host" />
    </MInputGroup>
  </MField>
  <MField label="Job timeout">
    <MInputGroup>
      <MInput v-model="timeoutSecs" type="number" />
      <MInputAddon>seconds</MInputAddon>
    </MInputGroup>
  </MField>
</template>
```

## With a button

:::preview
<div class="m-field">
  <label class="m-label" for="ig-link">Invite link</label>
  <div class="m-input-group"><input class="m-input" id="ig-link" value="https://megh.app/r/8812" readonly><button class="m-btn"><svg class="m-icon"><use href="#i-copy"/></svg> Copy</button></div>
</div>
:::

```html tab=html
<div class="m-input-group">
  <input class="m-input" value="https://megh.app/r/8812" readonly aria-label="Invite link">
  <button class="m-btn" data-toast="Link copied" data-toast-type="success">
    <svg class="m-icon"><use href="#i-copy"/></svg> Copy
  </button>
</div>
```

```tsx tab=react
import { MButton, MInput, MInputGroup } from '@meghjs/meghui-react';

export function InviteLink({ inviteUrl }: { inviteUrl: string }) {
  const copyLink = () => navigator.clipboard.writeText(inviteUrl);

  return (
    <MInputGroup>
      <MInput value={inviteUrl} readOnly aria-label="Invite link" />
      <MButton icon="copy" onClick={copyLink}>Copy</MButton>
    </MInputGroup>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MButton, MIcon, MInput, MInputGroup } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invite-link',
  imports: [MButton, MIcon, MInput, MInputGroup],
  template: `
    <div mInputGroup>
      <input mInput [value]="inviteUrl()" readonly aria-label="Invite link" />
      <button mButton type="button" (click)="copyLink()"><m-icon name="copy" /> Copy</button>
    </div>
  `,
})
export class InviteLink {
  readonly inviteUrl = input.required<string>();

  copyLink() {
    return navigator.clipboard.writeText(this.inviteUrl());
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton, MInput, MInputGroup } from '@meghjs/meghui-vue';

const props = defineProps<{ inviteUrl: string }>();
const copyLink = () => navigator.clipboard.writeText(props.inviteUrl);
</script>

<template>
  <MInputGroup>
    <MInput :model-value="inviteUrl" readonly aria-label="Invite link" />
    <MButton icon="copy" @click="copyLink">Copy</MButton>
  </MInputGroup>
</template>
```

The first and last items get the rounded corners, so any mix of addons, inputs and buttons lines up.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-input-group` around `m-input`, `m-input-addon` and `m-btn` |
| React | `MInputGroup`, `MInputAddon` (plain `div` / `span` props) |
| Angular | `[mInputGroup]`, `[mInputAddon]` |
| Vue | `MInputGroup`, `MInputAddon` (no props; content in the default slot) |
