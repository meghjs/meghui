---
title: Button
icon: square
group: Actions
order: 1
---

# Button

Buttons run an action. Use one **primary** button per area for the main action, and plain or ghost
buttons for the rest.

## Variants

:::preview
<button class="m-btn">Default</button>
<button class="m-btn m-btn-primary">Primary</button>
<button class="m-btn m-btn-solid">Solid</button>
<button class="m-btn m-btn-accent">Accent</button>
<button class="m-btn m-btn-success">Success</button>
<button class="m-btn m-btn-danger">Danger</button>
<button class="m-btn m-btn-danger-light">Danger light</button>
<button class="m-btn m-btn-outline">Outline</button>
<button class="m-btn m-btn-ghost">Ghost</button>
:::

```html tab=html
<button class="m-btn">Default</button>
<button class="m-btn m-btn-primary">Primary</button>
<button class="m-btn m-btn-solid">Solid</button>
<button class="m-btn m-btn-success">Success</button>
<button class="m-btn m-btn-danger">Danger</button>
<button class="m-btn m-btn-outline">Outline</button>
<button class="m-btn m-btn-ghost">Ghost</button>
```

```tsx tab=react
import { MButton } from '@meghjs/meghui-react';

<MButton>Default</MButton>
<MButton variant="primary">Primary</MButton>
<MButton variant="solid">Solid</MButton>
<MButton variant="success">Success</MButton>
<MButton variant="danger">Danger</MButton>
<MButton variant="outline">Outline</MButton>
<MButton variant="ghost">Ghost</MButton>
```

```html tab=angular
<button mButton>Default</button>
<button mButton variant="primary">Primary</button>
<button mButton variant="solid">Solid</button>
<button mButton variant="success">Success</button>
<button mButton variant="danger">Danger</button>
<button mButton variant="outline">Outline</button>
<button mButton variant="ghost">Ghost</button>
```

```xml tab=wpf
<Button Content="Default"/>
<Button Style="{StaticResource Megh.Button.Primary}" Content="Primary"/>
<Button Style="{StaticResource Megh.Button.Solid}" Content="Solid"/>
<Button Style="{StaticResource Megh.Button.Success}" Content="Success"/>
<Button Style="{StaticResource Megh.Button.Danger}" Content="Danger"/>
<Button Style="{StaticResource Megh.Button.Outline}" Content="Outline"/>
<Button Style="{StaticResource Megh.Button.Ghost}" Content="Ghost"/>
```

Also `accent`, `dark`, `light` and `danger-light`.

## Sizes and icons

:::preview
<button class="m-btn m-btn-primary m-btn-sm"><svg class="m-icon"><use href="#i-plus"/></svg> Small</button>
<button class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-plus"/></svg> Default</button>
<button class="m-btn m-btn-primary m-btn-lg"><svg class="m-icon"><use href="#i-plus"/></svg> Large</button>
<button class="m-btn m-btn-icon" aria-label="Settings"><svg class="m-icon"><use href="#i-settings"/></svg></button>
<button class="m-btn m-btn-ghost">View all <svg class="m-icon"><use href="#i-arrow-right"/></svg></button>
:::

```html tab=html
<button class="m-btn m-btn-primary m-btn-sm"><svg class="m-icon"><use href="#i-plus"/></svg> Small</button>
<button class="m-btn m-btn-primary m-btn-lg"><svg class="m-icon"><use href="#i-plus"/></svg> Large</button>
<button class="m-btn m-btn-icon" aria-label="Settings"><svg class="m-icon"><use href="#i-settings"/></svg></button>
<button class="m-btn m-btn-ghost">View all <svg class="m-icon"><use href="#i-arrow-right"/></svg></button>
```

```tsx tab=react
<MButton variant="primary" size="sm" icon="plus">Small</MButton>
<MButton variant="primary" size="lg" icon="plus">Large</MButton>
<MButton iconOnly icon="settings" aria-label="Settings" />
<MButton variant="ghost" iconAfter="arrow-right">View all</MButton>
```

```html tab=angular
<button mButton variant="primary" size="sm"><m-icon name="plus" /> Small</button>
<button mButton variant="primary" size="lg"><m-icon name="plus" /> Large</button>
<button mButton icon aria-label="Settings"><m-icon name="settings" /></button>
<button mButton variant="ghost">View all <m-icon name="arrow-right" /></button>
```

```xml tab=wpf
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.Size="Small" megh:Ui.Icon="plus" Content="Small"/>
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.Size="Large" megh:Ui.Icon="plus" Content="Large"/>
<Button megh:Ui.Icon="settings" ToolTip="Settings"/>
```

## Loading, disabled and full width

:::preview
<button class="m-btn m-btn-primary is-loading" aria-busy="true" disabled>Saving</button>
<button class="m-btn" disabled>Disabled</button>
<button class="m-btn m-btn-solid m-btn-block">Full width</button>
:::

```html tab=html
<button class="m-btn m-btn-primary is-loading" aria-busy="true" disabled>Saving</button>
<button class="m-btn" disabled>Disabled</button>
<button class="m-btn m-btn-solid m-btn-block">Full width</button>
```

```tsx tab=react
<MButton variant="primary" loading={saving}>Saving</MButton>
<MButton disabled>Disabled</MButton>
<MButton variant="solid" block>Full width</MButton>
```

```html tab=angular
<button mButton variant="primary" [loading]="saving()">Saving</button>
<button mButton disabled>Disabled</button>
<button mButton variant="solid" block>Full width</button>
```

```xml tab=wpf
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.IsLoading="{Binding IsSaving}" Content="Saving"/>
<Button IsEnabled="False" Content="Disabled"/>
<Button Style="{StaticResource Megh.Button.Solid}" HorizontalAlignment="Stretch" Content="Full width"/>
```

## Links as buttons

`<a class="m-btn">` looks the same. In React pass `href` to `MButton`; in Angular use `<a mButton>`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-btn` + `m-btn-{variant}`, `m-btn-sm` / `-lg`, `m-btn-icon`, `m-btn-block`, `is-loading`, `is-active` |
| React | `variant`, `size`, `block`, `iconOnly`, `icon`, `iconAfter`, `loading`, `active`, `href`, plus every `<button>` prop |
| Angular | `variant`, `size`, `block`, `icon` (icon-only), `loading`, `disabled`, `type` |
| WPF | `Megh.Button.*` styles, `megh:Ui.Size`, `megh:Ui.Icon`, `megh:Ui.IsLoading` |
