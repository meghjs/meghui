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

export function FailureEmails() {
  const [notify, setNotify] = useState<boolean>(true);

  return <MCheckbox label="Email me when a job fails" checked={notify} onChange={(e) => setNotify(e.target.checked)} />;
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MCheckbox } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-failure-emails',
  imports: [FormsModule, MCheckbox],
  template: `<m-checkbox label="Email me when a job fails" [(ngModel)]="notify" />`,
})
export class FailureEmails {
  protected readonly notify = signal(true);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCheckbox } from '@meghjs/meghui-vue';

const notify = ref(true);
</script>

<template>
  <MCheckbox v-model="notify" label="Email me when a job fails" />
</template>
```

```xml tab=wpf
<CheckBox Content="Email me when a job fails" IsChecked="{Binding Notify}"/>
```

In Angular, `m-checkbox` also works with `formControlName`, or without forms through `[(checked)]`.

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
import { useState } from 'react';
import { MCheckbox } from '@meghjs/meghui-react';

export function BroadcastOption() {
  const [broadcast, setBroadcast] = useState<boolean>(true);

  return (
    <MCheckbox
      label="Broadcast listeners"
      description="Every replica handles the event"
      checked={broadcast}
      onChange={(e) => setBroadcast(e.target.checked)}
    />
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MCheckbox } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-broadcast-option',
  imports: [MCheckbox],
  template: `<m-checkbox label="Broadcast listeners" description="Every replica handles the event" [(checked)]="broadcast" />`,
})
export class BroadcastOption {
  protected readonly broadcast = signal(true);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCheckbox } from '@meghjs/meghui-vue';

const broadcast = ref(true);
</script>

<template>
  <MCheckbox v-model="broadcast" label="Broadcast listeners" description="Every replica handles the event" />
</template>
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
import { useState } from 'react';
import { MCheckList, MCheckbox, MField } from '@meghjs/meghui-react';

const all: string[] = ['users.view', 'users.edit', 'roles.manage'];

export function PermissionList() {
  const [perms, setPerms] = useState<string[]>(['users.view', 'users.edit']);
  const toggle = (p: string, on: boolean) => setPerms(on ? [...perms, p] : perms.filter((x) => x !== p));

  return (
    <>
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
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MCheckList, MCheckbox, MField } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-permission-list',
  imports: [ReactiveFormsModule, MCheckList, MCheckbox, MField],
  template: `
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
  `,
})
export class PermissionList {
  protected readonly perms = new FormGroup({
    usersView: new FormControl(true, { nonNullable: true }),
    usersEdit: new FormControl(true, { nonNullable: true }),
    rolesManage: new FormControl(false, { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCheckList, MCheckbox, MField } from '@meghjs/meghui-vue';

const all: string[] = ['users.view', 'users.edit', 'roles.manage'];
const perms = ref<string[]>(['users.view', 'users.edit']);
const small = ref(true);
const large = ref(true);

function toggle(p: string, on: boolean) {
  perms.value = on ? [...perms.value, p] : perms.value.filter((x) => x !== p);
}
</script>

<template>
  <MField label="Permissions" group>
    <MCheckList>
      <MCheckbox v-for="p in all" :key="p" :label="p" :model-value="perms.includes(p)" @update:model-value="toggle(p, $event)" />
    </MCheckList>
  </MField>
  <MCheckList inline>
    <MCheckbox v-model="small" size="sm" label="Small" />
    <MCheckbox v-model="large" size="lg" label="Large" />
  </MCheckList>
</template>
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
import { useState } from 'react';
import { MCheckbox } from '@meghjs/meghui-react';

const queues: string[] = ['emails', 'billing', 'reports'];

export function QueueConsent() {
  const [picked, setPicked] = useState<string[]>(['emails']);
  const [accepted, setAccepted] = useState<boolean>(false);
  const all = picked.length === queues.length;

  return (
    <>
      <MCheckbox label="All queues" indeterminate={picked.length > 0 && !all} checked={all} onChange={(e) => setPicked(e.target.checked ? queues : [])} />
      <MCheckbox label="I accept the terms" aria-invalid={!accepted} checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
      <MCheckbox label="Locked on" checked disabled readOnly />
    </>
  );
}
```

```ts tab=angular
import { Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MCheckbox } from '@meghjs/meghui-angular';

const queues: string[] = ['emails', 'billing', 'reports'];

@Component({
  selector: 'app-queue-consent',
  imports: [ReactiveFormsModule, MCheckbox],
  template: `
    <m-checkbox label="All queues" [indeterminate]="picked().length > 0 && !all()" [checked]="all()" (checkedChange)="toggleAll($event)" />
    <m-checkbox label="I accept the terms" [invalid]="terms.invalid && terms.touched" [formControl]="terms" />
    <m-checkbox label="Locked on" [checked]="true" [disabled]="true" />
  `,
})
export class QueueConsent {
  protected readonly picked = signal<string[]>(['emails']);
  protected readonly all = computed(() => this.picked().length === queues.length);
  protected readonly terms = new FormControl(false, { nonNullable: true, validators: Validators.requiredTrue });

  toggleAll(on: boolean) {
    this.picked.set(on ? queues : []);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { MCheckbox } from '@meghjs/meghui-vue';

const queues: string[] = ['emails', 'billing', 'reports'];
const picked = ref<string[]>(['emails']);
const accepted = ref(false);
const all = computed(() => picked.value.length === queues.length);
</script>

<template>
  <MCheckbox
    label="All queues"
    :indeterminate="picked.length > 0 && !all"
    :model-value="all"
    @update:model-value="picked = $event ? queues : []"
  />
  <MCheckbox v-model="accepted" label="I accept the terms" :aria-invalid="!accepted" />
  <MCheckbox label="Locked on" :model-value="true" disabled />
</template>
```

```xml tab=wpf
<CheckBox Content="Some queues" IsThreeState="True" IsChecked="{x:Null}"/>
<CheckBox Content="I accept the terms" megh:Ui.State="Danger" IsChecked="{Binding Accepted}"/>
<CheckBox Content="Locked on" IsChecked="True" IsEnabled="False"/>
```

The mixed state is a DOM property, not an attribute: in HTML set `input.indeterminate = true` from script.
React and Vue have no `invalid` prop on the checkbox: pass `aria-invalid`, which goes on the `<input>`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-check` around `input[type=checkbox]`, `m-check-desc`, `m-check-sm` / `-lg`, `aria-invalid="true"`, `m-check-list` (+ `is-inline`) |
| React | `MCheckbox`: `label`, `description`, `size`, `indeterminate`, plus every `<input>` prop (`checked`, `onChange`, `name`…). `MCheckList`: `inline` |
| Angular | `m-checkbox`: `label`, `description`, `name`, `id`, `size`, `invalid`, `indeterminate`, `disabled`, `[(checked)]`; works with `ngModel` and reactive forms. `[mCheckList]`: `inline` |
| Vue | `MCheckbox`: `v-model` (checked), `label`, `description`, `size`, `indeterminate`; slots `default` / `label`, `description`; `class` and `style` go on the `<label>`, other attrs (`name`, `disabled`…) on the `<input>`. `MCheckList`: `inline` |
| WPF | `CheckBox` (styled by default), `IsChecked`, `IsThreeState`, `megh:Ui.State` |
