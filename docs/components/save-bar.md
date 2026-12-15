---
title: Save bar
icon: save
group: Data display
order: 8
---

# Save bar

The save bar appears once a form has unsaved edits and sticks to the bottom of the screen until the user saves
or discards them. Use it on settings pages and long forms, where the submit button may be off screen.

## Dirty form

:::preview
<form class="m-card" data-dirty="doc-save-bar" method="dialog">
  <div class="m-form-section">
    <div><h3>Workspace</h3><p>Shown in the header and in emails.</p></div>
    <div class="m-stack">
      <div class="m-field"><label class="m-label" for="doc-save-name">Name</label><input class="m-input" id="doc-save-name" value="Shop Events"></div>
      <label class="m-switch"><input type="checkbox" checked><span class="m-track"></span> Retry failed jobs 3 times</label>
    </div>
  </div>
  <div class="m-save-bar" id="doc-save-bar" hidden role="status">
    <span class="m-dot"></span> Unsaved changes
    <span class="m-spacer"></span>
    <button type="reset" class="m-btn m-btn-ghost m-btn-sm">Discard</button>
    <button class="m-btn m-btn-primary m-btn-sm">Save changes</button>
  </div>
</form>
:::

```html tab=html
<form class="m-card" data-dirty="settings-save" method="post" action="/settings">
  <div class="m-field"><label class="m-label" for="ws-name">Name</label><input class="m-input" id="ws-name" name="name" value="Shop Events"></div>

  <div class="m-save-bar" id="settings-save" hidden role="status">
    <span class="m-dot"></span> Unsaved changes
    <span class="m-spacer"></span>
    <button type="reset" class="m-btn m-btn-ghost m-btn-sm">Discard</button>
    <button class="m-btn m-btn-primary m-btn-sm">Save changes</button>
  </div>
</form>
```

```tsx tab=react
import { MDirtyForm, MField, MInput } from '@meghjs/meghui-react';

<MDirtyForm
  className="m-card"
  onSubmit={(e) => { e.preventDefault(); save(); }}
  saveBarProps={{ saving }}
>
  <MField label="Name"><MInput name="name" defaultValue="Shop Events" /></MField>
</MDirtyForm>
```

```html tab=angular
<form class="m-card" mDirty #f="mDirty" (submit)="save(); $event.preventDefault()">
  <m-field label="Name"><input mInput name="name" value="Shop Events" /></m-field>

  <m-save-bar>
    <button mButton variant="ghost" size="sm" type="reset">Discard</button>
    <button mButton variant="primary" size="sm" type="submit">Save changes</button>
  </m-save-bar>
</form>
```

Any `input` or `change` inside the form shows the bar; a reset (Discard) or submit hides it. Typing in a
searchable select's search box, the bulk bar or the save bar itself doesn't count as an edit.

## Driving it yourself

When the dirty state lives in your own code, render the bar on its own and set when it shows: `hidden` in
HTML, `show` on React's `MSaveBar`, `[dirty]` on Angular's `<m-save-bar>`.

:::preview
<div class="m-save-bar" role="status">
  <span class="m-dot"></span> 2 invoices changed
  <span class="m-spacer"></span>
  <button class="m-btn m-btn-ghost m-btn-sm">Discard</button>
  <button class="m-btn m-btn-primary m-btn-sm is-loading" aria-busy="true" disabled>Save changes</button>
</div>
:::

```html tab=html
<div class="m-save-bar" id="invoice-save" role="status">
  <span class="m-dot"></span> 2 invoices changed
  <span class="m-spacer"></span>
  <button class="m-btn m-btn-ghost m-btn-sm">Discard</button>
  <button class="m-btn m-btn-primary m-btn-sm is-loading" aria-busy="true" disabled>Save changes</button>
</div>
```

```tsx tab=react
import { MSaveBar } from '@meghjs/meghui-react';

<MSaveBar show={changed > 0} message={`${changed} invoices changed`} saving={saving} onDiscard={discard} />
```

```html tab=angular
<m-save-bar [dirty]="changed > 0" [text]="changed + ' invoices changed'">
  <button mButton variant="ghost" size="sm" (click)="discard()">Discard</button>
  <button mButton variant="primary" size="sm" [loading]="saving" (click)="save()">Save changes</button>
</m-save-bar>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `form[data-dirty="bar-id"]`; `.m-save-bar#bar-id[hidden]` with `.m-dot`, text, `.m-spacer` and buttons |
| React | `MDirtyForm`: `saveBar`, `saveBarProps`, `onDirtyChange`, plus every `<form>` prop; `MSaveBar`: `show`, `onDiscard`, `discardLabel`, `saveLabel`, `saving`, `message`, `children` (your own buttons) |
| Angular | `form[mDirty]` (`exportAs: 'mDirty'`): `dirty()`, `clear()`, `(dirtyChange)`; `<m-save-bar>`: `dirty`, `text`, buttons as content |
