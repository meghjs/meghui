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
import { useState, type ChangeEvent } from 'react';
import { MCheckCard, MCheckList } from '@meghjs/meghui-react';

type Plan = 'starter' | 'team' | 'enterprise';

export function PlanPicker() {
  const [plan, setPlan] = useState<Plan>('team');
  const pick = (e: ChangeEvent<HTMLInputElement>) => setPlan(e.target.value as Plan);

  return (
    <MCheckList role="radiogroup" aria-label="Plan">
      <MCheckCard name="plan" value="starter" title="Starter" description="1 worker, 10K jobs a day" meta="$0"
        checked={plan === 'starter'} onChange={pick} />
      <MCheckCard name="plan" value="team" title="Team" description="5 workers, retries, alerts" meta="$29"
        checked={plan === 'team'} onChange={pick} />
      <MCheckCard name="plan" value="enterprise" title="Enterprise" description="Talk to us" meta="—" disabled />
    </MCheckList>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MCheckCard, MCheckList } from '@meghjs/meghui-angular';

type Plan = 'starter' | 'team' | 'enterprise';

@Component({
  selector: 'app-plan-picker',
  imports: [FormsModule, MCheckCard, MCheckList],
  template: `
    <div mCheckList role="radiogroup" aria-label="Plan">
      <m-check-card name="plan" value="starter" title="Starter" description="1 worker, 10K jobs a day" meta="$0" [(ngModel)]="plan" />
      <m-check-card name="plan" value="team" title="Team" description="5 workers, retries, alerts" meta="$29" [(ngModel)]="plan" />
      <m-check-card name="plan" value="enterprise" title="Enterprise" description="Talk to us" meta="—" disabled />
    </div>
  `,
})
export class PlanPicker {
  protected readonly plan = signal<Plan>('team');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCheckCard, MCheckList } from '@meghjs/meghui-vue';

type Plan = 'starter' | 'team' | 'enterprise';

const plan = ref<Plan>('team');
</script>

<template>
  <MCheckList role="radiogroup" aria-label="Plan">
    <MCheckCard v-model="plan" name="plan" value="starter" title="Starter" description="1 worker, 10K jobs a day" meta="$0" />
    <MCheckCard v-model="plan" name="plan" value="team" title="Team" description="5 workers, retries, alerts" meta="$29" />
    <MCheckCard name="plan" value="enterprise" title="Enterprise" description="Talk to us" meta="—" disabled />
  </MCheckList>
</template>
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
chosen `value`. In Vue, every radio card shares one `v-model` the same way.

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
import { useState } from 'react';
import { MCheckCard, MCheckList } from '@meghjs/meghui-react';

export function AddonPicker() {
  const [support, setSupport] = useState<boolean>(true);
  const [audit, setAudit] = useState<boolean>(false);

  return (
    <MCheckList>
      <MCheckCard type="checkbox" title="Priority support" description="Answers within 4 hours" meta="+$19"
        checked={support} onChange={(e) => setSupport(e.target.checked)} />
      <MCheckCard type="checkbox" title="Audit log export" description="Daily CSV to your bucket" meta="+$9"
        checked={audit} onChange={(e) => setAudit(e.target.checked)} />
    </MCheckList>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MCheckCard, MCheckList } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-addon-picker',
  imports: [ReactiveFormsModule, MCheckCard, MCheckList],
  template: `
    <form [formGroup]="addons">
      <div mCheckList>
        <m-check-card type="checkbox" title="Priority support" description="Answers within 4 hours" meta="+$19" formControlName="support" />
        <m-check-card type="checkbox" title="Audit log export" description="Daily CSV to your bucket" meta="+$9" formControlName="audit" />
      </div>
    </form>
  `,
})
export class AddonPicker {
  protected readonly addons = new FormGroup({
    support: new FormControl(true, { nonNullable: true }),
    audit: new FormControl(false, { nonNullable: true }),
  });
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCheckCard, MCheckList } from '@meghjs/meghui-vue';

const support = ref<boolean>(true);
const audit = ref<boolean>(false);
</script>

<template>
  <MCheckList>
    <MCheckCard v-model="support" type="checkbox" title="Priority support" description="Answers within 4 hours" meta="+$19" />
    <MCheckCard v-model="audit" type="checkbox" title="Audit log export" description="Daily CSV to your bucket" meta="+$9" />
  </MCheckList>
</template>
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

A checkbox card's form value is `true` or `false`. Without forms, Angular also takes `[checked]` and
`(checkedChange)`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `label.m-check-card` > `input` (radio or checkbox) + `span` (`strong` title, detail) + optional `span.m-check-meta` |
| React | `MCheckCard`: `type` (`radio` default, `checkbox`), `title`, `description`, `meta`, plus every `<input>` prop (`name`, `value`, `checked`, `onChange`…). `MCheckList`: `inline` |
| Angular | `m-check-card`: `type`, `name`, `value`, `title`, `description`, `meta`, `checked`, `disabled`, `(checkedChange)`; works with `ngModel` and reactive forms. `[mCheckList]`: `inline` |
| Vue | `MCheckCard`: `type`, `title`, `description`, `meta`, `value`, `v-model` (`true` / `false` for a checkbox, the chosen `value` for a radio); slots `title`, `description`, `meta`; other attrs (`name`, `disabled`) go on the `<input>`. `MCheckList`: `inline` |
| WPF | `Megh.CheckCard` style on a `RadioButton` or `CheckBox`; the content is the card |
