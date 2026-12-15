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
import { useState } from 'react';
import { MStepper } from '@meghjs/meghui-react';

export function CapacityFields() {
  const [quantity, setQuantity] = useState<number>(1);
  const [workers, setWorkers] = useState<number>(4);

  return (
    <>
      <MStepper name="quantity" min={1} max={5} value={quantity} onChange={setQuantity} />
      <MStepper name="workers" min={0} max={16} step={2} value={workers} onChange={setWorkers}
        label="Workers" decrementLabel="Fewer workers" incrementLabel="More workers" />
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MStepper } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-capacity-fields',
  imports: [FormsModule, MStepper],
  template: `
    <m-stepper name="quantity" [min]="1" [max]="5" [(ngModel)]="quantity" />
    <m-stepper name="workers" [min]="0" [max]="16" step="2" [(value)]="workers"
      ariaLabel="Workers" decLabel="Fewer workers" incLabel="More workers" />
  `,
})
export class CapacityFields {
  protected readonly quantity = signal<number>(1);
  protected readonly workers = signal<number>(4);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MStepper } from '@meghjs/meghui-vue';

const quantity = ref<number>(1);
const workers = ref<number>(4);
</script>

<template>
  <MStepper v-model="quantity" name="quantity" :min="1" :max="5" />
  <MStepper v-model="workers" name="workers" :min="0" :max="16" :step="2"
    label="Workers" decrement-label="Fewer workers" increment-label="More workers" />
</template>
```

A button's `data-step` is multiplied by the input's `step`. Each click fires `input` and `change` on
the number input, so form listeners and `v-model` see it.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-stepper[data-stepper]` around `button[data-step="-1"]`, `input[type=number]` (`min`, `max`, `step`), `button[data-step="1"]` |
| React | `MStepper`: `value`, `defaultValue`, `onChange`, `min`, `max`, `step`, `name`, `label`, `decrementLabel`, `incrementLabel`, `disabled` |
| Angular | `<m-stepper>`: `[(value)]` or `ngModel`, `min`, `max`, `step`, `name`, `ariaLabel`, `decLabel`, `incLabel`, `disabled` |
| Vue | `MStepper`: `v-model` (a number; `NaN` while the box is empty), `min`, `max`, `step`, `name`, `label`, `decrement-label`, `increment-label`, `disabled`; `@change` |
