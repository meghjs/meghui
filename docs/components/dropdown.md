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

<MDropdown label="Bulk actions">
  <MDropdownLabel>3 selected</MDropdownLabel>
  <MDropdownItem icon="refresh" onClick={retry}>Retry</MDropdownItem>
  <MDropdownItem icon="download" onClick={exportCsv}>Export</MDropdownItem>
  <MDropdownDivider />
  <MDropdownItem icon="trash" danger onClick={remove}>Delete</MDropdownItem>
</MDropdown>
```

```html tab=angular
<m-dropdown label="Bulk actions">
  <p mDropdownLabel>3 selected</p>
  <button mDropdownItem icon="refresh" (click)="retry()">Retry</button>
  <button mDropdownItem icon="download" (click)="exportCsv()">Export</button>
  <m-dropdown-divider />
  <button mDropdownItem icon="trash" danger (click)="remove()">Delete</button>
</m-dropdown>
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
The React and Angular components also move between items with the arrow keys.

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
import { MButton } from '@meghjs/meghui-react';

<MDropdown align="right" trigger={<MButton iconOnly icon="more" aria-label="More" />}>
  <MDropdownItem icon="edit" shortcut="F2">Rename</MDropdownItem>
  <MDropdownItem icon="copy" shortcut="Ctrl D">Duplicate</MDropdownItem>
</MDropdown>
```

```html tab=angular
<m-dropdown trigger="icon" icon="more" [caret]="false" ariaLabel="More" align="right">
  <button mDropdownItem icon="edit" shortcut="F2">Rename</button>
  <button mDropdownItem icon="copy" shortcut="Ctrl D">Duplicate</button>
</m-dropdown>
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

`.is-up` opens the menu above the button, for triggers near the bottom of the screen (React `up`,
Angular `[up]="true"`).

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
<MDropdown hover label="Actions">
  <MDropdownItem href="/users/42/edit" icon="edit">Edit</MDropdownItem>
  <MDropdownItem href="/users/42/reset" icon="key">Reset password</MDropdownItem>
</MDropdown>
```

```html tab=angular
<m-dropdown hover label="Actions">
  <a mDropdownItem href="/users/42/edit" icon="edit">Edit</a>
  <a mDropdownItem href="/users/42/reset" icon="key">Reset password</a>
</m-dropdown>
```

Without `data-dropdown` the menu opens on hover or keyboard focus.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-dropdown` (+ `data-dropdown` for click), `.m-dropdown-menu` (`.is-right`, `.is-up`) of `a` / `button` items, `.is-danger`, `.m-menu-label`, `hr`, `kbd` |
| React | `MDropdown`: `label`, `trigger`, `align`, `up`, `open`, `defaultOpen`, `onOpenChange`, `closeOnSelect`, `hover`, `menuClassName`, `menuStyle`; `MDropdownItem` (`icon`, `danger`, `shortcut`, `href`), `MDropdownLabel`, `MDropdownDivider` |
| Angular | `<m-dropdown>`: `label`, `icon`, `ariaLabel`, `align`, `up`, `caret`, `trigger` (`default`, `icon`, `ghost`, `primary`, `light`), `[(open)]`, `hover`, `triggerClass`, `menuStyle`, `block`; `[mDropdownItem]` (`icon`, `shortcut`, `danger`), `[mDropdownLabel]`, `<m-dropdown-divider>`, `[mDropdownTrigger]`, `[mTrigger]` |
| WPF | `megh:Ui.DropDown="True"` on a button with a `ContextMenu`; `MenuItem` (`megh:Ui.Icon`, `InputGestureText`), `Megh.MenuItem.Danger`, `Megh.MenuLabel`, `Separator` |
