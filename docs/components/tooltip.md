---
title: Tooltip
icon: message
group: Navigation
order: 6
---

# Tooltip

A short label that shows on hover or keyboard focus. Use it to name icon-only buttons or add a hint.
It is CSS only, so keep the text short and never put the only copy of important information in it.

## Above and below

:::preview
<button class="m-btn m-btn-icon m-tooltip" data-tip="Retry job" aria-label="Retry job"><svg class="m-icon"><use href="#i-refresh"/></svg></button>
<button class="m-btn m-btn-icon m-tooltip" data-tip="Download invoice" aria-label="Download invoice"><svg class="m-icon"><use href="#i-download"/></svg></button>
<button class="m-btn m-btn-sm m-tooltip m-tooltip-bottom" data-tip="Runs every night at 02:30">Nightly backup</button>
:::

```html tab=html
<button class="m-btn m-btn-icon m-tooltip" data-tip="Retry job" aria-label="Retry job">
  <svg class="m-icon"><use href="#i-refresh"/></svg>
</button>
<button class="m-btn m-btn-sm m-tooltip m-tooltip-bottom" data-tip="Runs every night at 02:30">Nightly backup</button>
```

```tsx tab=react
import { MButton, MTooltip } from '@meghjs/meghui-react';

<MTooltip text="Retry job">
  <MButton iconOnly icon="refresh" aria-label="Retry job" />
</MTooltip>
<MTooltip text="Runs every night at 02:30" placement="bottom">
  <MButton size="sm">Nightly backup</MButton>
</MTooltip>
```

```html tab=angular
<button mButton icon mTooltip="Retry job" aria-label="Retry job"><m-icon name="refresh" /></button>
<button mButton size="sm" mTooltip="Runs every night at 02:30" tooltipPlacement="bottom">Nightly backup</button>
```

```xml tab=wpf
<Button megh:Ui.Icon="refresh" ToolTip="Retry job"/>
<Button megh:Ui.Size="Small" Content="Nightly backup" ToolTip="Runs every night at 02:30"/>
```

The tooltip reads its text from `data-tip`. An icon-only button still needs its own `aria-label`. In WPF
every `ToolTip` gets the look.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-tooltip` + `data-tip="text"`, `.m-tooltip-bottom` |
| React | `MTooltip`: `text`, `placement` (`top`, `bottom`), one child element |
| Angular | `[mTooltip]="text"`, `tooltipPlacement` (`top`, `bottom`) |
| WPF | `ToolTip` is styled; set `ToolTip="…"` on any element |
