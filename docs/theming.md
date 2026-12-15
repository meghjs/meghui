---
title: Theming
icon: sun-moon
---

# Theming

Megh UI is dark-first and has a matching light theme. Every component is drawn with
**semantic tokens** (CSS custom properties) that both themes define, so a theme switch is just a
change of variables: nothing re-renders.

## Choosing the theme

| Markup | Result |
|---|---|
| no `data-theme` on `<html>` | Follows the OS (`prefers-color-scheme`) |
| `<html data-theme="dark">` | Always dark |
| `<html data-theme="light">` | Always light |

The user's choice is stored in `localStorage` under `megh-ui-future-theme` (`light` or `dark`; no
value means "System"). Apply it before the first paint with the script from
[Getting started](getting-started.html#3-avoid-the-theme-flash).

Switching it:

| Platform | How |
|---|---|
| HTML | A button with `data-theme-toggle` (needs `megh-ui-future.js`) cycles System → Light → Dark |
| React | `<MThemeToggle />`, or `const { theme, setTheme, cycle } = useTheme()` |
| Angular | `<m-theme-toggle />` / `<m-theme-select />`, or `inject(ThemeService)` (`theme()`, `set()`, `cycle()`) |
| WPF | `MeghResources.Current!.Theme = MeghTheme.Light` (or `Dark`, `System`), or `.Toggle()` |

## Semantic tokens

Use these in your own CSS. Each one has a value in both themes.

| Token | Use |
|---|---|
| `--text`, `--text-strong`, `--muted` | Body text, headings and emphasis, secondary text |
| `--bg` | Page background |
| `--surface`, `--surface-solid`, `--surface-2` | Glass card surface, the same opaque, a subtle inner surface |
| `--overlay`, `--overlay-border`, `--backdrop` | Menus, popovers and dialogs; the dim layer behind a modal |
| `--border`, `--border-strong` | Hairlines and stronger dividers |
| `--accent`, `--link`, `--link-hover` | Interactive colour and links |
| `--tint`, `--tint-strong`, `--tint-border` | Selected and highlighted backgrounds |
| `--hover`, `--focus-ring` | Hover background, keyboard focus ring |
| `--info`, `--success`, `--warning`, `--danger` | Status colours; each status also has `-tint` and `-border` |
| `--input-bg` | Form control background |
| `--shadow`, `--shadow-lg`, `--glow`, `--glow-strong`, `--text-glow` | Elevation and neon glow |
| `--skeleton`, `--skeleton-shine` | Loading placeholders |
| `--header-*` | The app header (text, hover, search input, active link…) |
| `--series-1` … `--series-8` | Chart series colours |

Brand colours, the same in both themes: `--megh-blue-900`, `--megh-blue-700`, `--megh-blue-500`,
`--megh-blue-300`, `--megh-cyan`, `--megh-red`, `--megh-red-glow`, `--megh-green`, `--megh-amber`,
`--megh-gradient`, `--megh-gradient-hot`.

Shape and type: `--radius-btn`, `--radius-card`, `--radius-input`, `--radius-sm`, `--font`,
`--mono`. Motion: `--ease-out`, `--ease-in-out`, `--ease-spring`, `--dur-fast`, `--dur`,
`--dur-slow`.

## Rules for your own CSS

1. **Only use the semantic tokens.** Never hard-code `#5fd4ff`, neon `rgba(...)` glows or dark
   backgrounds: they break the light theme.
2. **Check every screen in both themes.**
3. A few things stay dark in both themes on purpose: tooltips, code blocks, `.m-card-dark` and
   `.m-btn-dark`. The header follows the theme; pin it with `.m-app-header-dark` or
   `.m-app-header-light`.
4. Keep app CSS to page layout. If you're writing CSS for a button or a card, there's a kit class
   for it.

## Customising the brand

Override tokens on `:root` (both themes) or per theme:

```css
:root {
  --radius-btn: 999px;              /* pill buttons */
}
/* light-only overrides: the kit applies light in two cases, so match both */
:root[data-theme="light"] { --accent: #0058b0; }
@media (prefers-color-scheme: light) {
  :root:not([data-theme="dark"]) { --accent: #0058b0; }
}
.my-app .m-app-header {
  --header-brand: var(--megh-red);  /* recolour just the header */
}
```

To change the design for every app, change the token table in the kit and rebuild: the SCSS in
`html/scss/` for the web, `xaml/build-themes.mjs` for WPF.

## Charts and colour

The eight series colours (electric blue, magenta, amber, cyan, orange, teal, violet, lime) were
validated for contrast against the kit's cards in both themes, and their order was chosen so that
neighbours stay distinguishable. Don't reorder or replace them by eye. Give each entity a fixed
slot so filtering a chart never changes its colour.

## Reduced motion

All kit animation (entrances, loops, hover effects, count-ups) stops under
`prefers-reduced-motion: reduce`. Your own animation should use the motion tokens and respect the
same media query.
