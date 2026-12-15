---
title: Input
icon: type
group: Forms
order: 2
---

# Input

A single-line text box. Put it in a [field](field.html) so it has a label, and use the `type` that
fits the value (`email`, `search`, `number`, `password`).

## Text and placeholder

:::preview
<div class="m-field">
  <label class="m-label" for="inp-name">Full name</label>
  <input class="m-input" id="inp-name" placeholder="Jane Doe">
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="name">Full name</label>
  <input class="m-input" id="name" placeholder="Jane Doe">
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MInput } from '@meghjs/meghui-react';

const [name, setName] = useState('');

<MField label="Full name">
  <MInput placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} />
</MField>
```

```html tab=angular
<m-field label="Full name" for="name">
  <input mInput id="name" placeholder="Jane Doe" [(ngModel)]="name" />
</m-field>

<!-- or in a reactive form -->
<input mInput id="name" placeholder="Jane Doe" formControlName="name" />
```

```vue tab=vue
<template>
  <div class="m-field">
    <label class="m-label" for="name">Full name</label>
    <input class="m-input" id="name" placeholder="Jane Doe" v-model="name">
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const name = ref('');
</script>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="FULL NAME"/>
<TextBox megh:Ui.Placeholder="Jane Doe" Text="{Binding FullName, UpdateSourceTrigger=PropertyChanged}"/>
```

## Sizes

:::preview
<input class="m-input m-input-sm" placeholder="Small" style="max-width:140px" aria-label="Small">
<input class="m-input" placeholder="Default" style="max-width:160px" aria-label="Default">
<input class="m-input m-input-lg" placeholder="Large" style="max-width:180px" aria-label="Large">
:::

```html tab=html
<input class="m-input m-input-sm" placeholder="Small">
<input class="m-input" placeholder="Default">
<input class="m-input m-input-lg" placeholder="Large">
```

```tsx tab=react
<MInput size="sm" placeholder="Small" />
<MInput placeholder="Default" />
<MInput size="lg" placeholder="Large" />
```

```html tab=angular
<input mInput size="sm" placeholder="Small" />
<input mInput placeholder="Default" />
<input mInput size="lg" placeholder="Large" />
```

```xml tab=wpf
<TextBox megh:Ui.Size="Small" megh:Ui.Placeholder="Small"/>
<TextBox megh:Ui.Placeholder="Default"/>
<TextBox megh:Ui.Size="Large" megh:Ui.Placeholder="Large"/>
```

## With an icon

:::preview
<div class="m-field">
  <label class="m-label" for="inp-search">Search workers</label>
  <div class="m-input-icon"><svg class="m-icon"><use href="#i-search"/></svg><input class="m-input" id="inp-search" type="search" placeholder="Name or queue"></div>
</div>
:::

```html tab=html
<div class="m-input-icon">
  <svg class="m-icon"><use href="#i-search"/></svg>
  <input class="m-input" id="search" type="search" placeholder="Name or queue">
</div>
```

```tsx tab=react
<MInput icon="search" type="search" placeholder="Name or queue" value={query} onChange={(e) => setQuery(e.target.value)} />
```

```html tab=angular
<m-input-icon icon="search">
  <input mInput type="search" placeholder="Name or queue" [(ngModel)]="query" />
</m-input-icon>
```

```xml tab=wpf
<TextBox megh:Ui.Icon="search" megh:Ui.Placeholder="Name or queue" Text="{Binding Query, UpdateSourceTrigger=PropertyChanged}"/>
```

## States

:::preview
<input class="m-input is-danger" value="jane@" aria-invalid="true" aria-label="Invalid" style="max-width:200px">
<input class="m-input is-success" value="shop-events" aria-label="Valid" style="max-width:200px">
<input class="m-input m-mono" value="sk_live_4f2a" readonly aria-label="Read-only" style="max-width:200px">
<input class="m-input" value="Locked" disabled aria-label="Disabled" style="max-width:200px">
:::

```html tab=html
<input class="m-input is-danger" value="jane@" aria-invalid="true">
<input class="m-input is-success" value="shop-events">
<input class="m-input m-mono" value="sk_live_4f2a" readonly>
<input class="m-input" value="Locked" disabled>
```

```tsx tab=react
<MInput invalid value="jane@" />
<MInput valid value="shop-events" />
<MInput className="m-mono" value="sk_live_4f2a" readOnly />
<MInput value="Locked" disabled />
```

```html tab=angular
<input mInput [invalid]="email.invalid" [formControl]="email" />
<input mInput valid value="shop-events" />
<input mInput class="m-mono" value="sk_live_4f2a" readonly />
<input mInput value="Locked" disabled />
```

```xml tab=wpf
<TextBox megh:Ui.State="Danger" Text="jane@"/>
<TextBox megh:Ui.State="Success" Text="shop-events"/>
<TextBox IsReadOnly="True" FontFamily="{DynamicResource Megh.Mono}" Text="sk_live_4f2a"/>
<TextBox IsEnabled="False" Text="Locked"/>
```

`invalid` sets `aria-invalid` too. In WPF a binding with a validation error turns the box red on its own.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-input`, `m-input-sm` / `-lg`, `is-danger`, `is-success`, wrapper `m-input-icon` with an `m-icon` first |
| React | `MInput`: `size`, `invalid`, `valid`, `icon`, plus every `<input>` prop (`value`, `onChange`, `placeholder`…) |
| Angular | `input[mInput]`: `size`, `invalid`, `valid`; works with `ngModel` and reactive forms. `m-input-icon`: `icon` |
| WPF | `TextBox` (styled by default), `megh:Ui.Placeholder`, `megh:Ui.Icon`, `megh:Ui.Size`, `megh:Ui.State` |
