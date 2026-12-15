---
title: Animate
icon: sparkles
group: Motion
order: 1
---

# Animate

Entrances that play once when an element scrolls into view, plus one-shot and looping animation
classes you can replay from code. Everything stops under `prefers-reduced-motion`, and content
only starts hidden once the kit's script runs.

## Reveal on scroll

:::preview
<div class="docs-block m-grid m-grid-3">
  <div class="m-card m-card-body" data-animate="up"><strong>up</strong><p class="m-muted m-text-sm m-m-0">Rises into place</p></div>
  <div class="m-card m-card-body" data-animate="scale" data-animate-delay="120"><strong>scale</strong><p class="m-muted m-text-sm m-m-0">Grows in</p></div>
  <div class="m-card m-card-body" data-animate="blur" data-animate-delay="240"><strong>blur</strong><p class="m-muted m-text-sm m-m-0">Comes into focus</p></div>
</div>
:::

```html tab=html
<div class="m-card m-card-body" data-animate="up">Orders</div>
<div class="m-card m-card-body" data-animate="scale" data-animate-delay="120">Revenue</div>
<div class="m-card m-card-body" data-animate="blur" data-animate-delay="240">Uptime</div>
```

```tsx tab=react
import { MAnimate } from '@meghjs/meghui-react';

export function RevealCards() {
  return (
    <>
      <MAnimate className="m-card m-card-body">Orders</MAnimate>
      <MAnimate kind="scale" delay={120} className="m-card m-card-body">Revenue</MAnimate>
      <MAnimate kind="blur" delay={240} as="section" className="m-card m-card-body">Uptime</MAnimate>
    </>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MAnimate } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-reveal-cards',
  imports: [MAnimate],
  template: `
    <div mAnimate class="m-card m-card-body">Orders</div>
    <div mAnimate="scale" [delay]="120" class="m-card m-card-body">Revenue</div>
    <section mAnimate="blur" [delay]="240" class="m-card m-card-body">Uptime</section>
  `,
})
export class RevealCards {}
```

```vue tab=vue
<script setup lang="ts">
import { MAnimate } from '@meghjs/meghui-vue';
</script>

<template>
  <MAnimate class="m-card m-card-body">Orders</MAnimate>
  <MAnimate kind="scale" :delay="120" class="m-card m-card-body">Revenue</MAnimate>
  <MAnimate kind="blur" :delay="240" as="section" class="m-card m-card-body">Uptime</MAnimate>
</template>
```

Kinds: `up` (the default), `fade`, `scale`, `left` (slides in from the right), `right` (from the
left) and `blur`. The delay is in milliseconds. Each element plays once, the first time it is seen.

## Replay

:::preview
<div class="docs-block m-row">
  <span class="m-anim-pop m-anim-infinite m-anim-slow" style="display:inline-flex"><svg class="m-icon" style="font-size:28px;color:var(--accent)"><use href="#i-bell"/></svg></span>
  <span class="m-anim-shake m-anim-infinite" style="display:inline-flex;color:var(--danger)"><svg class="m-icon" style="font-size:28px"><use href="#i-lock"/></svg></span>
  <span class="m-muted m-text-sm">Classes that play once, looped here with <code>m-anim-infinite</code></span>
</div>
:::

```html tab=html
<form id="login" class="m-card">…</form>
<script>
  // wrong password: shake the form again
  meghAnimate(document.getElementById('login'), 'm-anim-shake');
  // play a [data-animate] or [data-count-to] element again
  meghReveal(document.getElementById('stats'));
</script>
```

```tsx tab=react
import { useState, type FormEvent } from 'react';
import { useReplay, MAnimate, MButton, MInput } from '@meghjs/meghui-react';

export function ShakeOnError({ signIn }: { signIn: (password: string) => Promise<boolean> }) {
  const [formRef, shake] = useReplay<HTMLFormElement>('m-anim-shake');
  const [password, setPassword] = useState('');
  const [round, setRound] = useState(0);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!(await signIn(password))) shake();
  }

  return (
    <>
      <form ref={formRef} className="m-card m-card-body" onSubmit={onSubmit}>
        <MInput type="password" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <MButton type="submit" variant="primary">Sign in</MButton>
      </form>

      {/* a new replayKey hides the entrance and plays it again */}
      <MAnimate kind="up" replayKey={round} className="m-card m-card-body">Welcome</MAnimate>
      <MButton onClick={() => setRound(round + 1)}>Replay</MButton>
    </>
  );
}
```

```ts tab=angular
import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAnimate, MButton, MInput, replay } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-shake-on-error',
  imports: [FormsModule, MAnimate, MButton, MInput],
  template: `
    <form #form class="m-card m-card-body" (ngSubmit)="submit(form)">
      <input mInput type="password" name="password" aria-label="Password" [(ngModel)]="password" />
      <button mButton type="submit" variant="primary">Sign in</button>
    </form>

    <div mAnimate="up" #intro="mAnimate" class="m-card m-card-body">Welcome</div>
    <button mButton (click)="intro.reveal()">Replay</button>
  `,
})
export class ShakeOnError {
  readonly signIn = input.required<(password: string) => Promise<boolean>>();
  protected readonly password = signal('');

  async submit(form: HTMLFormElement) {
    if (!(await this.signIn()(this.password()))) replay(form, 'm-anim-shake');
  }
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { useReplay, MAnimate, MButton, MInput } from '@meghjs/meghui-vue';

const props = defineProps<{ signIn: (password: string) => Promise<boolean> }>();
const [formRef, shake] = useReplay<HTMLFormElement>('m-anim-shake');
const password = ref('');
const round = ref(0);

async function onSubmit() {
  if (!(await props.signIn(password.value))) shake();
}
</script>

<template>
  <form ref="formRef" class="m-card m-card-body" @submit.prevent="onSubmit">
    <MInput v-model="password" type="password" aria-label="Password" />
    <MButton type="submit" variant="primary">Sign in</MButton>
  </form>

  <!-- a new replay-key plays the entrance again -->
  <MAnimate :replay-key="round" kind="up" class="m-card m-card-body">Welcome</MAnimate>
  <MButton @click="round++">Replay</MButton>
</template>
```

`meghAnimate(el, cls)` restarts any animation class (React and Vue `useReplay(cls)` or
`replay(el, cls)`, Angular `replay(el, cls)`). `meghReveal(el)` plays a scroll entrance again (React
`replayKey`, Angular `reveal()`, Vue `replay-key`).

## Animation classes

:::preview
<span class="m-badge m-anim-glow">Live</span>
<span class="m-anim-float" style="display:inline-flex"><svg class="m-icon" style="font-size:24px"><use href="#i-package"/></svg></span>
<span class="m-anim-heartbeat" style="display:inline-flex;color:var(--danger)"><svg class="m-icon" style="font-size:24px"><use href="#i-heart"/></svg></span>
<svg class="m-icon m-anim-spin" style="font-size:24px"><use href="#i-refresh"/></svg>
<strong class="m-anim-gradient" style="font-size:1.4rem">Megh</strong>
:::

```html tab=html
<!-- entrances: play once when the class is added -->
<div class="m-card m-anim-up m-anim-delay-2">…</div>
<ul class="m-list m-anim-stagger">…</ul>

<!-- loops -->
<span class="m-badge m-anim-glow">Live</span>
<svg class="m-icon m-anim-spin"><use href="#i-refresh"/></svg>
```

```tsx tab=react
import { MBadge, MIcon } from '@meghjs/meghui-react';

export function LiveIndicators({ queues }: { queues: string[] }) {
  return (
    <>
      <div className="m-card m-card-body m-anim-up m-anim-delay-2">Today</div>
      <ul className="m-list m-anim-stagger">
        {queues.map((q) => <li key={q}>{q}</li>)}
      </ul>
      <MBadge className="m-anim-glow">Live</MBadge>
      <MIcon name="refresh" className="m-anim-spin" />
    </>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MBadge, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-live-indicators',
  imports: [MBadge, MIcon],
  template: `
    <div class="m-card m-card-body m-anim-up m-anim-delay-2">Today</div>
    <ul class="m-list m-anim-stagger">
      @for (q of queues(); track q) { <li>{{ q }}</li> }
    </ul>
    <m-badge class="m-anim-glow">Live</m-badge>
    <m-icon name="refresh" svgClass="m-anim-spin" />
  `,
})
export class LiveIndicators {
  readonly queues = input<string[]>([]);
}
```

```vue tab=vue
<script setup lang="ts">
import { MBadge, MIcon } from '@meghjs/meghui-vue';

defineProps<{ queues: string[] }>();
</script>

<template>
  <div class="m-card m-card-body m-anim-up m-anim-delay-2">Today</div>
  <ul class="m-list m-anim-stagger">
    <li v-for="q in queues" :key="q">{{ q }}</li>
  </ul>
  <MBadge class="m-anim-glow">Live</MBadge>
  <MIcon name="refresh" class="m-anim-spin" />
</template>
```

Entrances: `m-anim-fade`, `-up`, `-down`, `-left`, `-right`, `-scale`, `-pop`, `-blur`, `-reveal`,
`-flip`, `-glitch`. Loops and attention: `m-anim-glow`, `-float`, `-spin`, `-bounce`, `-shake`,
`-heartbeat`, `-flicker`, `-ping`, `-scan`, `-gradient`, `-border`, `-typing` (with `--chars`).
Modifiers: `m-anim-fast`, `m-anim-slow`, `m-anim-delay-1` to `-5` (100 to 500ms) and
`m-anim-infinite`. `m-anim-stagger` brings its children in one after another.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `data-animate` (`up`, `fade`, `scale`, `left`, `right`, `blur`), `data-animate-delay` (ms), `meghReveal(el)`, `meghAnimate(el, cls)`; `m-anim-*` classes, `m-anim-fast` / `-slow`, `m-anim-delay-1…5`, `m-anim-infinite`, `m-anim-stagger` |
| React | `MAnimate` (`kind`, `delay`, `as`, `replayKey`), `useReplay(cls)` → `[ref, play]`, `replay(el, cls)` |
| Angular | `[mAnimate]` (value = kind, `delay`; `exportAs: mAnimate` with `reveal()`), `replay(el, cls)` |
| Vue | `MAnimate` (`kind`, `delay`, `as`, `replay-key`), `useReplay(cls)` → `[ref, play]`, `replay(el, cls)` |
