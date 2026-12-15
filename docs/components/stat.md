---
title: Stat
icon: trending-up
group: Containers
order: 3
---

# Stat

A stat card shows one number at a glance: total users, active workers, failed jobs. Add a tinted icon
and a trend to say whether it moved up or down. Put four in a grid at the top of a dashboard.

## Stat cards

:::preview
<div class="m-grid m-grid-3">
  <div class="m-card m-stat">
    <span class="m-stat-icon"><svg class="m-icon"><use href="#i-users"/></svg></span>
    <div><div class="m-stat-value">1,284</div><div class="m-stat-label">Total users <span class="m-trend m-up">▲ 12%</span></div></div>
  </div>
  <div class="m-card m-stat">
    <span class="m-stat-icon is-green"><svg class="m-icon"><use href="#i-check-circle"/></svg></span>
    <div><div class="m-stat-value">42</div><div class="m-stat-label">Active workers <span class="m-trend m-up">▲ 4%</span></div></div>
  </div>
  <div class="m-card m-stat">
    <span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-x-circle"/></svg></span>
    <div><div class="m-stat-value">7</div><div class="m-stat-label">Failed jobs <span class="m-trend m-down">▼ 2%</span></div></div>
  </div>
</div>
:::

```html tab=html
<div class="m-card m-stat">
  <span class="m-stat-icon"><svg class="m-icon"><use href="#i-users"/></svg></span>
  <div>
    <div class="m-stat-value">1,284</div>
    <div class="m-stat-label">Total users <span class="m-trend m-up">▲ 12%</span></div>
  </div>
</div>
<div class="m-card m-stat">
  <span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-x-circle"/></svg></span>
  <div>
    <div class="m-stat-value">7</div>
    <div class="m-stat-label">Failed jobs <span class="m-trend m-down">▼ 2%</span></div>
  </div>
</div>
```

```tsx tab=react
import { MStat } from '@meghjs/meghui-react';

<MStat label="Total users" value="1,284" icon="users" delta="12%" />
<MStat label="Active workers" value={42} icon="check-circle" iconTone="green" delta="4%" />
<MStat label="Failed jobs" value={7} icon="x-circle" iconTone="red" delta="2%" trend="down" />
```

```html tab=angular
<m-stat label="Total users" value="1,284" icon="users" delta="12%" />
<m-stat label="Active workers" [value]="42" icon="check-circle" tone="green" delta="4%" />
<m-stat label="Failed jobs" [value]="7" icon="x-circle" tone="red" delta="2%" trend="down" />
```

```xml tab=wpf
<HeaderedContentControl Style="{StaticResource Megh.Card}">
  <DockPanel>
    <ContentControl Style="{StaticResource Megh.StatIcon.Red}" megh:Ui.Icon="x-circle" Margin="0,0,14,0"/>
    <StackPanel>
      <TextBlock Style="{StaticResource Megh.StatValue}" Text="7"/>
      <StackPanel Orientation="Horizontal">
        <TextBlock Style="{StaticResource Megh.StatLabel}" Text="FAILED JOBS"/>
        <TextBlock Style="{StaticResource Megh.Trend.Down}" Text="▼ 2%" Margin="6,4,0,0"/>
      </StackPanel>
    </StackPanel>
  </DockPanel>
</HeaderedContentControl>
```

Icon tones are `is-green`, `is-red` and `is-amber`; the default is blue.

## Delta

A delta is the change next to any figure, outside a stat card: green when the change is good, red
when it is bad, whichever way the arrow points.

:::preview
<div class="m-row" style="gap:1.5rem">
  <span>Requests <strong>18.4K</strong> <span class="m-delta is-good">▲ 12%</span></span>
  <span>Failed jobs <strong>7</strong> <span class="m-delta is-bad">▲ 3</span></span>
  <span>p95 <strong>38 ms</strong> <span class="m-delta is-good">▼ 6 ms</span></span>
  <span>Queues <strong>12</strong> <span class="m-delta is-flat">– 0</span></span>
</div>
:::

```html tab=html
<span class="m-delta is-good">▲ 12%</span>
<span class="m-delta is-bad">▲ 3</span>
<span class="m-delta is-good">▼ 6 ms</span>
<span class="m-delta is-flat">– 0</span>
```

```tsx tab=react
import { MDelta } from '@meghjs/meghui-react';

<MDelta>12%</MDelta>
<MDelta tone="bad">3</MDelta>
<MDelta trend="down">6 ms</MDelta>
```

```html tab=angular
<m-delta value="12%" />
<m-delta value="3" trend="bad" dir="up" />
<m-delta value="6 ms" trend="good" dir="down" />
<m-delta value="0" trend="flat" />
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Trend.Up}" Text="▲ 12%"/>
<TextBlock Style="{StaticResource Megh.Trend.Down}" Text="▲ 3"/>
```

## Stat icon

The tinted icon tile also works on its own, in list rows and record headers.

:::preview
<div class="m-row">
  <span class="m-stat-icon"><svg class="m-icon"><use href="#i-server"/></svg></span>
  <span class="m-stat-icon is-green"><svg class="m-icon"><use href="#i-check"/></svg></span>
  <span class="m-stat-icon is-amber"><svg class="m-icon"><use href="#i-clock"/></svg></span>
  <span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-alert"/></svg></span>
</div>
:::

```html tab=html
<span class="m-stat-icon"><svg class="m-icon"><use href="#i-server"/></svg></span>
<span class="m-stat-icon is-green"><svg class="m-icon"><use href="#i-check"/></svg></span>
<span class="m-stat-icon is-amber"><svg class="m-icon"><use href="#i-clock"/></svg></span>
<span class="m-stat-icon is-red"><svg class="m-icon"><use href="#i-alert"/></svg></span>
```

```tsx tab=react
import { MStatIcon } from '@meghjs/meghui-react';

<MStatIcon icon="server" />
<MStatIcon icon="check" tone="green" />
<MStatIcon icon="clock" tone="amber" />
<MStatIcon icon="alert" tone="red" />
```

```html tab=angular
<span class="m-stat-icon"><m-icon name="server" /></span>
<span class="m-stat-icon is-green"><m-icon name="check" /></span>
<span class="m-stat-icon is-amber"><m-icon name="clock" /></span>
<span class="m-stat-icon is-red"><m-icon name="alert" /></span>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.StatIcon}" megh:Ui.Icon="server"/>
<ContentControl Style="{StaticResource Megh.StatIcon.Green}" megh:Ui.Icon="check"/>
<ContentControl Style="{StaticResource Megh.StatIcon.Amber}" megh:Ui.Icon="clock"/>
<ContentControl Style="{StaticResource Megh.StatIcon.Red}" megh:Ui.Icon="alert"/>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-card m-stat`, `m-stat-icon` (`is-green` / `is-red` / `is-amber`), `m-stat-value`, `m-stat-label`, `m-trend m-up` / `m-down`; `m-delta` + `is-good` / `is-bad` / `is-flat` |
| React | `MStat`: `label`, `value`, `icon`, `iconTone`, `delta`, `trend` (`up` / `down`); `MDelta`: `tone` (`good` / `bad`), `trend` (`up` / `down`); `MStatIcon`: `icon`, `tone` |
| Angular | `m-stat`: `label`, `value`, `icon`, `tone`, `delta`, `trend` (`up` / `down`); `m-delta`: `value`, `trend` (`good` / `bad` / `flat`), `dir` (`up` / `down` / `none`) |
| WPF | `Megh.StatIcon` / `.Green` / `.Red` / `.Amber` with `megh:Ui.Icon`, `Megh.StatValue`, `Megh.StatLabel`, `Megh.Trend.Up` / `.Down` |
