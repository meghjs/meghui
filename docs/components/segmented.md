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
import { useState } from 'react';
import { MSegmented } from '@meghjs/meghui-react';

type Range = '24h' | '7d' | '30d' | '90d';

export function ChartControls() {
  const [range, setRange] = useState<Range>('24h');

  return (
    <>
      <MSegmented options={['24h', '7d', '30d', '90d']} value={range} onChange={(v) => setRange(v as Range)} aria-label="Range" />
      <MSegmented options={[{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }]} defaultValue="list" aria-label="View" />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MSegmented, type SegmentOption } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-chart-controls',
  imports: [MSegmented],
  template: `
    <m-segmented [options]="ranges" [(value)]="range" label="Range" />
    <m-segmented [options]="views" [(value)]="view" label="View" />
  `,
})
export class ChartControls {
  protected readonly ranges = ['24h', '7d', '30d', '90d'];
  protected readonly views: SegmentOption[] = [{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }];
  protected readonly range = signal<string | undefined>('24h');
  protected readonly view = signal<string | undefined>('list');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSegmented } from '@meghjs/meghui-vue';

const range = ref('24h');
const view = ref('list');
const views = [{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }];
</script>

<template>
  <MSegmented v-model="range" :options="['24h', '7d', '30d', '90d']" aria-label="Range" />
  <MSegmented v-model="view" :options="views" aria-label="View" />
</template>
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

The kit styles `.is-active`; with buttons, keep `aria-pressed` in step. The React, Angular and
Vue components set both.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `nav.m-segmented` of `a` or `button`, `.is-active` on the current one |
| React | `MSegmented`: `options` (strings or `{ value, label }`), `value`, `defaultValue`, `onChange`, plus `<nav>` props |
| Angular | `<m-segmented>`: `options` (strings or `{ value, label }`), `[(value)]`, `label` |
| Vue | `MSegmented`: `options` (strings or `{ value, label }`), `v-model`, `@change`; `aria-label` goes on the `<nav>` |
| WPF | `Megh.SegmentedGroup` (on a `Border`) around `RadioButton`s with `Megh.Segment` and one `GroupName`; `megh:Ui.Icon` |
