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

const [autostart, setAutostart] = useState(true);

<MSwitch label="Run workers at startup" checked={autostart} onChange={(e) => setAutostart(e.target.checked)} />
<MSwitch label="Debug logging" checked={debug} onChange={(e) => setDebug(e.target.checked)} />
```

```html tab=angular
<m-switch label="Run workers at startup" [(ngModel)]="autostart" />
<m-switch label="Debug logging" formControlName="debug" />

<!-- without forms -->
<m-switch label="Debug logging" [(checked)]="debug" />
```

```vue tab=vue
<template>
  <label class="m-switch"><input type="checkbox" role="switch" v-model="autostart"><span class="m-track"></span> Run workers at startup</label>
  <label class="m-switch"><input type="checkbox" role="switch" v-model="debug"><span class="m-track"></span> Debug logging</label>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const autostart = ref(true);
const debug = ref(false);
</script>
```

```xml tab=wpf
<CheckBox Style="{StaticResource Megh.Switch}" Content="Run workers at startup" IsChecked="{Binding Autostart}"/>
<CheckBox Style="{StaticResource Megh.Switch}" Content="Debug logging" IsChecked="{Binding DebugLogging}"/>
```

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
<MSwitch label="Locked on" checked disabled readOnly />
<MSwitch label="Locked off" disabled />
```

```html tab=angular
<m-switch label="Locked on" [checked]="true" [disabled]="true" />
<m-switch label="Locked off" [disabled]="true" />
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
| WPF | `Megh.Switch` style on a `CheckBox` or `ToggleButton`, `IsChecked` |
