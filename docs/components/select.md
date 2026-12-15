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
import { MField, MSelect } from '@meghjs/meghui-react';

const [role, setRole] = useState('editor');

<MField label="Role">
  <MSelect
    placeholder="Pick a role"
    options={[
      { value: 'member', label: 'Member' },
      { value: 'editor', label: 'Editor' },
      { value: 'admin', label: 'Admin' },
    ]}
    value={role}
    onChange={(e) => setRole(e.target.value)}
  />
</MField>
```

```html tab=angular
<m-field label="Role" for="role">
  <select mSelect id="role" [(ngModel)]="role">
    <option value="">Pick a role</option>
    <option value="member">Member</option>
    <option value="editor">Editor</option>
    <option value="admin">Admin</option>
  </select>
</m-field>
```

```vue tab=vue
<template>
  <div class="m-field">
    <label class="m-label" for="role">Role</label>
    <select class="m-select" id="role" v-model="role">
      <option value="">Pick a role</option>
      <option value="member">Member</option>
      <option value="editor">Editor</option>
      <option value="admin">Admin</option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const role = ref('editor');
</script>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="ROLE"/>
<ComboBox megh:Ui.Placeholder="Pick a role" SelectedValuePath="Content" SelectedValue="{Binding Role}">
  <ComboBoxItem Content="Member"/>
  <ComboBoxItem Content="Editor"/>
  <ComboBoxItem Content="Admin"/>
</ComboBox>
```

In React, `options` takes strings or `{ value, label, disabled }`; you can also pass `<option>` children.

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
<MSelect size="sm" options={['All processes', 'Web only']} />
<MSelect invalid placeholder="Pick a region" options={regions} />
<MSelect disabled options={['us-east-1']} />
```

```html tab=angular
<select mSelect [invalid]="region.invalid" [formControl]="region">
  <option value="">Pick a region</option>
  @for (r of regions; track r) { <option [value]="r">{{ r }}</option> }
</select>
<select mSelect disabled><option>us-east-1</option></select>
```

```xml tab=wpf
<ComboBox megh:Ui.Size="Small" SelectedIndex="0">
  <ComboBoxItem Content="All processes"/>
  <ComboBoxItem Content="Web only"/>
</ComboBox>
<ComboBox megh:Ui.State="Danger" megh:Ui.Placeholder="Pick a region"/>
<ComboBox IsEnabled="False" SelectedIndex="0"><ComboBoxItem Content="us-east-1"/></ComboBox>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-select`, `m-input-sm`, `is-danger`, `is-success` |
| React | `MSelect`: `options`, `placeholder`, `size` (`sm`), `invalid`, plus every `<select>` prop |
| Angular | `select[mSelect]`: `invalid`; works with `ngModel` and reactive forms |
| WPF | `ComboBox` (styled by default), `megh:Ui.Placeholder`, `megh:Ui.Icon`, `megh:Ui.Size`, `megh:Ui.State` |
