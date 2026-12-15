---
title: Steps
icon: git-commit
group: Navigation
order: 7
---

# Steps

A numbered row that shows where someone is in a multi-step flow, such as a setup wizard or checkout.
Steps before the current one are done, the current one is lit, and the rest are still to come.

## Wizard progress

:::preview
<ol class="m-steps">
  <li class="is-done">Account</li>
  <li class="is-done">Database</li>
  <li class="is-active" aria-current="step">Messaging</li>
  <li>Deploy</li>
</ol>
:::

```html tab=html
<ol class="m-steps">
  <li class="is-done">Account</li>
  <li class="is-done">Database</li>
  <li class="is-active" aria-current="step">Messaging</li>
  <li>Deploy</li>
</ol>
```

```tsx tab=react
import { MSteps } from '@meghjs/meghui-react';

const setupSteps = ['Account', 'Database', 'Messaging', 'Deploy'];

export function SetupProgress({ current }: { current: number }) {
  return <MSteps steps={setupSteps} current={current} />;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MSteps } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-setup-progress',
  imports: [MSteps],
  template: `<m-steps [steps]="steps" [current]="current()" />`,
})
export class SetupProgress {
  readonly current = input(0);
  protected readonly steps = ['Account', 'Database', 'Messaging', 'Deploy'];
}
```

```vue tab=vue
<script setup lang="ts">
import { MSteps } from '@meghjs/meghui-vue';

defineProps<{ current: number }>();
const steps = ['Account', 'Database', 'Messaging', 'Deploy'];
</script>

<template>
  <MSteps :steps="steps" :current="current" />
</template>
```

```xml tab=wpf
<megh:Steps Current="2">
  <sys:String>Account</sys:String>
  <sys:String>Database</sys:String>
  <sys:String>Messaging</sys:String>
  <sys:String>Deploy</sys:String>
</megh:Steps>
```

`current` counts from 0. Set it to the number of steps to mark every step done. In WPF, `sys` is
`xmlns:sys="clr-namespace:System;assembly=mscorlib"`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `ol.m-steps` of `li`, `.is-done`, `.is-active` |
| React | `MSteps`: `steps`, `current`, plus `<ol>` props |
| Angular | `<m-steps>`: `steps`, `current` |
| Vue | `MSteps`: `steps`, `current` |
| WPF | `megh:Steps` (an `ItemsControl`): `Current`, items or `ItemsSource` |
