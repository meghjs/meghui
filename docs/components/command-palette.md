---
title: Command palette
icon: search
group: Overlays
order: 4
---

# Command palette

The command palette lets people jump to a page or run an action from the keyboard. Type to filter, arrows
to move, Enter to run, Esc to close. It usually opens with Ctrl+K (⌘K on a Mac).

## Pages and actions

:::preview
<button class="m-btn m-btn-lg" data-command-open="doc-command"><svg class="m-icon"><use href="#i-search"/></svg> Search or run a command…</button>

<dialog class="m-command" id="doc-command" data-command aria-label="Command palette">
  <div class="m-command-input"><svg class="m-icon"><use href="#i-search"/></svg><input type="text" placeholder="Search pages, jobs, commands…" aria-label="Search commands" role="combobox" aria-expanded="true" aria-controls="doc-command-list" autocomplete="off"><kbd>Esc</kbd></div>
  <ul class="m-command-list" id="doc-command-list" role="listbox">
    <li class="m-command-group" role="presentation">Pages</li>
    <li class="m-command-item" role="option" data-keywords="home overview"><svg class="m-icon"><use href="#i-dashboard"/></svg> Dashboard <span class="m-list-meta">G D</span></li>
    <li class="m-command-item" role="option" data-keywords="queue"><svg class="m-icon"><use href="#i-layers"/></svg> Jobs <span class="m-list-meta">G J</span></li>
    <li class="m-command-item" role="option" data-keywords="process"><svg class="m-icon"><use href="#i-server"/></svg> Workers <span class="m-list-meta">G W</span></li>
    <li class="m-command-group" role="presentation">Actions</li>
    <li class="m-command-item" role="option" data-keywords="dispatch new"><svg class="m-icon"><use href="#i-zap"/></svg> Dispatch a job</li>
    <li class="m-command-item" role="option" data-keywords="retry failed"><svg class="m-icon"><use href="#i-refresh"/></svg> Retry failed jobs</li>
  </ul>
  <div class="m-command-empty" hidden>Nothing matches. Try “jobs”.</div>
  <div class="m-command-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div>
</dialog>
:::

```html tab=html
<button class="m-btn" data-command-open="cmd">Search or run a command…</button>

<dialog class="m-command" id="cmd" data-command data-hotkey="k" aria-label="Command palette">
  <div class="m-command-input">
    <svg class="m-icon"><use href="#i-search"/></svg>
    <input type="text" placeholder="Search pages, jobs, commands…" aria-label="Search commands"
           role="combobox" aria-expanded="true" aria-controls="cmd-list" autocomplete="off">
    <kbd>Esc</kbd>
  </div>
  <ul class="m-command-list" id="cmd-list" role="listbox">
    <li class="m-command-group" role="presentation">Pages</li>
    <li class="m-command-item" role="option" data-keywords="queue"><a href="/jobs"><svg class="m-icon"><use href="#i-layers"/></svg> Jobs</a> <span class="m-list-meta">G J</span></li>
    <li class="m-command-group" role="presentation">Actions</li>
    <li class="m-command-item" role="option" data-keywords="retry failed"><button type="button" onclick="retryFailed()"><svg class="m-icon"><use href="#i-refresh"/></svg> Retry failed jobs</button></li>
  </ul>
  <div class="m-command-empty" hidden>Nothing matches.</div>
  <div class="m-command-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div>
</dialog>
```

```tsx tab=react
import { useState } from 'react';
import { MButton, MCommandPalette, type CommandItem } from '@meghjs/meghui-react';

export function AppCommands({ retryFailed }: { retryFailed: () => void }) {
  const [open, setOpen] = useState(false);
  const commands: CommandItem[] = [
    { group: 'Pages', label: 'Dashboard', icon: 'dashboard', keywords: 'home overview', meta: 'G D', href: '/' },
    { group: 'Pages', label: 'Jobs', icon: 'layers', keywords: 'queue', meta: 'G J', href: '/jobs' },
    { group: 'Actions', label: 'Retry failed jobs', icon: 'refresh', keywords: 'retry failed', onRun: retryFailed },
  ];

  return (
    <>
      <MButton icon="search" onClick={() => setOpen(true)}>Search or run a command…</MButton>
      <MCommandPalette items={commands} open={open} onOpenChange={setOpen} hotkey="k" placeholder="Search pages, jobs, commands…" />
    </>
  );
}
```

```ts tab=angular
import { Component, output, signal } from '@angular/core';
import { MButton, MCommandPalette, MIcon, type CommandItem } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-commands',
  imports: [MButton, MCommandPalette, MIcon],
  template: `
    <button mButton (click)="palette.set(true)"><m-icon name="search" /> Search or run a command…</button>
    <m-command-palette
      [(open)]="palette"
      hotkey="k"
      [items]="commands"
      placeholder="Search pages, jobs, commands…"
      (select)="ran.emit($event)" />
  `,
})
export class AppCommands {
  readonly retryFailed = output<void>();
  readonly ran = output<CommandItem>();
  protected readonly palette = signal(false);
  protected readonly commands: CommandItem[] = [
    { group: 'Pages', label: 'Dashboard', icon: 'dashboard', keywords: 'home overview', meta: 'G D', href: '/' },
    { group: 'Pages', label: 'Jobs', icon: 'layers', keywords: 'queue', meta: 'G J', href: '/jobs' },
    { group: 'Actions', label: 'Retry failed jobs', icon: 'refresh', keywords: 'retry failed', action: () => this.retryFailed.emit() },
  ];
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MCommandPalette, type CommandItem } from '@meghjs/meghui-vue';

const emit = defineEmits<{ retryFailed: [] }>();
const open = ref(false);
const commands: CommandItem[] = [
  { group: 'Pages', label: 'Dashboard', icon: 'dashboard', keywords: 'home overview', meta: 'G D', href: '/' },
  { group: 'Pages', label: 'Jobs', icon: 'layers', keywords: 'queue', meta: 'G J', href: '/jobs' },
  { group: 'Actions', label: 'Retry failed jobs', icon: 'refresh', keywords: 'retry failed', onRun: () => emit('retryFailed') },
];
</script>

<template>
  <MButton icon="search" @click="open = true">Search or run a command…</MButton>
  <MCommandPalette v-model:open="open" :items="commands" hotkey="k" placeholder="Search pages, jobs, commands…" />
</template>
```

```xml tab=wpf
<Window …>
  <megh:CommandPalette.Palette>
    <megh:CommandPalette ItemInvoked="RunCommand" Placeholder="Search pages, jobs, commands…">
      <megh:CommandItem Group="Pages" Title="Dashboard" Icon="dashboard" Keywords="home overview" Shortcut="G D" Tag="dashboard"/>
      <megh:CommandItem Group="Pages" Title="Jobs" Icon="layers" Keywords="queue" Shortcut="G J" Tag="jobs"/>
      <megh:CommandItem Group="Actions" Title="Retry failed jobs" Icon="refresh" Command="{Binding RetryFailed}"/>
    </megh:CommandPalette>
  </megh:CommandPalette.Palette>
```

Items match on their text and `data-keywords`, accents ignored; a group hides when none of its items match.
A click or Enter on an item clicks the link or button inside it, then closes the palette.

## Opening it

`data-hotkey="k"` opens the palette with Ctrl/⌘+K from anywhere on the page, and `data-command-open="id"`
on a button opens it on click. From code call `meghCommand.open('cmd')`. In React, Angular and Vue bind
`open` (`open` / `onOpenChange`, `[(open)]` or `v-model:open`); in WPF the palette binds `Hotkey` (default Ctrl+K) on the
window it is attached to, and `Open()` shows it from code.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dialog.m-command[data-command]`, `data-hotkey`; `m-command-input`, `m-command-list`, `m-command-group`, `m-command-item` (`data-keywords`), `m-command-empty`, `m-command-foot`; `data-command-open="id"`; `meghCommand.open(id)` |
| React | `MCommandPalette`: `items`, `open`, `defaultOpen`, `onOpenChange`, `hotkey`, `placeholder`, `emptyText`, `footer`, `id`, `className`, `aria-label`; items: `label`, `icon`, `group`, `keywords`, `meta`, `onRun`, `href`, `id` |
| Angular | `<m-command-palette>`: `items`, `[(open)]`, `hotkey`, `placeholder`, `label`, `inputLabel`, `emptyText`, `(select)`; items: `label`, `icon`, `group`, `keywords`, `meta`, `href`, `action`, `id` |
| Vue | `MCommandPalette`: `items`, `v-model:open`, `defaultOpen`, `hotkey`, `placeholder`, `emptyText` (or `#emptyText` slot), `footer` (or `#footer` slot; `false` hides it), `id`; items: `label`, `icon`, `group`, `keywords`, `meta`, `onRun`, `href`, `id` |
| WPF | `CommandPalette.Palette` (attached), `CommandPalette`: `Placeholder`, `EmptyText`, `Query`, `Hotkey`, `ItemInvoked`, `Open()`, `Close()`; `CommandItem`: `Title`, `Icon`, `Group`, `Keywords`, `Shortcut`, `Command`, `CommandParameter`, `Action`, `Tag` |
