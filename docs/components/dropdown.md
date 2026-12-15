---
title: Dropdown
icon: chevron-down
group: Navigation
order: 5
---

# Dropdown

A button that opens a short menu of actions or links. Use it to group secondary actions, such as bulk
actions on selected rows or a row's "more" menu.

## Click to open

:::preview
<div class="m-dropdown" data-dropdown>
  <button class="m-btn" aria-haspopup="menu" aria-expanded="false">Bulk actions <svg class="m-icon"><use href="#i-chevron-down"/></svg></button>
  <div class="m-dropdown-menu" role="menu">
    <p class="m-menu-label">3 selected</p>
    <button type="button"><svg class="m-icon"><use href="#i-refresh"/></svg> Retry</button>
    <button type="button"><svg class="m-icon"><use href="#i-download"/></svg> Export</button>
    <hr>
    <button type="button" class="is-danger"><svg class="m-icon"><use href="#i-trash"/></svg> Delete</button>
  </div>
</div>
:::

```html tab=html
<div class="m-dropdown" data-dropdown>
  <button class="m-btn" aria-haspopup="menu" aria-expanded="false">Bulk actions <svg class="m-icon"><use href="#i-chevron-down"/></svg></button>
  <div class="m-dropdown-menu" role="menu">
    <p class="m-menu-label">3 selected</p>
    <button type="button"><svg class="m-icon"><use href="#i-refresh"/></svg> Retry</button>
    <button type="button"><svg class="m-icon"><use href="#i-download"/></svg> Export</button>
    <hr>
    <button type="button" class="is-danger"><svg class="m-icon"><use href="#i-trash"/></svg> Delete</button>
  </div>
</div>
```

```tsx tab=react
import { MDropdown, MDropdownDivider, MDropdownItem, MDropdownLabel } from '@meghjs/meghui-react';

interface BulkActionsProps {
  selected: number;
  onRetry: () => void;
  onExport: () => void;
  onDelete: () => void;
}

export function BulkActions({ selected, onRetry, onExport, onDelete }: BulkActionsProps) {
  return (
    <MDropdown label="Bulk actions">
      <MDropdownLabel>{selected} selected</MDropdownLabel>
      <MDropdownItem icon="refresh" onClick={onRetry}>Retry</MDropdownItem>
      <MDropdownItem icon="download" onClick={onExport}>Export</MDropdownItem>
      <MDropdownDivider />
      <MDropdownItem icon="trash" danger onClick={onDelete}>Delete</MDropdownItem>
    </MDropdown>
  );
}
```

```ts tab=angular
import { Component, input, output } from '@angular/core';
import { MDropdown, MDropdownDivider, MDropdownItem, MDropdownLabel } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-bulk-actions',
  imports: [MDropdown, MDropdownDivider, MDropdownItem, MDropdownLabel],
  template: `
    <m-dropdown label="Bulk actions">
      <p mDropdownLabel>{{ selected() }} selected</p>
      <button mDropdownItem icon="refresh" (click)="retry.emit()">Retry</button>
      <button mDropdownItem icon="download" (click)="exportCsv.emit()">Export</button>
      <m-dropdown-divider />
      <button mDropdownItem icon="trash" danger (click)="remove.emit()">Delete</button>
    </m-dropdown>
  `,
})
export class BulkActions {
  readonly selected = input(0);
  readonly retry = output<void>();
  readonly exportCsv = output<void>();
  readonly remove = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MDropdown, MDropdownDivider, MDropdownItem, MDropdownLabel } from '@meghjs/meghui-vue';

defineProps<{ selected: number }>();
const emit = defineEmits<{ retry: []; export: []; delete: [] }>();
</script>

<template>
  <MDropdown label="Bulk actions">
    <MDropdownLabel>{{ selected }} selected</MDropdownLabel>
    <MDropdownItem icon="refresh" @click="emit('retry')">Retry</MDropdownItem>
    <MDropdownItem icon="download" @click="emit('export')">Export</MDropdownItem>
    <MDropdownDivider />
    <MDropdownItem icon="trash" danger @click="emit('delete')">Delete</MDropdownItem>
  </MDropdown>
</template>
```

```xml tab=wpf
<Button Content="Bulk actions" megh:Ui.Icon="chevron-down" megh:Ui.DropDown="True">
  <Button.ContextMenu>
    <ContextMenu>
      <MenuItem Header="3 SELECTED" Style="{StaticResource Megh.MenuLabel}"/>
      <MenuItem Header="Retry" megh:Ui.Icon="refresh"/>
      <MenuItem Header="Export" megh:Ui.Icon="download"/>
      <Separator/>
      <MenuItem Header="Delete" megh:Ui.Icon="trash" Style="{StaticResource Megh.MenuItem.Danger}"/>
    </ContextMenu>
  </Button.ContextMenu>
</Button>
```

With `data-dropdown`, a click opens the menu, and Esc, an outside click or picking an item closes it.
The React, Angular and Vue components also move between items with the arrow keys.

## Aligned right, with shortcuts

:::preview
<div class="m-dropdown" data-dropdown>
  <button class="m-btn m-btn-icon" aria-haspopup="menu" aria-expanded="false" aria-label="More"><svg class="m-icon"><use href="#i-more"/></svg></button>
  <div class="m-dropdown-menu is-right" role="menu">
    <button type="button"><svg class="m-icon"><use href="#i-edit"/></svg> Rename <kbd>F2</kbd></button>
    <button type="button"><svg class="m-icon"><use href="#i-copy"/></svg> Duplicate <kbd>Ctrl D</kbd></button>
    <button type="button"><svg class="m-icon"><use href="#i-share"/></svg> Share</button>
  </div>
</div>
:::

```html tab=html
<div class="m-dropdown" data-dropdown>
  <button class="m-btn m-btn-icon" aria-haspopup="menu" aria-expanded="false" aria-label="More"><svg class="m-icon"><use href="#i-more"/></svg></button>
  <div class="m-dropdown-menu is-right" role="menu">
    <button type="button"><svg class="m-icon"><use href="#i-edit"/></svg> Rename <kbd>F2</kbd></button>
    <button type="button"><svg class="m-icon"><use href="#i-copy"/></svg> Duplicate <kbd>Ctrl D</kbd></button>
  </div>
</div>
```

```tsx tab=react
import { MDropdown, MDropdownItem } from '@meghjs/meghui-react';

export function RowMenu({ onRename, onDuplicate }: { onRename: () => void; onDuplicate: () => void }) {
  return (
    <MDropdown align="right" icon="more" triggerVariant="icon" caret={false} triggerLabel="More">
      <MDropdownItem icon="edit" shortcut="F2" onClick={onRename}>Rename</MDropdownItem>
      <MDropdownItem icon="copy" shortcut="Ctrl D" onClick={onDuplicate}>Duplicate</MDropdownItem>
    </MDropdown>
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MDropdown, MDropdownItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-row-menu',
  imports: [MDropdown, MDropdownItem],
  template: `
    <m-dropdown trigger="icon" icon="more" [caret]="false" ariaLabel="More" align="right">
      <button mDropdownItem icon="edit" shortcut="F2" (click)="rename.emit()">Rename</button>
      <button mDropdownItem icon="copy" shortcut="Ctrl D" (click)="duplicate.emit()">Duplicate</button>
    </m-dropdown>
  `,
})
export class RowMenu {
  readonly rename = output<void>();
  readonly duplicate = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MDropdown, MDropdownItem } from '@meghjs/meghui-vue';

const emit = defineEmits<{ rename: []; duplicate: [] }>();
</script>

<template>
  <MDropdown align="right" icon="more" trigger-variant="icon" :caret="false" trigger-label="More">
    <MDropdownItem icon="edit" shortcut="F2" @click="emit('rename')">Rename</MDropdownItem>
    <MDropdownItem icon="copy" shortcut="Ctrl D" @click="emit('duplicate')">Duplicate</MDropdownItem>
  </MDropdown>
</template>
```

```xml tab=wpf
<Button megh:Ui.Icon="more" ToolTip="More" megh:Ui.DropDown="True">
  <Button.ContextMenu>
    <ContextMenu>
      <MenuItem Header="Rename" megh:Ui.Icon="edit" InputGestureText="F2"/>
      <MenuItem Header="Duplicate" megh:Ui.Icon="copy" InputGestureText="Ctrl+D"/>
    </ContextMenu>
  </Button.ContextMenu>
</Button>
```

`.is-up` opens the menu above the button, for triggers near the bottom of the screen (React and Vue `up`,
Angular `[up]="true"`). An icon-only trigger has no text, so give it a `triggerLabel` (Vue `trigger-label`,
Angular `ariaLabel`) for screen readers.

## Hover, no JavaScript

:::preview
<div class="m-dropdown">
  <button class="m-btn">Actions <svg class="m-icon"><use href="#i-chevron-down"/></svg></button>
  <div class="m-dropdown-menu">
    <a href="#"><svg class="m-icon"><use href="#i-edit"/></svg> Edit</a>
    <a href="#"><svg class="m-icon"><use href="#i-key"/></svg> Reset password</a>
    <hr>
    <a href="#" class="is-danger"><svg class="m-icon"><use href="#i-trash"/></svg> Delete</a>
  </div>
</div>
:::

```html tab=html
<div class="m-dropdown">
  <button class="m-btn">Actions <svg class="m-icon"><use href="#i-chevron-down"/></svg></button>
  <div class="m-dropdown-menu">
    <a href="/users/42/edit"><svg class="m-icon"><use href="#i-edit"/></svg> Edit</a>
    <a href="/users/42/reset"><svg class="m-icon"><use href="#i-key"/></svg> Reset password</a>
  </div>
</div>
```

```tsx tab=react
import { MDropdown, MDropdownItem } from '@meghjs/meghui-react';

export function UserActions({ userId }: { userId: number }) {
  return (
    <MDropdown hover label="Actions">
      <MDropdownItem href={`/users/${userId}/edit`} icon="edit">Edit</MDropdownItem>
      <MDropdownItem href={`/users/${userId}/reset`} icon="key">Reset password</MDropdownItem>
    </MDropdown>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MDropdown, MDropdownItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-user-actions',
  imports: [MDropdown, MDropdownItem],
  template: `
    <m-dropdown hover label="Actions">
      <a mDropdownItem [href]="'/users/' + userId() + '/edit'" icon="edit">Edit</a>
      <a mDropdownItem [href]="'/users/' + userId() + '/reset'" icon="key">Reset password</a>
    </m-dropdown>
  `,
})
export class UserActions {
  readonly userId = input.required<number>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MDropdown, MDropdownItem } from '@meghjs/meghui-vue';

defineProps<{ userId: number }>();
</script>

<template>
  <MDropdown hover label="Actions">
    <MDropdownItem :href="`/users/${userId}/edit`" icon="edit">Edit</MDropdownItem>
    <MDropdownItem :href="`/users/${userId}/reset`" icon="key">Reset password</MDropdownItem>
  </MDropdown>
</template>
```

Without `data-dropdown` the menu opens on hover or keyboard focus.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-dropdown` (+ `data-dropdown` for click), `.m-dropdown-menu` (`.is-right`, `.is-up`) of `a` / `button` items, `.is-danger`, `.m-menu-label`, `hr`, `kbd` |
| React | `MDropdown`: `label`, `icon`, `triggerVariant` (`default`, `icon`, `ghost`, `primary`, `light`), `caret` (default `true`), `triggerLabel` (the trigger's `aria-label`), `trigger` (a custom element), `align`, `up`, `open`, `defaultOpen`, `onOpenChange`, `closeOnSelect`, `hover`, `menuClassName`, `menuStyle`; `MDropdownItem` (`icon`, `danger`, `shortcut`, `href`), `MDropdownLabel`, `MDropdownDivider` |
| Angular | `<m-dropdown>`: `label`, `icon`, `ariaLabel`, `align`, `up`, `caret`, `trigger` (`default`, `icon`, `ghost`, `primary`, `light`), `[(open)]`, `hover`, `triggerClass`, `menuStyle`, `block`; `[mDropdownItem]` (`icon`, `shortcut`, `danger`), `[mDropdownLabel]`, `<m-dropdown-divider>`, `[mDropdownTrigger]`, `[mTrigger]` |
| Vue | `MDropdown`: `label`, `icon`, `trigger-variant` (`default`, `icon`, `ghost`, `primary`, `light`), `caret` (default `true`), `trigger-label` (the trigger's `aria-label`), `align`, `up`, `v-model:open`, `close-on-select`, `hover`, `menu-class`, `menu-style`; slots `default` (the menu), `label`, `trigger` (gets the toggle props to `v-bind` on your button); `MDropdownItem` (`icon`, `danger`, `shortcut`, `href`, `type`), `MDropdownLabel`, `MDropdownDivider` |
| WPF | `megh:Ui.DropDown="True"` on a button with a `ContextMenu`; `MenuItem` (`megh:Ui.Icon`, `InputGestureText`), `Megh.MenuItem.Danger`, `Megh.MenuLabel`, `Separator` |
