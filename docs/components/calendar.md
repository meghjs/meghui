---
title: Calendar
icon: calendar
group: Widgets
order: 3
---

# Calendar

The event calendar shows meetings, shifts or releases in month, week, day and agenda views,
with a popover per event and click-to-create on empty time. It needs `megh-ui-calendar.js`. For
picking a single date in a form, use the date picker instead.

## Events in a month or week

An event has a `title` and a `start`: `'2026-12-18T09:30'` for timed, `'2026-12-18'` for all
day. `end` is optional (1 hour, or 1 day), and a date-only `end` is inclusive. In plain HTML,
put the config as JSON inside a `data-calendar` element, or call `meghCalendar(el, config)`.

```html tab=html
<script src="megh-ui-calendar.js" defer></script>

<div data-calendar>
  <script type="application/json">{
    "view": "month", "date": "2026-12-01",
    "events": [
      { "id": 1, "title": "Payroll run", "start": "2026-12-15", "allDay": true, "slot": "success" },
      { "id": 2, "title": "Release 0.4", "start": "2026-12-18T16:00", "end": "2026-12-18T17:30", "location": "Room 2" },
      { "id": 3, "title": "On-call: Mira", "start": "2026-12-21", "end": "2026-12-27", "slot": 3 }
    ]
  }</script>
</div>

<!-- or from script -->
<div id="team-cal"></div>
<script>
  const cal = meghCalendar(document.getElementById('team-cal'), { view: 'week', events });
</script>
```

```tsx tab=react
import { MCalendar } from '@meghjs/meghui-react';

<MCalendar
  config={{ view: 'month', date: '2026-12-01' }}
  events={[
    { id: 1, title: 'Payroll run', start: '2026-12-15', allDay: true, slot: 'success' },
    { id: 2, title: 'Release 0.4', start: '2026-12-18T16:00', end: '2026-12-18T17:30', location: 'Room 2' },
  ]}
/>
```

```html tab=angular
<m-calendar [config]="{ view: 'month', date: '2026-12-01' }" [events]="events" />
```

```vue tab=vue
<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps<{ events: object[] }>();
const el = ref<HTMLElement>();
let cal: { setEvents(e: object[]): void; destroy(): void } | undefined;

onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-calendar.js');
  cal = (window as any).meghCalendar(el.value, { view: 'month', events: props.events });
});
watch(() => props.events, (e) => cal?.setEvents(e), { deep: true });
onBeforeUnmount(() => cal?.destroy());
</script>

<template>
  <div ref="el"></div>
</template>
```

Changing `events` only swaps the data. In Angular a new `config` object rebuilds the calendar.

## Calendars, colours and views

`calendars: [{ id, name, slot }]` names each calendar and gives its colour; an event joins one
with `calendar: 'id'`, or sets its own `slot` (1–8, or `success` / `warning` / `danger`).
`views` limits the switcher; `weekStart`, `locale`, `hour12`, `dayStart`, `height`,
`maxPerDay`, `agendaDays` and `slotMinutes` tune the rest.

```html tab=html
<script>
  meghCalendar(document.getElementById('team-cal'), {
    view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, height: 600,
    calendars: [{ id: 'team', name: 'Team', slot: 1 }, { id: 'oncall', name: 'On-call', slot: 3 }],
    events: [
      { id: 7, title: 'Standup', start: '2026-12-16T09:30', end: '2026-12-16T09:45', calendar: 'team', people: ['Jon Sato', 'Lena Park'] },
      { id: 8, title: 'Pager: Omar', start: '2026-12-16', allDay: true, calendar: 'oncall' },
    ],
  });
</script>
```

```tsx tab=react
<MCalendar
  config={{
    view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, height: 600,
    calendars: [{ id: 'team', name: 'Team', slot: 1 }, { id: 'oncall', name: 'On-call', slot: 3 }],
  }}
  events={events}
/>
```

```html tab=angular
<m-calendar
  [config]="{ view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, height: 600, calendars }"
  [events]="events" />
```

```vue tab=vue
<script setup lang="ts">
onMounted(async () => {
  await import('@meghjs/meghui/megh-ui-calendar.js');
  cal = (window as any).meghCalendar(el.value, {
    view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, calendars, events: props.events,
  });
});
onBeforeUnmount(() => cal?.destroy());
</script>
```

## Clicks, actions and navigation

A click on an event opens its popover; `actions` adds buttons to it. A click on empty time
reports the slot, so you can open a "new event" form. Every render reports the view and the
visible range, which is when to fetch events. The instance has `setView`, `goto`, `next`,
`prev`, `today`, `setEvents`, `addEvent`, `removeEvent`, `filter` and `destroy`.

```html tab=html
<script>
  const el = document.getElementById('team-cal');
  const cal = meghCalendar(el, { view: 'week', events, actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete' }] });
  el.addEventListener('megh:calendar-slot', (e) => openNewEvent(e.detail.start, e.detail.end, e.detail.allDay));
  el.addEventListener('megh:calendar-action', (e) => e.detail.action === 'delete' && cal.removeEvent(e.detail.event.id));
  el.addEventListener('megh:calendar-change', async (e) => cal.setEvents(await loadEvents(e.detail.from, e.detail.to)));
  el.addEventListener('megh:calendar-event', (e) => { e.preventDefault(); openDrawer(e.detail.event); }); // skip the popover
  cal.filter((ev) => ev.calendar !== 'oncall');
</script>
```

```tsx tab=react
import { useRef } from 'react';
import { MCalendar, MButton, type CalendarInstance } from '@meghjs/meghui-react';

const cal = useRef<CalendarInstance>(null);

<MCalendar
  ref={cal}
  config={{ view: 'week', actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete' }] }}
  events={events}
  onSlotClick={(slot) => openNewEvent(slot)}
  onAction={({ action, event }) => action === 'delete' && removeEvent(event.id)}
  onEventClick={({ event }, e) => { e.preventDefault(); openDrawer(event); }}
/>
<MButton onClick={() => cal.current?.today()}>Today</MButton>
```

```html tab=angular
<m-calendar #cal
  [config]="{ view: 'week', actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete' }] }"
  [events]="events()"
  (slotClick)="openNewEvent($event)"
  (action)="onAction($event)"
  (eventClick)="$event.preventDefault(); openDrawer($event.event)"
  (viewChange)="load($event.from, $event.to)" />
<button mButton (click)="cal.instance()?.today()">Today</button>
```

```vue tab=vue
<template>
  <div ref="el"
       @megh:calendar-slot="openNewEvent($event.detail)"
       @megh:calendar-action="onAction($event.detail)"
       @megh:calendar-change="load($event.detail.from, $event.detail.to)"></div>
  <button class="m-btn" @click="cal?.today()">Today</button>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `[data-calendar]` with a JSON `<script>`, or `meghCalendar(el, config)`. Config: `view`, `views`, `date`, `events`, `calendars`, `weekStart`, `locale`, `hour12`, `dayStart`, `height`, `maxPerDay`, `agendaDays`, `slotMinutes`, `actions`. Event: `id`, `title`, `start`, `end`, `allDay`, `slot`, `calendar`, `location`, `people`, `notes`. Events `megh:calendar-event`, `-slot`, `-action`, `-change`. API `setView()`, `goto()`, `next()`, `prev()`, `today()`, `setEvents()`, `addEvent()`, `removeEvent()`, `filter()`, `destroy()` |
| React | `MCalendar`: `config`, `events`, `onEventClick`, `onSlotClick`, `onAction`, `onChange`, plus every `<div>` prop; ref is the calendar instance |
| Angular | `m-calendar`: `config`, `events`; outputs `eventClick`, `slotClick`, `action`, `viewChange`; `instance()` signal |
