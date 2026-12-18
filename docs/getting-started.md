---
title: Getting started
icon: rocket
---

# Getting started

These steps apply to every web platform (HTML, React, Angular, Vue). The WPF package handles
the same concerns in XAML; see [WPF / XAML](xaml.html).

## 1. Pick a package

| You are building | Use |
|---|---|
| Server-rendered pages, a static site, Laravel/Blade, Django, Rails, any template engine | `@meghjs/meghui` (CSS + optional JS) |
| A React app | `@meghjs/meghui-react` |
| An Angular app | `@meghjs/meghui-angular` |
| A Vue or Nuxt app | `@meghjs/meghui-vue` |
| A Svelte, Solid or other app | `@meghjs/meghui` with your own components |
| A Windows desktop app | `MeghJs.MeghUI` on NuGet |

The framework packages include the stylesheet, so you never install `@meghjs/meghui` next to
them.

## 2. Install

Install the package for your platform. Pick your platform in the tabs; the choice is kept across
the site.

```sh tab=html
npm install @meghjs/meghui
```

```sh tab=react
npm install @meghjs/meghui-react
```

```sh tab=angular
npm install @meghjs/meghui-angular
```

```sh tab=vue
npm install @meghjs/meghui-vue
```

```sh tab=wpf
dotnet add package MeghJs.MeghUI
```

Other package managers work the same way:

| Manager | Command |
|---|---|
| npm | `npm install @meghjs/meghui-react` |
| pnpm | `pnpm add @meghjs/meghui-react` |
| Yarn | `yarn add @meghjs/meghui-react` |
| Bun | `bun add @meghjs/meghui-react` |

Peer dependencies, which your app already has:

| Package | Needs |
|---|---|
| `@meghjs/meghui` | Nothing |
| `@meghjs/meghui-react` | `react` and `react-dom` 19+ |
| `@meghjs/meghui-angular` | `@angular/core`, `@angular/common` and `@angular/forms` 21+ |
| `@meghjs/meghui-vue` | `vue` 3.5+ |

Every package has the same version number. To pin a release, install it by version:
`npm install @meghjs/meghui-react@0.3.1`. The packages are on npm at
[npmjs.com/org/meghjs](https://www.npmjs.com/org/meghjs).

No build step? Load `@meghjs/meghui` from a CDN instead; see [HTML & CSS](html.html#install).

Then import the stylesheet once in your entry file (the framework guides show where):

```ts
import '@meghjs/meghui/styles.css';          // HTML with a bundler
import '@meghjs/meghui-react/styles.css';    // React
import '@meghjs/meghui-vue/styles.css';      // Vue
// Angular: add "@meghjs/meghui-angular/styles.css" to "styles" in angular.json
```

## 3. Load the fonts

The kit uses **Space Grotesk** (text) and **JetBrains Mono** (code, labels, numbers). Add them
once in the page `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap">
```

Without them the kit falls back to the system fonts. It still works, but it won't look right.

## 4. Avoid the theme flash

The kit is dark by default and follows the OS when no theme is pinned. A user's choice is saved
in `localStorage` under `megh-ui-future-theme`. To apply it before the first paint, put this
script in `<head>` **before** the stylesheet:

```html
<meta name="color-scheme" content="light dark">
<script>try { const t = localStorage.getItem('megh-ui-future-theme');
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch {}</script>
```

React exports the same script as `THEME_PREPAINT_SCRIPT`.

## 5. Render the icon sprite once

Icons are `<symbol>`s in one inline SVG sprite, used with `<use href="#i-name">`. Render the
sprite once per page: the framework packages give you a component for it (`<MIconSprite />`,
`<m-icon-sprite />`). In plain HTML, add the `megh-ui-icons.js` script (from the CDN or your own
folder) and it adds the sprite for you. See [Icons](icons.html).

## 6. Build with the kit

- HTML: write the `m-` classes. See [HTML & CSS](html.html) and the
  [class reference](components.html).
- React: `MButton`, `MCard`, `MModal`… See [React](react.html).
- Angular: `button[mButton]`, `<m-card>`, `<m-modal>`… See [Angular](angular.html).
- Vue: `MButton`, `MCard`, `MModal`… See [Vue](vue.html).
- WPF: see [WPF / XAML](xaml.html).

## A minimal page

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <script>try { const t = localStorage.getItem('megh-ui-future-theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch {}</script>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="/css/megh-ui-future.css">
  <title>Dashboard</title>
</head>
<body>
  <header class="m-app-header">
    <a href="/" class="m-header-box m-brand"><span class="m-brand-name">Admin</span></a>
    <div class="m-header-spacer"></div>
    <button class="m-header-box" type="button" data-theme-toggle>
      <svg class="m-icon"><use href="#i-moon"/></svg>
      <span><span class="m-line-1">Theme</span><span class="m-line-2" data-theme-label>System</span></span>
    </button>
  </header>
  <div class="m-app">
    <main class="m-page">
      <div class="m-page-header"><h1>Dashboard</h1></div>
      <div class="m-card"><div class="m-card-body">Hello, Megh UI.</div></div>
      <button class="m-btn m-btn-primary">Save</button>
    </main>
  </div>
  <script src="/js/megh-ui-future.js" defer></script>
  <script src="/js/megh-ui-icons.js" defer></script>  <!-- loads /js/megh-icons.svg -->
</body>
</html>
```
