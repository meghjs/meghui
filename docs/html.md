---
title: HTML & CSS
icon: code
---

# HTML & CSS

`@meghjs/meghui` is the kit itself: one stylesheet with every component, and optional scripts.
It works with any server or template engine, and in any front-end framework that renders plain
HTML.

## Install

With npm and a bundler (Vite, webpack, esbuild):

```sh
npm install @meghjs/meghui
```

```ts
import '@meghjs/meghui/styles.css';   // megh-ui-future.css
import '@meghjs/meghui';              // megh-ui-future.js: optional behaviour
```

### From a CDN (no install, no build step)

The easiest way to start. Copy this page, save it as `index.html` and open it in a browser:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- 1. Fonts -->
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap">
  <!-- 2. Megh UI styles -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-ui-future.css">
  <!-- 3. Megh UI scripts: behaviour, and the icons -->
  <script src="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-ui-future.js" defer></script>
  <script src="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-ui-icons.js" defer></script>
</head>
<body>
  <div class="m-card">
    <div class="m-card-body">
      <svg class="m-icon"><use href="#i-users"/></svg> Hello, Megh UI.
    </div>
  </div>
</body>
</html>
```

That's all you need: `megh-ui-icons.js` loads `megh-icons.svg` from the same place, so every
`<svg class="m-icon"><use href="#i-NAME"/></svg>` just works.

Or copy the files from `node_modules/@meghjs/meghui/` into your app's static folder and link
them. Then add the fonts and the pre-paint theme script from
[Getting started](getting-started.html).

## What's in the package

| File | What it is | Needed |
|---|---|---|
| `megh-ui-future.css` | Tokens, both themes and every component | **Yes** |
| `megh-icons.svg` | The icon sprite (345 icons) | For icons |
| `megh-ui-icons.js` | Adds `megh-icons.svg` to the page for you (works from a CDN) | Optional |
| `megh-ui-future.js` | Behaviour, no dependencies: theme toggle, `<dialog>` modals and drawers, click dropdowns, tabs, dismiss, copy, toasts, searchable select, sidebar rail and off-canvas, kanban, code highlighting | Optional |
| `megh-ui-charts.js` | Charts: line, area, column, stacked, ranked bar, segmented bar, heatmap, sparkline | Optional |
| `megh-ui-pickers.js` | Date, date & time, range and time pickers on native inputs | Optional |
| `megh-ui-calendar.js` | Event calendar: month, week, day and agenda | Optional |
| `megh-ui-datatable.js` | Data table: search, filters, sort, paging, selection, CSV, server mode | Optional |
| `megh-ui-files.js` | Uploads with progress, CSV import wizard, CSV helpers, downloads | Optional |
| `megh-logo.svg` | The full MeghJs logo | Optional |
| `megh-mark.svg` | The short MeghJs logo (the cloud and the M, square): favicons, app icons, small spaces | Optional |
| `scss/` | The SCSS sources, if you build the CSS yourself | Optional |

The CSS works on its own: without any script, dropdowns open on hover, `<details>` accordions
and sidebar groups work, and `.m-hbars` / `.m-segments` charts render. Load scripts only for the
features you use.

## Icons

Use any icon by name:

```html
<svg class="m-icon"><use href="#i-users"/></svg>
```

The icons have to be in the page first. The easiest way is one script tag:

```html
<script src="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-ui-icons.js" defer></script>
```

It loads `megh-icons.svg` from the same folder it came from (the CDN, or your own folder if you
copied both files) and adds it to the page. To load the icons from somewhere else, set
`data-icons="/path/megh-icons.svg"` on the script tag. `meghIcons.ready` is a promise that
resolves once they're in.

Without the script, add the icons yourself, in one of these ways:

- Paste the contents of `megh-icons.svg` once near the top of `<body>` (or include it from your
  template engine).
- Serve `megh-icons.svg` from your own site and point at it:
  `<use href="/static/megh-icons.svg#i-users"/>`. This doesn't work with a CDN URL: browsers
  only allow it for files on your own domain.

Icons are `1em` and take the text colour, so they size and colour with the text around them.
See [Icons](icons.html).

## Writing markup

Every class starts with `m-`. State classes (`is-active`, `is-open`, `is-loading`, `has-value`)
keep their names and only go next to a kit class.

```html
<div class="m-card">
  <div class="m-card-header"><h3>Workers</h3><span class="m-badge m-badge-success">Healthy</span></div>
  <div class="m-card-body">
    <div class="m-field">
      <label class="m-label" for="name">Name</label>
      <input class="m-input" id="name" placeholder="email-worker">
      <p class="m-help">Lowercase, no spaces.</p>
    </div>
  </div>
  <div class="m-card-footer">
    <button class="m-btn m-btn-ghost">Cancel</button>
    <button class="m-btn m-btn-primary">Save</button>
  </div>
</div>
```

The [CSS class reference](components.html) lists every component and its classes.

## App shells

A typical admin layout: header, sidebar, page.

```html
<body>
  <header class="m-app-header">
    <a href="/" class="m-header-box m-brand">
      <img src="/megh-logo.svg" alt=""><span class="m-brand-divider"></span><span class="m-brand-name">Admin</span>
    </a>
    <div class="m-header-spacer"></div>
    <button class="m-header-box m-menu-toggle" data-sidebar-toggle="nav" aria-label="Menu" aria-expanded="false">
      <svg class="m-icon"><use href="#i-menu"/></svg>
    </button>
  </header>
  <div class="m-app">
    <aside class="m-sidebar m-sidebar-offcanvas" id="nav" data-remember>
      <nav class="m-sidebar-nav">
        <p class="m-sidebar-label">Main</p>
        <a class="m-sidebar-link is-active" href="/"><svg class="m-icon"><use href="#i-dashboard"/></svg> <span class="m-sidebar-text">Dashboard</span></a>
      </nav>
    </aside>
    <main class="m-page">…</main>
  </div>
</body>
```

- When the root isn't `<body>` (a framework's `#app`), add `m-shell` to it.
- `m-shell-fixed` keeps the header in place and scrolls the sidebar and page on their own.
- Top navigation instead of a sidebar: `m-page m-page-contained` and links in `m-header-nav`.
- Sign-in pages: `m-auth`, or `m-auth m-auth-split` with `m-auth-panel` + `m-auth-main`.
- Master-detail: `m-split` > `m-split-list` + `m-split-detail`.

## Behaviour without writing JavaScript

With `megh-ui-future.js` loaded, attributes do the work. Listeners are delegated, so this keeps
working when a framework or Turbo/Inertia swaps the page.

| Attribute | Does |
|---|---|
| `data-theme-toggle` (+ `data-theme-label` inside) | Cycles System → Light → Dark and saves it |
| `data-open="id"` | Opens `<dialog class="m-modal" id="id">` or a drawer; `data-close` closes it |
| `data-dropdown` on `.m-dropdown` | Opens the menu on click instead of hover |
| `data-tabs` on `.m-tabs` | Switches the matching tab panels |
| `data-dismiss` | Removes the closest alert, banner or toast |
| `data-copy` / `data-copy="text"` | Copies text (or the nearby code block) |
| `data-toast="Saved"` (+ `data-toast-type`, `data-toast-position`) | Shows a toast on click |
| `select[data-select]` | Searchable select; add `multiple` for chips |
| `data-sidebar-collapse="id"` / `data-sidebar-toggle="id"` | Sidebar icon rail / off-canvas on phones |
| `form[data-dirty]` + `.m-save-bar` | Shows the save bar when the form changes |
| `[data-otp]`, `[data-stepper]`, `[data-reveal]`, `input[data-strength]` | Code input, number stepper, show password, strength meter |
| `dialog[data-command]` | Command palette, toggled with Ctrl/⌘+K |
| `.m-board[data-board]` | Kanban drag and drop (mouse, touch, keyboard) |
| `[data-animate="up"]`, `[data-count-to]` | Reveal on scroll, count-up numbers |
| `pre.m-code[data-lang="ts"]` | Syntax highlighting (ts, js, html, css, json, sh, diff, console) |

From script: `meghToast(message, { type, timeout, position })`, `meghSelect(el).refresh()`,
`meghScrollLock(key, on)`, `meghAnimate(el, cls)`, `meghHighlight(text, lang)`.

> **Frameworks that own the DOM (Vue, React, Svelte):** wrap a searchable select as
> `<div class="m-ms"><select data-select>…</select></div>` so the script never moves a node the
> framework manages, and call `meghSelect(el).refresh()` after changing its options.

## Modals and toasts

```html
<button class="m-btn m-btn-primary" data-open="invite">Invite</button>

<dialog class="m-modal" id="invite" aria-labelledby="invite-title">
  <form method="dialog">
    <div class="m-modal-head">
      <h3 id="invite-title">Invite a teammate</h3>
      <button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button>
    </div>
    <div class="m-modal-body">They get an email with a link.</div>
    <div class="m-modal-foot">
      <button class="m-btn" value="cancel">Cancel</button>
      <button class="m-btn m-btn-primary" value="ok">Send invite</button>
    </div>
  </form>
</dialog>
```

```js
meghToast('Saved', { type: 'success' });
meghToast('Connection lost', { type: 'danger', timeout: 0, position: 'top-right' });
```

Modals are native `<dialog>`s: focus stays inside, Esc closes them, and the page stops scrolling
while one is open. Sizes: `m-modal-sm`, `-lg`, `-xl`, `-full`. Drawers: `m-drawer` (+
`m-drawer-left`, `-top`, `-bottom`).

## Widgets

Each widget is its own script. Load it, then either call it or describe it with attributes.

### Charts (`megh-ui-charts.js`)

```html
<figure class="m-chart" data-chart>
  <script type="application/json">{ "type": "line", "labels": ["Mon","Tue","Wed"],
    "series": [{ "name": "Requests", "values": [120, 180, 150] }] }</script>
</figure>
```

Or `meghChart(el, config)`, which returns `{ update(config), destroy() }`. `type` is `line`,
`area`, `column`, `stacked`, `bar`, `segments`, `heatmap` or `sparkline`; `format` is `number`,
`compact`, `percent`, `ms` or a function. Colours come from CSS variables, so switching theme
needs no re-render. Keep at most 8 series, give each entity a fixed `slot` so filtering never repaints it,
and use the status slots (`success`, `warning`, `danger`) only for status. Don't reorder the series
colours: they were checked for contrast and colour-blind safety in both themes.

### Date and time pickers (`megh-ui-pickers.js`)

```html
<input type="date" name="due" data-picker data-clearable>
<input type="datetime-local" name="starts" data-picker step="900">
<input type="date" name="from" data-picker="range" data-range-end="to" data-presets="past">
<input type="date" name="to" id="to">
```

The native inputs keep the ISO value, so forms, `min`/`max`, `required` and reset work, and the
browser's own picker still works without the script. Options: `data-inline`, `data-placeholder`,
`data-presets="past|future"`, `data-range-unit="night"`, `data-one-month`, `data-hour12`,
`data-week-start`, `data-locale`, `data-disable="weekends"`.

### Data table (`megh-ui-datatable.js`)

```js
const table = meghDataTable(document.querySelector('#users'), {
  columns: [{ key: 'name', label: 'Name' }, { key: 'role', label: 'Role' }, { key: 'joined', label: 'Joined', type: 'date' }],
  rows,                       // or fetch: async ({ page, pageSize, sort, dir, search, filters, signal }) => ({ rows, total })
  selectable: true,
  bulkActions: [{ id: 'delete', label: 'Delete', danger: true }],
  storageKey: 'users-table',  // remembers columns, density and page size
});
table.reload();
```

Events: `megh:datatable-change`, `-bulk`, `-action`, `-row`. API: `reload`, `setRows`,
`setSearch`, `setFilter`, `goto`, `getSelection`. A plain `table[data-datatable]` with
`th[data-type]` works without code.

### Calendar (`megh-ui-calendar.js`)

```js
const cal = meghCalendar(el, { view: 'month', events: [{ title: 'Release', start: '2026-12-18', allDay: true }] });
el.addEventListener('megh:calendar-slot', (e) => openNewEvent(e.detail));
```

API: `setView`, `goto`, `next`, `prev`, `today`, `setEvents`, `addEvent`, `removeEvent`, `filter`.

### Uploads and CSV (`megh-ui-files.js`)

```html
<div class="m-uploader" data-uploader data-url="/upload" data-accept="image/*" data-max-size="5MB" data-multiple></div>
```

Drag and drop or paste, per-file progress, retry and cancel, type and size limits, image
previews. Without `data-url` the files are sent with the surrounding form. Also
`meghImport(el, { fields, onImport })` (CSV import wizard), `meghCsv.parse / stringify`, and
`meghDownload(data, 'users.csv')`.

## Customising

Override tokens instead of writing component CSS. See [Theming](theming.html). If you need to
change the kit at its source, build it from `scss/megh-ui-future.scss` with Sass.
