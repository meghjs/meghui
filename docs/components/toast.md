---
title: Toast
icon: bell
group: Feedback
order: 8
---

# Toast

A toast is a short message that pops up in a corner after an action and goes away by itself: saved,
invited, connection lost. Use an alert instead when the message must stay on the page.

## Show a toast

:::preview
<div class="m-row">
  <button class="m-btn m-btn-light" data-toast="Invoice sent" data-toast-type="success">Success</button>
  <button class="m-btn" data-toast="Your trial ends in 3 days" data-toast-type="warning">Warning</button>
  <button class="m-btn m-btn-danger-light" data-toast="Connection lost" data-toast-type="danger">Danger</button>
  <button class="m-btn m-btn-ghost" data-toast="New version available" data-toast-position="top-right">Info, top right</button>
</div>
:::

```html tab=html
<button class="m-btn" data-toast="Invoice sent" data-toast-type="success">Send</button>
<button class="m-btn" data-toast="New version available" data-toast-position="top-right">Check</button>

<script>
  meghToast('Invoice sent', { type: 'success' });
  meghToast('Connection lost', { type: 'danger', timeout: 0, position: 'top-center' });
  meghToast.position = 'top-right'; // or <body data-toast-position="top-right">
</script>
```

```tsx tab=react
import { MButton, MToaster, useToast } from '@meghjs/meghui-react';

// Once, around the app.
export function App() {
  return (
    <MToaster position="top-right">
      <InvoiceActions />
    </MToaster>
  );
}

// Anywhere below it. Outside components, `toast` from the package uses the last mounted <MToaster>.
function InvoiceActions() {
  const toast = useToast();
  return (
    <>
      <MButton onClick={() => toast.success('Invoice sent')}>Send</MButton>
      <MButton onClick={() => toast.danger('Connection lost', { timeout: 0 })}>Go offline</MButton>
      <MButton onClick={() => toast('New version available', { position: 'bottom-center' })}>Check</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, inject } from '@angular/core';
import { MButton, MToaster, ToastService } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-root',
  imports: [MButton, MToaster],
  template: `
    <m-toaster position="top-right" />
    <button mButton (click)="send()">Send</button>
    <button mButton (click)="goOffline()">Go offline</button>
    <button mButton (click)="check()">Check</button>
  `,
})
export class App {
  private readonly toast = inject(ToastService);

  send() { this.toast.success('Invoice sent'); }
  goOffline() { this.toast.danger('Connection lost', { timeout: 0 }); }
  check() { this.toast.show('New version available', { position: 'bottom-center' }); }
}
```

```vue tab=vue
<script setup lang="ts">
// InvoiceActions.vue, rendered inside <MToaster position="top-right"> in App.vue.
// Outside components, `toast` from the package uses the last mounted <MToaster>.
import { MButton, useToast } from '@meghjs/meghui-vue';

const toast = useToast();
</script>

<template>
  <MButton @click="toast.success('Invoice sent')">Send</MButton>
  <MButton @click="toast.danger('Connection lost', { timeout: 0 })">Go offline</MButton>
  <MButton @click="toast('New version available', { position: 'bottom-center' })">Check</MButton>
</template>
```

```csharp tab=wpf
MeghToast.Show("Invoice sent", ToastType.Success);           // Info | Success | Warning | Danger
MeghToast.Show("Connection lost", ToastType.Danger, timeout: 0);   // 0 stays until closed
var toast = MeghToast.Show("Syncing invoices…");
toast.Dismiss();
```

Toasts close after 4 seconds; `timeout: 0` keeps one until it is closed. Positions are `top-left`,
`top-center`, `top-right`, `bottom-left`, `bottom-center` and `bottom-right` (the default). The
WPF toast always sits bottom right.

## Static toast

A toast rendered in place, for a flash message from the server.

:::preview
<div class="m-stack" style="max-width:360px">
  <div class="m-toast is-static is-success"><svg class="m-icon"><use href="#i-check-circle"/></svg> User invited <button class="m-toast-close" data-dismiss aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-toast is-static is-warning"><svg class="m-icon"><use href="#i-alert"/></svg> Storage 90% full <button class="m-toast-close" data-dismiss aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-toast is-static is-danger"><svg class="m-icon"><use href="#i-alert"/></svg> Connection lost <button class="m-toast-close" data-dismiss aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
</div>
:::

```html tab=html
<div class="m-toast is-static is-success" role="status">
  <svg class="m-icon"><use href="#i-check-circle"/></svg> User invited
  <button class="m-toast-close" data-dismiss aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MToast } from '@meghjs/meghui-react';

export function FlashMessage({ initial }: { initial: string | null }) {
  const [flash, setFlash] = useState<string | null>(initial);
  if (!flash) return null;
  return <MToast type="success" onClose={() => setFlash(null)}>{flash}</MToast>;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MToast } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-flash-message',
  imports: [MToast],
  template: `
    @if (flash(); as message) {
      <m-toast type="success">{{ message }}</m-toast>
    }
    <m-toast type="warning" [dismissible]="false">Storage 90% full</m-toast>
  `,
})
export class FlashMessage {
  readonly flash = input<string | null>(null);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MToast } from '@meghjs/meghui-vue';

const props = defineProps<{ initial: string | null }>();
const flash = ref<string | null>(props.initial);
</script>

<template>
  <MToast v-if="flash" type="success" @close="flash = null">{{ flash }}</MToast>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `meghToast(message, { type, timeout, position })`, `meghToast.position`; `data-toast`, `data-toast-type`, `data-toast-position`; `<body data-toast-position>`; static `m-toast is-static` + `is-success` / `-warning` / `-danger`, `m-toast-close` |
| React | `MToaster`: `position`, `timeout`, `store`; `useToast()` and `toast`: `(message, { type, timeout, position })`, `.success`, `.warning`, `.danger`, `.dismiss(id)`; `MToast`: `type`, `onClose` |
| Angular | `m-toaster`: `position`, `timeout`; `ToastService`: `show`, `success`, `warning`, `danger`, `dismiss`, `clear`, `defaultPosition`, `defaultTimeout`; `m-toast`: `type`, `dismissible`, `(closed)` |
| Vue | `MToaster`: `position`, `timeout`, `store`, wraps the app; `useToast()` and `toast`: `(message, { type, timeout, position })`, `.success`, `.warning`, `.danger`, `.dismiss(id)`; `MToast`: `type`, `@close` (shows the ×) |
| WPF | `MeghToast.Show(message, ToastType, timeout, owner)` returns the toast; `Dismiss()` |
