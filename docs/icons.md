---
title: Icons
icon: grid
---

# Icons

Megh UI has 345 line icons on a 24×24 grid, drawn with 2px round strokes. The same set ships on
every platform, under the same names (`users`, `bell`, `rocket`, `trash`…). Most are based on
[Lucide](https://lucide.dev) (ISC license, see `THIRD-PARTY-NOTICES.md`).

- **Brand icons** start with `brand-`: `brand-github`, `brand-gitlab`, `brand-google`,
  `brand-apple`, `brand-microsoft`, `brand-facebook`, `brand-x`, `brand-instagram`,
  `brand-linkedin`, `brand-youtube`, `brand-discord`, `brand-slack`, `brand-whatsapp`,
  `brand-telegram`, `brand-figma`, `brand-npm`, `brand-react`, `brand-angular`, `brand-vue`,
  `brand-chrome`, `brand-twitch`, `brand-dribbble`. They are drawn in the same outline style, so
  they sit well next to the other icons, for example on "Sign in with GitHub" buttons or social
  links. The marks belong to their owners; follow their brand guidelines.
- **`megh`** is the MeghJs mark (the cloud and the M) as a one-colour icon. For the coloured
  logos, see [Logos](#logos).

## Browse

Search by name or by what it means ("delete", "twitter", "settings"). Click an icon to copy it.

<div data-icon-browser></div>

## Web

The icons are `<symbol id="i-NAME">` elements in one SVG sprite. Render the sprite once per page,
then reference icons by id:

```html
<svg class="m-icon"><use href="#i-users"/></svg>
```

| Platform | Render the sprite | Use an icon |
|---|---|---|
| HTML | Add `<script src=".../megh-ui-icons.js" defer>` (works from the CDN). Otherwise inline `megh-icons.svg`, or use `href="/megh-icons.svg#i-users"` ([details](html.html#icons)) | `<svg class="m-icon"><use href="#i-users"/></svg>` |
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

## Logos

MeghJs has two coloured logos. Both ship on every platform:

| Logo | Use it for | File |
|---|---|---|
| Full: the cloud with "MeghJs" | Headers, sign-in pages, anywhere with room | `megh-logo.svg` |
| Short: the cloud with "M", square | Favicons, app icons, collapsed sidebars, small spaces | `megh-mark.svg` |

```html tab=html
<!-- from the CDN, or your own copy of the files -->
<img src="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-logo.svg" alt="MeghJs" height="34">
<img src="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-mark.svg" alt="MeghJs" height="32">
<link rel="icon" href="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-mark.svg" type="image/svg+xml">
```

```tsx tab=react
import logo from '@meghjs/meghui-react/megh-logo.svg';
import mark from '@meghjs/meghui-react/megh-mark.svg';

<MHeaderBrand href="/" logo={logo} logoAlt="MeghJs" name="Admin" />
<img src={mark} alt="MeghJs" height={32} />
```

```ts tab=angular
// angular.json, in "assets": copy the logos next to your app's files
{ "glob": "megh-*.svg", "input": "node_modules/@meghjs/meghui-angular", "output": "/" }
// then in a template:  <img src="megh-logo.svg" alt="MeghJs" height="34">
```

```ts tab=vue
import logo from '@meghjs/meghui-vue/megh-logo.svg';
import mark from '@meghjs/meghui-vue/megh-mark.svg';
// <img :src="mark" alt="MeghJs" height="32">
```

```xml tab=wpf
<Image Source="{DynamicResource Megh.Logo}" Height="34"/>   <!-- full -->
<Image Source="{DynamicResource Megh.Mark}" Height="32"/>   <!-- short -->
```

The React and Vue imports need a bundler that handles `.svg` files as URLs (Vite, webpack and
Next.js do by default). For a one-colour logo that follows the text colour, use the `megh` icon.

## Adding an icon

Icons live in the kit's source (`html/index.html`, in the sprite at the top). Add a
`<symbol id="i-name" viewBox="0 0 24 24">` made of stroke paths (no fill), then regenerate:

```sh
node sync-frameworks.mjs                  # React and Angular sprites
node html/build-sprite.mjs                # megh-icons.svg
cd xaml && node build.mjs                 # WPF icons
```

The showcase's Icons section picks it up by itself.
