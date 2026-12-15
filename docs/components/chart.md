---
title: Chart
icon: bar-chart
group: Widgets
order: 1
---

# Chart

Charts draw your numbers as SVG inside a `.m-chart` figure, with a tooltip, a table view, and a
legend when there are two or more series. They need `megh-ui-charts.js`; colours come from CSS
variables, so a theme switch needs no re-render.

## Line and area

Give the chart a `type`, the x `labels`, and one or more `series`. In plain HTML, put the config
as JSON inside a `data-chart` figure and no init call is needed, or call `meghChart(el, config)`.

```html tab=html
<script src="megh-ui-charts.js" defer></script>

<figure class="m-chart" data-chart>
  <figcaption class="m-chart-head">
    <h3 class="m-chart-title">Jobs handled</h3>
    <p class="m-chart-subtitle">Per day, by worker</p>
  </figcaption>
  <script type="application/json">{
    "type": "line", "format": "compact",
    "labels": ["Mon", "Tue", "Wed", "Thu", "Fri"],
    "series": [{ "name": "worker-1", "values": [1200, 1850, 1610, 2100, 1940] },
               { "name": "worker-2", "values": [900, 1100, 1320, 1280, 1500] }]
  }</script>
</figure>

<!-- or from script -->
<figure class="m-chart" id="latency"></figure>
<script>
  meghChart(document.getElementById('latency'), {
    type: 'area', format: 'ms', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    series: [{ name: 'p95', values: [84, 92, 140, 101, 88] }],
  });
</script>
```

```tsx tab=react
import { MChart } from '@meghjs/meghui-react';

<MChart
  title="Jobs handled"
  subtitle="Per day, by worker"
  config={{
    type: 'line',
    format: 'compact',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    series: [
      { name: 'worker-1', values: [1200, 1850, 1610, 2100, 1940] },
      { name: 'worker-2', values: [900, 1100, 1320, 1280, 1500] },
    ],
  }}
/>
```

```html tab=angular
<m-chart title="Jobs handled" subtitle="Per day, by worker"
  [config]="{ type: 'line', format: 'compact', labels: days, series: workers }" />
```

```vue tab=vue
<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps<{ config: object }>();
const el = ref<HTMLElement>();
let chart: { update(c: object): void; destroy(): void } | undefined;

onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-charts.js');
  chart = (window as any).meghChart(el.value, props.config);
});
watch(() => props.config, (c) => chart?.update(c), { deep: true });
onBeforeUnmount(() => chart?.destroy());
</script>

<template>
  <figure ref="el" class="m-chart">
    <figcaption class="m-chart-head">
      <h3 class="m-chart-title">Jobs handled</h3>
    </figcaption>
  </figure>
</template>
```

For line and area charts, `labels_end: true` names each series at the end of its line (up to 4
series).

## Columns, bars and segments

`column` groups series side by side, `stacked` stacks them with the total in the tooltip, `bar`
ranks rows horizontally (the `labels` are the rows), and `segments` splits one whole into parts.

```html tab=html
<figure class="m-chart" id="deploys"></figure>
<figure class="m-chart" id="routes"></figure>
<figure class="m-chart" id="transports"></figure>
<script>
  meghChart(document.getElementById('deploys'), {
    type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }],
  });
  meghChart(document.getElementById('routes'), {
    type: 'bar', format: 'ms', labels: ['GET /invoices', 'POST /invoices', 'GET /reports/daily'],
    series: [{ name: 'p95', values: [84, 212, 1460] }],
  });
  meghChart(document.getElementById('transports'), {
    type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'],
    series: [{ name: 'Messages', values: [413000, 152000, 21000] }],
  });
</script>
```

```tsx tab=react
<MChart title="Deploys per weekday" config={{
  type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }],
}} />
<MChart title="Slowest routes" config={{
  type: 'bar', format: 'ms', labels: ['GET /invoices', 'POST /invoices', 'GET /reports/daily'],
  series: [{ name: 'p95', values: [84, 212, 1460] }],
}} />
<MChart title="Messages by transport" config={{
  type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'],
  series: [{ name: 'Messages', values: [413000, 152000, 21000] }],
}} />
```

```html tab=angular
<m-chart title="Deploys per weekday" [config]="{ type: 'column', labels: days, series: deploys }" />
<m-chart title="Slowest routes" [config]="{ type: 'bar', format: 'ms', labels: routes, series: [{ name: 'p95', values: p95 }] }" />
<m-chart title="Messages by transport" [config]="{ type: 'segments', format: 'compact', labels: transports, series: [{ name: 'Messages', values: counts }] }" />
```

```vue tab=vue
<!-- the same component as above, with another config -->
<Chart :config="{ type: 'column', labels: days, series: deploys }" />
<Chart :config="{ type: 'bar', format: 'ms', labels: routes, series: [{ name: 'p95', values: p95 }] }" />
<Chart :config="{ type: 'segments', format: 'compact', labels: transports, series: [{ name: 'Messages', values: counts }] }" />
```

`column` and `bar` get a frosted fill; pass `glass: false` for solid bars.

## Heatmap and sparkline

A `heatmap` takes its grid from `heatmap: { rows, columns, values }`. A `sparkline` draws the
first series as a small trend line, for stat cards.

```html tab=html
<figure class="m-chart" id="traffic"></figure>
<figure class="m-chart m-m-0" id="failed-trend"></figure>
<script>
  meghChart(document.getElementById('traffic'), {
    type: 'heatmap', format: 'compact', series: [{ name: 'requests' }],
    heatmap: { rows: ['Mon', 'Tue', 'Wed'], columns: ['00', '06', '12', '18'],
               values: [[120, 900, 2100, 1400], [140, 950, 2300, 1350], [110, 880, 1980, 1500]] },
  });
  meghChart(document.getElementById('failed-trend'), {
    type: 'sparkline', series: [{ name: 'Failed jobs', values: [3, 5, 4, 7, 6, 9, 7] }],
  });
</script>
```

```tsx tab=react
<MChart title="Requests by weekday and hour" config={{
  type: 'heatmap', format: 'compact', series: [{ name: 'requests', values: [] }],
  heatmap: { rows: ['Mon', 'Tue', 'Wed'], columns: ['00', '06', '12', '18'], values: grid },
}} />
<MChart config={{ type: 'sparkline', series: [{ name: 'Failed jobs', values: [3, 5, 4, 7, 6, 9, 7] }] }} />
```

```html tab=angular
<m-chart title="Requests by weekday and hour"
  [config]="{ type: 'heatmap', format: 'compact', series: [{ name: 'requests' }], heatmap: { rows, columns, values: grid } }" />
<m-chart [config]="{ type: 'sparkline', series: [{ name: 'Failed jobs', values: failed }] }" />
```

```vue tab=vue
<Chart :config="{ type: 'heatmap', format: 'compact', series: [{ name: 'requests' }], heatmap: { rows, columns, values: grid } }" />
<Chart :config="{ type: 'sparkline', series: [{ name: 'Failed jobs', values: failed }] }" />
```

## Formats, colours and updates

`format` sets how values read in the axis, tooltip and table: `number` (default), `compact`
(1.2K), `percent`, `ms` (switches to seconds above 1000), or a function. Give each entity a fixed
`slot` (1–8, `other`, or `success` / `warning` / `danger` for status) so a filter never repaints
the others. `meghChart` returns `{ update(config), destroy() }`; add `is-loading` to the figure
while you refetch, and `update` clears it.

```html tab=html
<figure class="m-chart" id="jobs-chart"></figure>
<script type="module">
  const el = document.getElementById('jobs-chart');
  const chart = meghChart(el, {
    type: 'stacked', labels: days, format: (v) => v.toLocaleString() + ' jobs',
    series: [{ name: 'email', values: email, slot: 1 }, { name: 'failed', values: failed, slot: 'danger' }],
  });
  el.classList.add('is-loading');
  const next = await fetch('/api/jobs/daily').then((r) => r.json());
  chart.update(next);   // redraws, removes is-loading
  chart.destroy();      // when the view goes away
</script>
```

```tsx tab=react
import { useRef } from 'react';
import { MChart, MButton, type ChartInstance } from '@meghjs/meghui-react';

const chart = useRef<ChartInstance>(null);

// a new config object updates the chart in place; unmount destroys it
<MChart ref={chart} title="Jobs per day" actions={<MButton size="sm">Export</MButton>}
  config={{ type: 'stacked', labels: days, series }} />
```

```html tab=angular
<!-- a new [config] updates in place; instance() is the { update, destroy } object -->
<m-chart title="Jobs per day" [config]="{ type: 'stacked', labels: days(), series: series() }">
  <button mButton size="sm" mChartActions>Export</button>
</m-chart>
```

```vue tab=vue
<script setup lang="ts">
// keep the instance from onMounted, call update() from a watch, destroy() in onBeforeUnmount
watch(config, (c) => chart?.update(c), { deep: true });
onBeforeUnmount(() => chart?.destroy());
</script>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `figure.m-chart` + `m-chart-head`, `m-chart-title`, `m-chart-subtitle`, `m-chart-actions`; `is-loading`; `[data-chart]` with a JSON `<script>`; `meghChart(el, config)` → `update(config)`, `destroy()`. Config: `type`, `labels`, `series` (`name`, `values`, `slot`), `format`, `height`, `labels_end`, `table`, `glass`, `heatmap` |
| React | `MChart`: `config`, `title`, `subtitle`, `actions`, plus every `<figure>` prop; ref is the chart instance |
| Angular | `m-chart`: `config` (required), `title`, `subtitle`; `[mChartActions]` content goes in the head; `instance()` signal |
