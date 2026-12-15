---
title: Timeline
icon: clock
group: Data display
order: 3
---

# Timeline

A timeline lists events in order, each with a time and a dot on a vertical line: what happened to an order,
a job or a deploy. Colour a dot to mark a success, a failure or a step that hasn't happened yet.

## Events

:::preview
<div class="m-card m-card-body" style="max-width:420px">
  <ul class="m-timeline">
    <li class="is-success"><span class="m-timeline-time">12:04:11</span><strong class="m-text-strong">OrderPlaced</strong> <span class="m-muted">on web-2</span></li>
    <li><span class="m-timeline-time">12:04:11</span><strong class="m-text-strong">ReserveStock</strong> <span class="m-muted">ran once</span></li>
    <li><span class="m-timeline-time">12:04:12</span><strong class="m-text-strong">ClearCatalogCache</strong> <span class="m-muted">on 2 replicas</span></li>
    <li class="is-danger"><span class="m-timeline-time">12:04:14</span><strong class="m-text-strong">SendReceipt</strong> <span class="m-muted">failed, retrying</span></li>
    <li class="is-muted"><span class="m-timeline-time">pending</span><span class="m-muted">BuildReport</span></li>
  </ul>
</div>
:::

```html tab=html
<ul class="m-timeline">
  <li class="is-success"><span class="m-timeline-time">12:04:11</span><strong class="m-text-strong">OrderPlaced</strong> <span class="m-muted">on web-2</span></li>
  <li><span class="m-timeline-time">12:04:12</span><strong class="m-text-strong">ClearCatalogCache</strong> <span class="m-muted">on 2 replicas</span></li>
  <li class="is-danger"><span class="m-timeline-time">12:04:14</span><strong class="m-text-strong">SendReceipt</strong> <span class="m-muted">failed, retrying</span></li>
  <li class="is-muted"><span class="m-timeline-time">pending</span><span class="m-muted">BuildReport</span></li>
</ul>
```

```tsx tab=react
import { MTimeline, type TimelineEntry } from '@meghjs/meghui-react';

interface OrderEvent { time: string; name: string; note: string; tone?: 'success' | 'danger' | 'muted' }

export function OrderTimeline({ events }: { events: OrderEvent[] }) {
  const items: TimelineEntry[] = events.map((e) => ({
    time: e.time,
    content: <><strong className="m-text-strong">{e.name}</strong> <span className="m-muted">{e.note}</span></>,
    className: e.tone && `is-${e.tone}`,
  }));
  return <MTimeline as="ul" items={items} />;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MTimeline, MTimelineItem } from '@meghjs/meghui-angular';

interface OrderEvent { time: string; name: string; note: string; tone?: 'success' | 'danger' | 'muted' }

@Component({
  selector: 'app-order-timeline',
  imports: [MTimeline, MTimelineItem],
  template: `
    <ul mTimeline>
      @for (e of events(); track $index) {
        <li mTimelineItem [time]="e.time" [tone]="e.tone">
          <strong class="m-text-strong">{{ e.name }}</strong> <span class="m-muted">{{ e.note }}</span>
        </li>
      }
    </ul>
  `,
})
export class OrderTimeline {
  readonly events = input<OrderEvent[]>([]);
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MTimeline, type TimelineEntry } from '@meghjs/meghui-vue';

interface OrderEvent { time: string; name: string; note: string; tone?: 'success' | 'danger' | 'muted' }

const props = defineProps<{ events: OrderEvent[] }>();
const items = computed<TimelineEntry[]>(() => props.events.map((e) => ({
  time: e.time,
  content: e.name,
  className: e.tone && `is-${e.tone}`,
})));
</script>

<template>
  <MTimeline as="ul" :items="items">
    <template #item="{ index }">
      <strong class="m-text-strong">{{ events[index].name }}</strong> <span class="m-muted">{{ events[index].note }}</span>
    </template>
  </MTimeline>
</template>
```

```xml tab=wpf
<megh:Timeline>
  <megh:TimelineItem Header="12:04:11" Tone="Success">OrderPlaced on web-2</megh:TimelineItem>
  <megh:TimelineItem Header="12:04:12">ClearCatalogCache on 2 replicas</megh:TimelineItem>
  <megh:TimelineItem Header="12:04:14" Tone="Danger">SendReceipt failed, retrying</megh:TimelineItem>
  <megh:TimelineItem Header="pending" Tone="Muted">BuildReport</megh:TimelineItem>
</megh:Timeline>
```

Use an `ol` when the order matters (an audit log), a `ul` for a feed. `MTimeline` (React and Vue) renders an `ol`
unless you pass `as="ul"`. In Vue, the `#item` slot (`{ item, index }`) renders an entry's content; the time
stays.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `ul.m-timeline` or `ol.m-timeline`; `li.is-success` / `.is-danger` / `.is-muted`; `.m-timeline-time` |
| React | `MTimeline`: `items` (`time`, `content`, `className`), `as` (`ol` / `ul`) |
| Angular | `ul[mTimeline]` / `ol[mTimeline]`; `li[mTimelineItem]`: `time`, `tone` |
| Vue | `MTimeline`: `items` (`time`, `content`, `className`), `as` (`ol` / `ul`); slot `#item` (`{ item, index }`) |
| WPF | `Timeline`; `TimelineItem`: `Header` (the time), `Tone` (`Default` / `Success` / `Danger` / `Muted`), content |
