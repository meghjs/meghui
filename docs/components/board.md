---
title: Board
icon: kanban
group: Data display
order: 5
---

# Board

A board (kanban) shows cards in columns by state: tasks by stage, jobs by status. Cards can be dragged
within and between columns with the mouse, touch or keyboard, and a column can have a work-in-progress limit.

## Drag and drop

:::preview
<div class="m-board" data-board>
  <div class="m-board-col" data-column="todo">
    <div class="m-board-col-head"><svg class="m-icon"><use href="#i-square"/></svg> <span class="m-board-col-title">To do</span> <span class="m-badge" data-count></span></div>
    <div class="m-board-list">
      <div class="m-board-card" data-id="T-142"><div class="m-board-tags"><span class="m-board-tag m-s-1">core</span></div><strong>Transport layer: retry with backoff</strong><div class="m-row"><span class="m-mono">T-142</span><span class="m-spacer"></span><span class="m-avatar m-avatar-sm">HI</span></div></div>
      <div class="m-board-card" data-id="T-145"><div class="m-board-tags"><span class="m-board-tag m-s-2">ui-kit</span></div><strong>Calendar: drag to reschedule</strong><div class="m-row"><span class="m-mono">T-145</span></div></div>
      <div class="m-board-card" data-id="T-140" data-locked><div class="m-board-tags"><span class="m-board-tag m-s-other">blocked</span></div><strong>Upgrade to Node 24 LTS</strong><div class="m-row"><svg class="m-icon"><use href="#i-lock"/></svg> <span>waiting on hosting</span></div></div>
    </div>
  </div>
  <div class="m-board-col" data-column="doing" data-limit="2">
    <div class="m-board-col-head"><span class="m-dot m-text-accent"></span> <span class="m-board-col-title">In progress</span> <span class="m-badge" data-count></span></div>
    <div class="m-board-list">
      <div class="m-board-card" data-id="T-138"><div class="m-board-tags"><span class="m-board-tag m-s-1">core</span></div><strong>Broadcast listeners over Redis</strong><div class="m-progress m-mt-1"><span style="width:70%"></span></div><div class="m-row"><span class="m-mono">T-138</span><span class="m-spacer"></span><span class="m-avatar m-avatar-sm m-avatar-red">MK</span></div></div>
    </div>
  </div>
  <div class="m-board-col" data-column="done">
    <div class="m-board-col-head"><svg class="m-icon"><use href="#i-check-circle"/></svg> <span class="m-board-col-title">Done</span> <span class="m-badge m-badge-success" data-count></span></div>
    <div class="m-board-list">
      <div class="m-board-card is-done" data-id="T-133"><strong>Queue workers start at boot</strong><div class="m-row"><span class="m-mono">T-133</span></div></div>
    </div>
  </div>
</div>
:::

```html tab=html
<div class="m-board" data-board id="sprint">
  <div class="m-board-col" data-column="todo">
    <div class="m-board-col-head">
      <svg class="m-icon"><use href="#i-square"/></svg> <span class="m-board-col-title">To do</span> <span class="m-badge" data-count></span>
    </div>
    <div class="m-board-list">
      <div class="m-board-card" data-id="T-142">
        <div class="m-board-tags"><span class="m-board-tag m-s-1">core</span></div>
        <strong>Transport layer: retry with backoff</strong>
        <div class="m-row"><span class="m-mono">T-142</span></div>
      </div>
      <div class="m-board-card" data-id="T-140" data-locked><strong>Upgrade to Node 24 LTS</strong></div>
    </div>
    <button class="m-board-add"><svg class="m-icon"><use href="#i-plus"/></svg> Add card</button>
  </div>
  <div class="m-board-col" data-column="doing" data-limit="2">
    <div class="m-board-col-head">
      <span class="m-dot m-text-accent"></span> <span class="m-board-col-title">In progress</span> <span class="m-badge" data-count></span>
    </div>
    <div class="m-board-list"></div>
  </div>
</div>

<script>
  document.getElementById('sprint').addEventListener('megh:board-move', (e) => {
    const { id, from, to, index, revert } = e.detail;
    fetch(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ column: to, index }) })
      .then((r) => { if (!r.ok) revert(); });
  });
</script>
```

```tsx tab=react
import { useState } from 'react';
import { MBoard, type BoardCard, type BoardColumn, type BoardMove } from '@meghjs/meghui-react';

interface Task extends BoardCard { title: string }

const columns: BoardColumn[] = [
  { id: 'todo', title: 'To do', icon: 'square' },
  { id: 'doing', title: 'In progress', limit: 2, lead: <span className="m-dot m-text-accent" /> },
  { id: 'done', title: 'Done', icon: 'check-circle', countVariant: 'success' },
];

interface SprintBoardProps {
  initial: Task[];
  moveTask: (id: string, column: string, index: number) => Promise<boolean>;
}

export function SprintBoard({ initial, moveTask }: SprintBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initial);

  function addTask(column: string) {
    setTasks((t) => [...t, { id: `T-${t.length + 200}`, column, title: 'New task' }]);
  }

  return (
    <MBoard<Task>
      columns={columns}
      cards={tasks}
      onCardsChange={setTasks}
      renderCard={(t) => <><strong>{t.title}</strong><div className="m-row"><span className="m-mono">{t.id}</span></div></>}
      onMove={(m: BoardMove<Task>) => moveTask(m.id, m.to, m.index)}
      onAdd={addTask}
    />
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { MBoard, MBoardCardTemplate, type BoardCard, type BoardColumn, type BoardMove } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-sprint-board',
  imports: [MBoard, MBoardCardTemplate],
  template: `
    <m-board [columns]="columns" [(cards)]="tasks" [accept]="saveMove" (move)="moved($event)" addable (add)="newTask($event)">
      <ng-template mBoardCard let-card>
        <strong>{{ card.title }}</strong>
        <div class="m-row"><span class="m-mono">{{ card.id }}</span></div>
      </ng-template>
    </m-board>
  `,
})
export class SprintBoard {
  readonly moveTask = input.required<(id: string, column: string, index: number) => Promise<boolean>>();
  protected readonly columns: BoardColumn[] = [
    { id: 'todo', title: 'To do', icon: 'square' },
    { id: 'doing', title: 'In progress', limit: 2, dot: 'm-text-accent' },
    { id: 'done', title: 'Done', icon: 'check-circle', countVariant: 'success' },
  ];
  protected readonly tasks = signal<BoardCard[]>([
    { id: 'T-142', column: 'todo', title: 'Transport layer: retry with backoff' },
    { id: 'T-138', column: 'doing', title: 'Broadcast listeners over Redis' },
  ]);
  protected readonly saveMove = (m: Omit<BoardMove, 'revert'>) => this.moveTask()(m.id, m.to, m.index);

  moved(m: BoardMove): void {
    console.log(`${m.id}: ${m.from} → ${m.to}`);
  }

  newTask(column: string): void {
    this.tasks.update((t) => [...t, { id: `T-${t.length + 200}`, column, title: 'New task' }]);
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { h, ref } from 'vue';
import { MBoard, type BoardCard, type BoardColumn, type BoardMove } from '@meghjs/meghui-vue';

interface Task extends BoardCard { title: string }

const props = defineProps<{
  initial: Task[];
  moveTask: (id: string, column: string, index: number) => Promise<boolean>;
}>();

const columns: BoardColumn[] = [
  { id: 'todo', title: 'To do', icon: 'square' },
  { id: 'doing', title: 'In progress', limit: 2, lead: h('span', { class: 'm-dot m-text-accent' }) },
  { id: 'done', title: 'Done', icon: 'check-circle', countVariant: 'success' },
];
const tasks = ref<Task[]>(props.initial);

function onMove(m: BoardMove<Task>) {
  return props.moveTask(m.id, m.to, m.index);
}

function addTask(column: string) {
  tasks.value.push({ id: `T-${tasks.value.length + 200}`, column, title: 'New task' });
}
</script>

<template>
  <MBoard v-model="tasks" :columns="columns" @move="onMove" @add="addTask">
    <template #card="{ card }">
      <strong>{{ card.title }}</strong>
      <div class="m-row"><span class="m-mono">{{ card.id }}</span></div>
    </template>
  </MBoard>
</template>
```

Mouse drags start after 6px; touch after a short press, so the board still scrolls. From the keyboard,
focus a card and press Space to lift it, arrows to move it, Space to drop and Escape to cancel; each step is
read out to screen readers.

## Limits, locked cards and events

- `data-limit="3"` on a column: the `[data-count]` badge shows "2 / 3", turns amber when full, and a full
  column refuses drops.
- `data-locked` on a card stops it from moving; `[data-drag-handle]` inside a card makes only that part
  start a drag.
- `megh:board-move` fires on the board with `{ card, id, from, to, fromIndex, index, revert }`.
  `preventDefault()` refuses the move; call `revert()` later if the server says no.
- `meghBoard.refresh(board)` recounts after you add or remove cards yourself.

In React return `false` (or a Promise of `false`) from `onMove` to put the card back; in Vue do the same from
the `@move` handler (a function prop, so its return value is seen); in Angular from `accept`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-board[data-board]`, `.m-board-col[data-column]` (`data-limit`), `.m-board-col-head`, `.m-board-col-title`, `[data-count]`, `.m-board-list`, `.m-board-card[data-id]` (`data-locked`, `is-done`), `[data-drag-handle]`, `.m-board-tags` / `.m-board-tag.m-s-N`, `.m-board-add`; `megh:board-move`, `meghBoard.refresh()` |
| React | `MBoard`: `columns` (`id`, `title`, `limit`, `icon`, `lead`, `countVariant`, `name`), `cards` / `defaultCards` (`id`, `column`, `locked`, `name`), `onCardsChange`, `renderCard`, `cardClassName`, `onMove`, `onAdd`, `addLabel`, `list` |
| Angular | `<m-board>`: `columns` (`id`, `title`, `icon`, `dot`, `limit`, `countVariant`), `[(cards)]` (`id`, `column`, `title`, `name`, `locked`, `done`, `class`), `accept`, `(move)`, `addable`, `addLabel`, `(add)`; `ng-template[mBoardCard]` |
| Vue | `MBoard`: `columns` (`id`, `title`, `limit`, `icon`, `lead`, `countVariant`, `name`), `v-model` / `default-cards` (`id`, `column`, `locked`, `name`), `render-card` or slot `#card="{ card }"`, `card-class-name`, `@move` (return `false` to refuse), `@add`, `add-label` (or `#addLabel`), `list` |
