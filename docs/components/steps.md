---
title: Steps
icon: git-commit
group: Navigation
order: 7
---

# Steps

A numbered row that shows where someone is in a multi-step flow, such as a setup wizard or checkout.
Steps before the current one are done, the current one is lit, and the rest are still to come.

## Wizard progress

:::preview
<ol class="m-steps">
  <li class="is-done">Account</li>
  <li class="is-done">Database</li>
  <li class="is-active" aria-current="step">Messaging</li>
  <li>Deploy</li>
</ol>
:::

```html tab=html
<ol class="m-steps">
  <li class="is-done">Account</li>
  <li class="is-done">Database</li>
  <li class="is-active" aria-current="step">Messaging</li>
  <li>Deploy</li>
</ol>
```

```tsx tab=react
import { MSteps } from '@meghjs/meghui-react';

<MSteps steps={['Account', 'Database', 'Messaging', 'Deploy']} current={2} />
```

```html tab=angular
<m-steps [steps]="['Account', 'Database', 'Messaging', 'Deploy']" [current]="2" />
```

```xml tab=wpf
<megh:Steps Current="2">
  <sys:String>Account</sys:String>
  <sys:String>Database</sys:String>
  <sys:String>Messaging</sys:String>
  <sys:String>Deploy</sys:String>
</megh:Steps>
```

`current` counts from 0. Set it to the number of steps to mark every step done. In WPF, `sys` is
`xmlns:sys="clr-namespace:System;assembly=mscorlib"`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `ol.m-steps` of `li`, `.is-done`, `.is-active` |
| React | `MSteps`: `steps`, `current`, plus `<ol>` props |
| Angular | `<m-steps>`: `steps`, `current` |
| WPF | `megh:Steps` (an `ItemsControl`): `Current`, items or `ItemsSource` |
