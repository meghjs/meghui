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
import { MModal, MButton, MField, MInput } from '@meghjs/meghui-react';

const [open, setOpen] = useState(false);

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
  <MField label="Email"><MInput type="email" /></MField>
</MModal>
```

```html tab=angular
<button mButton variant="primary" (click)="invite = true">Invite a teammate</button>

<m-modal [(open)]="invite" title="Invite a teammate">
  <m-field label="Email"><input mInput type="email" /></m-field>
  <div mModalFooter>
    <button mButton (click)="invite = false">Cancel</button>
    <button mButton variant="primary" (click)="sendInvite()">Send invite</button>
  </div>
</m-modal>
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
<MModal
  open={open}
  onOpenChange={setOpen}
  size="sm"
  title="Delete 3 jobs?"
  closeButton={false}
  footer={<>
    <MButton onClick={() => setOpen(false)}>Cancel</MButton>
    <MButton variant="danger" onClick={deleteJobs}>Delete</MButton>
  </>}
>
  They go to the bin for 30 days.
</MModal>
```

```html tab=angular
<m-modal [(open)]="confirm" size="sm" title="Delete 3 jobs?" [showClose]="false">
  They go to the bin for 30 days.
  <div mModalFooter>
    <button mButton (click)="confirm = false">Cancel</button>
    <button mButton variant="danger" (click)="deleteJobs()">Delete</button>
  </div>
</m-modal>
```

```csharp tab=wpf
if (await MeghDialog.ConfirmAsync("Delete 3 jobs?", "They go to the bin for 30 days.", "Delete", danger: true))
{
    DeleteJobs();
}
```

## Sizes

`.m-modal-sm` is 380px, `.m-modal` 440px, `.m-modal-lg` 720px, `.m-modal-xl` 960px and `.m-modal-full`
fills the screen. A long body scrolls inside the modal while the head and foot stay in place. In React
and Angular pass `size="sm" | "lg" | "xl" | "full"`; in WPF use `Style="{StaticResource Megh.Dialog.Large}"`
for the 720px dialog.

To show a modal in place, without opening it (docs, empty states), wrap a `div.m-modal` in
`.m-modal-preview`. React has `MModalPanel` and Angular `<m-modal-panel>` for this.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dialog.m-modal` + `m-modal-sm` / `-lg` / `-xl` / `-full`; `m-modal-head`, `m-modal-body`, `m-modal-foot`; `data-open="id"` on the opener, `data-close` inside; `.m-modal-preview` for a static one |
| React | `MModal`: `open`, `onOpenChange`, `title`, `footer`, `size`, `closeOnBackdrop`, `closeButton`, `bodyClassName`; `MModalPanel`: `title`, `footer`, `onClose`, `size`, `bodyClassName` |
| Angular | `<m-modal>`: `[(open)]`, `title`, `size`, `closeOnBackdrop`, `showClose`, `bodyClass`; footer in `[mModalFooter]`. `<m-modal-panel>`: `title`, `closable`, `size`, `bodyClass`, `(close)` |
| WPF | `MeghDialog`: `Header`, `Content`, `Footer`, `CloseOnBackdrop`, `CloseOnEscape`, `ShowCloseButton`, `ShowAsync()`, `Close(result)`, `Closed`; `MeghDialog.CloseCommand`; `MeghDialog.ConfirmAsync(…)`; `Megh.Dialog.Large` |
