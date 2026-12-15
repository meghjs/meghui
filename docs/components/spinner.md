---
title: Spinner
icon: loader
group: Actions
order: 3
---

# Spinner

A spinner shows that something is loading or running when you can't tell how long it will take.
Use a progress bar instead when you know how far along the work is.

## Variants

:::preview
<span role="status"><span class="m-spinner m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-dual m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-comet m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><svg class="m-spinner-arc m-spinner-lg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="20"/></svg><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-dots m-spinner-lg"><i></i><i></i><i></i></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-wave m-spinner-lg"><i></i><i></i><i></i><i></i><i></i></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-bars m-spinner-lg"><i></i><i></i><i></i><i></i><i></i></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-grid m-spinner-lg"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-pulse m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-orbit m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-radar m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-hud m-spinner-lg"></span><span class="m-sr-only">Loading</span></span>
:::

```html tab=html
<span role="status"><span class="m-spinner"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-comet"></span><span class="m-sr-only">Loading</span></span>
<span role="status"><svg class="m-spinner-arc" viewBox="0 0 50 50"><circle cx="25" cy="25" r="20"/></svg><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-dots"><i></i><i></i><i></i></span><span class="m-sr-only">Loading</span></span>
<span role="status"><span class="m-spinner-bars"><i></i><i></i><i></i><i></i><i></i></span><span class="m-sr-only">Loading</span></span>
```

```tsx tab=react
import { MSpinner } from '@meghjs/meghui-react';

export function SpinnerVariants() {
  return (
    <>
      <MSpinner />
      <MSpinner variant="comet" />
      <MSpinner variant="arc" />
      <MSpinner variant="dots" />
      <MSpinner variant="bars" label="Loading invoices" />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MSpinner } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-spinner-variants',
  imports: [MSpinner],
  template: `
    <m-spinner />
    <m-spinner variant="comet" />
    <m-spinner variant="arc" />
    <m-spinner variant="dots" />
    <m-spinner variant="bars" label="Loading invoices" />
  `,
})
export class SpinnerVariants {}
```

```vue tab=vue
<script setup lang="ts">
import { MSpinner } from '@meghjs/meghui-vue';
</script>

<template>
  <MSpinner />
  <MSpinner variant="comet" />
  <MSpinner variant="arc" />
  <MSpinner variant="dots" />
  <MSpinner variant="bars" label="Loading invoices" />
</template>
```

```xml tab=wpf
<Control Style="{StaticResource Megh.Spinner}"/>
```

Also `dual`, `pulse`, `orbit`, `radar`, `flip`, `hud`, `wave`, `spokes` and `grid`. In HTML,
`dots` takes 3 `<i>`, `bars` and `wave` 5, `spokes` 8 and `grid` 9; React, Angular and Vue add them for you.
WPF has the ring only.

## Sizes and colours

:::preview
<span class="m-spinner-comet m-spinner-sm"></span>
<span class="m-spinner-comet"></span>
<span class="m-spinner-comet m-spinner-lg"></span>
<span class="m-spinner-comet m-spinner-xl"></span>
<span class="m-spinner-dual m-spinner-lg is-green"></span>
<span class="m-spinner-bars m-spinner-lg is-amber"><i></i><i></i><i></i><i></i><i></i></span>
<span class="m-spinner-pulse m-spinner-lg is-red"></span>
<span class="m-spinner-orbit m-spinner-lg" style="--spin-color:#b39dff"></span>
:::

```html tab=html
<span class="m-spinner-comet m-spinner-sm"></span>
<span class="m-spinner-comet m-spinner-xl"></span>
<span class="m-spinner-dual m-spinner-lg is-green"></span>
<span class="m-spinner-bars m-spinner-lg is-amber"><i></i><i></i><i></i><i></i><i></i></span>
<span class="m-spinner-orbit" style="--size: 40px; --spin-color: #b39dff"></span>
```

```tsx tab=react
import { MSpinner } from '@meghjs/meghui-react';

export function SpinnerSizes() {
  return (
    <>
      <MSpinner variant="comet" size="sm" />
      <MSpinner variant="comet" size="xl" />
      <MSpinner variant="dual" size="lg" color="green" />
      <MSpinner variant="bars" size="lg" color="amber" />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MSpinner } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-spinner-sizes',
  imports: [MSpinner],
  template: `
    <m-spinner variant="comet" size="sm" />
    <m-spinner variant="comet" size="xl" />
    <m-spinner variant="dual" size="lg" tone="green" />
    <m-spinner variant="bars" size="lg" tone="amber" />
  `,
})
export class SpinnerSizes {}
```

```vue tab=vue
<script setup lang="ts">
import { MSpinner } from '@meghjs/meghui-vue';
</script>

<template>
  <MSpinner variant="comet" size="sm" />
  <MSpinner variant="comet" size="xl" />
  <MSpinner variant="dual" size="lg" color="green" />
  <MSpinner variant="bars" size="lg" color="amber" />
</template>
```

```xml tab=wpf
<Control Style="{StaticResource Megh.Spinner}" Width="24" Height="24"/>
<Control Style="{StaticResource Megh.Spinner}" Width="36" Height="36" Foreground="{DynamicResource Megh.Success}"/>
```

Sizes are `m-spinner-sm`, default, `-lg` and `-xl`, or any `--size`. Colours are `is-green`,
`is-amber`, `is-red`, `is-white` and `is-current` (the text colour), or any `--spin-color`.

## In buttons and status lines

:::preview
<button class="m-btn m-btn-primary" aria-busy="true"><svg class="m-spinner-arc is-current" viewBox="0 0 50 50"><circle cx="25" cy="25" r="20"/></svg> Saving</button>
<button class="m-btn" aria-busy="true"><span class="m-spinner-dots is-current"><i></i><i></i><i></i></span> Sending</button>
<span class="m-row m-text-sm m-muted"><span class="m-spinner-bars m-spinner-sm is-green"><i></i><i></i><i></i><i></i><i></i></span> 4 workers live</span>
:::

```html tab=html
<button class="m-btn m-btn-primary" aria-busy="true">
  <svg class="m-spinner-arc is-current" viewBox="0 0 50 50"><circle cx="25" cy="25" r="20"/></svg> Saving
</button>
<span class="m-row m-text-sm m-muted"><span class="m-spinner-bars m-spinner-sm is-green"><i></i><i></i><i></i><i></i><i></i></span> 4 workers live</span>
```

```tsx tab=react
import { MButton, MSpinner } from '@meghjs/meghui-react';

export function WorkerStatus({ saving, workers }: { saving: boolean; workers: number }) {
  return (
    <>
      <MButton variant="primary" aria-busy={saving}>
        {saving && <MSpinner variant="arc" color="current" bare />} Save
      </MButton>
      <span className="m-row m-text-sm m-muted">
        <MSpinner variant="bars" size="sm" color="green" bare /> {workers} workers live
      </span>
    </>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MButton, MSpinner } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-worker-status',
  imports: [MButton, MSpinner],
  template: `
    <button mButton variant="primary" [attr.aria-busy]="saving()">
      @if (saving()) { <m-spinner variant="arc" tone="current" /> } Save
    </button>
    <span class="m-row m-text-sm m-muted">
      <m-spinner variant="bars" size="sm" tone="green" /> {{ workers() }} workers live
    </span>
  `,
})
export class WorkerStatus {
  readonly saving = input(false);
  readonly workers = input(0);
}
```

```vue tab=vue
<script setup lang="ts">
import { MButton, MSpinner } from '@meghjs/meghui-vue';

defineProps<{ saving: boolean; workers: number }>();
</script>

<template>
  <MButton variant="primary" :aria-busy="saving">
    <MSpinner v-if="saving" variant="arc" color="current" bare /> Save
  </MButton>
  <span class="m-row m-text-sm m-muted">
    <MSpinner variant="bars" size="sm" color="green" bare /> {{ workers }} workers live
  </span>
</template>
```

```xml tab=wpf
<Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.IsLoading="{Binding IsSaving}" Content="Saving"/>
```

For a plain loading button, the [button](button.html)'s own `is-loading` (React, Angular and Vue
`loading`) is simpler. React's and Vue's `bare` drops the `role="status"` wrapper where the text around the
spinner already says what is happening.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-spinner` or `m-spinner-{dual, comet, arc, dots, wave, bars, grid, spokes, pulse, orbit, radar, flip, hud}`, `m-spinner-sm` / `-lg` / `-xl`, `is-green` / `is-amber` / `is-red` / `is-white` / `is-current`, `--size`, `--spin-color`; wrap in `role="status"` with an `m-sr-only` label |
| React | `MSpinner` (`variant`, `size`, `color`, `label`, `bare`) |
| Angular | `m-spinner` (`variant`, `size`, `tone`, `label`) |
| Vue | `MSpinner` (`variant`, `size`, `color`, `label`, `bare`) |
| WPF | `Control` + `Megh.Spinner` (`Width` / `Height`, `Foreground`, `Background` for the track); `megh:Ui.IsLoading` on buttons |
