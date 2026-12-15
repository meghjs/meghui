---
title: Segmented control
icon: toggle
group: Navigation
order: 2
---

# Segmented control

A compact row of options where exactly one is on. Use it for a small set of views or filters, such as
a chart's time range or a list / grid switch.

## Time range

:::preview
<nav class="m-segmented"><a href="#" class="is-active">24h</a><a href="#">7d</a><a href="#">30d</a><a href="#">90d</a></nav>
<nav class="m-segmented" aria-label="View"><button type="button" class="is-active" aria-pressed="true">List</button><button type="button" aria-pressed="false">Board</button></nav>
:::

```html tab=html
<nav class="m-segmented" aria-label="Range">
  <a href="?range=24h" class="is-active">24h</a>
  <a href="?range=7d">7d</a>
  <a href="?range=30d">30d</a>
  <a href="?range=90d">90d</a>
</nav>
```

```tsx tab=react
import { MSegmented } from '@meghjs/meghui-react';

<MSegmented options={['24h', '7d', '30d', '90d']} value={range} onChange={setRange} aria-label="Range" />
<MSegmented options={[{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }]} defaultValue="list" aria-label="View" />
```

```html tab=angular
<m-segmented [options]="['24h', '7d', '30d', '90d']" [(value)]="range" label="Range" />
<m-segmented [options]="[{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }]" [(value)]="view" label="View" />
```

```xml tab=wpf
<Border Style="{StaticResource Megh.SegmentedGroup}">
  <StackPanel Orientation="Horizontal">
    <RadioButton Style="{StaticResource Megh.Segment}" GroupName="range" Content="24H"/>
    <RadioButton Style="{StaticResource Megh.Segment}" GroupName="range" Content="7D" IsChecked="True"/>
    <RadioButton Style="{StaticResource Megh.Segment}" GroupName="range" Content="30D"/>
    <RadioButton Style="{StaticResource Megh.Segment}" GroupName="range" megh:Ui.Icon="calendar" Content="90D"/>
  </StackPanel>
</Border>
```

The kit styles `.is-active`; with buttons, keep `aria-pressed` in step. The React and Angular
components set both.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-segmented` of `a` or `button`, `.is-active` on the current one |
| React | `MSegmented`: `options` (strings or `{ value, label }`), `value`, `defaultValue`, `onChange`, plus `<nav>` props |
| Angular | `<m-segmented>`: `options` (strings or `{ value, label }`), `[(value)]`, `label` |
| WPF | `Megh.SegmentedGroup` (on a `Border`) around `RadioButton`s with `Megh.Segment` and one `GroupName`; `megh:Ui.Icon` |
