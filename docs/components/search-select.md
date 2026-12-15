---
title: Search select
icon: filter
group: Forms
order: 20
---

# Search select

A select with a search box, groups, hints and a clear button. Use it when a plain select has too
many options to scroll, or when people pick several values. The real `<select>` stays in the form, so
it posts and `required` works.

## Single

:::preview
<div class="m-field">
  <label class="m-label" for="ss-region">Region <span class="m-req">*</span></label>
  <select class="m-select" id="ss-region" name="region" data-select data-clearable required>
    <option value="">Pick a region</option>
    <optgroup label="Asia Pacific">
      <option value="ap-southeast-1" data-hint="Singapore">ap-southeast-1</option>
      <option value="ap-southeast-5" data-hint="Kuala Lumpur" data-keywords="malaysia">ap-southeast-5</option>
      <option value="ap-northeast-1" data-hint="Tokyo">ap-northeast-1</option>
    </optgroup>
    <optgroup label="Europe">
      <option value="eu-west-1" data-hint="Ireland">eu-west-1</option>
      <option value="eu-central-1" data-hint="Frankfurt" data-keywords="germany">eu-central-1</option>
      <option value="eu-north-1" data-hint="Stockholm" disabled>eu-north-1</option>
    </optgroup>
    <optgroup label="Americas">
      <option value="us-east-1" data-hint="N. Virginia">us-east-1</option>
      <option value="us-west-2" data-hint="Oregon">us-west-2</option>
    </optgroup>
  </select>
  <p class="m-help">Type a code, a city or a country.</p>
</div>
:::

```html tab=html
<label class="m-label" for="region">Region</label>
<select class="m-select" id="region" name="region" data-select data-clearable required>
  <option value="">Pick a region</option>
  <optgroup label="Asia Pacific">
    <option value="ap-southeast-1" data-hint="Singapore">ap-southeast-1</option>
    <option value="ap-southeast-5" data-hint="Kuala Lumpur" data-keywords="malaysia">ap-southeast-5</option>
  </optgroup>
  <optgroup label="Europe">
    <option value="eu-west-1" data-hint="Ireland">eu-west-1</option>
    <option value="eu-north-1" data-hint="Stockholm" disabled>eu-north-1</option>
  </optgroup>
</select>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MSearchSelect, type SearchSelectOption } from '@meghjs/meghui-react';

const regions: SearchSelectOption[] = [
  { value: 'ap-southeast-1', label: 'ap-southeast-1', hint: 'Singapore', group: 'Asia Pacific' },
  { value: 'ap-southeast-5', label: 'ap-southeast-5', hint: 'Kuala Lumpur', keywords: 'malaysia', group: 'Asia Pacific' },
  { value: 'eu-west-1', label: 'eu-west-1', hint: 'Ireland', group: 'Europe' },
  { value: 'eu-north-1', label: 'eu-north-1', hint: 'Stockholm', group: 'Europe', disabled: true },
];

export function RegionField() {
  const [region, setRegion] = useState<string>('');

  return (
    <MField label="Region" required>
      <MSearchSelect name="region" options={regions} value={region} onChange={setRegion} clearable placeholder="Pick a region" />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MSearchSelect, type SelectOption } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-region-field',
  imports: [FormsModule, MField, MSearchSelect],
  template: `
    <m-field label="Region" for="region" required>
      <m-search-select id="region" name="region" [options]="regions" [(ngModel)]="region" clearable required placeholder="Pick a region" />
    </m-field>
  `,
})
export class RegionField {
  protected readonly region = signal<string | null>(null);
  protected readonly regions: SelectOption[] = [
    { value: 'ap-southeast-1', label: 'ap-southeast-1', hint: 'Singapore', group: 'Asia Pacific' },
    { value: 'ap-southeast-5', label: 'ap-southeast-5', hint: 'Kuala Lumpur', keywords: 'malaysia', group: 'Asia Pacific' },
    { value: 'eu-west-1', label: 'eu-west-1', hint: 'Ireland', group: 'Europe' },
    { value: 'eu-north-1', label: 'eu-north-1', hint: 'Stockholm', group: 'Europe', disabled: true },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MSearchSelect, type SearchSelectOption } from '@meghjs/meghui-vue';

const region = ref<string>('');
const regions: SearchSelectOption[] = [
  { value: 'ap-southeast-1', label: 'ap-southeast-1', hint: 'Singapore', group: 'Asia Pacific' },
  { value: 'ap-southeast-5', label: 'ap-southeast-5', hint: 'Kuala Lumpur', keywords: 'malaysia', group: 'Asia Pacific' },
  { value: 'eu-west-1', label: 'eu-west-1', hint: 'Ireland', group: 'Europe' },
  { value: 'eu-north-1', label: 'eu-north-1', hint: 'Stockholm', group: 'Europe', disabled: true },
];
</script>

<template>
  <MField label="Region" required>
    <MSearchSelect v-model="region" name="region" :options="regions" clearable placeholder="Pick a region" />
  </MField>
</template>
```

```xml tab=wpf
<megh:MeghSelect Placeholder="Pick a region" IsClearable="True" SelectedValue="{Binding Region}">
  <megh:SelectOption Group="Asia Pacific" Text="ap-southeast-1" Hint="Singapore"/>
  <megh:SelectOption Group="Asia Pacific" Text="ap-southeast-5" Hint="Kuala Lumpur" Keywords="malaysia"/>
  <megh:SelectOption Group="Europe" Text="eu-west-1" Hint="Ireland"/>
  <megh:SelectOption Group="Europe" Text="eu-north-1" Hint="Stockholm" IsDisabled="True"/>
</megh:MeghSelect>
```

The search matches the label, the hint and the keywords. `data-search="false"` (React
`searchable={false}`, Angular `[searchable]="false"`, Vue `:searchable="false"`, WPF `IsSearchable="False"`) turns the search box off for short lists.

## Multiple

:::preview
<div class="m-field">
  <label class="m-label" for="ss-queues">Queues to watch</label>
  <select class="m-select" id="ss-queues" name="queues" multiple data-select data-clearable data-placeholder="All queues">
    <option value="email" selected>email</option>
    <option value="reports" selected>reports</option>
    <option value="default">default</option>
    <option value="webhooks">webhooks</option>
    <option value="billing">billing</option>
    <option value="exports" disabled>exports (paused)</option>
  </select>
</div>
<div class="m-field">
  <label class="m-label" for="ss-reviewers">Reviewers <span class="m-muted m-text-xs">(at most 2)</span></label>
  <select class="m-select" id="ss-reviewers" name="reviewers" multiple data-select data-max="2" data-placeholder="Pick up to two">
    <option value="humasha" data-hint="@humasha">Humasha Iqra</option>
    <option value="ben" data-hint="@ben">Ben Okafor</option>
    <option value="chen" data-hint="@chen">Chen Wei</option>
  </select>
</div>
:::

```html tab=html
<select class="m-select" name="queues" multiple data-select data-clearable data-placeholder="All queues">
  <option value="email" selected>email</option>
  <option value="reports" selected>reports</option>
  <option value="webhooks">webhooks</option>
</select>

<select class="m-select" name="reviewers" multiple data-select data-max="2" data-chips="2">
  <option value="humasha" data-hint="@humasha">Humasha Iqra</option>
  <option value="ben" data-hint="@ben">Ben Okafor</option>
</select>
```

```tsx tab=react
import { useState } from 'react';
import { MSearchSelect, type SearchSelectOption } from '@meghjs/meghui-react';

const queues: SearchSelectOption[] = ['email', 'reports', 'default', 'webhooks', 'billing']
  .map((q) => ({ value: q, label: q }));
const people: SearchSelectOption[] = [
  { value: 'humasha', label: 'Humasha Iqra', hint: '@humasha' },
  { value: 'ben', label: 'Ben Okafor', hint: '@ben' },
  { value: 'chen', label: 'Chen Wei', hint: '@chen' },
];

export function WatchSettings() {
  const [watched, setWatched] = useState<string[]>(['email', 'reports']);
  const [reviewers, setReviewers] = useState<string[]>([]);

  return (
    <>
      <MSearchSelect multiple options={queues} value={watched} onChange={setWatched} clearable placeholder="All queues" aria-label="Queues to watch" />
      <MSearchSelect multiple options={people} value={reviewers} onChange={setReviewers} max={2} chips={2} placeholder="Pick up to two" aria-label="Reviewers" />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MSearchSelect, type SelectOption } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-watch-settings',
  imports: [ReactiveFormsModule, MSearchSelect],
  template: `
    <form [formGroup]="form">
      <m-search-select multiple [options]="queues" formControlName="watched" clearable placeholder="All queues" ariaLabel="Queues to watch" />
      <m-search-select multiple [options]="people" formControlName="reviewers" [max]="2" [chips]="2" placeholder="Pick up to two" ariaLabel="Reviewers" />
    </form>
  `,
})
export class WatchSettings {
  protected readonly queues: SelectOption[] = ['email', 'reports', 'default', 'webhooks', 'billing']
    .map((q) => ({ value: q, label: q }));
  protected readonly people: SelectOption[] = [
    { value: 'humasha', label: 'Humasha Iqra', hint: '@humasha' },
    { value: 'ben', label: 'Ben Okafor', hint: '@ben' },
    { value: 'chen', label: 'Chen Wei', hint: '@chen' },
  ];
  protected readonly form = new FormGroup({
    watched: new FormControl<string[]>(['email', 'reports'], { nonNullable: true }),
    reviewers: new FormControl<string[]>([], { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MSearchSelect, type SearchSelectOption } from '@meghjs/meghui-vue';

const queues: SearchSelectOption[] = ['email', 'reports', 'default', 'webhooks', 'billing']
  .map((q) => ({ value: q, label: q }));
const people: SearchSelectOption[] = [
  { value: 'humasha', label: 'Humasha Iqra', hint: '@humasha' },
  { value: 'ben', label: 'Ben Okafor', hint: '@ben' },
  { value: 'chen', label: 'Chen Wei', hint: '@chen' },
];
const watched = ref<string[]>(['email', 'reports']);
const reviewers = ref<string[]>([]);
</script>

<template>
  <MSearchSelect v-model="watched" multiple :options="queues" clearable placeholder="All queues" aria-label="Queues to watch" />
  <MSearchSelect v-model="reviewers" multiple :options="people" :max="2" :chips="2" placeholder="Pick up to two" aria-label="Reviewers" />
</template>
```

```xml tab=wpf
<megh:MeghSelect IsMultiple="True" IsClearable="True" Placeholder="All queues" SelectedValues="{Binding Watched}">
  <megh:SelectOption Text="email"/>
  <megh:SelectOption Text="reports"/>
  <megh:SelectOption Text="exports (paused)" Value="exports" IsDisabled="True"/>
</megh:MeghSelect>
<megh:MeghSelect IsMultiple="True" MaxSelected="2" MaxChips="2" Placeholder="Pick up to two" ItemsSource="{Binding People}"/>
```

Picked values show as chips, and Backspace removes the last one. After the chip limit the field shows
"+N more". The menu has **Select all** and **Clear**.

## Changing options in code

In plain HTML, call `meghSelect(selectEl).refresh()` after you add or remove `<option>`s.
`meghSelect(el).open()` and `.close()` open and close the menu. In React, Angular and Vue, pass a new
`options` array and the menu follows.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `select[data-select]` (+ `multiple`), `data-search="false"`, `data-clearable`, `data-placeholder`, `data-max`, `data-chips`, `data-empty`; per option `data-hint`, `data-keywords`; `meghSelect(el)` → `.refresh()`, `.open()`, `.close()` |
| React | `MSearchSelect`: `options` (`value`, `label`, `hint`, `keywords`, `group`, `disabled`, `groupDisabled`), `multiple`, `value`, `defaultValue`, `onChange`, `searchable`, `clearable`, `placeholder`, `searchPlaceholder`, `emptyText`, `max`, `chips`, `name`, `id`, `required`, `disabled`, `invalid`, `size="sm"`, `onOpenChange` |
| Angular | `<m-search-select>`: `options` (`value`, `label`, `hint`, `keywords`, `group`, `disabled`), `multiple`, `[(value)]` or `ngModel` / forms, `searchable`, `clearable`, `placeholder`, `searchPlaceholder`, `emptyText`, `max`, `chips`, `id`, `name`, `required`, `disabled`, `invalid`, `size="sm"`, `ariaLabel` |
| Vue | `MSearchSelect`: `options` (`value`, `label`, `hint`, `keywords`, `group`, `disabled`, `groupDisabled`), `multiple`, `v-model` (a string, or `string[]` with `multiple`), `searchable`, `clearable`, `placeholder`, `search-placeholder`, `empty-text`, `max`, `chips`, `name`, `id`, `required`, `disabled`, `invalid`, `size="sm"`, `aria-label`; `@change`, `@open-change` |
| WPF | `megh:MeghSelect`: `IsMultiple`, `IsSearchable`, `IsClearable`, `Placeholder`, `SearchPlaceholder`, `EmptyText`, `MaxSelected`, `MaxChips`, `ItemsSource`, `SelectedValue` / `SelectedValues`; options are `megh:SelectOption` with `Text`, `Value`, `Hint`, `Keywords`, `Group`, `IsDisabled` |
