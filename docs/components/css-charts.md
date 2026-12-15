---
title: CSS charts
icon: bar-chart
group: Data display
order: 7
---

# CSS charts

Small charts in plain HTML and CSS, with no chart script: column bars, ranked horizontal bars, a segmented
bar for parts of a whole, a sparkline, a legend and an uptime strip. Use them in cards and status pages; for
axes, tooltips and live data use the charts widget (`megh-ui-charts.js`).

## Column bars

:::preview
<div class="m-card m-card-body" style="max-width:420px">
  <div class="m-bars" role="img" aria-label="Sign-ups, last 12 days">
    <div class="m-bar" style="height:30%"></div><div class="m-bar" style="height:45%"></div><div class="m-bar" style="height:38%"></div>
    <div class="m-bar" style="height:60%"></div><div class="m-bar" style="height:52%"></div><div class="m-bar" style="height:72%"></div>
    <div class="m-bar" style="height:66%"></div><div class="m-bar" style="height:80%"></div><div class="m-bar" style="height:58%"></div>
    <div class="m-bar" style="height:90%"></div><div class="m-bar" style="height:76%"></div><div class="m-bar" style="height:100%"></div>
  </div>
</div>
:::

```html tab=html
<div class="m-bars" role="img" aria-label="Sign-ups, last 5 days">
  <div class="m-bar" style="height:30%"></div>
  <div class="m-bar" style="height:45%"></div>
  <div class="m-bar" style="height:60%"></div>
  <div class="m-bar" style="height:90%"></div>
  <div class="m-bar" style="height:100%"></div>
</div>
```

```tsx tab=react
import { MBars } from '@meghjs/meghui-react';

export function SignupBars({ counts }: { counts: number[] }) {
  const max = Math.max(...counts, 1);
  return <MBars label={`Sign-ups, last ${counts.length} days`} values={counts.map((c) => (c / max) * 100)} />;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MBars } from '@meghjs/meghui-angular';

// Heights are scaled to the largest value.
@Component({
  selector: 'app-signup-bars',
  imports: [MBars],
  template: `<m-bars [label]="'Sign-ups, last ' + counts().length + ' days'" [values]="counts()" />`,
})
export class SignupBars {
  readonly counts = input<number[]>([]);
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MBars } from '@meghjs/meghui-vue';

const props = defineProps<{ counts: number[] }>();
const heights = computed(() => {
  const max = Math.max(...props.counts, 1);
  return props.counts.map((c) => (c / max) * 100);
});
</script>

<template>
  <MBars :label="`Sign-ups, last ${counts.length} days`" :values="heights" />
</template>
```

Heights are percentages of the chart's 150px. React and Vue take percentages as they are; Angular scales the
values to the largest one.

## Ranked bars

:::preview
<div class="m-card m-card-body">
  <div class="m-hbars">
    <div class="m-hbar"><span class="m-hbar-label">reserve-stock</span><span class="m-hbar-track"><span class="m-hbar-fill" style="width:100%"></span></span><span class="m-hbar-value">412</span></div>
    <div class="m-hbar"><span class="m-hbar-label">send-receipt</span><span class="m-hbar-track"><span class="m-hbar-fill" style="width:61%"></span></span><span class="m-hbar-value">251</span></div>
    <div class="m-hbar"><span class="m-hbar-label">clear-catalog-cache</span><span class="m-hbar-track"><span class="m-hbar-fill" style="width:24%"></span></span><span class="m-hbar-value">98</span></div>
    <div class="m-hbar is-muted"><span class="m-hbar-label">Other</span><span class="m-hbar-track"><span class="m-hbar-fill" style="width:9%"></span></span><span class="m-hbar-value">37</span></div>
  </div>
</div>
:::

```html tab=html
<div class="m-hbars">
  <div class="m-hbar">
    <span class="m-hbar-label">reserve-stock</span>
    <span class="m-hbar-track"><span class="m-hbar-fill" style="width:100%"></span></span>
    <span class="m-hbar-value">412</span>
  </div>
  <div class="m-hbar is-muted">
    <span class="m-hbar-label">Other</span>
    <span class="m-hbar-track"><span class="m-hbar-fill" style="width:9%"></span></span>
    <span class="m-hbar-value">37</span>
  </div>
</div>
```

```tsx tab=react
import { MHBars } from '@meghjs/meghui-react';

interface JobCount { name: string; runs: number }

export function TopJobs({ jobs, other }: { jobs: JobCount[]; other: number }) {
  const max = Math.max(...jobs.map((j) => j.runs), other, 1);
  return (
    <MHBars items={[
      ...jobs.map((j) => ({ label: j.name, value: j.runs, pct: (j.runs / max) * 100 })),
      { label: 'Other', value: other, pct: (other / max) * 100, muted: true },
    ]} />
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MHBars, type HBarItem } from '@meghjs/meghui-angular';

interface JobCount { name: string; runs: number }

// Widths are scaled to the largest value.
@Component({
  selector: 'app-top-jobs',
  imports: [MHBars],
  template: `<m-hbars [items]="items()" />`,
})
export class TopJobs {
  readonly jobs = input<JobCount[]>([]);
  readonly other = input(0);
  protected readonly items = computed<HBarItem[]>(() => [
    ...this.jobs().map((j) => ({ label: j.name, value: j.runs })),
    { label: 'Other', value: this.other(), muted: true },
  ]);
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MHBars } from '@meghjs/meghui-vue';

interface JobCount { name: string; runs: number }

const props = defineProps<{ jobs: JobCount[]; other: number }>();
const items = computed(() => {
  const max = Math.max(...props.jobs.map((j) => j.runs), props.other, 1);
  return [
    ...props.jobs.map((j) => ({ label: j.name, value: j.runs, pct: (j.runs / max) * 100 })),
    { label: 'Other', value: props.other, pct: (props.other / max) * 100, muted: true },
  ];
});
</script>

<template>
  <MHBars :items="items" />
</template>
```

`.is-muted` greys out a catch-all row; `.m-hbars.is-glass` gives the fills a glass look (Angular `glass`).

## Segments and legend

:::preview
<div class="m-card m-card-body m-stack" style="max-width:480px">
  <div class="m-segments" role="img" aria-label="Messages by transport: Redis 62%, RabbitMQ 28%, Memory 10%">
    <span class="m-segment m-s-1" style="width:62%">62%</span>
    <span class="m-segment m-s-2" style="width:28%">28%</span>
    <span class="m-segment m-s-3" style="width:10%">10%</span>
  </div>
  <ul class="m-chart-legend"><li class="m-s-1"><span class="m-chart-key"></span>Redis</li><li class="m-s-2"><span class="m-chart-key"></span>RabbitMQ</li><li class="m-s-3"><span class="m-chart-key"></span>Memory</li></ul>
  <div class="m-segments m-segments-thin" role="img" aria-label="Jobs: done 95%, retrying 4%, failed 1%">
    <span class="m-segment m-s-success" style="width:95%"></span>
    <span class="m-segment m-s-warning" style="width:4%"></span>
    <span class="m-segment m-s-danger" style="width:1%"></span>
  </div>
</div>
:::

```html tab=html
<div class="m-segments" role="img" aria-label="Messages by transport: Redis 62%, RabbitMQ 28%, Memory 10%">
  <span class="m-segment m-s-1" style="width:62%">62%</span>
  <span class="m-segment m-s-2" style="width:28%">28%</span>
  <span class="m-segment m-s-3" style="width:10%">10%</span>
</div>
<ul class="m-chart-legend">
  <li class="m-s-1"><span class="m-chart-key"></span>Redis</li>
  <li class="m-s-2"><span class="m-chart-key"></span>RabbitMQ</li>
  <li class="m-s-3"><span class="m-chart-key"></span>Memory</li>
</ul>

<div class="m-segments m-segments-thin">
  <span class="m-segment m-s-success" style="width:95%"></span>
  <span class="m-segment m-s-danger" style="width:5%"></span>
</div>
```

```tsx tab=react
import { MChartLegend, MSegments } from '@meghjs/meghui-react';

export function TransportShare({ done, failed }: { done: number; failed: number }) {
  const total = done + failed || 1;
  return (
    <>
      <MSegments items={[
        { label: '62%', pct: 62, title: 'Redis' },
        { label: '28%', pct: 28, title: 'RabbitMQ' },
        { label: '10%', pct: 10, title: 'Memory' },
      ]} />
      <MChartLegend items={[{ label: 'Redis' }, { label: 'RabbitMQ' }, { label: 'Memory' }]} />

      <MSegments thin items={[
        { label: '', pct: (done / total) * 100, slot: 'success' },
        { label: '', pct: (failed / total) * 100, slot: 'danger' },
      ]} />
    </>
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MChartLegend, MSegments, type LegendItem, type SegmentItem } from '@meghjs/meghui-angular';

// Shares are worked out from the values; a legend follows unless [legend]="false".
@Component({
  selector: 'app-transport-share',
  imports: [MChartLegend, MSegments],
  template: `
    <m-segments [items]="transports" />
    <m-segments thin [legend]="false" [items]="jobs()" />
    <m-chart-legend [items]="hosts" />
  `,
})
export class TransportShare {
  readonly done = input(0);
  readonly failed = input(0);
  protected readonly transports: SegmentItem[] = [
    { label: 'Redis', value: 6200 },
    { label: 'RabbitMQ', value: 2800 },
    { label: 'Memory', value: 1000 },
  ];
  protected readonly jobs = computed<SegmentItem[]>(() => [
    { label: 'Done', value: this.done(), slot: 'success' },
    { label: 'Failed', value: this.failed(), slot: 'danger' },
  ]);
  protected readonly hosts: LegendItem[] = [{ label: 'web-1', slot: 1 }, { label: 'web-2', slot: 2 }];
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MChartLegend, MSegments } from '@meghjs/meghui-vue';

const props = defineProps<{ done: number; failed: number }>();
const transports = [
  { label: '62%', pct: 62, title: 'Redis' },
  { label: '28%', pct: 28, title: 'RabbitMQ' },
  { label: '10%', pct: 10, title: 'Memory' },
];
const jobs = computed(() => {
  const total = props.done + props.failed || 1;
  return [
    { label: '', pct: (props.done / total) * 100, slot: 'success' as const },
    { label: '', pct: (props.failed / total) * 100, slot: 'danger' as const },
  ];
});
</script>

<template>
  <MSegments :items="transports" />
  <MChartLegend :items="[{ label: 'Redis' }, { label: 'RabbitMQ' }, { label: 'Memory' }]" />

  <MSegments thin :items="jobs" />
</template>
```

Colours come from the series slots `.m-s-1` … `.m-s-8`, `.m-s-other`, and `.m-s-success` / `-warning` /
`-danger`. Keep a segmented bar to six parts or fewer.

## Sparkline and uptime

:::preview
<div class="m-grid m-grid-2">
  <div class="m-card m-card-body">
    <div class="m-stat-label" style="margin:0">Events handled</div>
    <div class="m-stat-value m-mt-1">48.2K</div>
    <svg class="m-sparkline" viewBox="0 0 120 32" preserveAspectRatio="none" role="img" aria-label="Events handled: 12K to 34K"><path class="m-chart-area" d="M0.0,29.0L17.1,21.9L34.3,25.5L51.4,17.2L68.6,20.7L85.7,10.1L102.9,12.5L120.0,3.0L120,32L0,32Z"/><path class="m-chart-line" d="M0.0,29.0L17.1,21.9L34.3,25.5L51.4,17.2L68.6,20.7L85.7,10.1L102.9,12.5L120.0,3.0" vector-effect="non-scaling-stroke"/></svg>
  </div>
  <div class="m-card m-card-body">
    <div class="m-row"><strong class="m-text-strong">Workers</strong><span class="m-spacer"></span><span class="m-mono m-text-sm m-text-warning">99.71%</span></div>
    <div class="m-uptime m-mt-1" role="img" aria-label="Workers uptime, last 14 days: 1 outage, 1 degraded day"><i title="14 days ago: no incidents"></i><i title="13 days ago: no incidents"></i><i title="12 days ago: no incidents"></i><i class="is-down" title="11 days ago: outage, 42 min"></i><i class="is-degraded" title="10 days ago: degraded"></i><i title="9 days ago: no incidents"></i><i title="8 days ago: no incidents"></i><i title="7 days ago: no incidents"></i><i title="6 days ago: no incidents"></i><i title="5 days ago: no incidents"></i><i title="4 days ago: no incidents"></i><i title="3 days ago: no incidents"></i><i title="2 days ago: no incidents"></i><i title="1 days ago: no incidents"></i></div>
    <div class="m-uptime-scale"><span>14 days ago</span><span>today</span></div>
  </div>
</div>
:::

```html tab=html
<svg class="m-sparkline" viewBox="0 0 120 32" preserveAspectRatio="none" role="img" aria-label="Events handled: 12K to 34K">
  <path class="m-chart-area" d="M0,29L40,24L80,12L120,3L120,32L0,32Z"/>
  <path class="m-chart-line" d="M0,29L40,24L80,12L120,3" vector-effect="non-scaling-stroke"/>
</svg>

<div class="m-uptime" role="img" aria-label="Workers uptime, last 4 days: 1 outage">
  <i title="4 days ago: no incidents"></i>
  <i class="is-down" title="3 days ago: outage, 42 min"></i>
  <i class="is-degraded" title="2 days ago: degraded"></i>
  <i title="1 days ago: no incidents"></i>
</div>
<div class="m-uptime-scale"><span>4 days ago</span><span>today</span></div>
```

```tsx tab=react
import { MUptime } from '@meghjs/meghui-react';

export function WorkerUptime() {
  return (
    <MUptime
      label="Workers uptime, last 4 days: 1 outage"
      days={['ok', { state: 'down', title: '3 days ago: outage, 42 min' }, 'degraded', 'ok']}
    />
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MSparkline, MUptime } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-worker-health',
  imports: [MSparkline, MUptime],
  template: `
    <m-sparkline label="Events handled" [values]="events" />

    <m-uptime
      ariaLabel="Workers uptime, last 4 days: 1 outage"
      [days]="['ok', 'down', 'degraded', 'ok']"
      [titles]="['4 days ago: no incidents', '3 days ago: outage, 42 min', '2 days ago: degraded', '1 days ago: no incidents']"
      [scale]="['4 days ago', 'today']" />
  `,
})
export class WorkerHealth {
  protected readonly events = [12, 18, 15, 22, 19, 28, 26, 34];
}
```

```vue tab=vue
<script setup lang="ts">
import { MUptime, type UptimeDay } from '@meghjs/meghui-vue';

const days: UptimeDay[] = ['ok', { state: 'down', title: '3 days ago: outage, 42 min' }, 'degraded', 'ok'];
</script>

<template>
  <MUptime label="Workers uptime, last 4 days: 1 outage" :days="days" />
</template>
```

The uptime strip has one bar per day, oldest first: green, `.is-degraded` (amber), `.is-down` (red) or
`.is-none` (no data). `MUptime` in React and Vue writes the `title`s and the scale for you. React and Vue have no
sparkline component: write the SVG, or use `MChart` with a sparkline config.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-bars` > `.m-bar` (`height:%`); `.m-hbars` (`is-glass`) > `.m-hbar` (`is-muted`) > `.m-hbar-label` / `-track` > `.m-hbar-fill` (`width:%`) / `.m-hbar-value`; `.m-segments` (`m-segments-thin`) > `.m-segment.m-s-N`; `svg.m-sparkline` with `.m-chart-area` / `.m-chart-line`; `ul.m-chart-legend` > `li.m-s-N` > `.m-chart-key`; `.m-uptime` > `i` (`is-degraded`, `is-down`, `is-none`), `.m-uptime-scale` |
| React | `MBars`: `values`, `label`; `MHBars`: `items` (`label`, `value`, `pct`, `muted`); `MSegments`: `items` (`label`, `pct`, `slot`, `title`), `thin`; `MChartLegend`: `items` (`label`, `slot`); `MUptime`: `days`, `label`, `scale` |
| Angular | `<m-bars>`: `values`, `label`; `<m-hbars>`: `items` (`label`, `value`, `display`, `muted`), `glass`; `<m-segments>`: `items` (`label`, `value`, `slot`), `thin`, `legend`; `<m-sparkline>`: `values`, `label`; `<m-chart-legend>`: `items` (`label`, `slot`, `meta`), `label`; `<m-uptime>`: `days`, `titles`, `ariaLabel`, `scale`, `class` |
| Vue | `MBars`: `values`, `label`; `MHBars`: `items` (`label`, `value`, `pct`, `muted`); `MSegments`: `items` (`label`, `pct`, `slot`, `title`), `thin`; `MChartLegend`: `items` (`label`, `slot`); `MUptime`: `days`, `label`, `scale` |
