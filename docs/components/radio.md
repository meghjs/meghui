---
title: Radio
icon: target
group: Forms
order: 6
---

# Radio

Radios pick exactly one option from a short list. Give every radio in a group the same `name`. For
a long list use a [select](select.html); for choices that need a price or a sentence, use
[check cards](check-card.html).

## Radio group

:::preview
<div class="m-field">
  <span class="m-label" id="rad-label">Transport</span>
  <div class="m-check-list" role="radiogroup" aria-labelledby="rad-label">
    <label class="m-check"><input type="radio" name="rad-transport" value="redis" checked> Redis</label>
    <label class="m-check"><input type="radio" name="rad-transport" value="rabbitmq"> RabbitMQ</label>
    <label class="m-check"><input type="radio" name="rad-transport" value="memory"> In memory</label>
    <label class="m-check"><input type="radio" name="rad-transport" value="kafka" disabled> Kafka <span class="m-badge">soon</span></label>
  </div>
</div>
:::

```html tab=html
<div class="m-field">
  <span class="m-label" id="transport-label">Transport</span>
  <div class="m-check-list" role="radiogroup" aria-labelledby="transport-label">
    <label class="m-check"><input type="radio" name="transport" value="redis" checked> Redis</label>
    <label class="m-check"><input type="radio" name="transport" value="rabbitmq"> RabbitMQ</label>
    <label class="m-check"><input type="radio" name="transport" value="memory"> In memory</label>
    <label class="m-check"><input type="radio" name="transport" value="kafka" disabled> Kafka</label>
  </div>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MCheckList, MField, MRadio } from '@meghjs/meghui-react';

const [transport, setTransport] = useState('redis');
const pick = (e: React.ChangeEvent<HTMLInputElement>) => setTransport(e.target.value);

<MField label="Transport" group>
  <MCheckList role="radiogroup">
    <MRadio name="transport" value="redis" label="Redis" checked={transport === 'redis'} onChange={pick} />
    <MRadio name="transport" value="rabbitmq" label="RabbitMQ" checked={transport === 'rabbitmq'} onChange={pick} />
    <MRadio name="transport" value="memory" label="In memory" checked={transport === 'memory'} onChange={pick} />
    <MRadio name="transport" value="kafka" label="Kafka" disabled />
  </MCheckList>
</MField>
```

```html tab=angular
<m-field label="Transport" group>
  <div mCheckList role="radiogroup">
    <m-radio name="transport" value="redis" label="Redis" [(ngModel)]="transport" />
    <m-radio name="transport" value="rabbitmq" label="RabbitMQ" [(ngModel)]="transport" />
    <m-radio name="transport" value="memory" label="In memory" [(ngModel)]="transport" />
    <m-radio name="transport" value="kafka" label="Kafka" [disabled]="true" />
  </div>
</m-field>
```

```vue tab=vue
<template>
  <div class="m-field">
    <span class="m-label" id="transport-label">Transport</span>
    <div class="m-check-list" role="radiogroup" aria-labelledby="transport-label">
      <label class="m-check"><input type="radio" value="redis" v-model="transport"> Redis</label>
      <label class="m-check"><input type="radio" value="rabbitmq" v-model="transport"> RabbitMQ</label>
      <label class="m-check"><input type="radio" value="memory" v-model="transport"> In memory</label>
      <label class="m-check"><input type="radio" value="kafka" disabled> Kafka</label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const transport = ref('redis');
</script>
```

```xml tab=wpf
<TextBlock Style="{StaticResource Megh.Label}" Text="TRANSPORT"/>
<StackPanel>
  <RadioButton GroupName="transport" Content="Redis" IsChecked="{Binding UseRedis}" Margin="0,0,0,10"/>
  <RadioButton GroupName="transport" Content="RabbitMQ" IsChecked="{Binding UseRabbitMq}" Margin="0,0,0,10"/>
  <RadioButton GroupName="transport" Content="In memory" IsChecked="{Binding UseMemory}" Margin="0,0,0,10"/>
  <RadioButton GroupName="transport" Content="Kafka" IsEnabled="False"/>
</StackPanel>
```

In Angular, the same `ngModel` (or one `formControlName`) on every radio holds the chosen `value`.
Without forms, bind `[(selected)]` instead.

## Inline, with descriptions

:::preview
<div class="m-check-list is-inline" role="radiogroup" aria-label="Billing">
  <label class="m-check"><input type="radio" name="rad-billing" checked> <span>Monthly<span class="m-check-desc">Cancel any time</span></span></label>
  <label class="m-check"><input type="radio" name="rad-billing"> <span>Yearly<span class="m-check-desc">Two months free</span></span></label>
</div>
:::

```html tab=html
<div class="m-check-list is-inline" role="radiogroup" aria-label="Billing">
  <label class="m-check"><input type="radio" name="billing" value="monthly" checked> <span>Monthly<span class="m-check-desc">Cancel any time</span></span></label>
  <label class="m-check"><input type="radio" name="billing" value="yearly"> <span>Yearly<span class="m-check-desc">Two months free</span></span></label>
</div>
```

```tsx tab=react
<MCheckList inline role="radiogroup" aria-label="Billing">
  <MRadio name="billing" value="monthly" label="Monthly" description="Cancel any time" checked={billing === 'monthly'} onChange={(e) => setBilling(e.target.value)} />
  <MRadio name="billing" value="yearly" label="Yearly" description="Two months free" checked={billing === 'yearly'} onChange={(e) => setBilling(e.target.value)} />
</MCheckList>
```

```html tab=angular
<div mCheckList inline role="radiogroup" aria-label="Billing" [formGroup]="form">
  <m-radio name="billing" value="monthly" label="Monthly" description="Cancel any time" formControlName="billing" />
  <m-radio name="billing" value="yearly" label="Yearly" description="Two months free" formControlName="billing" />
</div>
```

```xml tab=wpf
<StackPanel Orientation="Horizontal">
  <RadioButton GroupName="billing" Content="Monthly" IsChecked="{Binding IsMonthly}" Margin="0,0,20,0"/>
  <RadioButton GroupName="billing" Content="Yearly" IsChecked="{Binding IsYearly}"/>
</StackPanel>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-check` around `input[type=radio]`, `m-check-desc`, `m-check-sm` / `-lg`, `m-check-list` (+ `is-inline`) with `role="radiogroup"` |
| React | `MRadio`: `label`, `description`, `size`, plus every `<input>` prop (`name`, `value`, `checked`, `onChange`…). `MCheckList`: `inline` |
| Angular | `m-radio`: `name`, `value` (both required), `label`, `description`, `disabled`, `[(selected)]`; works with `ngModel` and reactive forms. `[mCheckList]`: `inline` |
| WPF | `RadioButton` (styled by default), `GroupName`, `IsChecked` |
