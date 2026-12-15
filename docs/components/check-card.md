---
title: Check card
icon: layers
group: Forms
order: 10
---

# Check card

A check card is a radio or checkbox drawn as a bordered card, with a title, a line of detail and
an optional price or value on the right. Use it for plans, tiers and other choices that need
explaining.

## Pick a plan

:::preview
<div class="m-field">
  <span class="m-label">Plan</span>
  <div class="m-check-list" role="radiogroup" aria-label="Plan">
    <label class="m-check-card"><input type="radio" name="cc-plan" value="starter"><span><strong>Starter</strong><span class="m-muted m-text-sm">1 worker, 10K jobs a day</span></span><span class="m-check-meta">$0</span></label>
    <label class="m-check-card"><input type="radio" name="cc-plan" value="team" checked><span><strong>Team</strong><span class="m-muted m-text-sm">5 workers, retries, alerts</span></span><span class="m-check-meta">$29</span></label>
    <label class="m-check-card"><input type="radio" name="cc-plan" value="enterprise" disabled><span><strong>Enterprise</strong><span class="m-muted m-text-sm">Talk to us</span></span><span class="m-check-meta">—</span></label>
  </div>
</div>
:::

```html tab=html
<div class="m-check-list" role="radiogroup" aria-label="Plan">
  <label class="m-check-card">
    <input type="radio" name="plan" value="starter">
    <span><strong>Starter</strong><span class="m-muted m-text-sm">1 worker, 10K jobs a day</span></span>
    <span class="m-check-meta">$0</span>
  </label>
  <label class="m-check-card">
    <input type="radio" name="plan" value="team" checked>
    <span><strong>Team</strong><span class="m-muted m-text-sm">5 workers, retries, alerts</span></span>
    <span class="m-check-meta">$29</span>
  </label>
  <label class="m-check-card">
    <input type="radio" name="plan" value="enterprise" disabled>
    <span><strong>Enterprise</strong><span class="m-muted m-text-sm">Talk to us</span></span>
    <span class="m-check-meta">—</span>
  </label>
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MCheckCard, MCheckList } from '@meghjs/meghui-react';

const [plan, setPlan] = useState('team');
const pick = (e: React.ChangeEvent<HTMLInputElement>) => setPlan(e.target.value);

<MCheckList role="radiogroup" aria-label="Plan">
  <MCheckCard name="plan" value="starter" title="Starter" description="1 worker, 10K jobs a day" meta="$0" checked={plan === 'starter'} onChange={pick} />
  <MCheckCard name="plan" value="team" title="Team" description="5 workers, retries, alerts" meta="$29" checked={plan === 'team'} onChange={pick} />
  <MCheckCard name="plan" value="enterprise" title="Enterprise" description="Talk to us" meta="—" disabled />
</MCheckList>
```

```html tab=angular
<div mCheckList role="radiogroup" aria-label="Plan">
  <m-check-card name="plan" value="starter" title="Starter" description="1 worker, 10K jobs a day" meta="$0" [(ngModel)]="plan" />
  <m-check-card name="plan" value="team" title="Team" description="5 workers, retries, alerts" meta="$29" [(ngModel)]="plan" />
  <m-check-card name="plan" value="enterprise" title="Enterprise" description="Talk to us" meta="—" [disabled]="true" />
</div>
```

```vue tab=vue
<template>
  <div class="m-check-list" role="radiogroup" aria-label="Plan">
    <label v-for="p in plans" :key="p.value" class="m-check-card">
      <input type="radio" name="plan" :value="p.value" v-model="plan" :disabled="p.disabled">
      <span><strong>{{ p.title }}</strong><span class="m-muted m-text-sm">{{ p.description }}</span></span>
      <span class="m-check-meta">{{ p.price }}</span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const plan = ref('team');
const plans = [
  { value: 'starter', title: 'Starter', description: '1 worker, 10K jobs a day', price: '$0' },
  { value: 'team', title: 'Team', description: '5 workers, retries, alerts', price: '$29' },
  { value: 'enterprise', title: 'Enterprise', description: 'Talk to us', price: '—', disabled: true },
];
</script>
```

```xml tab=wpf
<RadioButton Style="{StaticResource Megh.CheckCard}" GroupName="plan" IsChecked="{Binding IsTeamPlan}">
  <DockPanel>
    <TextBlock Style="{StaticResource Megh.Code}" Text="$29" DockPanel.Dock="Right" Foreground="{DynamicResource Megh.TextStrong}"/>
    <StackPanel>
      <TextBlock Style="{StaticResource Megh.Strong}" Text="Team"/>
      <TextBlock Style="{StaticResource Megh.Small}" Text="5 workers, retries, alerts"/>
    </StackPanel>
  </DockPanel>
</RadioButton>
```

In Angular, every radio card in the group shares one `ngModel` (or `formControlName`) that holds the
chosen `value`.

## Checkbox cards

:::preview
<div class="m-check-list">
  <label class="m-check-card"><input type="checkbox" checked><span><strong>Priority support</strong><span class="m-muted m-text-sm">Answers within 4 hours</span></span><span class="m-check-meta">+$19</span></label>
  <label class="m-check-card"><input type="checkbox"><span><strong>Audit log export</strong><span class="m-muted m-text-sm">Daily CSV to your bucket</span></span><span class="m-check-meta">+$9</span></label>
</div>
:::

```html tab=html
<label class="m-check-card">
  <input type="checkbox" name="addons" value="support" checked>
  <span><strong>Priority support</strong><span class="m-muted m-text-sm">Answers within 4 hours</span></span>
  <span class="m-check-meta">+$19</span>
</label>
```

```tsx tab=react
<MCheckCard type="checkbox" title="Priority support" description="Answers within 4 hours" meta="+$19"
  checked={support} onChange={(e) => setSupport(e.target.checked)} />
```

```html tab=angular
<m-check-card type="checkbox" title="Priority support" description="Answers within 4 hours" meta="+$19" formControlName="support" />

<!-- without forms -->
<m-check-card type="checkbox" title="Priority support" [checked]="support()" (checkedChange)="support.set($event)" />
```

```xml tab=wpf
<CheckBox Style="{StaticResource Megh.CheckCard}" IsChecked="{Binding PrioritySupport}">
  <DockPanel>
    <TextBlock Style="{StaticResource Megh.Code}" Text="+$19" DockPanel.Dock="Right"/>
    <StackPanel>
      <TextBlock Style="{StaticResource Megh.Strong}" Text="Priority support"/>
      <TextBlock Style="{StaticResource Megh.Small}" Text="Answers within 4 hours"/>
    </StackPanel>
  </DockPanel>
</CheckBox>
```

A checkbox card's form value is `true` or `false`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-check-card` > `input` (radio or checkbox) + `span` (`strong` title, detail) + optional `span.m-check-meta` |
| React | `MCheckCard`: `type` (`radio` default, `checkbox`), `title`, `description`, `meta`, plus every `<input>` prop (`name`, `value`, `checked`, `onChange`…) |
| Angular | `m-check-card`: `type`, `name`, `value`, `title`, `description`, `meta`, `checked`, `disabled`, `(checkedChange)`; works with `ngModel` and reactive forms |
| WPF | `Megh.CheckCard` style on a `RadioButton` or `CheckBox`; the content is the card |
