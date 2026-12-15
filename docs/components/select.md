---
title: Select
icon: chevron-down
group: Forms
order: 4
---

# Select

The native `<select>`, styled to match the inputs. Use it for a short list of fixed options. For
search, groups or several values, add `data-select` to make it the [searchable select](search-select.html).

## Native select

:::preview
<div class="m-field">
  <label class="m-label" for="sel-role">Role</label>
  <select class="m-select" id="sel-role">
    <option value="">Pick a role</option>
    <option value="member">Member</option>
    <option value="editor" selected>Editor</option>
    <option value="admin">Admin</option>
  </select>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="role">Role</label>
  <select class="m-select" id="role" name="role">
    <option value="">Pick a role</option>
    <option value="member">Member</option>
    <option value="editor">Editor</option>
    <option value="admin">Admin</option>
  </select>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MSelect, type SelectOption } from '@meghjs/meghui-react';

type Role = '' | 'member' | 'editor' | 'admin';

const roles: SelectOption[] = [
  { value: 'member', label: 'Member' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
];

export function RoleSelect() {
  const [role, setRole] = useState<Role>('editor');

  return (
    <MField label="Role">
      <MSelect placeholder="Pick a role" options={roles} value={role} onChange={(e) => setRole(e.target.value as Role)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MSelect } from '@meghjs/meghui-angular';

type Role = '' | 'member' | 'editor' | 'admin';

@Component({
  selector: 'app-role-select',
  imports: [FormsModule, MField, MSelect],
  template: `
    <m-field label="Role" for="role">
      <select mSelect id="role" [(ngModel)]="role">
        <option value="">Pick a role</option>
        <option value="member">Member</option>
        <option value="editor">Editor</option>
        <option value="admin">Admin</option>
      </select>
    </m-field>
  `,
})
export class RoleSelect {
  protected readonly role = signal<Role>('editor');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MSelect, type SelectOption } from '@meghjs/meghui-vue';

type Role = '' | 'member' | 'editor' | 'admin';

const roles: SelectOption[] = [
  { value: 'member', label: 'Member' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
];
const role = ref<Role>('editor');
</script>

<template>
  <MField label="Role">
    <MSelect v-model="role" placeholder="Pick a role" :options="roles" />
  </MField>
</template>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="ROLE"/>
<ComboBox megh:Ui.Placeholder="Pick a role" SelectedValuePath="Content" SelectedValue="{Binding Role}">
  <ComboBoxItem Content="Member"/>
  <ComboBoxItem Content="Editor"/>
  <ComboBoxItem Content="Admin"/>
</ComboBox>
```

In React and Vue, `options` takes strings or `{ value, label, disabled }`; you can also pass `<option>`
children. In Angular, write the `<option>` elements yourself.

## Small, error and disabled

:::preview
<select class="m-select m-input-sm" aria-label="Processes" style="max-width:180px"><option>All processes</option><option>Web only</option></select>
<select class="m-select is-danger" aria-invalid="true" aria-label="Region" style="max-width:180px"><option value="">Pick a region</option></select>
<select class="m-select" disabled aria-label="Locked" style="max-width:180px"><option>us-east-1</option></select>
:::

```html tab=html
<select class="m-select m-input-sm"><option>All processes</option><option>Web only</option></select>
<select class="m-select is-danger" aria-invalid="true"><option value="">Pick a region</option></select>
<select class="m-select" disabled><option>us-east-1</option></select>
```

```tsx tab=react
import { useState } from 'react';
import { MSelect } from '@meghjs/meghui-react';

const regions: string[] = ['us-east-1', 'eu-west-1', 'ap-south-1'];

export function RegionFilters() {
  const [processes, setProcesses] = useState<string>('All processes');
  const [region, setRegion] = useState<string>('');

  return (
    <>
      <MSelect size="sm" aria-label="Processes" options={['All processes', 'Web only']} value={processes} onChange={(e) => setProcesses(e.target.value)} />
      <MSelect invalid={!region} aria-label="Region" placeholder="Pick a region" options={regions} value={region} onChange={(e) => setRegion(e.target.value)} />
      <MSelect disabled aria-label="Locked" options={['us-east-1']} />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MSelect } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-region-filters',
  imports: [ReactiveFormsModule, MSelect],
  template: `
    <select mSelect class="m-input-sm" aria-label="Processes" [formControl]="processes">
      <option>All processes</option>
      <option>Web only</option>
    </select>
    <select mSelect aria-label="Region" [formControl]="region" [invalid]="region.invalid">
      <option value="">Pick a region</option>
      @for (r of regions; track r) { <option [value]="r">{{ r }}</option> }
    </select>
    <select mSelect aria-label="Locked" disabled><option>us-east-1</option></select>
  `,
})
export class RegionFilters {
  protected readonly regions: string[] = ['us-east-1', 'eu-west-1', 'ap-south-1'];
  protected readonly processes = new FormControl('All processes', { nonNullable: true });
  protected readonly region = new FormControl('', { nonNullable: true, validators: Validators.required });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSelect } from '@meghjs/meghui-vue';

const regions: string[] = ['us-east-1', 'eu-west-1', 'ap-south-1'];
const processes = ref('All processes');
const region = ref('');
</script>

<template>
  <MSelect v-model="processes" size="sm" aria-label="Processes" :options="['All processes', 'Web only']" />
  <MSelect v-model="region" :invalid="!region" aria-label="Region" placeholder="Pick a region" :options="regions" />
  <MSelect disabled aria-label="Locked" :options="['us-east-1']" />
</template>
```

```xml tab=wpf
<ComboBox megh:Ui.Size="Small" SelectedIndex="0">
  <ComboBoxItem Content="All processes"/>
  <ComboBoxItem Content="Web only"/>
</ComboBox>
<ComboBox megh:Ui.State="Danger" megh:Ui.Placeholder="Pick a region"/>
<ComboBox IsEnabled="False" SelectedIndex="0"><ComboBoxItem Content="us-east-1"/></ComboBox>
```

Angular's `select[mSelect]` has no `size` input: add the `m-input-sm` class for the small one.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-select`, `m-input-sm`, `is-danger`, `is-success` |
| React | `MSelect`: `options`, `placeholder`, `size` (`sm`), `invalid`, plus every `<select>` prop |
| Angular | `select[mSelect]`: `invalid`; works with `ngModel` and reactive forms |
| Vue | `MSelect`: `v-model` (a `string[]` with `multiple`), `options`, `placeholder`, `size` (`sm`), `invalid`; `<option>` children in the default slot; other attrs go on the `<select>` |
| WPF | `ComboBox` (styled by default), `megh:Ui.Placeholder`, `megh:Ui.Icon`, `megh:Ui.Size`, `megh:Ui.State` |
