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

const [notes, setNotes] = useState('');

<MField label="Notes for the customer" help="Printed at the bottom of the invoice.">
  <MTextarea rows={3} placeholder="Optional" value={notes} onChange={(e) => setNotes(e.target.value)} />
</MField>
```

```html tab=angular
<m-field label="Notes for the customer" for="notes" help="Printed at the bottom of the invoice.">
  <textarea mTextarea id="notes" rows="3" placeholder="Optional" formControlName="notes"></textarea>
</m-field>
```

```vue tab=vue
<template>
  <div class="m-field">
    <label class="m-label" for="notes">Notes for the customer</label>
    <textarea class="m-textarea" id="notes" rows="3" placeholder="Optional" v-model="notes"></textarea>
    <p class="m-help">Printed at the bottom of the invoice.</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const notes = ref('');
</script>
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
<MField label="Reason for the refund" required error={reason ? undefined : 'Tell the customer why you are refunding'}>
  <MTextarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
</MField>
```

```html tab=angular
<m-field label="Reason for the refund" for="reason" required [error]="reason.invalid ? 'Tell the customer why you are refunding' : null">
  <textarea mTextarea id="reason" rows="3" [formControl]="reason" [invalid]="reason.invalid"></textarea>
</m-field>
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
| WPF | `TextBox` with `AcceptsReturn="True"` and `TextWrapping="Wrap"`, `megh:Ui.Placeholder`, `megh:Ui.State` |
