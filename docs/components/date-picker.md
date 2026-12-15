---
title: Date picker
icon: calendar
group: Forms
order: 25
---

# Date picker

Calendar and time pickers on top of native `date`, `datetime-local` and `time` inputs. The native input
keeps the ISO value (`2026-12-18`), so forms, `min`, `max` and `required` keep working. Load
`megh-ui-pickers.js` (React, Angular and Vue load it for you); without it the browser's own picker still works.

## Date, date and time, time

```html tab=html
<script src="megh-ui-pickers.js" defer></script>

<input type="date" id="due" name="due" data-picker data-clearable value="2026-12-18">
<input type="datetime-local" name="deploy_at" data-picker step="900">
<input type="time" name="backup_at" data-picker step="1800">
<input type="time" name="meeting" data-picker data-hour12 step="900">
```

```tsx tab=react
import { useState } from 'react';
import { MDatePicker, MField } from '@meghjs/meghui-react';

export function ScheduleFields() {
  const [due, setDue] = useState<string>('2026-12-18');
  const [deployAt, setDeployAt] = useState<string>('');
  const [backupAt, setBackupAt] = useState<string>('02:00');

  return (
    <>
      <MField label="Due">
        <MDatePicker name="due" value={due} onChange={setDue} clearable />
      </MField>
      <MField label="Deploy at">
        <MDatePicker kind="datetime" name="deploy_at" step={900} value={deployAt} onChange={setDeployAt} />
      </MField>
      <MDatePicker kind="time" name="backup_at" step={1800} value={backupAt} onChange={setBackupAt} aria-label="Backup at" />
      <MDatePicker kind="time" name="meeting" hour12 step={900} aria-label="Meeting" />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MDatePicker, MField } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-schedule-fields',
  imports: [FormsModule, MDatePicker, MField],
  template: `
    <m-field label="Due" for="due">
      <m-date-picker id="due" name="due" [(ngModel)]="due" clearable />
    </m-field>
    <m-field label="Deploy at" for="deploy-at">
      <m-date-picker kind="datetime" id="deploy-at" name="deploy_at" [step]="900" [(ngModel)]="deployAt" />
    </m-field>
    <m-date-picker kind="time" name="backup_at" [step]="1800" ariaLabel="Backup at" [(ngModel)]="backupAt" />
    <m-date-picker kind="time" name="meeting" hour12 [step]="900" ariaLabel="Meeting" />
  `,
})
export class ScheduleFields {
  protected readonly due = signal<string>('2026-12-18');
  protected readonly deployAt = signal<string>('');
  protected readonly backupAt = signal<string>('02:00');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MDatePicker, MField } from '@meghjs/meghui-vue';

const due = ref<string>('2026-12-18');
const deployAt = ref<string>('');
const backupAt = ref<string>('02:00');
</script>

<template>
  <MField label="Due">
    <MDatePicker v-model="due" name="due" clearable />
  </MField>
  <MField label="Deploy at">
    <MDatePicker v-model="deployAt" kind="datetime" name="deploy_at" :step="900" />
  </MField>
  <MDatePicker v-model="backupAt" kind="time" name="backup_at" :step="1800" aria-label="Backup at" />
  <MDatePicker kind="time" name="meeting" hour12 :step="900" aria-label="Meeting" />
</template>
```

```xml tab=wpf
<megh:MeghDatePicker Value="{Binding Due}" IsClearable="True"/>
<megh:MeghDatePicker Mode="DateTime" MinuteStep="15" Value="{Binding DeployAt}"/>
<megh:MeghDatePicker Mode="Time" MinuteStep="30" Value="{Binding BackupAt}"/>
<megh:MeghDatePicker Mode="Time" Is12Hour="True" MinuteStep="15" Value="{Binding Meeting}"/>
```

`step` is in seconds (900 = every 15 minutes). In WPF it's `MinuteStep`, in minutes.

## Range with presets

```html tab=html
<input type="date" id="from" name="from" data-picker="range" data-range-end="to" data-presets="past" max="2026-12-08">
<input type="date" id="to" name="to">

<input type="date" id="check-in" name="check_in" data-picker="range" data-range-end="check-out"
       data-presets="future" data-range-unit="night" data-placeholder="Check-in – check-out" required>
<input type="date" id="check-out" name="check_out">
```

```tsx tab=react
import { useState } from 'react';
import { MDatePicker } from '@meghjs/meghui-react';

export function ReportPeriod() {
  const [from, setFrom] = useState<string>('2026-11-01');
  const [to, setTo] = useState<string>('2026-11-30');

  return (
    <>
      <MDatePicker kind="range" name="from" endName="to" presets="past" max="2026-12-08"
        value={from} endValue={to} onChange={(start, end) => { setFrom(start); setTo(end ?? ''); }} aria-label="Report period" />
      <MDatePicker kind="range" name="check_in" endName="check_out" presets="future" rangeUnit="night"
        placeholder="Check-in – check-out" required aria-label="Stay" />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MDatePicker } from '@meghjs/meghui-angular';

interface DateRange { start: string; end: string }

@Component({
  selector: 'app-report-period',
  imports: [FormsModule, MDatePicker],
  template: `
    <m-date-picker kind="range" name="from" endName="to" presets="past" max="2026-12-08" [(ngModel)]="period" ariaLabel="Report period" />
    <m-date-picker kind="range" name="check_in" endName="check_out" presets="future" rangeUnit="night"
      placeholder="Check-in – check-out" required ariaLabel="Stay" />
  `,
})
export class ReportPeriod {
  // a range's value is { start, end }
  protected readonly period = signal<DateRange>({ start: '2026-11-01', end: '2026-11-30' });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MDatePicker } from '@meghjs/meghui-vue';

const from = ref<string>('2026-11-01');
const to = ref<string>('2026-11-30');
</script>

<template>
  <MDatePicker v-model="from" v-model:endValue="to" kind="range" name="from" end-name="to" presets="past" max="2026-12-08"
    aria-label="Report period" />
  <MDatePicker kind="range" name="check_in" end-name="check_out" presets="future" range-unit="night"
    placeholder="Check-in – check-out" required aria-label="Stay" />
</template>
```

```xml tab=wpf
<megh:MeghDatePicker Mode="Range" Presets="Past" Value="{Binding From}" EndValue="{Binding To}"/>
<megh:MeghDatePicker Mode="Range" Presets="Future" Unit="Nights" Placeholder="Check-in – check-out"
                     Value="{Binding CheckIn}" EndValue="{Binding CheckOut}"/>
```

`past` adds shortcuts such as Last 7 days and This month; `future` adds Tonight, This weekend and Next
week. A range shows two months (one on phones, or with `data-one-month` / `oneMonth`).

## Inline and limits

```html tab=html
<input type="date" data-picker data-inline value="2026-12-18" aria-label="Release date">
<input type="date" name="ship_on" data-picker data-disable="weekends" data-week-start="0" min="2026-12-08">
<input type="date" name="datum" data-picker data-locale="de-DE">
```

```tsx tab=react
import { useState } from 'react';
import { MDatePicker } from '@meghjs/meghui-react';

export function ReleaseDates() {
  const [release, setRelease] = useState<string>('2026-12-18');
  const [shipOn, setShipOn] = useState<string>('');

  return (
    <>
      <MDatePicker inline value={release} onChange={setRelease} aria-label="Release date" />
      <MDatePicker name="ship_on" disable="weekends" weekStart={0} min="2026-12-08" value={shipOn} onChange={setShipOn} aria-label="Ship on" />
      <MDatePicker name="datum" locale="de-DE" aria-label="Datum" />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MDatePicker } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-release-dates',
  imports: [FormsModule, MDatePicker],
  template: `
    <m-date-picker inline [(ngModel)]="release" ariaLabel="Release date" />
    <m-date-picker name="ship_on" disable="weekends" [weekStart]="0" min="2026-12-08" [(ngModel)]="shipOn" ariaLabel="Ship on" />
    <m-date-picker name="datum" locale="de-DE" ariaLabel="Datum" />
  `,
})
export class ReleaseDates {
  protected readonly release = signal<string>('2026-12-18');
  protected readonly shipOn = signal<string>('');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MDatePicker } from '@meghjs/meghui-vue';

const release = ref<string>('2026-12-18');
const shipOn = ref<string>('');
</script>

<template>
  <MDatePicker v-model="release" inline aria-label="Release date" />
  <MDatePicker v-model="shipOn" name="ship_on" disable="weekends" :week-start="0" min="2026-12-08" aria-label="Ship on" />
  <MDatePicker name="datum" locale="de-DE" aria-label="Datum" />
</template>
```

```xml tab=wpf
<megh:MeghDatePicker IsInline="True" Value="{Binding Release}"/>
<megh:MeghDatePicker DisableWeekends="True" FirstDayOfWeek="Sunday" MinDate="2026-12-08" Value="{Binding ShipOn}"/>
```

Keyboard: arrows move a day or a week, PageUp / PageDown a month (with Shift a year), Home / End the
week, Enter picks, Esc closes. The month title switches to a month grid, then a year grid.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `input[type=date\|datetime-local\|time][data-picker]`, `data-picker="range"` + `data-range-end="id"`, `data-inline`, `data-placeholder`, `data-clearable`, `data-week-start`, `data-locale`, `data-hour12`, `data-disable="weekends"`, `data-presets="past\|future"`, `data-range-unit="night"`, `data-one-month`; `min`, `max`, `step`, `required`; `meghPicker(input)` → `open()`, `close()`, `refresh()` |
| React | `MDatePicker`: `kind` (`date`, `datetime`, `time`, `range`), `value`, `endValue`, `defaultValue`, `onChange(value, endValue)`, `inline`, `placeholder`, `clearable`, `weekStart`, `locale`, `hour12`, `disable`, `presets`, `rangeUnit`, `oneMonth`, `min`, `max`, `step`, `required`, `name`, `endName`, `id`, `disabled`, `aria-label` |
| Angular | `<m-date-picker>`: `kind`, `ngModel` / forms (a range is `{ start, end }`), `(valueChange)`, `inline`, `placeholder`, `clearable`, `weekStart`, `locale`, `hour12`, `disable`, `presets`, `rangeUnit`, `oneMonth`, `min`, `max`, `step`, `required`, `name`, `endName`, `id`, `ariaLabel`, `disabled` (also from the form); changing an option rebuilds the picker and keeps the value |
| Vue | `MDatePicker`: `v-model` (ISO string), `v-model:endValue` (range end), `default-value`, `kind`, `inline`, `placeholder`, `clearable`, `week-start`, `locale`, `hour12`, `disable`, `presets`, `range-unit`, `one-month`, `min`, `max`, `step`, `required`, `name`, `end-name`, `id`, `disabled`, `aria-label`; `@change(value, endValue)` |
| WPF | `megh:MeghDatePicker`: `Mode` (`Date`, `DateTime`, `Time`, `Range`), `Value`, `EndValue`, `Placeholder`, `IsClearable`, `IsInline`, `Presets` (`None`, `Past`, `Future`), `Unit` (`Days`, `Nights`), `MonthCount`, `MinuteStep`, `Is12Hour`, `MinDate`, `MaxDate`, `DisableWeekends`, `DateFilter` (code), `FirstDayOfWeek` |
