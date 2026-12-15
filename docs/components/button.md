---
title: Button
icon: square
group: Actions
order: 1
---

# Button

Buttons run an action. Use one **primary** button per area for the main action, and plain or ghost
buttons for the rest.

## Variants

:::preview
<button class="m-btn">Default</button>
<button class="m-btn m-btn-primary">Primary</button>
<button class="m-btn m-btn-solid">Solid</button>
<button class="m-btn m-btn-accent">Accent</button>
<button class="m-btn m-btn-success">Success</button>
<button class="m-btn m-btn-danger">Danger</button>
<button class="m-btn m-btn-danger-light">Danger light</button>
<button class="m-btn m-btn-outline">Outline</button>
<button class="m-btn m-btn-ghost">Ghost</button>
:::

```html tab=html
<button class="m-btn">Default</button>
<button class="m-btn m-btn-primary">Primary</button>
<button class="m-btn m-btn-solid">Solid</button>
<button class="m-btn m-btn-success">Success</button>
<button class="m-btn m-btn-danger">Danger</button>
<button class="m-btn m-btn-outline">Outline</button>
<button class="m-btn m-btn-ghost">Ghost</button>
```

```tsx tab=react
import { MButton } from '@meghjs/meghui-react';

export function ButtonVariants() {
  return (
    <>
      <MButton>Default</MButton>
      <MButton variant="primary">Primary</MButton>
      <MButton variant="solid">Solid</MButton>
      <MButton variant="success">Success</MButton>
      <MButton variant="danger">Danger</MButton>
      <MButton variant="outline">Outline</MButton>
      <MButton variant="ghost">Ghost</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MButton } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-button-variants',
  imports: [MButton],
  template: `
    <button mButton>Default</button>
    <button mButton variant="primary">Primary</button>
    <button mButton variant="solid">Solid</button>
    <button mButton variant="success">Success</button>
    <button mButton variant="danger">Danger</button>
    <button mButton variant="outline">Outline</button>
    <button mButton variant="ghost">Ghost</button>
  `,
})
export class ButtonVariants {}
```

```vue tab=vue
<script setup lang="ts">
import { MButton } from '@meghjs/meghui-vue';
</script>

<template>
  <MButton>Default</MButton>
  <MButton variant="primary">Primary</MButton>
  <MButton variant="solid">Solid</MButton>
  <MButton variant="success">Success</MButton>
  <MButton variant="danger">Danger</MButton>
  <MButton variant="outline">Outline</MButton>
  <MButton variant="ghost">Ghost</MButton>
</template>
```

```xml tab=wpf
<Button Content="Default"/>
<Button Style="{StaticResource Megh.Button.Primary}" Content="Primary"/>
<Button Style="{StaticResource Megh.Button.Solid}" Content="Solid"/>
<Button Style="{StaticResource Megh.Button.Success}" Content="Success"/>
<Button Style="{StaticResource Megh.Button.Danger}" Content="Danger"/>
<Button Style="{StaticResource Megh.Button.Outline}" Content="Outline"/>
<Button Style="{StaticResource Megh.Button.Ghost}" Content="Ghost"/>
```

Also `accent`, `dark`, `light` and `danger-light`.

## Sizes and icons

:::preview
<button class="m-btn m-btn-primary m-btn-sm"><svg class="m-icon"><use href="#i-plus"/></svg> Small</button>
<button class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-plus"/></svg> Default</button>
<button class="m-btn m-btn-primary m-btn-lg"><svg class="m-icon"><use href="#i-plus"/></svg> Large</button>
<button class="m-btn m-btn-icon" aria-label="Settings"><svg class="m-icon"><use href="#i-settings"/></svg></button>
<button class="m-btn m-btn-ghost">View all <svg class="m-icon"><use href="#i-arrow-right"/></svg></button>
:::

```html tab=html
<button class="m-btn m-btn-primary m-btn-sm"><svg class="m-icon"><use href="#i-plus"/></svg> Small</button>
<button class="m-btn m-btn-primary m-btn-lg"><svg class="m-icon"><use href="#i-plus"/></svg> Large</button>
<button class="m-btn m-btn-icon" aria-label="Settings"><svg class="m-icon"><use href="#i-settings"/></svg></button>
<button class="m-btn m-btn-ghost">View all <svg class="m-icon"><use href="#i-arrow-right"/></svg></button>
```

```tsx tab=react
import { MButton } from '@meghjs/meghui-react';

export function ToolbarButtons({ onAdd }: { onAdd: () => void }) {
  return (
    <>
      <MButton variant="primary" size="sm" icon="plus" onClick={onAdd}>Small</MButton>
      <MButton variant="primary" size="lg" icon="plus" onClick={onAdd}>Large</MButton>
      <MButton iconOnly icon="settings" aria-label="Settings" />
      <MButton variant="ghost" iconAfter="arrow-right" href="/jobs">View all</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MButton, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-toolbar-buttons',
  imports: [MButton, MIcon],
  template: `
    <button mButton variant="primary" size="sm" (click)="add.emit()"><m-icon name="plus" /> Small</button>
    <button mButton variant="primary" size="lg" (click)="add.emit()"><m-icon name="plus" /> Large</button>
    <button mButton icon aria-label="Settings"><m-icon name="settings" /></button>
    <a mButton variant="ghost" href="/jobs">View all <m-icon name="arrow-right" /></a>
  `,
})
export class ToolbarButtons {
  readonly add = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton } from '@meghjs/meghui-vue';

const emit = defineEmits<{ add: [] }>();
</script>

<template>
  <MButton variant="primary" size="sm" icon="plus" @click="emit('add')">Small</MButton>
  <MButton variant="primary" size="lg" icon="plus" @click="emit('add')">Large</MButton>
  <MButton icon-only icon="settings" aria-label="Settings" />
  <MButton variant="ghost" icon-after="arrow-right" href="/jobs">View all</MButton>
</template>
```

```xml tab=wpf
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.Size="Small" megh:Ui.Icon="plus" Content="Small"/>
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.Size="Large" megh:Ui.Icon="plus" Content="Large"/>
<Button megh:Ui.Icon="settings" ToolTip="Settings"/>
```

## Loading, disabled and full width

:::preview
<button class="m-btn m-btn-primary is-loading" aria-busy="true" disabled>Saving</button>
<button class="m-btn" disabled>Disabled</button>
<button class="m-btn m-btn-solid m-btn-block">Full width</button>
:::

```html tab=html
<button class="m-btn m-btn-primary is-loading" aria-busy="true" disabled>Saving</button>
<button class="m-btn" disabled>Disabled</button>
<button class="m-btn m-btn-solid m-btn-block">Full width</button>
```

```tsx tab=react
import { useState } from 'react';
import { MButton } from '@meghjs/meghui-react';

export function SaveButton({ save }: { save: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setSaving(true);
    try { await save(); } finally { setSaving(false); }
  }

  return (
    <>
      <MButton variant="primary" loading={saving} onClick={onSave}>Save</MButton>
      <MButton disabled>Disabled</MButton>
      <MButton variant="solid" block>Full width</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MButton } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-save-button',
  imports: [MButton],
  template: `
    <button mButton variant="primary" [loading]="saving()" (click)="onSave()">Save</button>
    <button mButton disabled>Disabled</button>
    <button mButton variant="solid" block>Full width</button>
  `,
})
export class SaveButton {
  readonly save = input.required<() => Promise<void>>();
  protected readonly saving = signal(false);

  async onSave() {
    this.saving.set(true);
    try { await this.save()(); } finally { this.saving.set(false); }
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton } from '@meghjs/meghui-vue';

const props = defineProps<{ save: () => Promise<void> }>();
const saving = ref(false);

async function onSave() {
  saving.value = true;
  try { await props.save(); } finally { saving.value = false; }
}
</script>

<template>
  <MButton variant="primary" :loading="saving" @click="onSave">Save</MButton>
  <MButton disabled>Disabled</MButton>
  <MButton variant="solid" block>Full width</MButton>
</template>
```

```xml tab=wpf
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.IsLoading="{Binding IsSaving}" Content="Saving"/>
<Button IsEnabled="False" Content="Disabled"/>
<Button Style="{StaticResource Megh.Button.Solid}" HorizontalAlignment="Stretch" Content="Full width"/>
```

## Links as buttons

`<a class="m-btn">` looks the same. In React and Vue pass `href` to `MButton`; in Angular use `<a mButton>`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-btn` + `m-btn-{variant}`, `m-btn-sm` / `-lg`, `m-btn-icon`, `m-btn-block`, `is-loading`, `is-active` |
| React | `variant`, `size`, `block`, `iconOnly`, `icon`, `iconAfter`, `loading`, `active`, `href`, plus every `<button>` prop |
| Angular | `variant`, `size`, `block`, `icon` (icon-only), `loading`, `disabled`, `type` |
| Vue | `variant`, `size`, `block`, `icon-only`, `icon`, `icon-after`, `loading`, `active`, `href`, `type`; `@click` |
| WPF | `Megh.Button.*` styles, `megh:Ui.Size`, `megh:Ui.Icon`, `megh:Ui.IsLoading` |
