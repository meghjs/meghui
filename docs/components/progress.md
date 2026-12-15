---
title: Progress
icon: pie-chart
group: Feedback
order: 4
---

# Progress

A progress bar shows how far a task has got: an upload, a migration, disk use. Use the
indeterminate bar when you can't tell how long it will take, and a ring for a single score in a
small space.

## Progress bar

:::preview
<div class="m-stack" style="max-width:420px">
  <div><div class="m-row m-row-between m-text-sm"><span>Uploading invoices.csv</span><span class="m-mono m-muted">64%</span></div><div class="m-progress" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64"><span style="width:64%"></span></div></div>
  <div><div class="m-row m-row-between m-text-sm"><span>Healthy checks</span><span class="m-mono m-muted">92%</span></div><div class="m-progress is-green"><span style="width:92%"></span></div></div>
  <div><div class="m-row m-row-between m-text-sm"><span>Disk</span><span class="m-mono m-muted">88%</span></div><div class="m-progress is-red"><span style="width:88%"></span></div></div>
  <div><div class="m-row m-row-between m-text-sm"><span>Migrating</span><span class="m-mono m-muted">…</span></div><div class="m-progress is-indeterminate"><span></span></div></div>
</div>
:::

```html tab=html
<div class="m-progress" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64">
  <span style="width:64%"></span>
</div>
<div class="m-progress is-green"><span style="width:92%"></span></div>
<div class="m-progress is-red"><span style="width:88%"></span></div>
<div class="m-progress is-indeterminate"><span></span></div>
```

```tsx tab=react
import { MProgress } from '@meghjs/meghui-react';

<MProgress value={64} label="Upload" />
<MProgress value={92} tone="green" label="Healthy checks" />
<MProgress value={88} tone="red" label="Disk" />
<MProgress indeterminate label="Migrating" />
```

```html tab=angular
<m-progress [value]="64" label="Upload" />
<m-progress [value]="92" tone="green" label="Healthy checks" />
<m-progress [value]="88" tone="red" label="Disk" />
<m-progress indeterminate label="Migrating" />
```

```xml tab=wpf
<ProgressBar Value="64"/>
<ProgressBar Style="{StaticResource Megh.Progress.Green}" Value="92"/>
<ProgressBar Style="{StaticResource Megh.Progress.Red}" Value="88"/>
<ProgressBar IsIndeterminate="True"/>
```

## Ring

:::preview
<div class="m-row" style="gap:1.25rem">
  <div class="m-ring" style="--value:72"><span>72%</span></div>
  <div class="m-ring is-green" style="--value:99"><span>99%</span></div>
  <div class="m-ring is-red" style="--value:18"><span>18%</span></div>
  <div class="m-ring m-ring-sm" style="--value:40"><span>40</span></div>
</div>
:::

```html tab=html
<div class="m-ring" style="--value:72"><span>72%</span></div>
<div class="m-ring is-green" style="--value:99"><span>99%</span></div>
<div class="m-ring is-red" style="--value:18"><span>18%</span></div>
<div class="m-ring m-ring-sm" style="--value:40"><span>40</span></div>
```

```tsx tab=react
import { MRing } from '@meghjs/meghui-react';

<MRing value={72} />
<MRing value={99} tone="green" />
<MRing value={18} tone="red" />
<MRing value={40} small>40</MRing>
```

```html tab=angular
<m-ring [value]="72" />
<m-ring [value]="99" tone="green" />
<m-ring [value]="18" tone="red" />
<m-ring [value]="40" small>40</m-ring>
```

The ring shows `value%` unless you give it content of its own. WPF has the bar only.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-progress` with a `<span style="width:…">`, `is-green` / `is-red`, `is-indeterminate`; `m-ring` with `style="--value:…"`, `m-ring-sm`, `is-green` / `is-red` |
| React | `MProgress`: `value` (0–100), `indeterminate`, `tone` (`green` / `red`), `label`; `MRing`: `value`, `small`, `tone`, children replace the label |
| Angular | `m-progress`: `value`, `indeterminate`, `tone`, `label`; `m-ring`: `value`, `small`, `tone` |
| WPF | `ProgressBar` (styled by default), `Megh.Progress.Green` / `.Red`, `IsIndeterminate` |
