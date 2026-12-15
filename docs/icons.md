---
title: Icons
icon: grid
---

# Icons

Megh UI has 163 line icons on a 24×24 grid, drawn with 2px round strokes. The same set ships on
every platform, under the same names (`users`, `bell`, `rocket`, `trash`…).

## Web

The icons are `<symbol id="i-NAME">` elements in one SVG sprite. Render the sprite once per page,
then reference icons by id:

```html
<svg class="m-icon"><use href="#i-users"/></svg>
```

| Platform | Render the sprite | Use an icon |
|---|---|---|
| HTML | Inline `megh-icons.svg` from `@meghjs/meghui`, or use `href="/megh-icons.svg#i-users"` | `<svg class="m-icon"><use href="#i-users"/></svg>` |
| React | `<MIconSprite />` once in the root | `<MIcon name="users" />` |
| Angular | `<m-icon-sprite />` once in the root component | `<m-icon name="users" />` |

- `.m-icon` is `1em` square and uses `currentColor`, so an icon takes the size and colour of the
  text around it. Change `font-size` to resize it.
- In React and Angular, `name` is typed as `IconName`, and `ICON_NAMES` lists every icon.
- Inside kit components (buttons, sidebar links, inputs, menu items) icons get the right size and
  spacing automatically.

### Accessibility

A decorative icon next to text needs nothing more. For an icon-only control, label the control,
not the icon:

```html
<button class="m-btn m-btn-icon" aria-label="Delete"><svg class="m-icon"><use href="#i-trash"/></svg></button>
```

## WPF

```xml
<megh:Icon Glyph="users"/>                                                <!-- 16px, inherits Foreground -->
<megh:Icon Glyph="bell" Size="24" Foreground="{DynamicResource Megh.Accent}"/>
<Button Content="New job" megh:Ui.Icon="plus"/>                           <!-- icon in a button, input, tab, menu item -->
```

`Icon.Names` lists every icon.

## Adding an icon

Icons live in the kit's source (`html/index.html`, in the sprite at the top). Add a
`<symbol id="i-name" viewBox="0 0 24 24">` made of stroke paths (no fill), then regenerate:

```sh
node sync-frameworks.mjs                  # React and Angular sprites
node html/build-sprite.mjs                # megh-icons.svg
cd xaml && node build.mjs                 # WPF icons
```

The showcase's Icons section picks it up by itself.
