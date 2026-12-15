---
title: Date picker
icon: calendar
group: Forms
order: 25
---

# Date picker

Calendar and time pickers on top of native `date`, `datetime-local` and `time` inputs. The native input
keeps the ISO value (`2026-12-18`), so forms, `min`, `max` and `required` keep working. Load
`megh-ui-pickers.js` (React and Angular load it for you); without it the browser's own picker still works.

## Date, date and time, time

```html tab=html
<script src="megh-ui-pickers.js" defer></script>

<input type="date" id="due" name="due" data-picker data-clearable value="2026-12-18">
<input type="datetime-local" name="deploy_at" data-picker step="900">
<input type="time" name="backup_at" data-picker step="1800">
<input type="time" name="meeting" data-picker data-hour12 step="900">
```

```tsx tab=react
import { MDatePicker, MField } from '@meghjs/meghui-react';

<MField label="Due">
  <MDatePicker name="due" value={due} onChange={setDue} clearable />
</MField>
<MDatePicker kind="datetime" name="deploy_at" step={900} aria-label="Deploy at" />
<MDatePicker kind="time" name="backup_at" step={1800} aria-label="Backup at" />
<MDatePicker kind="time" name="meeting" hour12 step={900} aria-label="Meeting" />
```

```html tab=angular
<m-field label="Due" for="due">
  <m-date-picker id="due" name="due" [(ngModel)]="due" clearable />
</m-field>
<m-date-picker kind="datetime" name="deploy_at" [step]="900" ariaLabel="Deploy at" />
<m-date-picker kind="time" name="backup_at" [step]="1800" ariaLabel="Backup at" />
<m-date-picker kind="time" name="meeting" hour12 [step]="900" ariaLabel="Meeting" />
```

```vue tab=vue
<!-- main.ts: import '@meghjs/meghui/megh-ui-pickers.js'. Wrap the input in .m-dp so the
     script never moves a node Vue owns. -->
<template>
  <div class="m-dp">
    <input ref="due" type="date" name="due" data-picker data-clearable v-model="dueDate">
  </div>
</template>

<script setup lang="ts">
// The picker finds new inputs by itself; after you set the value in code, refresh it:
watch(dueDate, () => nextTick(() => meghPicker(due.value).refresh()));
</script>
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
<MDatePicker kind="range" name="from" endName="to" presets="past" max="2026-12-08"
  value={from} endValue={to} onChange={(start, end) => { setFrom(start); setTo(end ?? ''); }} aria-label="Report period" />
<MDatePicker kind="range" name="check_in" endName="check_out" presets="future" rangeUnit="night" placeholder="Check-in – check-out" required aria-label="Stay" />
```

```html tab=angular
<!-- a range's value is { start, end } -->
<m-date-picker kind="range" name="from" endName="to" presets="past" max="2026-12-08" [(ngModel)]="period" ariaLabel="Report period" />
<m-date-picker kind="range" name="check_in" endName="check_out" presets="future" rangeUnit="night" placeholder="Check-in – check-out" required ariaLabel="Stay" />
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
<MDatePicker inline defaultValue="2026-12-18" aria-label="Release date" />
<MDatePicker name="ship_on" disable="weekends" weekStart={0} min="2026-12-08" aria-label="Ship on" />
<MDatePicker name="datum" locale="de-DE" aria-label="Datum" />
```

```html tab=angular
<m-date-picker inline [(ngModel)]="release" ariaLabel="Release date" />
<m-date-picker name="ship_on" disable="weekends" [weekStart]="0" min="2026-12-08" ariaLabel="Ship on" />
<m-date-picker name="datum" locale="de-DE" ariaLabel="Datum" />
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
| Angular | `<m-date-picker>`: `kind`, `ngModel` / forms (a range is `{ start, end }`), `(valueChange)`, `inline`, `placeholder`, `clearable`, `weekStart`, `locale`, `hour12`, `disable`, `presets`, `rangeUnit`, `oneMonth`, `min`, `max`, `step`, `required`, `name`, `endName`, `id`, `ariaLabel` |
| WPF | `megh:MeghDatePicker`: `Mode` (`Date`, `DateTime`, `Time`, `Range`), `Value`, `EndValue`, `Placeholder`, `IsClearable`, `IsInline`, `Presets` (`None`, `Past`, `Future`), `Unit` (`Days`, `Nights`), `MonthCount`, `MinuteStep`, `Is12Hour`, `MinDate`, `MaxDate`, `DisableWeekends`, `DateFilter` (code), `FirstDayOfWeek` |
