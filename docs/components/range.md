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

export function WorkerReplicas() {
  const [workers, setWorkers] = useState<number>(4);

  return (
    <MField label={<>Worker replicas <span className="m-mono m-text-accent">{workers}</span></>}>
      <MRange min={1} max={16} value={workers} onChange={(e) => setWorkers(e.target.valueAsNumber)} />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MField, MRange } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-worker-replicas',
  imports: [FormsModule, MField, MRange],
  template: `
    <m-field label="Worker replicas" for="workers">
      <span mLabelExtra class="m-mono m-text-accent">&nbsp;{{ workers() }}</span>
      <input type="range" mRange id="workers" min="1" max="16" [(ngModel)]="workers" />
    </m-field>
  `,
})
export class WorkerReplicas {
  protected readonly workers = signal(4);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MField, MRange } from '@meghjs/meghui-vue';

const workers = ref(4);
</script>

<template>
  <MField>
    <template #label>Worker replicas <span class="m-mono m-text-accent">{{ workers }}</span></template>
    <MRange v-model="workers" min="1" max="16" />
  </MField>
</template>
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

In Angular the range works with `ngModel` and reactive forms like any native input, and an element
marked `mLabelExtra` inside `m-field` goes at the end of the label. In React and Vue, `MRange` inside
`MField` takes its `id`, `required`, `aria-describedby` (the help or error text) and `aria-invalid`
from the field, like the other inputs.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `input[type=range].m-range` with `min`, `max`, `step`, `value` |
| React | `MRange`: every `<input>` prop (`min`, `max`, `step`, `value`, `onChange`…); takes `id`, `required`, `aria-describedby` and `aria-invalid` from `MField` |
| Angular | `input[type=range][mRange]` |
| Vue | `MRange`: `v-model` (a number); other attrs (`min`, `max`, `step`…) go on the `<input>`; takes `id`, `required`, `aria-describedby` and `aria-invalid` from `MField` |
| WPF | `Slider` (styled by default), `Minimum`, `Maximum`, `Value` |
