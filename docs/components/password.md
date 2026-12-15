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
import { MField, MPasswordInput } from '@meghjs/meghui-react';

<MField label="Password">
  <MPasswordInput autoComplete="current-password" value={password} onChange={setPassword} />
</MField>
```

```html tab=angular
<m-field label="Password" for="password">
  <m-password-input id="password" name="password" [(ngModel)]="password" />
</m-field>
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
  <button type="button" class="m-input-action-btn" data-reveal aria-pressed="false" aria-label="Show password" aria-controls="new-pass">…</button>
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
import type { PasswordRuleItem } from '@meghjs/meghui-react';

const rules: PasswordRuleItem[] = [
  { rule: 'length:8', label: '8+ characters' },
  { rule: 'upper', label: 'An uppercase letter' },
  { rule: 'number', label: 'A number' },
  { rule: 'symbol', label: 'A symbol' },
];

<MField label="New password">
  <MPasswordInput autoComplete="new-password" value={password} onChange={setPassword} strength rules={rules} />
</MField>
```

```html tab=angular
<!-- rules = [{ rule: 'length:8', text: '8+ characters' }, { rule: 'upper', text: 'An uppercase letter' }, …] -->
<m-field label="New password" for="new-pass">
  <m-password-input id="new-pass" autocomplete="new-password" [(ngModel)]="password" strength [rules]="rules" />
</m-field>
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
import { MReqList } from '@meghjs/meghui-react';

<MReqList stacked value={password} matchValue={confirm} rules={[
  { rule: 'length:8', label: 'At least 8 characters' },
  { rule: 'match', label: 'Both passwords match' },
]} />
```

```html tab=angular
<!-- rules = [{ rule: 'length:8', text: 'At least 8 characters' }, { rule: 'match', text: 'Both passwords match' }] -->
<m-req-list stacked [rules]="rules" [value]="password" [matchValue]="confirm" />
```

In React and Angular the `match` rule compares with `matchValue`. `MStrength` / `<m-strength>` is the
meter on its own.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-input-action` + `.m-input-action-btn[data-reveal]` (`.m-icon-on` / `.m-icon-off`); `input[data-strength="meter-id"]` + `.m-strength[data-level]` and `[data-strength-text]`; `.m-req-list[data-rules-for="input-id"]` (`.is-stacked`) with `li[data-rule]` |
| React | `MPasswordInput`: `value`, `defaultValue`, `onChange(value, e)`, `strength`, `rules` (`{ rule, label }`), `matchValue`, `invalid`, plus every `<input>` prop; `MStrength` (`value`); `MReqList` (`value`, `rules`, `matchValue`, `stacked`) |
| Angular | `<m-password-input>`: `[(value)]` or `ngModel`, `id`, `name`, `placeholder`, `autocomplete`, `required`, `minlength`, `disabled`, `invalid`, `strength`, `rules` (`{ rule, text }`), `matchValue`, `stackedRules`; `<m-strength>` (`value`, `showLabel`, `caption`, `meterId`); `<m-req-list>` (`rules`, `value`, `matchValue`, `stacked`) |
| WPF | `PasswordBox` is styled; `megh:Ui.Placeholder`, `megh:Ui.Icon`, `megh:Ui.State`, `megh:Ui.Size`. No reveal button, meter or rules yet |
