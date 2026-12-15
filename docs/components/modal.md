---
title: Modal
icon: maximize
group: Overlays
order: 1
---

# Modal

A modal asks for one decision or a short form on top of the page. It is a native `<dialog>`: focus stays
inside, Esc closes it, and the page behind stops scrolling while it is open.

## Open and close

:::preview
<button class="m-btn m-btn-primary" data-open="doc-modal-invite">Invite a teammate</button>

<dialog class="m-modal" id="doc-modal-invite" aria-labelledby="doc-modal-invite-title">
  <form method="dialog">
    <div class="m-modal-head"><h3 id="doc-modal-invite-title">Invite a teammate</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
    <div class="m-modal-body m-stack">
      <p class="m-m-0">They get an email with a link to join this project.</p>
      <div class="m-field"><label class="m-label" for="doc-modal-email">Email</label><input class="m-input" id="doc-modal-email" type="email" placeholder="jane@example.com"></div>
      <div class="m-field"><label class="m-label" for="doc-modal-role">Role</label><select class="m-select" id="doc-modal-role"><option>Member</option><option>Editor</option><option>Admin</option></select></div>
    </div>
    <div class="m-modal-foot"><button class="m-btn" value="cancel">Cancel</button><button class="m-btn m-btn-primary" value="ok">Send invite</button></div>
  </form>
</dialog>
:::

```html tab=html
<button class="m-btn m-btn-primary" data-open="invite">Invite a teammate</button>

<dialog class="m-modal" id="invite" aria-labelledby="invite-title">
  <form method="dialog">
    <div class="m-modal-head">
      <h3 id="invite-title">Invite a teammate</h3>
      <button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button>
    </div>
    <div class="m-modal-body m-stack">
      <div class="m-field"><label class="m-label" for="invite-email">Email</label><input class="m-input" id="invite-email" type="email"></div>
    </div>
    <div class="m-modal-foot">
      <button class="m-btn" value="cancel">Cancel</button>
      <button class="m-btn m-btn-primary" value="ok">Send invite</button>
    </div>
  </form>
</dialog>
```

```tsx tab=react
import { useState } from 'react';
import { MButton, MField, MInput, MModal } from '@meghjs/meghui-react';

export function InviteModal({ onInvite }: { onInvite: (email: string) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');

  async function sendInvite() {
    await onInvite(email);
    setEmail('');
    setOpen(false);
  }

  return (
    <>
      <MButton variant="primary" onClick={() => setOpen(true)}>Invite a teammate</MButton>
      <MModal
        open={open}
        onOpenChange={setOpen}
        title="Invite a teammate"
        footer={<>
          <MButton onClick={() => setOpen(false)}>Cancel</MButton>
          <MButton variant="primary" onClick={sendInvite}>Send invite</MButton>
        </>}
      >
        <MField label="Email"><MInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></MField>
      </MModal>
    </>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MButton, MField, MInput, MModal, MModalFooter } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-invite-modal',
  imports: [FormsModule, MButton, MField, MInput, MModal, MModalFooter],
  template: `
    <button mButton variant="primary" (click)="invite.set(true)">Invite a teammate</button>

    <m-modal [(open)]="invite" title="Invite a teammate">
      <m-field label="Email" for="invite-email"><input mInput id="invite-email" type="email" [(ngModel)]="email" /></m-field>
      <div mModalFooter>
        <button mButton (click)="invite.set(false)">Cancel</button>
        <button mButton variant="primary" (click)="sendInvite()">Send invite</button>
      </div>
    </m-modal>
  `,
})
export class InviteModal {
  readonly onInvite = input.required<(email: string) => Promise<void>>();
  protected readonly invite = signal(false);
  protected email = '';

  async sendInvite() {
    await this.onInvite()(this.email);
    this.email = '';
    this.invite.set(false);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MField, MInput, MModal } from '@meghjs/meghui-vue';

const props = defineProps<{ onInvite: (email: string) => Promise<void> }>();
const open = ref(false);
const email = ref('');

async function sendInvite() {
  await props.onInvite(email.value);
  email.value = '';
  open.value = false;
}
</script>

<template>
  <MButton variant="primary" @click="open = true">Invite a teammate</MButton>
  <MModal v-model:open="open" title="Invite a teammate">
    <MField label="Email"><MInput v-model="email" type="email" /></MField>
    <template #footer>
      <MButton @click="open = false">Cancel</MButton>
      <MButton variant="primary" @click="sendInvite">Send invite</MButton>
    </template>
  </MModal>
</template>
```

```xml tab=wpf
<!-- A button inside closes the dialog with a result, like data-close="ok" -->
<Button Content="Cancel" Command="{x:Static megh:MeghDialog.CloseCommand}" CommandParameter="cancel"/>
<Button Style="{StaticResource Megh.Button.Primary}" Content="Send invite"
        Command="{x:Static megh:MeghDialog.CloseCommand}" CommandParameter="ok"/>

<!-- In code:
var dialog = new MeghDialog { Header = "Invite a teammate", Content = form, Footer = buttons };
if (await dialog.ShowAsync() is "ok") …
-->
```

`data-open="id"` opens the dialog, and `data-close` (or a click on the backdrop) closes it. In a
`<form method="dialog">` any button closes it and sets `dialog.returnValue` to its `value`.

## Confirm

:::preview
<div class="m-modal-preview">
  <div class="m-modal m-modal-sm">
    <div class="m-modal-head"><h3>Delete 3 jobs?</h3></div>
    <div class="m-modal-body">They go to the bin for 30 days.</div>
    <div class="m-modal-foot"><button class="m-btn">Cancel</button><button class="m-btn m-btn-danger">Delete</button></div>
  </div>
</div>
:::

```html tab=html
<dialog class="m-modal m-modal-sm" id="delete-jobs" aria-labelledby="delete-jobs-title">
  <form method="dialog">
    <div class="m-modal-head"><h3 id="delete-jobs-title">Delete 3 jobs?</h3></div>
    <div class="m-modal-body">They go to the bin for 30 days.</div>
    <div class="m-modal-foot">
      <button class="m-btn" value="cancel">Cancel</button>
      <button class="m-btn m-btn-danger" value="ok">Delete</button>
    </div>
  </form>
</dialog>
```

```tsx tab=react
import { MButton, MModal } from '@meghjs/meghui-react';

interface ConfirmDeleteProps {
  count: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ConfirmDelete({ count, open, onOpenChange, onConfirm }: ConfirmDeleteProps) {
  return (
    <MModal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`Delete ${count} jobs?`}
      closeButton={false}
      footer={<>
        <MButton onClick={() => onOpenChange(false)}>Cancel</MButton>
        <MButton variant="danger" onClick={onConfirm}>Delete</MButton>
      </>}
    >
      They go to the bin for 30 days.
    </MModal>
  );
}
```

```ts tab=angular
import { Component, input, model, output } from '@angular/core';
import { MButton, MModal, MModalFooter } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-confirm-delete',
  imports: [MButton, MModal, MModalFooter],
  template: `
    <m-modal [(open)]="open" size="sm" [title]="'Delete ' + count() + ' jobs?'" [showClose]="false">
      They go to the bin for 30 days.
      <div mModalFooter>
        <button mButton (click)="open.set(false)">Cancel</button>
        <button mButton variant="danger" (click)="confirm.emit()">Delete</button>
      </div>
    </m-modal>
  `,
})
export class ConfirmDelete {
  readonly count = input.required<number>();
  readonly open = model(false);
  readonly confirm = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton, MModal } from '@meghjs/meghui-vue';

defineProps<{ count: number }>();
const open = defineModel<boolean>('open', { default: false });
const emit = defineEmits<{ confirm: [] }>();
</script>

<template>
  <MModal v-model:open="open" size="sm" :title="`Delete ${count} jobs?`" :close-button="false">
    They go to the bin for 30 days.
    <template #footer>
      <MButton @click="open = false">Cancel</MButton>
      <MButton variant="danger" @click="emit('confirm')">Delete</MButton>
    </template>
  </MModal>
</template>
```

```csharp tab=wpf
if (await MeghDialog.ConfirmAsync("Delete 3 jobs?", "They go to the bin for 30 days.", "Delete", danger: true))
{
    DeleteJobs();
}
```

## Sizes

`.m-modal-sm` is 380px, `.m-modal` 440px, `.m-modal-lg` 720px, `.m-modal-xl` 960px and `.m-modal-full`
fills the screen. A long body scrolls inside the modal while the head and foot stay in place. In React,
Angular and Vue pass `size="sm" | "lg" | "xl" | "full"`; in WPF use `Style="{StaticResource Megh.Dialog.Large}"`
for the 720px dialog.

To show a modal in place, without opening it (docs, empty states), wrap a `div.m-modal` in
`.m-modal-preview`. React and Vue have `MModalPanel` and Angular `<m-modal-panel>` for this.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dialog.m-modal` + `m-modal-sm` / `-lg` / `-xl` / `-full`; `m-modal-head`, `m-modal-body`, `m-modal-foot`; `data-open="id"` on the opener, `data-close` inside; `.m-modal-preview` for a static one |
| React | `MModal`: `open`, `onOpenChange`, `title`, `footer`, `size`, `closeOnBackdrop`, `closeButton`, `bodyClassName`; `MModalPanel`: `title`, `footer`, `onClose`, `size`, `bodyClassName` |
| Angular | `<m-modal>`: `[(open)]`, `title`, `size`, `closeOnBackdrop`, `showClose`, `bodyClass`; footer in `[mModalFooter]`. `<m-modal-panel>`: `title`, `closable`, `size`, `bodyClass`, `(close)` |
| Vue | `MModal`: `v-model:open`, `title` (or `#title` slot), `size`, `closeOnBackdrop`, `closeButton`, `bodyClass`; footer in the `#footer` slot. `MModalPanel`: `title`, `size`, `bodyClass`, `#footer` slot, `@close` (shows the ×) |
| WPF | `MeghDialog`: `Header`, `Content`, `Footer`, `CloseOnBackdrop`, `CloseOnEscape`, `ShowCloseButton`, `ShowAsync()`, `Close(result)`, `Closed`; `MeghDialog.CloseCommand`; `MeghDialog.ConfirmAsync(…)`; `Megh.Dialog.Large` |
