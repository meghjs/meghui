---
title: Chip
icon: bookmark
group: Feedback
order: 7
---

# Chip

A chip is a rounded tag for a value someone picked or can remove: a label on a job, a permission, a
person on a ticket. To let people type new chips, use the chip input (`m-chip-input`).

## Chips

:::preview
<div class="m-row">
  <span class="m-chip">users.view</span>
  <span class="m-chip">billing <button class="m-chip-remove" data-dismiss aria-label="Remove billing"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
  <span class="m-chip">queue <button class="m-chip-remove" data-dismiss aria-label="Remove queue"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
  <span class="m-chip"><span class="m-avatar m-avatar-sm">HI</span> Humasha</span>
  <span class="m-chip"><span class="m-avatar m-avatar-sm m-avatar-dark">JS</span> Jin <button class="m-chip-remove" data-dismiss aria-label="Remove Jin"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
</div>
:::

```html tab=html
<span class="m-chip">users.view</span>
<span class="m-chip">billing
  <button class="m-chip-remove" data-dismiss aria-label="Remove billing"><svg class="m-icon"><use href="#i-x"/></svg></button>
</span>
<span class="m-chip"><span class="m-avatar m-avatar-sm">HI</span> Humasha</span>
```

```tsx tab=react
import { MChip, MAvatar } from '@meghjs/meghui-react';

<MChip>users.view</MChip>
<MChip onRemove={() => removeLabel('billing')}>billing</MChip>
<MChip><MAvatar initials="HI" size="sm" /> Humasha</MChip>
<MChip onRemove={() => unassign('jin')} removeLabel="Remove Jin"><MAvatar initials="JS" size="sm" tone="dark" /> Jin</MChip>
```

```html tab=angular
<m-chip>users.view</m-chip>
<m-chip removable label="billing" (remove)="removeLabel('billing')">billing</m-chip>
<m-chip><m-avatar initials="HI" size="sm" /> Humasha</m-chip>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Chip}" Content="users.view"/>
<ContentControl Style="{StaticResource Megh.Chip}" megh:Ui.Icon="user" Content="Humasha"/>
```

`data-dismiss` (from `megh-ui-future.js`) removes the chip in plain HTML. In React and Angular the
remove button only reports the click; drop the chip from your list to hide it.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-chip`; `m-chip-remove` button (with `data-dismiss` to remove it) |
| React | `onRemove` (shows the × button), `removeLabel`, plus every `<span>` prop |
| Angular | `removable`, `label` (for the button's "Remove …" name), `(remove)` |
| WPF | `ContentControl Style="{StaticResource Megh.Chip}"`, `megh:Ui.Icon` |
