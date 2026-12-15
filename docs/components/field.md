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

const [email, setEmail] = useState('');

<MField label="Work email" help="We send invoices and receipts here." required>
  <MInput type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
</MField>
```

```html tab=angular
<form [formGroup]="form">
  <m-field label="Work email" for="email" help="We send invoices and receipts here." required>
    <input mInput id="email" type="email" placeholder="jane@example.com" formControlName="email" />
  </m-field>
</form>
```

```vue tab=vue
<template>
  <div class="m-field">
    <label class="m-label" for="email">Work email <span class="m-req">*</span></label>
    <input class="m-input" id="email" type="email" placeholder="jane@example.com" v-model="email" required>
    <p class="m-help">We send invoices and receipts here.</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const email = ref('');
</script>
```

```xml tab=wpf
<StackPanel>
  <TextBlock Style="{StaticResource Megh.Label}">WORK EMAIL <Run Text="*" Foreground="{DynamicResource Megh.Danger}"/></TextBlock>
  <TextBox megh:Ui.Placeholder="jane@example.com" Text="{Binding Email, UpdateSourceTrigger=PropertyChanged}"/>
  <TextBlock Style="{StaticResource Megh.Help}" Text="We send invoices and receipts here."/>
</StackPanel>
```

In React, `MField` gives the control its `id`, `required` and `aria-describedby`. In Angular, set the
same `id` on the control as `for` on the field.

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
<MField label="Billing email" error={emailError}>
  <MInput value={billing} onChange={(e) => setBilling(e.target.value)} />
</MField>
<MField label="Workspace name" success={available ? 'Name is available' : undefined}>
  <MInput valid={available} value={name} onChange={(e) => setName(e.target.value)} />
</MField>
```

```html tab=angular
<m-field label="Billing email" for="billing" [error]="billing.invalid && billing.touched ? 'Enter a valid email address' : null">
  <input mInput id="billing" type="email" [formControl]="billing" [invalid]="billing.invalid && billing.touched" />
</m-field>
<m-field label="Workspace name" for="workspace" [success]="available() ? 'Name is available' : null">
  <input mInput id="workspace" [(ngModel)]="name" [valid]="available()" />
</m-field>
```

```vue tab=vue
<template>
  <div class="m-field">
    <label class="m-label" for="billing">Billing email</label>
    <input class="m-input" id="billing" v-model="billing" :class="{ 'is-danger': error }" :aria-invalid="!!error">
    <p v-if="error" class="m-help is-danger">{{ error }}</p>
  </div>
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

In React, `error` also marks the control invalid. In WPF, a binding with a validation error sets
`megh:Ui.State="Danger"` for you.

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
import { MCheckbox, MField, MFieldRow, MFieldset, MInput } from '@meghjs/meghui-react';

<MFieldset legend="Deployment" className="m-stack">
  <MFieldRow>
    <MField label="Host" required><MInput value={host} onChange={(e) => setHost(e.target.value)} /></MField>
    <MField label="Port"><MInput value={port} onChange={(e) => setPort(e.target.value)} /></MField>
  </MFieldRow>
  <MField label="Notify" group>
    <MCheckbox label="Email me when a deploy fails" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
  </MField>
</MFieldset>
```

```html tab=angular
<fieldset mFieldset legend="Deployment" class="m-stack" [formGroup]="form">
  <div mFieldRow>
    <m-field label="Host" for="host" required><input mInput id="host" formControlName="host" /></m-field>
    <m-field label="Port" for="port"><input mInput id="port" formControlName="port" /></m-field>
  </div>
  <m-field label="Notify" group>
    <m-checkbox label="Email me when a deploy fails" formControlName="notify" />
  </m-field>
</fieldset>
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
import { MButton, MField, MFormSection, MInput, MSwitch } from '@meghjs/meghui-react';

<form className="m-card">
  <MFormSection title="Workspace" description="Shown in the header and in emails.">
    <MField label="Name"><MInput value={name} onChange={(e) => setName(e.target.value)} /></MField>
    <MSwitch label="Retry failed jobs 3 times" checked={retry} onChange={(e) => setRetry(e.target.checked)} />
  </MFormSection>
  <MFormSection title="Danger zone" description="Deleting removes every queue and job." danger bodyClassName="">
    <MButton variant="danger-light" icon="trash">Delete workspace</MButton>
  </MFormSection>
</form>
```

```html tab=angular
<form class="m-card" [formGroup]="form">
  <m-form-section title="Workspace" description="Shown in the header and in emails.">
    <m-field label="Name" for="ws-name"><input mInput id="ws-name" formControlName="name" /></m-field>
    <m-switch label="Retry failed jobs 3 times" formControlName="retry" />
  </m-form-section>
  <m-form-section title="Danger zone" description="Deleting removes every queue and job." danger [stack]="false">
    <button mButton variant="danger-light" type="button">Delete workspace</button>
  </m-form-section>
</form>
```

The title and description sit on the left, the fields on the right.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-field`, `m-label`, `m-req`, `m-help` + `is-danger` / `is-success`, `m-field-row`, `m-fieldset` + `<legend>`, `m-form-section` (+ `is-danger`) |
| React | `MField`: `label`, `help`, `error`, `success`, `required`, `htmlFor`, `group`, `helpAs`. `MFieldRow`. `MFieldset`: `legend`. `MFormSection`: `title`, `description`, `danger`, `bodyClassName` |
| Angular | `m-field`: `label`, `for`, `help`, `error`, `success`, `required`, `group`. `[mFieldRow]`. `fieldset[mFieldset]`: `legend`. `m-form-section`: `title`, `description`, `danger`, `stack` |
| WPF | `Megh.Label`, `Megh.Help`, `Megh.Help.Danger`, `Megh.Help.Success` (TextBlock styles), `megh:Ui.State` on the control |
