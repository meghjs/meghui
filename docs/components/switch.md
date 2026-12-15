---
title: Switch
icon: toggle
group: Forms
order: 7
---

# Switch

A switch turns a setting on or off, and the change applies right away. For an option that is saved
with the rest of a form, a [checkbox](checkbox.html) reads better.

## On and off

:::preview
<div class="m-check-list">
  <label class="m-switch"><input type="checkbox" role="switch" checked><span class="m-track"></span> Run workers at startup</label>
  <label class="m-switch"><input type="checkbox" role="switch"><span class="m-track"></span> Debug logging</label>
</div>
:::

```html tab=html
<label class="m-switch"><input type="checkbox" role="switch" checked><span class="m-track"></span> Run workers at startup</label>
<label class="m-switch"><input type="checkbox" role="switch"><span class="m-track"></span> Debug logging</label>
```

```tsx tab=react
import { useState } from 'react';
import { MSwitch } from '@meghjs/meghui-react';

export function WorkerSwitches() {
  const [autostart, setAutostart] = useState<boolean>(true);
  const [debug, setDebug] = useState<boolean>(false);

  return (
    <>
      <MSwitch label="Run workers at startup" checked={autostart} onChange={(e) => setAutostart(e.target.checked)} />
      <MSwitch label="Debug logging" checked={debug} onChange={(e) => setDebug(e.target.checked)} />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MSwitch } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-worker-switches',
  imports: [FormsModule, MSwitch],
  template: `
    <m-switch label="Run workers at startup" [(ngModel)]="autostart" />
    <m-switch label="Debug logging" [(ngModel)]="debug" />
  `,
})
export class WorkerSwitches {
  protected readonly autostart = signal(true);
  protected readonly debug = signal(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSwitch } from '@meghjs/meghui-vue';

const autostart = ref(true);
const debug = ref(false);
</script>

<template>
  <MSwitch v-model="autostart" label="Run workers at startup" />
  <MSwitch v-model="debug" label="Debug logging" />
</template>
```

```xml tab=wpf
<CheckBox Style="{StaticResource Megh.Switch}" Content="Run workers at startup" IsChecked="{Binding Autostart}"/>
<CheckBox Style="{StaticResource Megh.Switch}" Content="Debug logging" IsChecked="{Binding DebugLogging}"/>
```

In Angular, `m-switch` also works with `formControlName`, or without forms through `[(checked)]`.

## Disabled

:::preview
<div class="m-check-list">
  <label class="m-switch"><input type="checkbox" role="switch" checked disabled><span class="m-track"></span> Locked on</label>
  <label class="m-switch"><input type="checkbox" role="switch" disabled><span class="m-track"></span> Locked off</label>
</div>
:::

```html tab=html
<label class="m-switch"><input type="checkbox" role="switch" checked disabled><span class="m-track"></span> Locked on</label>
<label class="m-switch"><input type="checkbox" role="switch" disabled><span class="m-track"></span> Locked off</label>
```

```tsx tab=react
import { MSwitch } from '@meghjs/meghui-react';

export function LockedSwitches() {
  return (
    <>
      <MSwitch label="Locked on" checked disabled readOnly />
      <MSwitch label="Locked off" disabled />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MSwitch } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-locked-switches',
  imports: [MSwitch],
  template: `
    <m-switch label="Locked on" [checked]="true" [disabled]="true" />
    <m-switch label="Locked off" [disabled]="true" />
  `,
})
export class LockedSwitches {}
```

```vue tab=vue
<script setup lang="ts">
import { MSwitch } from '@meghjs/meghui-vue';
</script>

<template>
  <MSwitch label="Locked on" :model-value="true" disabled />
  <MSwitch label="Locked off" disabled />
</template>
```

```xml tab=wpf
<CheckBox Style="{StaticResource Megh.Switch}" Content="Locked on" IsChecked="True" IsEnabled="False"/>
<CheckBox Style="{StaticResource Megh.Switch}" Content="Locked off" IsEnabled="False"/>
```

In WPF the style works on a `ToggleButton` as well as a `CheckBox`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-switch` > `input[type=checkbox]` + `span.m-track` |
| React | `MSwitch`: `label`, plus every `<input>` prop (`checked`, `onChange`, `disabled`…); renders `role="switch"` |
| Angular | `m-switch`: `label`, `name`, `disabled`, `[(checked)]`; works with `ngModel` and reactive forms |
| Vue | `MSwitch`: `v-model` (on/off), `label`; slots `default` / `label`; `class` and `style` go on the `<label>`, other attrs (`name`, `disabled`…) on the `<input>` |
| WPF | `Megh.Switch` style on a `CheckBox` or `ToggleButton`, `IsChecked` |
