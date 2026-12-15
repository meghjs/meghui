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

<MAnimate className="m-card m-card-body">Orders</MAnimate>
<MAnimate kind="scale" delay={120} className="m-card m-card-body">Revenue</MAnimate>
<MAnimate kind="blur" delay={240} as="section">Uptime</MAnimate>
```

```html tab=angular
<div mAnimate class="m-card m-card-body">Orders</div>
<div mAnimate="scale" [delay]="120" class="m-card m-card-body">Revenue</div>
<div mAnimate="blur" [delay]="240" class="m-card m-card-body">Uptime</div>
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
import { useReplay, MAnimate } from '@meghjs/meghui-react';

const [formRef, shake] = useReplay<HTMLFormElement>('m-anim-shake');
<form ref={formRef} className="m-card" onSubmit={async (e) => { e.preventDefault(); if (!(await signIn())) shake(); }}>…</form>

// a new replayKey hides the entrance and plays it again
<MAnimate kind="up" replayKey={round}>…</MAnimate>
```

```html tab=angular
<form #form class="m-card" (submit)="submit($event, form)">…</form>
<!-- submit(): if the password is wrong, replay(form, 'm-anim-shake') (import { replay } from '@meghjs/meghui-angular') -->

<div mAnimate="up" #intro="mAnimate">…</div>
<button mButton (click)="intro.reveal()">Replay</button>
```

`meghAnimate(el, cls)` restarts any animation class (React `useReplay(cls)` or `replay(el, cls)`,
Angular `replay(el, cls)`). `meghReveal(el)` plays a scroll entrance again (React `replayKey`,
Angular `reveal()`).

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
<div className="m-card m-anim-up m-anim-delay-2">…</div>
<ul className="m-list m-anim-stagger">…</ul>
<MBadge className="m-anim-glow">Live</MBadge>
<MIcon name="refresh" className="m-anim-spin" />
```

```html tab=angular
<div class="m-card m-anim-up m-anim-delay-2">…</div>
<ul class="m-list m-anim-stagger">…</ul>
<m-badge class="m-anim-glow">Live</m-badge>
<m-icon name="refresh" svgClass="m-anim-spin" />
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
