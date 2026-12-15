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

export function FullNameField() {
  const [name, setName] = useState<string>('');

  return (
    <MField label="Full name">
      <MInput placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-full-name-field',
  imports: [FormsModule, MField, MInput],
  template: `
    <m-field label="Full name" for="name">
      <input mInput id="name" placeholder="Jane Doe" [(ngModel)]="name" />
    </m-field>
  `,
})
export class FullNameField {
  protected readonly name = signal('');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MInput } from '@meghjs/meghui-vue';

const name = ref('');
</script>

<template>
  <MField label="Full name">
    <MInput v-model="name" placeholder="Jane Doe" />
  </MField>
</template>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="FULL NAME"/>
<TextBox megh:Ui.Placeholder="Jane Doe" Text="{Binding FullName, UpdateSourceTrigger=PropertyChanged}"/>
```

In Angular, `input[mInput]` is the native input, so `ngModel`, `formControlName` and `[formControl]`
all work on it.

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
import { MInput } from '@meghjs/meghui-react';

export function InputSizes() {
  return (
    <>
      <MInput size="sm" placeholder="Small" aria-label="Small" />
      <MInput placeholder="Default" aria-label="Default" />
      <MInput size="lg" placeholder="Large" aria-label="Large" />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-input-sizes',
  imports: [MInput],
  template: `
    <input mInput size="sm" placeholder="Small" aria-label="Small" />
    <input mInput placeholder="Default" aria-label="Default" />
    <input mInput size="lg" placeholder="Large" aria-label="Large" />
  `,
})
export class InputSizes {}
```

```vue tab=vue
<script setup lang="ts">
import { MInput } from '@meghjs/meghui-vue';
</script>

<template>
  <MInput size="sm" placeholder="Small" aria-label="Small" />
  <MInput placeholder="Default" aria-label="Default" />
  <MInput size="lg" placeholder="Large" aria-label="Large" />
</template>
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
import { useState } from 'react';
import { MField, MInput } from '@meghjs/meghui-react';

export function WorkerSearch() {
  const [query, setQuery] = useState<string>('');

  return (
    <MField label="Search workers">
      <MInput icon="search" type="search" placeholder="Name or queue" value={query} onChange={(e) => setQuery(e.target.value)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MInput, MInputIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-worker-search',
  imports: [FormsModule, MField, MInput, MInputIcon],
  template: `
    <m-field label="Search workers" for="search">
      <m-input-icon icon="search">
        <input mInput id="search" type="search" placeholder="Name or queue" [(ngModel)]="query" />
      </m-input-icon>
    </m-field>
  `,
})
export class WorkerSearch {
  protected readonly query = signal('');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MInput } from '@meghjs/meghui-vue';

const query = ref('');
</script>

<template>
  <MField label="Search workers">
    <MInput v-model="query" icon="search" type="search" placeholder="Name or queue" />
  </MField>
</template>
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
import { useState } from 'react';
import { MInput } from '@meghjs/meghui-react';

export function InputStates({ apiKey }: { apiKey: string }) {
  const [email, setEmail] = useState<string>('jane@');
  const invalid = !/^\S+@\S+\.\S+$/.test(email);

  return (
    <>
      <MInput type="email" aria-label="Email" invalid={invalid} valid={!invalid} value={email} onChange={(e) => setEmail(e.target.value)} />
      <MInput className="m-mono" aria-label="API key" value={apiKey} readOnly />
      <MInput aria-label="Plan" value="Locked" disabled />
    </>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-input-states',
  imports: [ReactiveFormsModule, MInput],
  template: `
    <input mInput type="email" aria-label="Email" [formControl]="email" [invalid]="email.invalid" [valid]="email.valid" />
    <input mInput class="m-mono" aria-label="API key" [value]="apiKey()" readonly />
    <input mInput aria-label="Plan" value="Locked" disabled />
  `,
})
export class InputStates {
  readonly apiKey = input.required<string>();
  protected readonly email = new FormControl('jane@', { nonNullable: true, validators: [Validators.required, Validators.email] });
}
```

```vue tab=vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { MInput } from '@meghjs/meghui-vue';

defineProps<{ apiKey: string }>();
const email = ref('jane@');
const invalid = computed(() => !/^\S+@\S+\.\S+$/.test(email.value));
</script>

<template>
  <MInput v-model="email" type="email" aria-label="Email" :invalid="invalid" :valid="!invalid" />
  <MInput class="m-mono" aria-label="API key" :model-value="apiKey" readonly />
  <MInput aria-label="Plan" model-value="Locked" disabled />
</template>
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
| Vue | `MInput`: `v-model` (a number for `type="number"`), `size`, `invalid`, `valid`, `icon`; other attrs and listeners go on the `<input>` |
| WPF | `TextBox` (styled by default), `megh:Ui.Placeholder`, `megh:Ui.Icon`, `megh:Ui.Size`, `megh:Ui.State` |
