---
title: Stepper
icon: plus-circle
group: Forms
order: 23
---

# Stepper

A number input with − and + buttons. Use it for small counts such as a quantity, replicas or seats.
The buttons respect `min`, `max` and `step`, and turn off at the limits.

## Quantity

:::preview
<div class="m-stepper" data-stepper><button data-step="-1" aria-label="Fewer"><svg class="m-icon"><use href="#i-minus"/></svg></button><input type="number" value="1" min="1" max="5" aria-label="Quantity"><button data-step="1" aria-label="More"><svg class="m-icon"><use href="#i-plus"/></svg></button></div>
<div class="m-stepper" data-stepper><button data-step="-1" aria-label="Fewer workers"><svg class="m-icon"><use href="#i-minus"/></svg></button><input type="number" name="workers" value="4" min="0" max="16" step="2" aria-label="Workers"><button data-step="1" aria-label="More workers"><svg class="m-icon"><use href="#i-plus"/></svg></button></div>
:::

```html tab=html
<div class="m-stepper" data-stepper>
  <button data-step="-1" aria-label="Fewer"><svg class="m-icon"><use href="#i-minus"/></svg></button>
  <input type="number" name="quantity" value="1" min="1" max="5" aria-label="Quantity">
  <button data-step="1" aria-label="More"><svg class="m-icon"><use href="#i-plus"/></svg></button>
</div>
```

```tsx tab=react
import { MStepper } from '@meghjs/meghui-react';

<MStepper name="quantity" min={1} max={5} value={quantity} onChange={setQuantity} />
<MStepper name="workers" min={0} max={16} step={2} defaultValue={4} label="Workers" decrementLabel="Fewer workers" incrementLabel="More workers" />
```

```html tab=angular
<m-stepper name="quantity" [min]="1" [max]="5" [(ngModel)]="quantity" />
<m-stepper name="workers" [min]="0" [max]="16" step="2" [(value)]="workers" ariaLabel="Workers" decLabel="Fewer workers" incLabel="More workers" />
```

A button's `data-step` is multiplied by the input's `step`. Each click fires `input` and `change` on
the number input, so form listeners and `v-model` see it.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-stepper[data-stepper]` around `button[data-step="-1"]`, `input[type=number]` (`min`, `max`, `step`), `button[data-step="1"]` |
| React | `MStepper`: `value`, `defaultValue`, `onChange`, `min`, `max`, `step`, `name`, `label`, `decrementLabel`, `incrementLabel`, `disabled` |
| Angular | `<m-stepper>`: `[(value)]` or `ngModel`, `min`, `max`, `step`, `name`, `ariaLabel`, `decLabel`, `incLabel`, `disabled` |
