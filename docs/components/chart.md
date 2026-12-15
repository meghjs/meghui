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
import { MChart, type ChartConfig } from '@meghjs/meghui-react';

const jobsHandled: ChartConfig = {
  type: 'line',
  format: 'compact',
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  series: [
    { name: 'worker-1', values: [1200, 1850, 1610, 2100, 1940] },
    { name: 'worker-2', values: [900, 1100, 1320, 1280, 1500] },
  ],
};

export function JobsHandledChart() {
  return <MChart title="Jobs handled" subtitle="Per day, by worker" config={jobsHandled} />;
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MChart, type ChartConfig } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-jobs-handled-chart',
  imports: [MChart],
  template: `<m-chart title="Jobs handled" subtitle="Per day, by worker" [config]="jobsHandled" />`,
})
export class JobsHandledChart {
  protected readonly jobsHandled: ChartConfig = {
    type: 'line',
    format: 'compact',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    series: [
      { name: 'worker-1', values: [1200, 1850, 1610, 2100, 1940] },
      { name: 'worker-2', values: [900, 1100, 1320, 1280, 1500] },
    ],
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { MChart, type ChartConfig } from '@meghjs/meghui-vue';

const jobsHandled: ChartConfig = {
  type: 'line',
  format: 'compact',
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  series: [
    { name: 'worker-1', values: [1200, 1850, 1610, 2100, 1940] },
    { name: 'worker-2', values: [900, 1100, 1320, 1280, 1500] },
  ],
};
</script>

<template>
  <MChart title="Jobs handled" subtitle="Per day, by worker" :config="jobsHandled" />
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
import { MChart, type ChartConfig } from '@meghjs/meghui-react';

const deploys: ChartConfig = {
  type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }],
};
const routes: ChartConfig = {
  type: 'bar', format: 'ms', labels: ['GET /invoices', 'POST /invoices', 'GET /reports/daily'],
  series: [{ name: 'p95', values: [84, 212, 1460] }],
};
const transports: ChartConfig = {
  type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'],
  series: [{ name: 'Messages', values: [413000, 152000, 21000] }],
};

export function QueueCharts() {
  return (
    <>
      <MChart title="Deploys per weekday" config={deploys} />
      <MChart title="Slowest routes" config={routes} />
      <MChart title="Messages by transport" config={transports} />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MChart, type ChartConfig } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-queue-charts',
  imports: [MChart],
  template: `
    <m-chart title="Deploys per weekday" [config]="deploys" />
    <m-chart title="Slowest routes" [config]="routes" />
    <m-chart title="Messages by transport" [config]="transports" />
  `,
})
export class QueueCharts {
  protected readonly deploys: ChartConfig = {
    type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }],
  };
  protected readonly routes: ChartConfig = {
    type: 'bar', format: 'ms', labels: ['GET /invoices', 'POST /invoices', 'GET /reports/daily'],
    series: [{ name: 'p95', values: [84, 212, 1460] }],
  };
  protected readonly transports: ChartConfig = {
    type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'],
    series: [{ name: 'Messages', values: [413000, 152000, 21000] }],
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { MChart, type ChartConfig } from '@meghjs/meghui-vue';

const deploys: ChartConfig = {
  type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }],
};
const routes: ChartConfig = {
  type: 'bar', format: 'ms', labels: ['GET /invoices', 'POST /invoices', 'GET /reports/daily'],
  series: [{ name: 'p95', values: [84, 212, 1460] }],
};
const transports: ChartConfig = {
  type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'],
  series: [{ name: 'Messages', values: [413000, 152000, 21000] }],
};
</script>

<template>
  <MChart title="Deploys per weekday" :config="deploys" />
  <MChart title="Slowest routes" :config="routes" />
  <MChart title="Messages by transport" :config="transports" />
</template>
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
import { MChart, type ChartConfig } from '@meghjs/meghui-react';

const traffic: ChartConfig = {
  type: 'heatmap', format: 'compact', series: [{ name: 'requests', values: [] }],
  heatmap: {
    rows: ['Mon', 'Tue', 'Wed'],
    columns: ['00', '06', '12', '18'],
    values: [[120, 900, 2100, 1400], [140, 950, 2300, 1350], [110, 880, 1980, 1500]],
  },
};

export function TrafficCharts({ failed }: { failed: number[] }) {
  return (
    <>
      <MChart title="Requests by weekday and hour" config={traffic} />
      <MChart className="m-m-0" config={{ type: 'sparkline', series: [{ name: 'Failed jobs', values: failed }] }} />
    </>
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MChart, type ChartConfig } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-traffic-charts',
  imports: [MChart],
  template: `
    <m-chart title="Requests by weekday and hour" [config]="traffic" />
    <m-chart class="m-m-0" [config]="trend()" />
  `,
})
export class TrafficCharts {
  readonly failed = input.required<number[]>();
  protected readonly trend = computed<ChartConfig>(() => ({
    type: 'sparkline', series: [{ name: 'Failed jobs', values: this.failed() }],
  }));
  protected readonly traffic: ChartConfig = {
    type: 'heatmap', format: 'compact', series: [{ name: 'requests', values: [] }],
    heatmap: {
      rows: ['Mon', 'Tue', 'Wed'],
      columns: ['00', '06', '12', '18'],
      values: [[120, 900, 2100, 1400], [140, 950, 2300, 1350], [110, 880, 1980, 1500]],
    },
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MChart, type ChartConfig } from '@meghjs/meghui-vue';

const props = defineProps<{ failed: number[] }>();

const traffic: ChartConfig = {
  type: 'heatmap', format: 'compact', series: [{ name: 'requests', values: [] }],
  heatmap: {
    rows: ['Mon', 'Tue', 'Wed'],
    columns: ['00', '06', '12', '18'],
    values: [[120, 900, 2100, 1400], [140, 950, 2300, 1350], [110, 880, 1980, 1500]],
  },
};
const trend = computed<ChartConfig>(() => ({
  type: 'sparkline', series: [{ name: 'Failed jobs', values: props.failed }],
}));
</script>

<template>
  <MChart title="Requests by weekday and hour" :config="traffic" />
  <MChart class="m-m-0" :config="trend" />
</template>
```

## Formats, colours and updates

`format` sets how values read in the axis, tooltip and table: `number` (default), `compact`
(1.2K), `percent`, `ms` (switches to seconds above 1000), or a function. Give each entity a fixed
`slot` (1–8, `other`, or `success` / `warning` / `danger` for status) so a filter never repaints
the others. `meghChart` returns `{ update(config), destroy() }`; add `is-loading` to the figure
while you refetch, and `update` clears it. In the frameworks a new config object updates the chart
in place and unmounting destroys it; for the instance itself use a `ref` in React, `instance()`
(here through `viewChild`) in Angular, and `instance()` on a template ref in Vue (or the `@ready`
argument).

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
import { useRef, useState } from 'react';
import { MChart, MButton, type ChartConfig, type ChartInstance } from '@meghjs/meghui-react';

export function JobsPerDay() {
  // ref: the { update, destroy } instance; unmount destroys it
  const chart = useRef<ChartInstance>(null);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    const next = (await fetch('/api/jobs/daily').then((r) => r.json())) as ChartConfig;
    chart.current?.update(next);
    setLoading(false);
  }

  return (
    <MChart
      ref={chart}
      className={loading ? 'is-loading' : undefined}
      title="Jobs per day"
      actions={<MButton size="sm" onClick={refresh}>Refresh</MButton>}
      config={{
        type: 'stacked', labels: ['Mon', 'Tue', 'Wed'], format: (v) => `${v.toLocaleString()} jobs`,
        series: [{ name: 'email', values: [420, 510, 380], slot: 1 }, { name: 'failed', values: [3, 9, 4], slot: 'danger' }],
      }}
    />
  );
}
```

```ts tab=angular
import { Component, signal, viewChild } from '@angular/core';
import { MButton, MChart, MChartActions, type ChartConfig } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-jobs-per-day',
  imports: [MChart, MChartActions, MButton],
  template: `
    <m-chart title="Jobs per day" [class.is-loading]="loading()" [config]="config">
      <button mButton mChartActions size="sm" (click)="refresh()">Refresh</button>
    </m-chart>
  `,
})
export class JobsPerDay {
  // instance() is the { update, destroy } object, null until the chart script loads
  private readonly chart = viewChild.required(MChart);
  protected readonly loading = signal(false);
  protected readonly config: ChartConfig = {
    type: 'stacked', labels: ['Mon', 'Tue', 'Wed'], format: (v) => `${v.toLocaleString()} jobs`,
    series: [{ name: 'email', values: [420, 510, 380], slot: 1 }, { name: 'failed', values: [3, 9, 4], slot: 'danger' }],
  };

  async refresh() {
    this.loading.set(true);
    const next = (await fetch('/api/jobs/daily').then((r) => r.json())) as ChartConfig;
    this.chart().instance()?.update(next);
    this.loading.set(false);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MChart, type ChartConfig } from '@meghjs/meghui-vue';

// template ref: instance() is the { update, destroy } object (null until the chart script loads); unmount destroys it
const chart = ref<InstanceType<typeof MChart> | null>(null);
const loading = ref(false);
const config: ChartConfig = {
  type: 'stacked', labels: ['Mon', 'Tue', 'Wed'], format: (v) => `${v.toLocaleString()} jobs`,
  series: [{ name: 'email', values: [420, 510, 380], slot: 1 }, { name: 'failed', values: [3, 9, 4], slot: 'danger' }],
};

async function refresh() {
  loading.value = true;
  const next = (await fetch('/api/jobs/daily').then((r) => r.json())) as ChartConfig;
  chart.value?.instance()?.update(next);
  loading.value = false;
}
</script>

<template>
  <MChart ref="chart" title="Jobs per day" :class="{ 'is-loading': loading }" :config="config">
    <template #actions>
      <MButton size="sm" @click="refresh">Refresh</MButton>
    </template>
  </MChart>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `figure.m-chart` + `m-chart-head`, `m-chart-title`, `m-chart-subtitle`, `m-chart-actions`; `is-loading`; `[data-chart]` with a JSON `<script>`; `meghChart(el, config)` → `update(config)`, `destroy()`. Config: `type`, `labels`, `series` (`name`, `values`, `slot`), `format`, `height`, `labels_end`, `table`, `glass`, `heatmap` |
| React | `MChart`: `config`, `title`, `subtitle`, `actions`, plus every `<figure>` prop; ref is the chart instance |
| Angular | `m-chart`: `config` (required), `title`, `subtitle`; `[mChartActions]` content goes in the head; `instance()` signal |
| Vue | `MChart`: `config` (required), `title`, `subtitle`, `actions`; slots `#title`, `#subtitle`, `#actions`; `@ready` (the chart instance); template ref `instance()` |
