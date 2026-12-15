---
title: Password
icon: lock
group: Forms
order: 21
---

# Password

A password field with a show / hide button, an optional strength meter and a list of rules that tick
as you type. Use the meter and rules where people choose a new password, and the plain field to sign in.

## Show and hide

:::preview
<div class="m-field">
  <label class="m-label" for="pw-current">Password</label>
  <div class="m-input-action"><input class="m-input" id="pw-current" type="password" autocomplete="current-password" value="queue-worker-7"><button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="pw-current"><svg class="m-icon m-icon-on"><use href="#i-eye"/></svg><svg class="m-icon m-icon-off"><use href="#i-eye-off"/></svg></button></div>
</div>
:::

```html tab=html
<div class="m-input-action">
  <input class="m-input" id="password" type="password" autocomplete="current-password">
  <button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="password">
    <svg class="m-icon m-icon-on"><use href="#i-eye"/></svg><svg class="m-icon m-icon-off"><use href="#i-eye-off"/></svg>
  </button>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MPasswordInput } from '@meghjs/meghui-react';

export function SignInPassword() {
  const [password, setPassword] = useState<string>('');

  return (
    <MField label="Password">
      <MPasswordInput name="password" autoComplete="current-password" value={password} onChange={setPassword} required />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MPasswordInput } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-sign-in-password',
  imports: [FormsModule, MField, MPasswordInput],
  template: `
    <m-field label="Password" for="password">
      <m-password-input id="password" name="password" required [(ngModel)]="password" />
    </m-field>
  `,
})
export class SignInPassword {
  protected readonly password = signal<string>('');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MPasswordInput } from '@meghjs/meghui-vue';

const password = ref<string>('');
</script>

<template>
  <MField label="Password">
    <MPasswordInput v-model="password" name="password" autocomplete="current-password" required />
  </MField>
</template>
```

```xml tab=wpf
<PasswordBox megh:Ui.Icon="key" megh:Ui.Placeholder="Password"/>
```

The button flips the input between `password` and `text` and updates `aria-pressed` and its label.

## Strength and rules

:::preview
<div class="m-field">
  <label class="m-label" for="pw-new">New password</label>
  <div class="m-input-action"><input class="m-input" id="pw-new" type="password" autocomplete="new-password" data-strength="pw-meter" placeholder="At least 8 characters" value="Invoice2026"><button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="pw-new"><svg class="m-icon m-icon-on"><use href="#i-eye"/></svg><svg class="m-icon m-icon-off"><use href="#i-eye-off"/></svg></button></div>
  <div><div class="m-strength" id="pw-meter" data-level="0"><i></i><i></i><i></i><i></i></div><div class="m-strength-label"><span>Strength</span><span data-strength-text aria-live="polite"></span></div></div>
  <ul class="m-req-list" data-rules-for="pw-new"><li data-rule="length:8">8+ characters</li><li data-rule="upper">An uppercase letter</li><li data-rule="number">A number</li><li data-rule="symbol">A symbol</li></ul>
</div>
:::

```html tab=html
<div class="m-input-action">
  <input class="m-input" id="new-pass" type="password" autocomplete="new-password" data-strength="pass-meter">
  <button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="new-pass">
    <svg class="m-icon m-icon-on"><use href="#i-eye"/></svg><svg class="m-icon m-icon-off"><use href="#i-eye-off"/></svg>
  </button>
</div>
<div>
  <div class="m-strength" id="pass-meter" data-level="0"><i></i><i></i><i></i><i></i></div>
  <div class="m-strength-label"><span>Strength</span><span data-strength-text aria-live="polite"></span></div>
</div>
<ul class="m-req-list" data-rules-for="new-pass">
  <li data-rule="length:8">8+ characters</li>
  <li data-rule="upper">An uppercase letter</li>
  <li data-rule="number">A number</li>
  <li data-rule="symbol">A symbol</li>
</ul>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MPasswordInput, type PasswordRuleItem } from '@meghjs/meghui-react';

const rules: PasswordRuleItem[] = [
  { rule: 'length:8', label: '8+ characters' },
  { rule: 'upper', label: 'An uppercase letter' },
  { rule: 'number', label: 'A number' },
  { rule: 'symbol', label: 'A symbol' },
];

export function NewPassword() {
  const [password, setPassword] = useState<string>('');

  return (
    <MField label="New password">
      <MPasswordInput autoComplete="new-password" value={password} onChange={setPassword} strength rules={rules} />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MPasswordInput, type PasswordRuleItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-new-password',
  imports: [FormsModule, MField, MPasswordInput],
  template: `
    <m-field label="New password" for="new-pass">
      <m-password-input id="new-pass" name="password" autocomplete="new-password" [(ngModel)]="password" strength [rules]="rules" />
    </m-field>
  `,
})
export class NewPassword {
  protected readonly password = signal<string>('');
  protected readonly rules: PasswordRuleItem[] = [
    { rule: 'length:8', text: '8+ characters' },
    { rule: 'upper', text: 'An uppercase letter' },
    { rule: 'number', text: 'A number' },
    { rule: 'symbol', text: 'A symbol' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MPasswordInput, type PasswordRuleItem } from '@meghjs/meghui-vue';

const password = ref<string>('');
const rules: PasswordRuleItem[] = [
  { rule: 'length:8', label: '8+ characters' },
  { rule: 'upper', label: 'An uppercase letter' },
  { rule: 'number', label: 'A number' },
  { rule: 'symbol', label: 'A symbol' },
];
</script>

<template>
  <MField label="New password">
    <MPasswordInput v-model="password" autocomplete="new-password" strength :rules="rules" />
  </MField>
</template>
```

The meter has four levels (Weak, Fair, Good, Strong). Rules are `length:N`, `upper`, `lower`, `number`,
`symbol` and `match:other-id`.

## Confirm field

:::preview
<div class="m-field">
  <label class="m-label" for="pw-set">New password</label>
  <div class="m-input-action"><input class="m-input" id="pw-set" type="password" autocomplete="new-password" value="Megh2026!"><button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="pw-set"><svg class="m-icon m-icon-on"><use href="#i-eye"/></svg><svg class="m-icon m-icon-off"><use href="#i-eye-off"/></svg></button></div>
</div>
<div class="m-field">
  <label class="m-label" for="pw-confirm">Confirm</label>
  <div class="m-input-action"><input class="m-input" id="pw-confirm" type="password" autocomplete="new-password" value="Megh2026!"><button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="pw-confirm"><svg class="m-icon m-icon-on"><use href="#i-eye"/></svg><svg class="m-icon m-icon-off"><use href="#i-eye-off"/></svg></button></div>
  <ul class="m-req-list is-stacked" data-rules-for="pw-set"><li data-rule="length:8">At least 8 characters</li><li data-rule="symbol">A symbol, like ! or #</li><li data-rule="match:pw-confirm">Both passwords match</li></ul>
</div>
:::

```html tab=html
<ul class="m-req-list is-stacked" data-rules-for="new-pass">
  <li data-rule="length:8">At least 8 characters</li>
  <li data-rule="match:confirm-pass">Both passwords match</li>
</ul>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MPasswordInput, MReqList, type PasswordRuleItem } from '@meghjs/meghui-react';

const rules: PasswordRuleItem[] = [
  { rule: 'length:8', label: 'At least 8 characters' },
  { rule: 'match', label: 'Both passwords match' },
];

export function SetPassword() {
  const [password, setPassword] = useState<string>('');
  const [confirm, setConfirm] = useState<string>('');

  return (
    <>
      <MField label="New password">
        <MPasswordInput autoComplete="new-password" value={password} onChange={setPassword} />
      </MField>
      <MField label="Confirm">
        <MPasswordInput autoComplete="new-password" value={confirm} onChange={setConfirm} />
        <MReqList stacked value={password} matchValue={confirm} rules={rules} />
      </MField>
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MField, MPasswordInput, MReqList, type PasswordRuleItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-set-password',
  imports: [ReactiveFormsModule, MField, MPasswordInput, MReqList],
  template: `
    <form [formGroup]="form">
      <m-field label="New password" for="new-pass">
        <m-password-input id="new-pass" autocomplete="new-password" formControlName="password" />
      </m-field>
      <m-field label="Confirm" for="confirm-pass">
        <m-password-input id="confirm-pass" autocomplete="new-password" formControlName="confirm" />
        <m-req-list stacked [rules]="rules" [value]="form.controls.password.value" [matchValue]="form.controls.confirm.value" />
      </m-field>
    </form>
  `,
})
export class SetPassword {
  protected readonly form = new FormGroup({
    password: new FormControl('', { nonNullable: true }),
    confirm: new FormControl('', { nonNullable: true }),
  });
  protected readonly rules: PasswordRuleItem[] = [
    { rule: 'length:8', text: 'At least 8 characters' },
    { rule: 'match', text: 'Both passwords match' },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MPasswordInput, MReqList, type PasswordRuleItem } from '@meghjs/meghui-vue';

const password = ref<string>('');
const confirm = ref<string>('');
const rules: PasswordRuleItem[] = [
  { rule: 'length:8', label: 'At least 8 characters' },
  { rule: 'match', label: 'Both passwords match' },
];
</script>

<template>
  <MField label="New password">
    <MPasswordInput v-model="password" autocomplete="new-password" />
  </MField>
  <MField label="Confirm">
    <MPasswordInput v-model="confirm" autocomplete="new-password" />
    <MReqList stacked :value="password" :match-value="confirm" :rules="rules" />
  </MField>
</template>
```

In React, Angular and Vue the `match` rule compares with `matchValue`. `MStrength` / `<m-strength>` is
the meter on its own.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-input-action` + `.m-input-action-btn[data-reveal]` (`.m-icon-on` / `.m-icon-off`); `input[data-strength="meter-id"]` + `.m-strength[data-level]` and `[data-strength-text]`; `.m-req-list[data-rules-for="input-id"]` (`.is-stacked`) with `li[data-rule]` |
| React | `MPasswordInput`: `value`, `defaultValue`, `onChange(value, e)`, `strength`, `rules` (`{ rule, label }`), `matchValue`, `invalid`, plus every `<input>` prop; `MStrength` (`value`); `MReqList` (`value`, `rules`, `matchValue`, `stacked`) |
| Angular | `<m-password-input>`: `[(value)]` or `ngModel`, `id`, `name`, `placeholder`, `autocomplete`, `required`, `minlength`, `disabled`, `invalid`, `strength`, `rules` (`{ rule, text }`), `matchValue`, `stackedRules`; `<m-strength>` (`value`, `showLabel`, `caption`, `meterId`); `<m-req-list>` (`rules`, `value`, `matchValue`, `stacked`) |
| Vue | `MPasswordInput`: `v-model`, `strength`, `rules` (`{ rule, label }`), `matchValue`, `invalid`, `id`; other attrs (`name`, `autocomplete`, `required`, `placeholder`) go on the `<input>`; `MStrength` (`value`); `MReqList` (`value`, `rules`, `match-value`, `stacked`) |
| WPF | `PasswordBox` is styled; `megh:Ui.Placeholder`, `megh:Ui.Icon`, `megh:Ui.State`, `megh:Ui.Size`. No reveal button, meter or rules yet |
