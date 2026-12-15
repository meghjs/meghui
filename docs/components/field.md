---
title: Field
icon: clipboard
group: Forms
order: 1
---

# Field

A field wraps one control with its label and a line of help, error or success text. Use it for
every form control, and group fields with rows, fieldsets and form sections.

## Label, help and required

:::preview
<div class="m-field">
  <label class="m-label" for="fld-email">Work email <span class="m-req">*</span></label>
  <input class="m-input" id="fld-email" type="email" placeholder="jane@example.com" required>
  <p class="m-help">We send invoices and receipts here.</p>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="email">Work email <span class="m-req">*</span></label>
  <input class="m-input" id="email" type="email" placeholder="jane@example.com" required>
  <p class="m-help">We send invoices and receipts here.</p>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MInput } from '@meghjs/meghui-react';

export function WorkEmailField() {
  const [email, setEmail] = useState<string>('');

  return (
    <MField label="Work email" help="We send invoices and receipts here." required>
      <MInput type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MField, MInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-work-email-field',
  imports: [ReactiveFormsModule, MField, MInput],
  template: `
    <form [formGroup]="form">
      <m-field label="Work email" help="We send invoices and receipts here." required>
        <input mInput type="email" placeholder="jane@example.com" formControlName="email" />
      </m-field>
    </form>
  `,
})
export class WorkEmailField {
  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MInput } from '@meghjs/meghui-vue';

const email = ref('');
</script>

<template>
  <MField label="Work email" help="We send invoices and receipts here." required>
    <MInput v-model="email" type="email" placeholder="jane@example.com" />
  </MField>
</template>
```

```xml tab=wpf
<StackPanel>
  <TextBlock Style="{StaticResource Megh.Label}">WORK EMAIL <Run Text="*" Foreground="{DynamicResource Megh.Danger}"/></TextBlock>
  <TextBox megh:Ui.Placeholder="jane@example.com" Text="{Binding Email, UpdateSourceTrigger=PropertyChanged}"/>
  <TextBlock Style="{StaticResource Megh.Help}" Text="We send invoices and receipts here."/>
</StackPanel>
```

`MField` / `m-field` gives the control an `id` (or keeps the one you set), points the label at it,
and links the help or error text with `aria-describedby`; an error also sets `aria-invalid`. In Angular
this works for `mInput`, `mTextarea`, `mSelect`, `m-password-input`, `m-chip-input` and `m-date-picker`;
for any other control, set the same `id` on it as `for` on the field.

## Error and success

:::preview
<div class="m-field">
  <label class="m-label" for="fld-err">Billing email</label>
  <input class="m-input is-danger" id="fld-err" value="jane@" aria-invalid="true">
  <p class="m-help is-danger">Enter a valid email address</p>
</div>
<div class="m-field">
  <label class="m-label" for="fld-ok">Workspace name</label>
  <input class="m-input is-success" id="fld-ok" value="shop-events">
  <p class="m-help is-success">Name is available</p>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="billing">Billing email</label>
  <input class="m-input is-danger" id="billing" value="jane@" aria-invalid="true">
  <p class="m-help is-danger">Enter a valid email address</p>
</div>
<div class="m-field">
  <label class="m-label" for="workspace">Workspace name</label>
  <input class="m-input is-success" id="workspace" value="shop-events">
  <p class="m-help is-success">Name is available</p>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MInput } from '@meghjs/meghui-react';

const taken: string[] = ['admin', 'shop'];

export function WorkspaceFields() {
  const [billing, setBilling] = useState<string>('jane@');
  const [name, setName] = useState<string>('shop-events');
  const emailError = /^\S+@\S+\.\S+$/.test(billing) ? undefined : 'Enter a valid email address';
  const available = name.length > 2 && !taken.includes(name);

  return (
    <>
      <MField label="Billing email" error={emailError}>
        <MInput type="email" value={billing} onChange={(e) => setBilling(e.target.value)} />
      </MField>
      <MField label="Workspace name" success={available ? 'Name is available' : undefined}>
        <MInput valid={available} value={name} onChange={(e) => setName(e.target.value)} />
      </MField>
    </>
  );
}
```

```ts tab=angular
import { Component, computed, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MField, MInput } from '@meghjs/meghui-angular';

const taken: string[] = ['admin', 'shop'];

@Component({
  selector: 'app-workspace-fields',
  imports: [FormsModule, ReactiveFormsModule, MField, MInput],
  template: `
    <m-field label="Billing email" [error]="billing.invalid ? 'Enter a valid email address' : null">
      <input mInput type="email" [formControl]="billing" />
    </m-field>
    <m-field label="Workspace name" [success]="available() ? 'Name is available' : null">
      <input mInput [(ngModel)]="name" [valid]="available()" />
    </m-field>
  `,
})
export class WorkspaceFields {
  protected readonly billing = new FormControl('jane@', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly name = signal('shop-events');
  protected readonly available = computed(() => this.name().length > 2 && !taken.includes(this.name()));
}
```

```vue tab=vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { MField, MInput } from '@meghjs/meghui-vue';

const taken: string[] = ['admin', 'shop'];
const billing = ref('jane@');
const name = ref('shop-events');
const emailError = computed(() => (/^\S+@\S+\.\S+$/.test(billing.value) ? undefined : 'Enter a valid email address'));
const available = computed(() => name.value.length > 2 && !taken.includes(name.value));
</script>

<template>
  <MField label="Billing email" :error="emailError">
    <MInput v-model="billing" type="email" />
  </MField>
  <MField label="Workspace name" :success="available ? 'Name is available' : undefined">
    <MInput v-model="name" :valid="available" />
  </MField>
</template>
```

```xml tab=wpf
<StackPanel>
  <TextBlock Style="{StaticResource Megh.Label}" Text="BILLING EMAIL"/>
  <TextBox megh:Ui.State="Danger" Text="{Binding BillingEmail}"/>
  <TextBlock Style="{StaticResource Megh.Help.Danger}" Text="Enter a valid email address"/>
</StackPanel>
<StackPanel>
  <TextBlock Style="{StaticResource Megh.Label}" Text="WORKSPACE NAME"/>
  <TextBox megh:Ui.State="Success" Text="{Binding WorkspaceName}"/>
  <TextBlock Style="{StaticResource Megh.Help.Success}" Text="Name is available"/>
</StackPanel>
```

In React and Vue, `error` also marks the control invalid; in Angular, bind `[invalid]` on the control
as well. In WPF, a binding with a validation error sets `megh:Ui.State="Danger"` for you.

## Field rows and fieldsets

:::preview
<form class="m-card m-card-body">
  <fieldset class="m-fieldset m-stack">
    <legend>Deployment</legend>
    <div class="m-field-row">
      <div class="m-field">
        <label class="m-label" for="fld-host">Host <span class="m-req">*</span></label>
        <input class="m-input" id="fld-host" value="shop.example.com">
      </div>
      <div class="m-field">
        <label class="m-label" for="fld-port">Port</label>
        <input class="m-input" id="fld-port" value="3000">
      </div>
    </div>
    <div class="m-field">
      <span class="m-label">Notify</span>
      <label class="m-check"><input type="checkbox" checked> Email me when a deploy fails</label>
    </div>
  </fieldset>
</form>
:::

```html tab=html
<fieldset class="m-fieldset m-stack">
  <legend>Deployment</legend>
  <div class="m-field-row">
    <div class="m-field">
      <label class="m-label" for="host">Host <span class="m-req">*</span></label>
      <input class="m-input" id="host" value="shop.example.com">
    </div>
    <div class="m-field">
      <label class="m-label" for="port">Port</label>
      <input class="m-input" id="port" value="3000">
    </div>
  </div>
  <div class="m-field">
    <span class="m-label">Notify</span>
    <label class="m-check"><input type="checkbox" checked> Email me when a deploy fails</label>
  </div>
</fieldset>
```

```tsx tab=react
import { useState } from 'react';
import { MCheckbox, MField, MFieldRow, MFieldset, MInput } from '@meghjs/meghui-react';

export function DeploymentFieldset() {
  const [host, setHost] = useState<string>('shop.example.com');
  const [port, setPort] = useState<number>(3000);
  const [notify, setNotify] = useState<boolean>(true);

  return (
    <MFieldset legend="Deployment" className="m-stack">
      <MFieldRow>
        <MField label="Host" required><MInput value={host} onChange={(e) => setHost(e.target.value)} /></MField>
        <MField label="Port"><MInput type="number" value={port} onChange={(e) => setPort(e.target.valueAsNumber)} /></MField>
      </MFieldRow>
      <MField label="Notify" group>
        <MCheckbox label="Email me when a deploy fails" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
      </MField>
    </MFieldset>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MCheckbox, MField, MFieldRow, MFieldset, MInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-deployment-fieldset',
  imports: [ReactiveFormsModule, MCheckbox, MField, MFieldRow, MFieldset, MInput],
  template: `
    <fieldset mFieldset legend="Deployment" class="m-stack" [formGroup]="form">
      <div mFieldRow>
        <m-field label="Host" for="host" required><input mInput id="host" formControlName="host" /></m-field>
        <m-field label="Port" for="port"><input mInput id="port" type="number" formControlName="port" /></m-field>
      </div>
      <m-field label="Notify" group>
        <m-checkbox label="Email me when a deploy fails" formControlName="notify" />
      </m-field>
    </fieldset>
  `,
})
export class DeploymentFieldset {
  protected readonly form = new FormGroup({
    host: new FormControl('shop.example.com', { nonNullable: true, validators: Validators.required }),
    port: new FormControl(3000, { nonNullable: true }),
    notify: new FormControl(true, { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCheckbox, MField, MFieldRow, MFieldset, MInput } from '@meghjs/meghui-vue';

const host = ref('shop.example.com');
const port = ref<number | ''>(3000);
const notify = ref(true);
</script>

<template>
  <MFieldset legend="Deployment" class="m-stack">
    <MFieldRow>
      <MField label="Host" required><MInput v-model="host" /></MField>
      <MField label="Port"><MInput v-model="port" type="number" /></MField>
    </MFieldRow>
    <MField label="Notify" group>
      <MCheckbox v-model="notify" label="Email me when a deploy fails" />
    </MField>
  </MFieldset>
</template>
```

A field row puts fields side by side and stacks them on phones. Use `group` on the field when it
holds several checkboxes, radios or switches: the label becomes a `<span>`.

## Form sections

:::preview
<form class="m-card">
  <div class="m-form-section">
    <div><h3>Workspace</h3><p>Shown in the header and in emails.</p></div>
    <div class="m-stack">
      <div class="m-field"><label class="m-label" for="fld-ws">Name</label><input class="m-input" id="fld-ws" value="Shop Events"></div>
      <label class="m-switch"><input type="checkbox" checked><span class="m-track"></span> Retry failed jobs 3 times</label>
    </div>
  </div>
  <div class="m-form-section is-danger">
    <div><h3>Danger zone</h3><p>Deleting removes every queue and job.</p></div>
    <div><button type="button" class="m-btn m-btn-danger-light"><svg class="m-icon"><use href="#i-trash"/></svg> Delete workspace</button></div>
  </div>
</form>
:::

```html tab=html
<form class="m-card">
  <div class="m-form-section">
    <div><h3>Workspace</h3><p>Shown in the header and in emails.</p></div>
    <div class="m-stack">
      <div class="m-field"><label class="m-label" for="ws-name">Name</label><input class="m-input" id="ws-name" value="Shop Events"></div>
      <label class="m-switch"><input type="checkbox" checked><span class="m-track"></span> Retry failed jobs 3 times</label>
    </div>
  </div>
  <div class="m-form-section is-danger">
    <div><h3>Danger zone</h3><p>Deleting removes every queue and job.</p></div>
    <div><button type="button" class="m-btn m-btn-danger-light">Delete workspace</button></div>
  </div>
</form>
```

```tsx tab=react
import { useState } from 'react';
import { MButton, MField, MFormSection, MInput, MSwitch } from '@meghjs/meghui-react';

export function WorkspaceSettings({ onDelete }: { onDelete: () => void }) {
  const [name, setName] = useState<string>('Shop Events');
  const [retry, setRetry] = useState<boolean>(true);

  return (
    <form className="m-card">
      <MFormSection title="Workspace" description="Shown in the header and in emails.">
        <MField label="Name"><MInput value={name} onChange={(e) => setName(e.target.value)} /></MField>
        <MSwitch label="Retry failed jobs 3 times" checked={retry} onChange={(e) => setRetry(e.target.checked)} />
      </MFormSection>
      <MFormSection title="Danger zone" description="Deleting removes every queue and job." danger bodyClassName="">
        <MButton variant="danger-light" icon="trash" onClick={onDelete}>Delete workspace</MButton>
      </MFormSection>
    </form>
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MButton, MField, MFormSection, MIcon, MInput, MSwitch } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-workspace-settings',
  imports: [ReactiveFormsModule, MButton, MField, MFormSection, MIcon, MInput, MSwitch],
  template: `
    <form class="m-card" [formGroup]="form">
      <m-form-section title="Workspace" description="Shown in the header and in emails.">
        <m-field label="Name" for="ws-name"><input mInput id="ws-name" formControlName="name" /></m-field>
        <m-switch label="Retry failed jobs 3 times" formControlName="retry" />
      </m-form-section>
      <m-form-section title="Danger zone" description="Deleting removes every queue and job." danger [stack]="false">
        <button mButton variant="danger-light" type="button" (click)="remove.emit()"><m-icon name="trash" /> Delete workspace</button>
      </m-form-section>
    </form>
  `,
})
export class WorkspaceSettings {
  readonly remove = output<void>();
  protected readonly form = new FormGroup({
    name: new FormControl('Shop Events', { nonNullable: true }),
    retry: new FormControl(true, { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MField, MFormSection, MInput, MSwitch } from '@meghjs/meghui-vue';

const emit = defineEmits<{ delete: [] }>();
const name = ref('Shop Events');
const retry = ref(true);
</script>

<template>
  <form class="m-card">
    <MFormSection title="Workspace" description="Shown in the header and in emails.">
      <MField label="Name"><MInput v-model="name" /></MField>
      <MSwitch v-model="retry" label="Retry failed jobs 3 times" />
    </MFormSection>
    <MFormSection title="Danger zone" description="Deleting removes every queue and job." danger body-class-name="">
      <MButton variant="danger-light" icon="trash" @click="emit('delete')">Delete workspace</MButton>
    </MFormSection>
  </form>
</template>
```

The title and description sit on the left, the fields on the right.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-field`, `m-label`, `m-req`, `m-help` + `is-danger` / `is-success`, `m-field-row`, `m-fieldset` + `<legend>`, `m-form-section` (+ `is-danger`) |
| React | `MField`: `label`, `help`, `error`, `success`, `required`, `htmlFor`, `group`, `helpAs`. `MFieldRow`. `MFieldset`: `legend`. `MFormSection`: `title`, `description`, `danger`, `bodyClassName` |
| Angular | `m-field`: `label`, `for` (only to point the label at another control), `help`, `error`, `success`, `required`, `group`; extra label content with `[mLabelExtra]`. `[mFieldRow]`. `fieldset[mFieldset]`: `legend`. `m-form-section`: `title`, `description`, `danger`, `stack` |
| Vue | `MField`: `label`, `help`, `error`, `success`, `required`, `html-for`, `group`, `help-as`; slots `label`, `help`, `error`, `success`. `MFieldRow`. `MFieldset`: `legend` (prop or slot). `MFormSection`: `title`, `description`, `danger`, `body-class-name`; slots `title`, `description` |
| WPF | `Megh.Label`, `Megh.Help`, `Megh.Help.Danger`, `Megh.Help.Success` (TextBlock styles), `megh:Ui.State` on the control |
