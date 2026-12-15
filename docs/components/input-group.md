---
title: Input group
icon: columns
group: Forms
order: 9
---

# Input group

An input group joins an input to fixed text or a button on either side: a URL prefix, a unit, or
a copy or search button.

## Addons

:::preview
<div class="m-field">
  <label class="m-label" for="ig-host">Host</label>
  <div class="m-input-group"><span class="m-input-addon">https://</span><input class="m-input" id="ig-host" value="shop.example.com"></div>
</div>
<div class="m-field">
  <label class="m-label" for="ig-timeout">Job timeout</label>
  <div class="m-input-group"><input class="m-input" id="ig-timeout" type="number" value="30"><span class="m-input-addon">seconds</span></div>
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="host">Host</label>
  <div class="m-input-group">
    <span class="m-input-addon">https://</span>
    <input class="m-input" id="host" value="shop.example.com">
  </div>
</div>
<div class="m-field">
  <label class="m-label" for="timeout">Job timeout</label>
  <div class="m-input-group">
    <input class="m-input" id="timeout" type="number" value="30">
    <span class="m-input-addon">seconds</span>
  </div>
</div>
```

```tsx tab=react
import { MField, MInput, MInputAddon, MInputGroup } from '@meghjs/meghui-react';

<MField label="Host">
  <MInputGroup>
    <MInputAddon>https://</MInputAddon>
    <MInput value={host} onChange={(e) => setHost(e.target.value)} />
  </MInputGroup>
</MField>
<MField label="Job timeout">
  <MInputGroup>
    <MInput type="number" value={timeoutSecs} onChange={(e) => setTimeoutSecs(Number(e.target.value))} />
    <MInputAddon>seconds</MInputAddon>
  </MInputGroup>
</MField>
```

```html tab=angular
<m-field label="Host" for="host">
  <div mInputGroup>
    <span mInputAddon>https://</span>
    <input mInput id="host" formControlName="host" />
  </div>
</m-field>
<m-field label="Job timeout" for="timeout">
  <div mInputGroup>
    <input mInput id="timeout" type="number" formControlName="timeout" />
    <span mInputAddon>seconds</span>
  </div>
</m-field>
```

## With a button

:::preview
<div class="m-field">
  <label class="m-label" for="ig-link">Invite link</label>
  <div class="m-input-group"><input class="m-input" id="ig-link" value="https://megh.app/r/8812" readonly><button class="m-btn"><svg class="m-icon"><use href="#i-copy"/></svg> Copy</button></div>
</div>
:::

```html tab=html
<div class="m-input-group">
  <input class="m-input" value="https://megh.app/r/8812" readonly aria-label="Invite link">
  <button class="m-btn" data-toast="Link copied" data-toast-type="success">
    <svg class="m-icon"><use href="#i-copy"/></svg> Copy
  </button>
</div>
```

```tsx tab=react
<MInputGroup>
  <MInput value={inviteUrl} readOnly aria-label="Invite link" />
  <MButton icon="copy" onClick={copyLink}>Copy</MButton>
</MInputGroup>
```

```html tab=angular
<div mInputGroup>
  <input mInput [value]="inviteUrl" readonly aria-label="Invite link" />
  <button mButton (click)="copyLink()"><m-icon name="copy" /> Copy</button>
</div>
```

The first and last items get the rounded corners, so any mix of addons, inputs and buttons lines up.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-input-group` around `m-input`, `m-input-addon` and `m-btn` |
| React | `MInputGroup`, `MInputAddon` (plain `div` / `span` props) |
| Angular | `[mInputGroup]`, `[mInputAddon]` |
