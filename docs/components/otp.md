---
title: One-time code
icon: shield
group: Forms
order: 22
---

# One-time code

A row of boxes for a verification code. Typing moves to the next box, pasting or autofill fills them
all, and Backspace goes back. Use it for email or SMS codes and two-factor sign-in.

## Six digits

:::preview
<div class="m-otp" data-otp id="otp-demo">
  <input inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder=" " aria-label="Digit 1"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 2"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 3"><span class="m-otp-sep">–</span><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 4"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 5"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 6">
  <input type="hidden" name="code">
</div>
:::

```html tab=html
<div class="m-otp" data-otp id="verify-code">
  <input inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder=" " aria-label="Digit 1">
  <input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 2">
  <input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 3">
  <span class="m-otp-sep">–</span>
  <input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 4">
  <input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 5">
  <input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 6">
  <input type="hidden" name="code">
</div>
<script>
  document.getElementById('verify-code').addEventListener('megh:otp', (e) => verify(e.detail.code));
</script>
```

```tsx tab=react
import { MOtp } from '@meghjs/meghui-react';

<MOtp length={6} separatorAfter={3} name="code" value={code} onChange={setCode} onComplete={verify} />
```

```html tab=angular
<m-otp [length]="6" [separator]="3" name="code" [(ngModel)]="code" (complete)="verify($event)" />
```

The hidden input holds the whole code, so it posts with the form. In HTML the `megh:otp` event fires
once every box is filled, with the code in `detail.code`.

## Wrong code

:::preview
<div class="m-otp is-danger" data-otp>
  <input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 1" value="4"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 2" value="1"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 3" value="9"><input inputmode="numeric" maxlength="6" placeholder=" " aria-label="Digit 4" value="0">
</div>
<span class="m-help is-danger">That code has expired. We sent a new one.</span>
:::

```html tab=html
<div class="m-otp is-danger" data-otp>…</div>
<span class="m-help is-danger">That code has expired. We sent a new one.</span>
```

```tsx tab=react
<MOtp length={4} invalid={expired} onComplete={verify} />
```

```html tab=angular
<m-otp [length]="4" [invalid]="expired()" (complete)="verify($event)" />
```

In HTML and Angular, typing in a box clears the error state. In React, set `invalid` back to false.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-otp[data-otp]` with one `input` per digit, `.m-otp-sep`, an optional `input[type=hidden]`, `.is-danger`; event `megh:otp` (`detail.code`) |
| React | `MOtp`: `length` (6), `separatorAfter`, `value`, `defaultValue`, `onChange`, `onComplete`, `invalid`, `name`, `disabled` |
| Angular | `<m-otp>`: `length` (6), `separator`, `name`, `numeric`, `invalid`, `ariaLabel`, `disabled`, `[(value)]` or `ngModel`, `(complete)`; `reset()` |
