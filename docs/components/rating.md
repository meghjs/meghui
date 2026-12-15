---
title: Rating
icon: star
group: Forms
order: 12
---

# Rating

Stars that show a score out of five, fractions included. Use them read-only on products and
reviews, or let people pick a score in React and Angular.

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

<MRating value={4.6} />
<MRatingRow value={4.2} count="(318)" />
<MRating value={5} size="20px" />
```

```html tab=angular
<m-rating [value]="4.6" />
<span mRatingRow><m-rating [value]="4.2" /><strong>4.2</strong> (318)</span>
<m-rating [value]="5" size="20px" />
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

const [score, setScore] = useState(4);

<MRating value={score} onChange={setScore} size="20px" label="Courier rating" />
```

```html tab=angular
<m-rating [(ngModel)]="score" size="20px" label="Courier rating" />

<!-- reactive forms, or no forms with [interactive] -->
<m-rating formControlName="score" />
<m-rating interactive [(value)]="score" />
```

With `onChange`, React renders five star buttons (1 to 5, arrow keys move). In Angular a form binding
or `interactive` makes the stars a slider: click a star, or use the arrow keys, Home and End. HTML
stars are read-only.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `span.m-rating` with `style="--value:4.5"` and optional `--size`, `role="img"` + `aria-label`; `m-rating-row` |
| React | `MRating`: `value`, `size`, `onChange` (makes it a picker), `label`. `MRatingRow`: `value`, `count` |
| Angular | `m-rating`: `[(value)]`, `max`, `size`, `interactive`, `label`, `disabled`; works with `ngModel` and reactive forms. `[mRatingRow]` |
