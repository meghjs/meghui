---
title: Checkbox
icon: check-square
group: Forms
order: 5
---

# Checkbox

A checkbox turns one option on or off. Use a list of them when people can pick several options;
for a setting that applies right away, use a [switch](switch.html).

## Single checkbox

:::preview
<label class="m-check"><input type="checkbox" checked> Email me when a job fails</label>
:::

```html tab=html
<label class="m-check"><input type="checkbox" name="notify" checked> Email me when a job fails</label>
```

```tsx tab=react
import { useState } from 'react';
import { MCheckbox } from '@meghjs/meghui-react';

const [notify, setNotify] = useState(true);

<MCheckbox label="Email me when a job fails" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
```

```html tab=angular
<m-checkbox label="Email me when a job fails" [(ngModel)]="notify" />

<!-- reactive forms, or no forms at all -->
<m-checkbox label="Email me when a job fails" formControlName="notify" />
<m-checkbox label="Email me when a job fails" [(checked)]="notify" />
```

```vue tab=vue
<template>
  <label class="m-check"><input type="checkbox" v-model="notify"> Email me when a job fails</label>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const notify = ref(true);
</script>
```

```xml tab=wpf
<CheckBox Content="Email me when a job fails" IsChecked="{Binding Notify}"/>
```

## With a description

:::preview
<label class="m-check"><input type="checkbox" checked> <span>Broadcast listeners<span class="m-check-desc">Every replica handles the event</span></span></label>
:::

```html tab=html
<label class="m-check">
  <input type="checkbox" checked>
  <span>Broadcast listeners<span class="m-check-desc">Every replica handles the event</span></span>
</label>
```

```tsx tab=react
<MCheckbox label="Broadcast listeners" description="Every replica handles the event" checked={broadcast} onChange={(e) => setBroadcast(e.target.checked)} />
```

```html tab=angular
<m-checkbox label="Broadcast listeners" description="Every replica handles the event" [(ngModel)]="broadcast" />
```

```xml tab=wpf
<CheckBox VerticalContentAlignment="Top" IsChecked="{Binding Broadcast}">
  <StackPanel>
    <TextBlock Text="Broadcast listeners"/>
    <TextBlock Style="{StaticResource Megh.Small}" Text="Every replica handles the event"/>
  </StackPanel>
</CheckBox>
```

## Check list

:::preview
<div class="m-field">
  <span class="m-label">Permissions</span>
  <div class="m-check-list">
    <label class="m-check"><input type="checkbox" checked> users.view</label>
    <label class="m-check"><input type="checkbox" checked> users.edit</label>
    <label class="m-check"><input type="checkbox"> roles.manage</label>
  </div>
</div>
<div class="m-check-list is-inline">
  <label class="m-check m-check-sm"><input type="checkbox" checked> Small</label>
  <label class="m-check"><input type="checkbox" checked> Default</label>
  <label class="m-check m-check-lg"><input type="checkbox" checked> Large</label>
</div>
:::

```html tab=html
<div class="m-field">
  <span class="m-label">Permissions</span>
  <div class="m-check-list">
    <label class="m-check"><input type="checkbox" name="perms" value="users.view" checked> users.view</label>
    <label class="m-check"><input type="checkbox" name="perms" value="users.edit" checked> users.edit</label>
    <label class="m-check"><input type="checkbox" name="perms" value="roles.manage"> roles.manage</label>
  </div>
</div>
<div class="m-check-list is-inline">
  <label class="m-check m-check-sm"><input type="checkbox" checked> Small</label>
  <label class="m-check m-check-lg"><input type="checkbox" checked> Large</label>
</div>
```

```tsx tab=react
import { MCheckList, MCheckbox, MField } from '@meghjs/meghui-react';

const all = ['users.view', 'users.edit', 'roles.manage'];
const toggle = (p: string, on: boolean) => setPerms(on ? [...perms, p] : perms.filter((x) => x !== p));

<MField label="Permissions" group>
  <MCheckList>
    {all.map((p) => (
      <MCheckbox key={p} label={p} checked={perms.includes(p)} onChange={(e) => toggle(p, e.target.checked)} />
    ))}
  </MCheckList>
</MField>
<MCheckList inline>
  <MCheckbox size="sm" label="Small" defaultChecked />
  <MCheckbox size="lg" label="Large" defaultChecked />
</MCheckList>
```

```html tab=angular
<m-field label="Permissions" group [formGroup]="perms">
  <div mCheckList>
    <m-checkbox label="users.view" formControlName="usersView" />
    <m-checkbox label="users.edit" formControlName="usersEdit" />
    <m-checkbox label="roles.manage" formControlName="rolesManage" />
  </div>
</m-field>
<div mCheckList inline>
  <m-checkbox size="sm" label="Small" [checked]="true" />
  <m-checkbox size="lg" label="Large" [checked]="true" />
</div>
```

```vue tab=vue
<template>
  <div class="m-field">
    <span class="m-label">Permissions</span>
    <div class="m-check-list">
      <label v-for="p in all" :key="p" class="m-check"><input type="checkbox" :value="p" v-model="perms"> {{ p }}</label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const all = ['users.view', 'users.edit', 'roles.manage'];
const perms = ref(['users.view', 'users.edit']);
</script>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="PERMISSIONS"/>
<StackPanel>
  <CheckBox Content="users.view" IsChecked="{Binding CanViewUsers}" Margin="0,0,0,10"/>
  <CheckBox Content="users.edit" IsChecked="{Binding CanEditUsers}" Margin="0,0,0,10"/>
  <CheckBox Content="roles.manage" IsChecked="{Binding CanManageRoles}"/>
</StackPanel>
```

## Mixed, invalid and disabled

:::preview
<div class="m-check-list">
  <label class="m-check"><input type="checkbox" aria-invalid="true"> I accept the terms <span class="m-req">*</span></label>
  <label class="m-check"><input type="checkbox" checked disabled> Locked on</label>
  <label class="m-check"><input type="checkbox" disabled> Locked off</label>
</div>
:::

```html tab=html
<label class="m-check"><input type="checkbox" aria-invalid="true"> I accept the terms <span class="m-req">*</span></label>
<label class="m-check"><input type="checkbox" checked disabled> Locked on</label>
```

```tsx tab=react
<MCheckbox label="Some queues" indeterminate={some && !all} checked={all} onChange={toggleAll} />
<MCheckbox label="I accept the terms" aria-invalid={!accepted} checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
<MCheckbox label="Locked on" checked disabled readOnly />
```

```html tab=angular
<m-checkbox label="Some queues" [indeterminate]="some() && !all()" [checked]="all()" (checkedChange)="toggleAll($event)" />
<m-checkbox label="I accept the terms" [invalid]="terms.invalid && terms.touched" [formControl]="terms" />
<m-checkbox label="Locked on" [checked]="true" [disabled]="true" />
```

```xml tab=wpf
<CheckBox Content="Some queues" IsThreeState="True" IsChecked="{x:Null}"/>
<CheckBox Content="I accept the terms" megh:Ui.State="Danger" IsChecked="{Binding Accepted}"/>
<CheckBox Content="Locked on" IsChecked="True" IsEnabled="False"/>
```

The mixed state is a DOM property, not an attribute: in HTML set `input.indeterminate = true` from script.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-check` around `input[type=checkbox]`, `m-check-desc`, `m-check-sm` / `-lg`, `aria-invalid="true"`, `m-check-list` (+ `is-inline`) |
| React | `MCheckbox`: `label`, `description`, `size`, `indeterminate`, plus every `<input>` prop (`checked`, `onChange`, `name`…). `MCheckList`: `inline` |
| Angular | `m-checkbox`: `label`, `description`, `name`, `id`, `size`, `invalid`, `indeterminate`, `disabled`, `[(checked)]`; works with `ngModel` and reactive forms. `[mCheckList]`: `inline` |
| WPF | `CheckBox` (styled by default), `IsChecked`, `IsThreeState`, `megh:Ui.State` |
