---
title: Rating
icon: star
group: Forms
order: 12
---

# Rating

Stars that show a score out of five, fractions included. Use them read-only on products and
reviews, or let people pick a score in React, Angular and Vue.

## Read-only stars

:::preview
<span class="m-rating" style="--value:4.6" role="img" aria-label="4.6 out of 5"></span>
<span class="m-rating-row"><span class="m-rating" style="--value:4.2" role="img" aria-label="4.2 out of 5"></span><strong>4.2</strong> (318)</span>
<span class="m-rating" style="--value:5;--size:20px" role="img" aria-label="5 out of 5"></span>
:::

```html tab=html
<span class="m-rating" style="--value:4.6" role="img" aria-label="4.6 out of 5"></span>
<span class="m-rating-row">
  <span class="m-rating" style="--value:4.2" role="img" aria-label="4.2 out of 5"></span><strong>4.2</strong> (318)
</span>
<span class="m-rating" style="--value:5;--size:20px" role="img" aria-label="5 out of 5"></span>
```

```tsx tab=react
import { MRating, MRatingRow } from '@meghjs/meghui-react';

export function ProductScores() {
  return (
    <>
      <MRating value={4.6} />
      <MRatingRow value={4.2} count="(318)" />
      <MRating value={5} size="20px" />
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MRating, MRatingRow } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-product-scores',
  imports: [MRating, MRatingRow],
  template: `
    <m-rating [value]="4.6" />
    <span mRatingRow><m-rating [value]="4.2" /><strong>4.2</strong> (318)</span>
    <m-rating [value]="5" size="20px" />
  `,
})
export class ProductScores {}
```

```vue tab=vue
<script setup lang="ts">
import { MRating, MRatingRow } from '@meghjs/meghui-vue';
</script>

<template>
  <MRating :model-value="4.6" />
  <MRatingRow :value="4.2" count="(318)" />
  <MRating :model-value="5" size="20px" />
</template>
```

`--value` sets the score and `--size` the size of one star (14px by default).

## Pick a score

:::preview
<div class="m-field">
  <span class="m-label">How did the courier do?</span>
  <span class="m-rating" style="--value:4;--size:20px" role="img" aria-label="4 out of 5"></span>
</div>
:::

```html tab=html
<!-- HTML stars are read-only: show the score that was saved -->
<span class="m-rating" style="--value:4;--size:20px" role="img" aria-label="4 out of 5"></span>
```

```tsx tab=react
import { useState } from 'react';
import { MRating } from '@meghjs/meghui-react';

export function CourierRating() {
  const [score, setScore] = useState<number>(4);

  return <MRating value={score} onChange={setScore} size="20px" label="Courier rating" />;
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MRating } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-courier-rating',
  imports: [FormsModule, MRating],
  template: `
    <m-rating [(ngModel)]="score" size="20px" label="Courier rating" />
  `,
})
export class CourierRating {
  protected readonly score = signal<number>(4);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MRating } from '@meghjs/meghui-vue';

const score = ref<number>(4);
</script>

<template>
  <MRating v-model="score" size="20px" label="Courier rating" />
</template>
```

With `onChange` (React) or `v-model` (Vue), the stars become five star buttons (1 to 5, arrow keys
move). In Angular a form binding (`ngModel`, `formControlName`) or `interactive` with `[(value)]` makes
the stars a slider: click a star, or use the arrow keys, Home and End. HTML stars are read-only.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `span.m-rating` with `style="--value:4.5"` and optional `--size`, `role="img"` + `aria-label`; `m-rating-row` |
| React | `MRating`: `value`, `size`, `onChange` (makes it a picker), `label`. `MRatingRow`: `value`, `count` |
| Angular | `m-rating`: `[(value)]`, `max`, `size`, `interactive`, `label`, `disabled`; works with `ngModel` and reactive forms. `[mRatingRow]` |
| Vue | `MRating`: `v-model` (with it, or `@change`, it is a picker), `size`, `label`; read-only with `:model-value`. `MRatingRow`: `value`, `count` (prop or slot) |
