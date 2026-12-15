---
title: Toggle group
icon: toggle
group: Actions
order: 2
---

# Toggle group

A button group joins related buttons into one control, such as a day / week / month switch or
previous / today / next. Toggle buttons keep an on or off state in `aria-pressed`, and a group of
them keeps exactly one pressed.

## Button group

:::preview
<div class="m-btn-group" role="group" aria-label="Range">
  <button class="m-btn is-active">Day</button>
  <button class="m-btn">Week</button>
  <button class="m-btn">Month</button>
</div>
<div class="m-btn-group" role="group" aria-label="Pages">
  <button class="m-btn m-btn-icon" aria-label="Previous"><svg class="m-icon"><use href="#i-chevron-left"/></svg></button>
  <button class="m-btn">Today</button>
  <button class="m-btn m-btn-icon" aria-label="Next"><svg class="m-icon"><use href="#i-chevron-right"/></svg></button>
</div>
:::

```html tab=html
<div class="m-btn-group" role="group" aria-label="Range">
  <button class="m-btn is-active">Day</button>
  <button class="m-btn">Week</button>
  <button class="m-btn">Month</button>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MButtonGroup, MButton } from '@meghjs/meghui-react';

type Range = 'day' | 'week' | 'month';
const ranges: Range[] = ['day', 'week', 'month'];

export function RangeSwitch() {
  const [range, setRange] = useState<Range>('week');

  return (
    <MButtonGroup aria-label="Range">
      {ranges.map((r) => (
        <MButton key={r} active={range === r} onClick={() => setRange(r)}>{r}</MButton>
      ))}
    </MButtonGroup>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MButtonGroup, MButton } from '@meghjs/meghui-angular';

type Range = 'day' | 'week' | 'month';

@Component({
  selector: 'app-range-switch',
  imports: [MButtonGroup, MButton],
  template: `
    <div mButtonGroup aria-label="Range">
      @for (r of ranges; track r) {
        <button mButton [class.is-active]="range() === r" (click)="range.set(r)">{{ r }}</button>
      }
    </div>
  `,
})
export class RangeSwitch {
  protected readonly ranges: Range[] = ['day', 'week', 'month'];
  protected readonly range = signal<Range>('week');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButtonGroup, MButton } from '@meghjs/meghui-vue';

type Range = 'day' | 'week' | 'month';
const ranges: Range[] = ['day', 'week', 'month'];
const range = ref<Range>('week');
</script>

<template>
  <MButtonGroup aria-label="Range">
    <MButton v-for="r in ranges" :key="r" :active="range === r" @click="range = r">{{ r }}</MButton>
  </MButtonGroup>
</template>
```

```xml tab=wpf
<Border Style="{StaticResource Megh.SegmentedGroup}">
  <StackPanel Orientation="Horizontal">
    <ToggleButton Content="Day" megh:Ui.Size="Small" Margin="0,0,3,0"/>
    <ToggleButton Content="Week" megh:Ui.Size="Small" IsChecked="True" Margin="0,0,3,0"/>
    <ToggleButton Content="Month" megh:Ui.Size="Small"/>
  </StackPanel>
</Border>
```

`is-active` gives a button in the group the pressed look; your code moves it. In WPF a checked
`ToggleButton` is the active one.

## Toggle button

:::preview
<div class="m-card" style="max-width:240px">
  <div class="m-card-media"><svg class="m-icon"><use href="#i-headphones"/></svg>
    <button class="m-media-action" data-press aria-pressed="false" aria-label="Save Pulse headphones"><svg class="m-icon"><use href="#i-heart"/></svg></button>
  </div>
  <div class="m-card-body"><strong>Pulse headphones</strong><p class="m-muted m-text-sm m-m-0">Click the heart</p></div>
</div>
:::

```html tab=html
<button class="m-media-action" data-press aria-pressed="false" aria-label="Save Pulse headphones">
  <svg class="m-icon"><use href="#i-heart"/></svg>
</button>
```

```tsx tab=react
import { useState } from 'react';
import { MMediaAction, MToggleButton, MIcon } from '@meghjs/meghui-react';

export function SaveToggles() {
  const [saved, setSaved] = useState(false);

  return (
    <>
      <MMediaAction label="Save Pulse headphones" pressed={saved} onPressedChange={setSaved} />

      {/* any button that keeps a state */}
      <MToggleButton unstyled className="m-media-action" defaultPressed aria-label="Save"><MIcon name="heart" /></MToggleButton>
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MToggle, MMediaAction, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-save-toggle',
  imports: [MToggle, MMediaAction, MIcon],
  template: `
    <button mToggle mMediaAction [(pressed)]="saved" aria-label="Save Pulse headphones">
      <m-icon name="heart" />
    </button>
  `,
})
export class SaveToggle {
  protected readonly saved = signal(false);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MMediaAction, MToggleButton, MIcon } from '@meghjs/meghui-vue';

const saved = ref(false);
</script>

<template>
  <MMediaAction v-model:pressed="saved" label="Save Pulse headphones" />

  <!-- any button that keeps a state -->
  <MToggleButton unstyled class="m-media-action" default-pressed aria-label="Save"><MIcon name="heart" /></MToggleButton>
</template>
```

```xml tab=wpf
<ToggleButton megh:Ui.Icon="heart" ToolTip="Save" IsChecked="{Binding IsSaved}"/>
```

`data-press` flips `aria-pressed` on each click and fires a bubbling `megh:press` event with
`detail.pressed`. The state is the attribute: parts such as `m-media-action`, `m-swatch-dot` and
`m-input-action-btn` style `[aria-pressed=true]`. React's and Vue's `MToggleButton` renders an `m-btn` unless
it is `unstyled`, and takes `variant`, `size`, `iconOnly`, `icon` and the swapping `iconOn` /
`iconOff`.

## One pressed in a group

:::preview
<div class="m-swatches" data-press-group aria-label="Colour">
  <button class="m-swatch-dot" style="--c:#1a8cff" data-press aria-pressed="true" aria-label="Blue"></button>
  <button class="m-swatch-dot" style="--c:#111827" data-press aria-pressed="false" aria-label="Black"></button>
  <button class="m-swatch-dot" style="--c:#e5e7eb" data-press aria-pressed="false" aria-label="Silver"></button>
</div>
:::

```html tab=html
<div class="m-swatches" data-press-group aria-label="Colour">
  <button class="m-swatch-dot" style="--c:#1a8cff" data-press aria-pressed="true" aria-label="Blue"></button>
  <button class="m-swatch-dot" style="--c:#111827" data-press aria-pressed="false" aria-label="Black"></button>
  <button class="m-swatch-dot" style="--c:#e5e7eb" data-press aria-pressed="false" aria-label="Silver"></button>
</div>
```

```tsx tab=react
import { useState, type CSSProperties } from 'react';
import { MToggleGroup, MToggleButton } from '@meghjs/meghui-react';

export function ColourPicker() {
  const [color, setColor] = useState<string | null>('blue');

  return (
    <MToggleGroup className="m-swatches" value={color} onChange={setColor} aria-label="Colour">
      <MToggleButton unstyled value="blue" className="m-swatch-dot" style={{ '--c': '#1a8cff' } as CSSProperties} aria-label="Blue" />
      <MToggleButton unstyled value="black" className="m-swatch-dot" style={{ '--c': '#111827' } as CSSProperties} aria-label="Black" />
    </MToggleGroup>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MToggleGroup, MToggle, MSwatches, MSwatch } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-colour-picker',
  imports: [MToggleGroup, MToggle, MSwatches, MSwatch],
  template: `
    <div mSwatches mToggleGroup [(value)]="color" aria-label="Colour">
      <button mToggle mSwatch color="#1a8cff" value="blue" aria-label="Blue"></button>
      <button mToggle mSwatch color="#111827" value="black" aria-label="Black"></button>
    </div>
  `,
})
export class ColourPicker {
  protected readonly color = signal<string | null>('blue');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MToggleGroup, MToggleButton } from '@meghjs/meghui-vue';

const color = ref<string | null>('blue');
</script>

<template>
  <MToggleGroup v-model="color" class="m-swatches" aria-label="Colour">
    <MToggleButton unstyled value="blue" class="m-swatch-dot" :style="{ '--c': '#1a8cff' }" aria-label="Blue" />
    <MToggleButton unstyled value="black" class="m-swatch-dot" :style="{ '--c': '#111827' }" aria-label="Black" />
  </MToggleGroup>
</template>
```

Inside `data-press-group` a click presses that button and releases the others. React also has
`MSwatches` (`options`, `value`, `onChange`) for exactly this, and Vue has `MSwatches` (`options`, `v-model`); Angular's `mToggleGroup` works with
`ngModel` and reactive forms.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-btn-group` (`is-active` on a button), `data-press` + `aria-pressed`, `data-press-group`, `megh:press` event (`detail.pressed`) |
| React | `MButtonGroup`; `MButton` `active`; `MToggleButton` (`pressed`, `defaultPressed`, `onPressedChange`, `value`, `variant`, `size`, `iconOnly`, `icon`, `iconOn`, `iconOff`, `unstyled`); `MToggleGroup` (`value`, `defaultValue`, `onChange`); `MMediaAction`, `MSwatches` |
| Angular | `[mButtonGroup]`; `button[mToggle]` (`[(pressed)]`, `value`, `iconOn`, `iconOff`); `[mToggleGroup]` (`[(value)]`, forms); `[mMediaAction]`, `[mSwatches]`, `[mSwatch]` (`color`) |
| Vue | `MButtonGroup`; `MButton` `active`; `MToggleButton` (`v-model:pressed`, `default-pressed`, `value`, `variant`, `size`, `icon-only`, `icon`, `icon-on`, `icon-off`, `unstyled`, `type`); `MToggleGroup` (`v-model`, `default-value`; `@change`); `MMediaAction` (`label`, `icon`, `v-model:pressed`), `MSwatches` (`options`, `v-model`, `default-value`; `@change`) |
| WPF | `ToggleButton` (checked = active), `Megh.SegmentedGroup` |
