---
title: Chip input
icon: tag
group: Forms
order: 24
---

# Chip input

A field that holds a list of tags as chips. Use it for free-form labels, such as tags on a job or
email addresses to invite. For a fixed list of choices, use a [search select](search-select.html).

## Tags

:::preview
<div class="m-field">
  <label class="m-label" for="ci-tags">Tags</label>
  <div class="m-chip-input">
    <span class="m-chip">billing <button class="m-chip-remove" data-dismiss aria-label="Remove billing"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
    <span class="m-chip">queue <button class="m-chip-remove" data-dismiss aria-label="Remove queue"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
    <input id="ci-tags" placeholder="Add a tag">
  </div>
</div>
:::

```html tab=html
<div class="m-chip-input">
  <span class="m-chip">billing <button class="m-chip-remove" data-dismiss aria-label="Remove billing"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
  <span class="m-chip">queue <button class="m-chip-remove" data-dismiss aria-label="Remove queue"><svg class="m-icon"><use href="#i-x"/></svg></button></span>
  <input id="tags" placeholder="Add a tag">
</div>
```

```tsx tab=react
import { useState } from 'react';
import { MChipInput, MField } from '@meghjs/meghui-react';

export function JobTags() {
  const [tags, setTags] = useState<string[]>(['billing', 'queue']);

  return (
    <MField label="Tags" help={`${tags.length} tags`}>
      <MChipInput value={tags} onChange={setTags} placeholder="Add a tag" />
    </MField>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MChipInput, MField } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-job-tags',
  imports: [FormsModule, MChipInput, MField],
  template: `
    <m-field label="Tags" for="tags" [help]="tags().length + ' tags'">
      <m-chip-input id="tags" name="tags" placeholder="Add a tag" [(ngModel)]="tags" />
    </m-field>
  `,
})
export class JobTags {
  protected readonly tags = signal<string[]>(['billing', 'queue']);
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MChipInput, MField } from '@meghjs/meghui-vue';

const tags = ref<string[]>(['billing', 'queue']);
</script>

<template>
  <MField label="Tags" :help="`${tags.length} tags`">
    <MChipInput v-model="tags" placeholder="Add a tag" />
  </MField>
</template>
```

In React, Angular and Vue, Enter or a comma adds a tag, Backspace in the empty box removes the last
one, and × removes one. Duplicates are refused unless you allow them (React and Vue `duplicates`,
Angular `[unique]="false"`). In plain HTML the markup is the look only: `data-dismiss` on × removes a
chip, and your code adds new ones.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-chip-input` with `.m-chip` children (`.m-chip-remove[data-dismiss]`) and a bare `input` |
| React | `MChipInput`: `value`, `defaultValue`, `onChange`, `placeholder`, `id`, `duplicates` |
| Angular | `<m-chip-input>`: `[(value)]` or `ngModel`, `placeholder`, `id`, `name` (posts the tags comma-separated), `ariaLabel`, `unique`, `disabled` |
| Vue | `MChipInput`: `v-model` (`string[]`), `placeholder`, `id`, `duplicates`; `@change` |
