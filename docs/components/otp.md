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
import { useState } from 'react';
import { MOtp } from '@meghjs/meghui-react';

export function VerifyCode({ verify }: { verify: (code: string) => void }) {
  const [code, setCode] = useState<string>('');

  return <MOtp length={6} separatorAfter={3} name="code" value={code} onChange={setCode} onComplete={verify} />;
}
```

```ts tab=angular
import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MOtp } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-verify-code',
  imports: [FormsModule, MOtp],
  template: `
    <m-otp [length]="6" [separator]="3" name="code" [(ngModel)]="code" (complete)="verify.emit($event)" />
  `,
})
export class VerifyCode {
  readonly verify = output<string>();
  protected readonly code = signal<string>('');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MOtp } from '@meghjs/meghui-vue';

const emit = defineEmits<{ verify: [code: string] }>();
const code = ref<string>('');
</script>

<template>
  <MOtp v-model="code" :length="6" :separator-after="3" name="code" @complete="emit('verify', $event)" />
</template>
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
<div class="m-otp is-danger" data-otp>
  <input inputmode="numeric" maxlength="4" placeholder=" " aria-label="Digit 1" value="4">
  <input inputmode="numeric" maxlength="4" placeholder=" " aria-label="Digit 2" value="1">
  <input inputmode="numeric" maxlength="4" placeholder=" " aria-label="Digit 3" value="9">
  <input inputmode="numeric" maxlength="4" placeholder=" " aria-label="Digit 4" value="0">
</div>
<span class="m-help is-danger">That code has expired. We sent a new one.</span>
```

```tsx tab=react
import { useState } from 'react';
import { MOtp } from '@meghjs/meghui-react';

export function PinCheck({ verify }: { verify: (code: string) => Promise<boolean> }) {
  const [code, setCode] = useState<string>('');
  const [expired, setExpired] = useState<boolean>(false);

  function onChange(next: string) {
    setCode(next);
    setExpired(false);
  }

  return (
    <>
      <MOtp length={4} value={code} onChange={onChange} invalid={expired}
        onComplete={async (c) => setExpired(!(await verify(c)))} />
      {expired && <span className="m-help is-danger">That code has expired. We sent a new one.</span>}
    </>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MOtp } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-pin-check',
  imports: [FormsModule, MOtp],
  template: `
    <m-otp [length]="4" [(ngModel)]="code" [invalid]="expired()" (complete)="check($event)" />
    @if (expired()) { <span class="m-help is-danger">That code has expired. We sent a new one.</span> }
  `,
})
export class PinCheck {
  readonly verify = input.required<(code: string) => Promise<boolean>>();
  protected readonly code = signal<string>('');
  protected readonly expired = signal<boolean>(false);

  async check(code: string) {
    this.expired.set(!(await this.verify()(code)));
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref, watch } from 'vue';
import { MOtp } from '@meghjs/meghui-vue';

const props = defineProps<{ verify: (code: string) => Promise<boolean> }>();
const code = ref<string>('');
const expired = ref<boolean>(false);

watch(code, () => { expired.value = false; });

async function check(c: string) {
  expired.value = !(await props.verify(c));
}
</script>

<template>
  <MOtp v-model="code" :length="4" :invalid="expired" @complete="check" />
  <span v-if="expired" class="m-help is-danger">That code has expired. We sent a new one.</span>
</template>
```

In HTML and Angular, typing in a box clears the error state. In React and Vue, set `invalid` back to
false yourself, as above.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-otp[data-otp]` with one `input` per digit, `.m-otp-sep`, an optional `input[type=hidden]`, `.is-danger`; event `megh:otp` (`detail.code`) |
| React | `MOtp`: `length` (6), `separatorAfter`, `value`, `defaultValue`, `onChange`, `onComplete`, `invalid`, `name`, `disabled` |
| Angular | `<m-otp>`: `length` (6), `separator`, `name`, `numeric`, `invalid`, `ariaLabel`, `disabled`, `[(value)]` or `ngModel`, `(complete)`; `reset()` |
| Vue | `MOtp`: `v-model` (the code), `length` (6), `separator-after`, `invalid`, `name`, `disabled`; `@complete`, `@change` |
