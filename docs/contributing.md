---
title: Contributing & releases
icon: git-branch
---

# Contributing & releases

Megh UI lives in one repository, [github.com/meghjs/meghui](https://github.com/meghjs/meghui), as
an npm-workspaces monorepo managed with Lerna.

## Layout

| Folder | Package | Notes |
|---|---|---|
| `html/` | `@meghjs/meghui` | **Source of truth**: `scss/` builds `megh-ui-future.css`; `index.html` is the showcase and holds the icon sprite |
| `react/` | `@meghjs/meghui-react` | Built with `tsc` to `dist/` |
| `angular/` | `@meghjs/meghui-angular` | Built with ng-packagr; published from `dist/` |
| `vue/` | `@meghjs/meghui-vue` | Vue 3 render functions in TSX, built with `tsc` to `dist/`; `vue/PORTING.md` maps React patterns to Vue |
| `xaml/` | `MeghJs.MeghUI` (NuGet) | .NET 10 WPF library + gallery sample |
| `shared/` | — | `core.ts`: framework-neutral logic copied into React, Angular and Vue |
| `docs/` | — | This site (Markdown) |

Some files are **generated** and never edited by hand:

- `react/src/{styles,core,vendor}`, `vue/src/{styles,core,vendor}` and `angular/src/lib/{styles,core,vendor}` come from `html/`
  and `shared/core.ts`: run `npm run sync`.
- `html/megh-icons.svg` comes from `html/index.html`: `node html/build-sprite.mjs`.
- `xaml/src/MeghUI/Themes/{Dark,Light,Icons,Logo}.xaml` come from `xaml/build-*.mjs`:
  `cd xaml && node build.mjs`.

## Develop

```sh
npm install              # every workspace, from the root
npm run sync             # copy the HTML kit into React, Angular and Vue
npm run build            # build every package
npm run typecheck        # typecheck every package
npm run docs             # build this site into _site/
npm run demo -w @meghjs/meghui-react      # React demo on :5181
npm run demo -w @meghjs/meghui-angular    # Angular demo on :5191
npm run demo -w @meghjs/meghui-vue        # Vue demo (also demo/template.html: the kit from templates)
npm test -w @meghjs/meghui-vue            # server-renders every Vue component, type-checks a sample SFC
npm run gallery -w meghui-xaml            # WPF gallery
```

A change to a component usually goes: edit the SCSS (and `index.html` for the showcase), run
`npm run sync`, update the React, Angular and Vue components if the markup changed, and update the XAML
styles if the look changed.

## Versions

All packages share one version (Lerna fixed mode). `lerna version` bumps every package and
writes the same number into the NuGet project (`xaml/set-version.mjs`).

## Releasing

```sh
npx lerna version 0.4.0          # bump, commit, tag
npx lerna publish from-git       # publish the npm packages
npm run pack:nuget               # artifacts/nuget/MeghJs.MeghUI.<version>.nupkg
dotnet nuget push artifacts/nuget/MeghJs.MeghUI.0.4.0.nupkg -k <key> -s https://api.nuget.org/v3/index.json
```

## Docs

This site is built from `docs/*.md` by `scripts/build-docs.mjs` and deployed to GitHub Pages on
every push to `main`. Each page starts with front matter:

```md
---
title: Theming
icon: sun-moon        # any kit icon name
---
```

Add a guide by creating the file and adding it to the navigation list in `scripts/build-docs.mjs`.

Component pages live in `docs/components/` and join the sidebar on their own, through two more front
matter keys: `group` (Layout, Actions, Containers, Forms, Feedback, Navigation, Overlays, Data display,
Widgets, Motion) and `order`. They use two extras:

````md
:::preview
<button class="m-btn m-btn-primary">Save</button>
:::

```html tab=html
<button class="m-btn m-btn-primary">Save</button>
```

```tsx tab=react
<MButton variant="primary">Save</MButton>
```
````

The `:::preview` block is rendered as live HTML with the kit's CSS and script. Back-to-back
fences tagged `tab=html|react|angular|vue|wpf` become one tabbed block. A missing `vue` tab is
generated from the HTML one; a missing `wpf` tab says the component isn't in the WPF kit yet.
The chosen platform carries across every page.

The React, Angular and Vue tabs are complete files, and they are compiled against the packages:

```sh
npm run build -w @meghjs/meghui-angular -w @meghjs/meghui-vue   # the checker reads their dist/
npm run docs:check                     # every page; or: node scripts/check-examples.mjs button modal
```

React goes through `tsc`, Vue through `vue-tsc` and Angular through `ngc` with `strictTemplates`,
so a wrong prop, event, slot or template binding fails the check.
