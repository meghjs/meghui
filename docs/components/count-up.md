---
title: Count-up
icon: trending-up
group: Motion
order: 2
---

# Count-up

A count-up runs a number from 0 to its value with an ease-out the first time it scrolls into view,
and lands exactly on the value. Use it for the headline figures of a dashboard or a landing page.
Under `prefers-reduced-motion` the final number shows at once.

## Figures

:::preview
<div class="docs-block m-grid m-grid-4">
  <div class="m-card m-card-body"><span class="m-muted m-text-sm">Orders</span><strong class="m-hero-figure" data-count-to="1284">0</strong></div>
  <div class="m-card m-card-body"><span class="m-muted m-text-sm">Revenue</span><strong class="m-hero-figure" data-count-to="48.2" data-decimals="1" data-prefix="$" data-suffix="K">0</strong></div>
  <div class="m-card m-card-body"><span class="m-muted m-text-sm">Uptime</span><strong class="m-hero-figure" data-count-to="99.98" data-decimals="2" data-suffix="%">0</strong></div>
  <div class="m-card m-card-body"><span class="m-muted m-text-sm">p95</span><strong class="m-hero-figure" data-count-to="38" data-suffix=" ms" data-duration="2000">0</strong></div>
</div>
:::

```html tab=html
<strong data-count-to="1284">0</strong>
<strong data-count-to="48.2" data-decimals="1" data-prefix="$" data-suffix="K">0</strong>
<strong data-count-to="99.98" data-decimals="2" data-suffix="%">0</strong>
<strong data-count-to="38" data-suffix=" ms" data-duration="2000">0</strong>
```

```tsx tab=react
import { MCountUp } from '@meghjs/meghui-react';

<MCountUp to={1284} as="strong" />
<MCountUp to={48.2} decimals={1} prefix="$" suffix="K" as="strong" />
<MCountUp to={99.98} decimals={2} suffix="%" as="strong" />
<MCountUp to={38} suffix=" ms" duration={2000} as="strong" />
```

```html tab=angular
<strong mCountUp [to]="1284"></strong>
<strong mCountUp [to]="48.2" [decimals]="1" prefix="$" suffix="K"></strong>
<strong mCountUp [to]="99.98" [decimals]="2" suffix="%"></strong>
<strong mCountUp [to]="38" suffix=" ms" [duration]="2000"></strong>
```

The number is formatted for the user's locale (1,284), with `decimals` places. The duration is
in milliseconds and defaults to 1200. Pair it with [animate](animate.html) to bring the card in too.

## Count again

:::preview
<div class="docs-block m-row">
  <span class="m-muted m-text-sm">Invoices sent today</span>
  <strong class="m-hero-figure" data-count-to="312">0</strong>
</div>
:::

```html tab=html
<strong id="sent" data-count-to="312">0</strong>
<script>
  // new data: count to the new value
  const el = document.getElementById('sent');
  el.dataset.countTo = '356';
  meghReveal(el);
</script>
```

```tsx tab=react
// a new `to` or replayKey counts again
<MCountUp to={sent} replayKey={refreshedAt} as="strong" />

// start on mount instead of when it is seen
<MCountUp to={sent} onVisible={false} />
```

```html tab=angular
<strong mCountUp [to]="sent()" #sentCount="mCountUp"></strong>
<button mButton (click)="sentCount.replay()">Replay</button>
```

`meghReveal(el)` resets the element and counts again the next time it is visible; Angular's
`replay()` does the same. In React, changing `to`, any formatting prop or `replayKey` restarts it.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `data-count-to`, `data-decimals`, `data-prefix`, `data-suffix`, `data-duration` (ms); `meghReveal(el)` |
| React | `MCountUp` (`to`, `decimals`, `prefix`, `suffix`, `duration`, `as`, `onVisible`, `replayKey`); `countUp()`, `formatCount()` helpers |
| Angular | `[mCountUp]` (`to`, `decimals`, `prefix`, `suffix`, `duration`; `exportAs: mCountUp` with `replay()`) |
