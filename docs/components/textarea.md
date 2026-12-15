---
title: Textarea
icon: align-left
group: Forms
order: 3
---

# Textarea

A multi-line text box for notes, descriptions and messages. Set `rows` for its starting height.

## Notes

:::preview
<div class="m-field">
  <label class="m-label" for="ta-notes">Notes for the customer</label>
  <textarea class="m-textarea" id="ta-notes" rows="3" placeholder="Optional"></textarea>
  <p class="m-help">Printed at the bottom of the invoice.</p>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="notes">Notes for the customer</label>
  <textarea class="m-textarea" id="notes" rows="3" placeholder="Optional"></textarea>
  <p class="m-help">Printed at the bottom of the invoice.</p>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MTextarea } from '@meghjs/meghui-react';

export function InvoiceNotes() {
  const [notes, setNotes] = useState<string>('');

  return (
    <MField label="Notes for the customer" help="Printed at the bottom of the invoice.">
      <MTextarea rows={3} placeholder="Optional" value={notes} onChange={(e) => setNotes(e.target.value)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MField, MTextarea } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invoice-notes',
  imports: [ReactiveFormsModule, MField, MTextarea],
  template: `
    <form [formGroup]="form">
      <m-field label="Notes for the customer" for="notes" help="Printed at the bottom of the invoice.">
        <textarea mTextarea id="notes" rows="3" placeholder="Optional" formControlName="notes"></textarea>
      </m-field>
    </form>
  `,
})
export class InvoiceNotes {
  protected readonly form = new FormGroup({
    notes: new FormControl('', { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MTextarea } from '@meghjs/meghui-vue';

const notes = ref('');
</script>

<template>
  <MField label="Notes for the customer" help="Printed at the bottom of the invoice.">
    <MTextarea v-model="notes" rows="3" placeholder="Optional" />
  </MField>
</template>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="NOTES FOR THE CUSTOMER"/>
<TextBox AcceptsReturn="True" TextWrapping="Wrap" MinHeight="90" VerticalContentAlignment="Top"
         megh:Ui.Placeholder="Optional" Text="{Binding Notes, UpdateSourceTrigger=PropertyChanged}"/>
<TextBlock Style="{StaticResource Megh.Help}" Text="Printed at the bottom of the invoice."/>
```

## Error

:::preview
<div class="m-field">
  <label class="m-label" for="ta-reason">Reason for the refund <span class="m-req">*</span></label>
  <textarea class="m-textarea is-danger" id="ta-reason" rows="3" aria-invalid="true"></textarea>
  <p class="m-help is-danger">Tell the customer why you are refunding</p>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="reason">Reason for the refund <span class="m-req">*</span></label>
  <textarea class="m-textarea is-danger" id="reason" rows="3" aria-invalid="true"></textarea>
  <p class="m-help is-danger">Tell the customer why you are refunding</p>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MTextarea } from '@meghjs/meghui-react';

export function RefundReason() {
  const [reason, setReason] = useState<string>('');
  const error = reason.trim() ? undefined : 'Tell the customer why you are refunding';

  return (
    <MField label="Reason for the refund" required error={error}>
      <MTextarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MField, MTextarea } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-refund-reason',
  imports: [ReactiveFormsModule, MField, MTextarea],
  template: `
    <m-field label="Reason for the refund" for="reason" required [error]="reason.invalid ? 'Tell the customer why you are refunding' : null">
      <textarea mTextarea id="reason" rows="3" [formControl]="reason" [invalid]="reason.invalid"></textarea>
    </m-field>
  `,
})
export class RefundReason {
  protected readonly reason = new FormControl('', { nonNullable: true, validators: Validators.required });
}
```

```vue tab=vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { MField, MTextarea } from '@meghjs/meghui-vue';

const reason = ref('');
const error = computed(() => (reason.value.trim() ? undefined : 'Tell the customer why you are refunding'));
</script>

<template>
  <MField label="Reason for the refund" required :error="error">
    <MTextarea v-model="reason" rows="3" />
  </MField>
</template>
```

```xml tab=wpf
<TextBox AcceptsReturn="True" TextWrapping="Wrap" MinHeight="90" VerticalContentAlignment="Top"
         megh:Ui.State="Danger" Text="{Binding Reason}"/>
<TextBlock Style="{StaticResource Megh.Help.Danger}" Text="Tell the customer why you are refunding"/>
```

`is-success` works on a textarea too, in HTML.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-textarea`, `is-danger`, `is-success` |
| React | `MTextarea`: `invalid`, plus every `<textarea>` prop |
| Angular | `textarea[mTextarea]`: `invalid`; works with `ngModel` and reactive forms |
| Vue | `MTextarea`: `v-model`, `invalid`; other attrs (`rows`, `placeholder`…) and listeners go on the `<textarea>` |
| WPF | `TextBox` with `AcceptsReturn="True"` and `TextWrapping="Wrap"`, `megh:Ui.Placeholder`, `megh:Ui.State` |
