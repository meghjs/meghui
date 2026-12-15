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
import { MTimeline } from '@meghjs/meghui-react';

<MTimeline as="ul" items={[
  { time: '12:04:11', content: <><strong className="m-text-strong">OrderPlaced</strong> <span className="m-muted">on web-2</span></>, className: 'is-success' },
  { time: '12:04:12', content: <><strong className="m-text-strong">ClearCatalogCache</strong> <span className="m-muted">on 2 replicas</span></> },
  { time: '12:04:14', content: <><strong className="m-text-strong">SendReceipt</strong> <span className="m-muted">failed, retrying</span></>, className: 'is-danger' },
  { time: 'pending', content: <span className="m-muted">BuildReport</span>, className: 'is-muted' },
]} />
```

```html tab=angular
<ul mTimeline>
  <li mTimelineItem time="12:04:11" tone="success"><strong class="m-text-strong">OrderPlaced</strong> <span class="m-muted">on web-2</span></li>
  <li mTimelineItem time="12:04:12"><strong class="m-text-strong">ClearCatalogCache</strong> <span class="m-muted">on 2 replicas</span></li>
  <li mTimelineItem time="12:04:14" tone="danger"><strong class="m-text-strong">SendReceipt</strong> <span class="m-muted">failed, retrying</span></li>
  <li mTimelineItem time="pending" tone="muted"><span class="m-muted">BuildReport</span></li>
</ul>
```

```xml tab=wpf
<megh:Timeline>
  <megh:TimelineItem Header="12:04:11" Tone="Success">OrderPlaced on web-2</megh:TimelineItem>
  <megh:TimelineItem Header="12:04:12">ClearCatalogCache on 2 replicas</megh:TimelineItem>
  <megh:TimelineItem Header="12:04:14" Tone="Danger">SendReceipt failed, retrying</megh:TimelineItem>
  <megh:TimelineItem Header="pending" Tone="Muted">BuildReport</megh:TimelineItem>
</megh:Timeline>
```

Use an `ol` when the order matters (an audit log), a `ul` for a feed. React's `MTimeline` renders an `ol`
unless you pass `as="ul"`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `ul.m-timeline` or `ol.m-timeline`; `li.is-success` / `.is-danger` / `.is-muted`; `.m-timeline-time` |
| React | `MTimeline`: `items` (`time`, `content`, `className`), `as` (`ol` / `ul`) |
| Angular | `ul[mTimeline]` / `ol[mTimeline]`; `li[mTimelineItem]`: `time`, `tone` |
| WPF | `Timeline`; `TimelineItem`: `Header` (the time), `Tone` (`Default` / `Success` / `Danger` / `Muted`), content |
