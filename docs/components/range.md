---
title: Range
icon: sliders
group: Forms
order: 8
---

# Range

A slider for picking a number between a minimum and a maximum, when the exact value matters less
than its rough size. Show the current value next to the label.

## Pick a number

:::preview
<div class="m-field">
  <label class="m-label" for="rng-workers">Worker replicas <span class="m-mono m-text-accent">4</span></label>
  <input type="range" class="m-range" id="rng-workers" min="1" max="16" value="4">
</div>
:::

```html tab=html
<div class="m-field">
  <label class="m-label" for="workers">Worker replicas <span class="m-mono m-text-accent" id="workers-out">4</span></label>
  <input type="range" class="m-range" id="workers" min="1" max="16" value="4"
         oninput="document.getElementById('workers-out').textContent = this.value">
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MField, MRange } from '@meghjs/meghui-react';

const [workers, setWorkers] = useState(4);

<MField label={<>Worker replicas <span className="m-mono m-text-accent">{workers}</span></>}>
  <MRange min={1} max={16} value={workers} onChange={(e) => setWorkers(Number(e.target.value))} />
</MField>
```

```html tab=angular
<div class="m-field">
  <label class="m-label" for="workers">Worker replicas <span class="m-mono m-text-accent">{{ workers }}</span></label>
  <input type="range" mRange id="workers" min="1" max="16" [(ngModel)]="workers" />
</div>
```

```vue tab=vue
<template>
  <div class="m-field">
    <label class="m-label" for="workers">Worker replicas <span class="m-mono m-text-accent">{{ workers }}</span></label>
    <input type="range" class="m-range" id="workers" min="1" max="16" v-model.number="workers">
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const workers = ref(4);
</script>
```

```xml tab=wpf
<DockPanel>
  <TextBlock Style="{StaticResource Megh.Code}" DockPanel.Dock="Right" Foreground="{DynamicResource Megh.Accent}"
             Text="{Binding Value, ElementName=Workers, StringFormat={}{0:0}}"/>
  <TextBlock Style="{StaticResource Megh.Label}" Text="WORKER REPLICAS"/>
</DockPanel>
<Slider x:Name="Workers" Minimum="1" Maximum="16" IsSnapToTickEnabled="True" TickFrequency="1"
        Value="{Binding WorkerReplicas}"/>
```

In Angular the range works with `ngModel` and reactive forms like any native input.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `input[type=range].m-range` with `min`, `max`, `step`, `value` |
| React | `MRange`: every `<input>` prop (`min`, `max`, `step`, `value`, `onChange`…); takes its `id` from `MField` |
| Angular | `input[type=range][mRange]` |
| WPF | `Slider` (styled by default), `Minimum`, `Maximum`, `Value` |
