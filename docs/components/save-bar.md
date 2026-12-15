---
title: Save bar
icon: save
group: Data display
order: 8
---

# Save bar

The save bar appears once a form has unsaved edits and sticks to the bottom of the screen until the user saves
or discards them. Use it on settings pages and long forms, where the submit button may be off screen.

## Dirty form

:::preview
<form class="m-card" data-dirty="doc-save-bar" method="dialog">
  <div class="m-form-section">
    <div><h3>Workspace</h3><p>Shown in the header and in emails.</p></div>
    <div class="m-stack">
      <div class="m-field"><label class="m-label" for="doc-save-name">Name</label><input class="m-input" id="doc-save-name" value="Shop Events"></div>
      <label class="m-switch"><input type="checkbox" checked><span class="m-track"></span> Retry failed jobs 3 times</label>
    </div>
  </div>
  <div class="m-save-bar" id="doc-save-bar" hidden role="status">
    <span class="m-dot"></span> Unsaved changes
    <span class="m-spacer"></span>
    <button type="reset" class="m-btn m-btn-ghost m-btn-sm">Discard</button>
    <button class="m-btn m-btn-primary m-btn-sm">Save changes</button>
  </div>
</form>
:::

```html tab=html
<form class="m-card" data-dirty="settings-save" method="post" action="/settings">
  <div class="m-field"><label class="m-label" for="ws-name">Name</label><input class="m-input" id="ws-name" name="name" value="Shop Events"></div>

  <div class="m-save-bar" id="settings-save" hidden role="status">
    <span class="m-dot"></span> Unsaved changes
    <span class="m-spacer"></span>
    <button type="reset" class="m-btn m-btn-ghost m-btn-sm">Discard</button>
    <button class="m-btn m-btn-primary m-btn-sm">Save changes</button>
  </div>
</form>
```

```tsx tab=react
import { useState, type FormEvent } from 'react';
import { MDirtyForm, MField, MInput } from '@meghjs/meghui-react';

export function WorkspaceForm({ save }: { save: (data: FormData) => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try { await save(new FormData(e.currentTarget)); } finally { setSaving(false); }
  }

  return (
    <MDirtyForm className="m-card" onSubmit={onSubmit} saveBarProps={{ saving }}>
      <MField label="Name"><MInput name="name" defaultValue="Shop Events" /></MField>
    </MDirtyForm>
  );
}
```

```ts tab=angular
import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MButton, MDirty, MField, MInput, MSaveBar } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-workspace-form',
  imports: [FormsModule, MButton, MDirty, MField, MInput, MSaveBar],
  template: `
    <form class="m-card" mDirty (ngSubmit)="save.emit(name())">
      <m-field label="Name"><input mInput name="name" [(ngModel)]="name" /></m-field>

      <m-save-bar>
        <button mButton variant="ghost" size="sm" type="reset">Discard</button>
        <button mButton variant="primary" size="sm" type="submit">Save changes</button>
      </m-save-bar>
    </form>
  `,
})
export class WorkspaceForm {
  readonly save = output<string>();
  protected readonly name = signal('Shop Events');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MDirtyForm, MField, MInput } from '@meghjs/meghui-vue';

const props = defineProps<{ save: (name: string) => Promise<void> }>();
const name = ref('Shop Events');
const saving = ref(false);

async function onSubmit() {
  saving.value = true;
  try { await props.save(name.value); } finally { saving.value = false; }
}
</script>

<template>
  <MDirtyForm class="m-card" :save-bar-props="{ saving }" @submit.prevent="onSubmit">
    <MField label="Name"><MInput v-model="name" name="name" /></MField>
  </MDirtyForm>
</template>
```

Any `input` or `change` inside the form shows the bar; a reset (Discard) or submit hides it. Typing in a
searchable select's search box, the bulk bar or the save bar itself doesn't count as an edit.

## Driving it yourself

When the dirty state lives in your own code, render the bar on its own and set when it shows: `hidden` in
HTML, `show` on the React and Vue `MSaveBar`, `[dirty]` on Angular's `<m-save-bar>`.

:::preview
<div class="m-save-bar" role="status">
  <span class="m-dot"></span> 2 invoices changed
  <span class="m-spacer"></span>
  <button class="m-btn m-btn-ghost m-btn-sm">Discard</button>
  <button class="m-btn m-btn-primary m-btn-sm is-loading" aria-busy="true" disabled>Save changes</button>
</div>
:::

```html tab=html
<div class="m-save-bar" id="invoice-save" role="status">
  <span class="m-dot"></span> 2 invoices changed
  <span class="m-spacer"></span>
  <button class="m-btn m-btn-ghost m-btn-sm">Discard</button>
  <button class="m-btn m-btn-primary m-btn-sm is-loading" aria-busy="true" disabled>Save changes</button>
</div>
```

```tsx tab=react
import { MSaveBar } from '@meghjs/meghui-react';

interface InvoiceSaveBarProps { changed: number; saving: boolean; onDiscard: () => void }

export function InvoiceSaveBar({ changed, saving, onDiscard }: InvoiceSaveBarProps) {
  return <MSaveBar show={changed > 0} message={`${changed} invoices changed`} saving={saving} onDiscard={onDiscard} />;
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MButton, MSaveBar } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-save-bar',
  imports: [MButton, MSaveBar],
  template: `
    <m-save-bar [dirty]="changed() > 0" [text]="changed() + ' invoices changed'">
      <button mButton variant="ghost" size="sm" (click)="discard.emit()">Discard</button>
      <button mButton variant="primary" size="sm" [loading]="saving()" (click)="save.emit()">Save changes</button>
    </m-save-bar>
  `,
})
export class InvoiceSaveBar {
  readonly changed = input(0);
  readonly saving = input(false);
  readonly discard = output<void>();
  readonly save = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MSaveBar } from '@meghjs/meghui-vue';

defineProps<{ changed: number; saving: boolean }>();
const emit = defineEmits<{ discard: [] }>();
</script>

<template>
  <MSaveBar
    :show="changed > 0"
    :message="`${changed} invoices changed`"
    :saving="saving"
    @discard="emit('discard')"
  />
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `form[data-dirty="bar-id"]`; `.m-save-bar#bar-id[hidden]` with `.m-dot`, text, `.m-spacer` and buttons |
| React | `MDirtyForm`: `saveBar`, `saveBarProps`, `onDirtyChange`, plus every `<form>` prop; `MSaveBar`: `show`, `onDiscard`, `discardLabel`, `saveLabel`, `saving`, `message`, `children` (your own buttons) |
| Angular | `form[mDirty]` (`exportAs: 'mDirty'`): `dirty()`, `clear()`, `(dirtyChange)`; `<m-save-bar>`: `dirty`, `text`, buttons as content |
| Vue | `MDirtyForm`: `save-bar`, `save-bar-props`, `@dirty-change` (your `@submit` / `@reset` still reach the form); `MSaveBar`: `show`, `discard-label`, `save-label`, `saving`, `message`, `@discard`; slots `default` (your own buttons), `message` |
