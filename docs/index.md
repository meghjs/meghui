---
title: Overview
icon: home
---

# Megh UI

Megh UI is one design system that ships for several platforms. It has a dark-first,
glass-and-neon look built on the Megh blues, a light theme that matches it, and 160+ icons.
Every platform renders the same design from the same tokens, so an app built with React, a page
built with plain HTML and a WPF desktop app all look like one product.

## Packages

| Platform | Package | Install | Guide |
|---|---|---|---|
| HTML & CSS | `@meghjs/meghui` | `npm install @meghjs/meghui` | [HTML & CSS](html.html) |
| React 19 | `@meghjs/meghui-react` | `npm install @meghjs/meghui-react` | [React](react.html) |
| Angular 21+ | `@meghjs/meghui-angular` | `npm install @meghjs/meghui-angular` | [Angular](angular.html) |
| Vue 3 | `@meghjs/meghui-vue` | `npm install @meghjs/meghui-vue` | [Vue](vue.html) |
| WPF (.NET 10) | `MeghJs.MeghUI` (NuGet) | `dotnet add package MeghJs.MeghUI` | [WPF / XAML](xaml.html) |

All packages share one version number, so `@meghjs/meghui-react@0.3.2` and `MeghJs.MeghUI 0.3.1`
are the same release of the design.

## How the pieces fit

- **`@meghjs/meghui` is the source of truth.** It is a single stylesheet, `megh-ui-future.css`,
  with every component as an `m-` class (`m-btn`, `m-card`, `m-sidebar`), plus optional
  zero-dependency scripts for behaviour and widgets (charts, data table, date pickers, calendar,
  uploads).
- **The React and Angular packages render the same `m-` markup** as typed components. They ship
  the same CSS, rebuild the behaviour the framework way (state, events, signals), and wrap the
  heavy widgets so the framework never fights them for the DOM.
- **The WPF package is a port to XAML.** It uses the same token table, the same icons and the same
  look, as styles for the standard WPF controls plus a few Megh controls (dialogs, toasts, command
  palette, pickers, data table).

## Where to start

1. Read [Getting started](getting-started.html) for the parts every platform shares: fonts, the
   theme, icons.
2. Then follow the guide for your platform.
3. Use [Theming](theming.html) when you write your own CSS next to the kit, and the
   [CSS class reference](components.html) to find the class for a component.

## Principles

- **Use the kit, don't restyle it.** Pages should only add their own layout. Components, colours,
  spacing and motion come from the kit.
- **Both themes, always.** Use the semantic tokens (`--text`, `--surface`, `--accent`…), never raw
  colours, and check every screen in light and dark.
- **Accessible by default.** Dialogs trap focus and return it, Esc closes overlays, menus and tabs
  have the right ARIA and keyboard support, and all motion stops under
  `prefers-reduced-motion`.

## License

MIT. Source and issues: [github.com/meghjs/meghui](https://github.com/meghjs/meghui).
