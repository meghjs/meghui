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
import { MChipInput, MField } from '@meghjs/meghui-react';

<MField label="Tags">
  <MChipInput value={tags} onChange={setTags} placeholder="Add a tag" />
</MField>
```

```html tab=angular
<m-field label="Tags" for="tags">
  <m-chip-input id="tags" name="tags" placeholder="Add a tag" [(ngModel)]="tags" />
</m-field>
```

In React and Angular, Enter or a comma adds a tag, Backspace in the empty box removes the last one, and
× removes one. Duplicates are refused unless you allow them (React `duplicates`, Angular
`[unique]="false"`). In plain HTML the markup is the look only: `data-dismiss` on × removes a chip,
and your code adds new ones.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-chip-input` with `.m-chip` children (`.m-chip-remove[data-dismiss]`) and a bare `input` |
| React | `MChipInput`: `value`, `defaultValue`, `onChange`, `placeholder`, `id`, `duplicates` |
| Angular | `<m-chip-input>`: `[(value)]` or `ngModel`, `placeholder`, `id`, `name` (posts the tags comma-separated), `ariaLabel`, `unique`, `disabled` |
