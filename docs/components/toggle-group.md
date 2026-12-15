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
import { MButtonGroup, MButton } from '@meghjs/meghui-react';

<MButtonGroup aria-label="Range">
  {['day', 'week', 'month'].map((r) => (
    <MButton key={r} active={range === r} onClick={() => setRange(r)}>{r}</MButton>
  ))}
</MButtonGroup>
```

```html tab=angular
<div mButtonGroup aria-label="Range">
  @for (r of ranges; track r) {
    <button mButton [class.is-active]="range() === r" (click)="range.set(r)">{{ r }}</button>
  }
</div>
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
import { MMediaAction, MToggleButton } from '@meghjs/meghui-react';

<MMediaAction label="Save Pulse headphones" pressed={saved} onPressedChange={setSaved} />

// any button that keeps a state
<MToggleButton unstyled className="m-media-action" defaultPressed aria-label="Save">…</MToggleButton>
```

```html tab=angular
<button mToggle mMediaAction [(pressed)]="saved" aria-label="Save Pulse headphones">
  <m-icon name="heart" />
</button>
```

```xml tab=wpf
<ToggleButton megh:Ui.Icon="heart" ToolTip="Save" IsChecked="{Binding IsSaved}"/>
```

`data-press` flips `aria-pressed` on each click and fires a bubbling `megh:press` event with
`detail.pressed`. The state is the attribute: parts such as `m-media-action`, `m-swatch-dot` and
`m-input-action-btn` style `[aria-pressed=true]`. React's `MToggleButton` renders an `m-btn` unless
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
import { MToggleGroup, MToggleButton } from '@meghjs/meghui-react';

<MToggleGroup className="m-swatches" value={color} onChange={setColor} aria-label="Colour">
  <MToggleButton unstyled value="blue" className="m-swatch-dot" style={{ '--c': '#1a8cff' } as CSSProperties} aria-label="Blue" />
  <MToggleButton unstyled value="black" className="m-swatch-dot" style={{ '--c': '#111827' } as CSSProperties} aria-label="Black" />
</MToggleGroup>
```

```html tab=angular
<div mSwatches mToggleGroup [(value)]="color" aria-label="Colour">
  <button mToggle mSwatch color="#1a8cff" value="blue" aria-label="Blue"></button>
  <button mToggle mSwatch color="#111827" value="black" aria-label="Black"></button>
</div>
```

Inside `data-press-group` a click presses that button and releases the others. React also has
`MSwatches` (`options`, `value`, `onChange`) for exactly this; Angular's `mToggleGroup` works with
`ngModel` and reactive forms.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-btn-group` (`is-active` on a button), `data-press` + `aria-pressed`, `data-press-group`, `megh:press` event (`detail.pressed`) |
| React | `MButtonGroup`; `MButton` `active`; `MToggleButton` (`pressed`, `defaultPressed`, `onPressedChange`, `value`, `variant`, `size`, `iconOnly`, `icon`, `iconOn`, `iconOff`, `unstyled`); `MToggleGroup` (`value`, `defaultValue`, `onChange`); `MMediaAction`, `MSwatches` |
| Angular | `[mButtonGroup]`; `button[mToggle]` (`[(pressed)]`, `value`, `iconOn`, `iconOff`); `[mToggleGroup]` (`[(value)]`, forms); `[mMediaAction]`, `[mSwatches]`, `[mSwatch]` (`color`) |
| WPF | `ToggleButton` (checked = active), `Megh.SegmentedGroup` |
