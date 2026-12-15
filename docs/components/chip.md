---
title: Chip
icon: bookmark
group: Feedback
order: 7
---

# Chip

A chip is a rounded tag for a value someone picked or can remove: a label on a job, a permission, a
person on a ticket. To let people type new chips, use the chip input (`m-chip-input`).

## Chips

:::preview
<div class="m-row">
  <span class="m-chip">users.view</span>
  <span class="m-chip">billing <button class="m-chip-remove" data-dismiss aria-label="Remove billing"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
  <span class="m-chip">queue <button class="m-chip-remove" data-dismiss aria-label="Remove queue"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
  <span class="m-chip"><span class="m-avatar m-avatar-sm">HI</span> Humasha</span>
  <span class="m-chip"><span class="m-avatar m-avatar-sm m-avatar-dark">JS</span> Jin <button class="m-chip-remove" data-dismiss aria-label="Remove Jin"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
</div>
:::

```html tab=html
<span class="m-chip">users.view</span>
<span class="m-chip">billing
  <button class="m-chip-remove" data-dismiss aria-label="Remove billing"><svg class="m-icon"><use href="#i-x"/></svg></button>
</span>
<span class="m-chip"><span class="m-avatar m-avatar-sm">HI</span> Humasha</span>
```

```tsx tab=react
import { useState } from 'react';
import { MAvatar, MChip } from '@meghjs/meghui-react';

export function JobLabels() {
  const [labels, setLabels] = useState<string[]>(['billing', 'queue']);
  const remove = (label: string) => setLabels((all) => all.filter((l) => l !== label));

  return (
    <>
      <MChip>users.view</MChip>
      {labels.map((l) => <MChip key={l} onRemove={() => remove(l)}>{l}</MChip>)}
      <MChip><MAvatar initials="HI" size="sm" /> Humasha</MChip>
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MAvatar, MChip } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-job-labels',
  imports: [MAvatar, MChip],
  template: `
    <m-chip>users.view</m-chip>
    @for (l of labels(); track l) {
      <m-chip removable [label]="l" (remove)="remove(l)">{{ l }}</m-chip>
    }
    <m-chip><m-avatar initials="HI" size="sm" /> Humasha</m-chip>
  `,
})
export class JobLabels {
  protected readonly labels = signal<string[]>(['billing', 'queue']);

  remove(label: string) {
    this.labels.update((all) => all.filter((l) => l !== label));
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MAvatar, MChip } from '@meghjs/meghui-vue';

const labels = ref<string[]>(['billing', 'queue']);
const remove = (label: string) => { labels.value = labels.value.filter((l) => l !== label); };
</script>

<template>
  <MChip>users.view</MChip>
  <MChip v-for="l in labels" :key="l" @remove="remove(l)">{{ l }}</MChip>
  <MChip><MAvatar initials="HI" size="sm" /> Humasha</MChip>
</template>
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Chip}" Content="users.view"/>
<ContentControl Style="{StaticResource Megh.Chip}" megh:Ui.Icon="user" Content="Humasha"/>
```

`data-dismiss` (from `megh-ui-future.js`) removes the chip in plain HTML. In React, Angular and Vue the
remove button only reports the click; drop the chip from your list to hide it.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-chip`; `m-chip-remove` button (with `data-dismiss` to remove it) |
| React | `onRemove` (shows the × button), `removeLabel`, plus every `<span>` prop |
| Angular | `removable`, `label` (for the button's "Remove …" name), `(remove)` |
| Vue | `removeLabel` (`remove-label`); `@remove` (shows the × button) |
| WPF | `ContentControl Style="{StaticResource Megh.Chip}"`, `megh:Ui.Icon` |
