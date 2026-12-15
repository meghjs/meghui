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
import { MCalendar, type CalendarEvent } from '@meghjs/meghui-react';

const events: CalendarEvent[] = [
  { id: 1, title: 'Payroll run', start: '2026-12-15', allDay: true, slot: 'success' },
  { id: 2, title: 'Release 0.4', start: '2026-12-18T16:00', end: '2026-12-18T17:30', location: 'Room 2' },
  { id: 3, title: 'On-call: Mira', start: '2026-12-21', end: '2026-12-27', slot: 3 },
];

export function ReleaseCalendar() {
  return <MCalendar config={{ view: 'month', date: '2026-12-01' }} events={events} />;
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-release-calendar',
  imports: [MCalendar],
  template: `<m-calendar [config]="config" [events]="events()" />`,
})
export class ReleaseCalendar {
  protected readonly config: CalendarConfig = { view: 'month', date: '2026-12-01' };
  protected readonly events = signal<CalendarEvent[]>([
    { id: 1, title: 'Payroll run', start: '2026-12-15', allDay: true, slot: 'success' },
    { id: 2, title: 'Release 0.4', start: '2026-12-18T16:00', end: '2026-12-18T17:30', location: 'Room 2' },
    { id: 3, title: 'On-call: Mira', start: '2026-12-21', end: '2026-12-27', slot: 3 },
  ]);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-vue';

const config: CalendarConfig = { view: 'month', date: '2026-12-01' };
const events = ref<CalendarEvent[]>([
  { id: 1, title: 'Payroll run', start: '2026-12-15', allDay: true, slot: 'success' },
  { id: 2, title: 'Release 0.4', start: '2026-12-18T16:00', end: '2026-12-18T17:30', location: 'Room 2' },
  { id: 3, title: 'On-call: Mira', start: '2026-12-21', end: '2026-12-27', slot: 3 },
]);
</script>

<template>
  <MCalendar :config="config" :events="events" />
</template>
```

Changing `events` only swaps the data. A new `config` object rebuilds the calendar in Angular, and
so does a changed `config` in React and Vue.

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
import { MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-react';

const config: CalendarConfig = {
  view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, height: 600,
  calendars: [{ id: 'team', name: 'Team', slot: 1 }, { id: 'oncall', name: 'On-call', slot: 3 }],
};

export function TeamCalendar({ events }: { events: CalendarEvent[] }) {
  return <MCalendar config={config} events={events} />;
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-team-calendar',
  imports: [MCalendar],
  template: `<m-calendar [config]="config" [events]="events()" />`,
})
export class TeamCalendar {
  readonly events = input.required<CalendarEvent[]>();
  protected readonly config: CalendarConfig = {
    view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, height: 600,
    calendars: [{ id: 'team', name: 'Team', slot: 1 }, { id: 'oncall', name: 'On-call', slot: 3 }],
  };
}
```

```vue tab=vue
<script setup lang="ts">
import { MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-vue';

defineProps<{ events: CalendarEvent[] }>();

const config: CalendarConfig = {
  view: 'week', views: ['week', 'day', 'agenda'], weekStart: 1, dayStart: 8, height: 600,
  calendars: [{ id: 'team', name: 'Team', slot: 1 }, { id: 'oncall', name: 'On-call', slot: 3 }],
};
</script>

<template>
  <MCalendar :config="config" :events="events" />
</template>
```

## Clicks, actions and navigation

A click on an event opens its popover; `actions` adds buttons to it. A click on empty time
reports the slot, so you can open a "new event" form. Every render reports the view and the
visible range, which is when to fetch events. The instance has `setView`, `goto`, `next`,
`prev`, `today`, `setEvents`, `addEvent`, `removeEvent`, `filter` and `destroy`: the `ref` in
React, `instance()` in Angular (from `viewChild` or a `#cal` template variable), and `instance()`
on a template ref in Vue (or the `@ready` argument).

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
import { useRef, useState } from 'react';
import { MCalendar, MButton, type CalendarConfig, type CalendarEvent, type CalendarInstance } from '@meghjs/meghui-react';

const config: CalendarConfig = {
  view: 'week',
  actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete' }],
};

export function ShiftCalendar({ initial, onNew, onOpen, onRange }: {
  initial: CalendarEvent[];
  onNew: (start: Date, end: Date, allDay: boolean) => void;
  onOpen: (event: CalendarEvent) => void;
  onRange: (from: string, to: string) => void;
}) {
  // ref: the calendar instance (setView, goto, next, prev, today, addEvent, filter …)
  const cal = useRef<CalendarInstance>(null);
  const [events, setEvents] = useState<CalendarEvent[]>(initial);

  return (
    <>
      <MButton onClick={() => cal.current?.today()}>Today</MButton>
      <MCalendar
        ref={cal}
        config={config}
        events={events}
        onSlotClick={({ start, end, allDay }) => onNew(start, end, allDay)}
        onAction={({ action, event }) => {
          if (action === 'delete') setEvents((list) => list.filter((e) => e.id !== event.id));
        }}
        onEventClick={({ event }, e) => { e.preventDefault(); onOpen(event); }}
        onChange={({ from, to }) => onRange(from, to)}
      />
    </>
  );
}
```

```ts tab=angular
import { Component, input, output, signal, viewChild } from '@angular/core';
import { MButton, MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-shift-calendar',
  imports: [MCalendar, MButton],
  template: `
    <button mButton (click)="cal().instance()?.today()">Today</button>
    <m-calendar [config]="config" [events]="events()"
      (slotClick)="newEvent.emit($event)"
      (action)="onAction($event.action, $event.event)"
      (eventClick)="$event.preventDefault(); open.emit($event.event)"
      (viewChange)="rangeChange.emit({ from: $event.from, to: $event.to })" />
  `,
})
export class ShiftCalendar {
  readonly events = input.required<CalendarEvent[]>();
  readonly newEvent = output<{ start: Date; end: Date; allDay: boolean }>();
  readonly open = output<CalendarEvent>();
  readonly remove = output<CalendarEvent>();
  readonly rangeChange = output<{ from: string; to: string }>();
  // instance() is the calendar API, null until the script loads
  protected readonly cal = viewChild.required(MCalendar);
  protected readonly config: CalendarConfig = {
    view: 'week',
    actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete' }],
  };

  onAction(action: string, event: CalendarEvent) {
    if (action === 'delete') this.remove.emit(event);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MCalendar, type CalendarConfig, type CalendarEvent } from '@meghjs/meghui-vue';

const events = defineModel<CalendarEvent[]>({ required: true });
const emit = defineEmits<{ new: [start: Date, end: Date]; open: [event: CalendarEvent]; range: [from: string, to: string] }>();

// template ref: instance() returns the calendar API (null until the script loads)
const cal = ref<InstanceType<typeof MCalendar> | null>(null);
const config: CalendarConfig = {
  view: 'week',
  actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete' }],
};

function onDelete(id: CalendarEvent['id']) { events.value = events.value.filter((e) => e.id !== id); }
</script>

<template>
  <MButton @click="cal?.instance()?.today()">Today</MButton>
  <MCalendar ref="cal" :config="config" :events="events"
    @slot-click="({ start, end }) => emit('new', start, end)"
    @action="({ action, event }) => { if (action === 'delete') onDelete(event.id); }"
    @event-click="({ event }, e) => { e.preventDefault(); emit('open', event); }"
    @change="({ from, to }) => emit('range', from, to)" />
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `[data-calendar]` with a JSON `<script>`, or `meghCalendar(el, config)`. Config: `view`, `views`, `date`, `events`, `calendars`, `weekStart`, `locale`, `hour12`, `dayStart`, `height`, `maxPerDay`, `agendaDays`, `slotMinutes`, `actions`. Event: `id`, `title`, `start`, `end`, `allDay`, `slot`, `calendar`, `location`, `people`, `notes`. Events `megh:calendar-event`, `-slot`, `-action`, `-change`. API `setView()`, `goto()`, `next()`, `prev()`, `today()`, `setEvents()`, `addEvent()`, `removeEvent()`, `filter()`, `destroy()` |
| React | `MCalendar`: `config`, `events`, `onEventClick`, `onSlotClick` (`start` / `end` are `Date`s), `onAction`, `onChange` (`{ view, date, from, to }`), plus every `<div>` prop; ref is the calendar instance. New `events` go in with `setEvents`, other `config` changes rebuild |
| Angular | `m-calendar`: `config`, `events`; outputs `eventClick`, `slotClick`, `action`, `viewChange`; `instance()` signal |
| Vue | `MCalendar`: `config`, `events`; `@event-click`, `@slot-click`, `@action`, `@change` (each gets the detail, then the `CustomEvent`), `@ready` (the calendar instance); template ref `instance()` |
