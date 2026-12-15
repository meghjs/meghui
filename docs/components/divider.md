---
title: Divider and scroll area
icon: minus
group: Containers
order: 5
---

# Divider and scroll area

A divider is a thin rule between two parts of a form or card, with optional text in the middle. A
scroll area gives a long list a fixed height and Megh scrollbars, with fading edges if you want them.

## Divider

:::preview
<div class="m-card m-card-body" style="max-width:360px">
  <button class="m-btn m-btn-block"><svg class="m-icon"><use href="#i-git-branch"/></svg> Continue with GitHub</button>
  <div class="m-divider">or with email</div>
  <button class="m-btn m-btn-primary m-btn-block">Send sign-in link</button>
  <div class="m-divider"></div>
  <p class="m-muted m-text-sm" style="margin:0">No account? Ask your workspace admin.</p>
</div>
:::

```html tab=html
<div class="m-divider">or with email</div>
<div class="m-divider" role="separator"></div>
```

```tsx tab=react
import { MDivider } from '@meghjs/meghui-react';

<MDivider>or with email</MDivider>
<MDivider />
```

```html tab=angular
<m-divider>or with email</m-divider>
<m-divider />
```

```xml tab=wpf
<Separator/>
```

## Scroll area

:::preview
<div class="m-card">
  <div class="m-card-header"><h3>Event log</h3></div>
  <div class="m-scroll-area m-scroll-fade" style="max-height:180px" tabindex="0" aria-label="Event log">
    <ul class="m-list">
      <li><span class="m-badge m-badge-brand">info</span><span>web-1 handled OrderPlaced #1042</span></li>
      <li><span class="m-badge m-badge-success">done</span><span>SendReceipt#8812 finished in 212 ms</span></li>
      <li><span class="m-badge m-badge-brand">info</span><span>ReserveStock ran on web-2</span></li>
      <li><span class="m-badge m-badge-warning">retry</span><span>SendReceipt#8813 attempt 2</span></li>
      <li><span class="m-badge m-badge-danger">fail</span><span>SyncStock#90 used its last attempt</span></li>
      <li><span class="m-badge m-badge-brand">info</span><span>worker-1 picked BuildReport#311</span></li>
      <li><span class="m-badge m-badge-success">done</span><span>BuildReport#311 finished in 1.4 s</span></li>
      <li><span class="m-badge m-badge-brand">info</span><span>web-2 handled OrderPlaced #1043</span></li>
    </ul>
  </div>
</div>
:::

```html tab=html
<div class="m-scroll-area m-scroll-fade" style="max-height:260px" tabindex="0" aria-label="Event log">
  <ul class="m-list">…</ul>
</div>
```

```tsx tab=react
import { MScrollArea } from '@meghjs/meghui-react';

<MScrollArea fade style={{ maxHeight: 260 }} tabIndex={0} aria-label="Event log">
  <ul className="m-list">…</ul>
</MScrollArea>
```

```html tab=angular
<div mScrollArea fade label="Event log" style="max-height:260px">
  <ul class="m-list">…</ul>
</div>
```

```xml tab=wpf
<ScrollViewer MaxHeight="260" VerticalScrollBarVisibility="Auto">
  <ItemsControl ItemsSource="{Binding Events}"/>
</ScrollViewer>
```

Set a `max-height` on the area. `m-scroll-thin` draws a 6px bar, `m-scroll-auto` hides the thumb until
hover, and `m-scroll-none` hides it altogether. Every scrollbar in the kit, in or out of a scroll area,
already gets the Megh thumb.

## Horizontal strip

:::preview
<div class="m-scroll-x m-scroll-snap m-scroll-fade" tabindex="0" aria-label="Guides" style="padding:.25rem 1.75rem .75rem">
  <a href="#" class="m-card m-card-body" style="width:200px"><span class="m-badge m-badge-brand">Guide</span><h3 class="m-mt-1">Queues</h3><p class="m-muted m-text-sm m-m-0">Jobs, retries and workers</p></a>
  <a href="#" class="m-card m-card-body" style="width:200px"><span class="m-badge m-badge-success">New</span><h3 class="m-mt-1">Broadcast listeners</h3><p class="m-muted m-text-sm m-m-0">Every replica handles it</p></a>
  <a href="#" class="m-card m-card-body" style="width:200px"><span class="m-badge m-badge-brand">Guide</span><h3 class="m-mt-1">Messaging</h3><p class="m-muted m-text-sm m-m-0">Redis, RabbitMQ, memory</p></a>
  <a href="#" class="m-card m-card-body" style="width:200px"><span class="m-badge m-badge-warning">Beta</span><h3 class="m-mt-1">Inertia</h3><p class="m-muted m-text-sm m-m-0">Vue, React, Svelte</p></a>
  <a href="#" class="m-card m-card-body" style="width:200px"><span class="m-badge m-badge-brand">Guide</span><h3 class="m-mt-1">Views</h3><p class="m-muted m-text-sm m-m-0">Layouts, partials, @json</p></a>
</div>
:::

```html tab=html
<div class="m-scroll-x m-scroll-snap m-scroll-fade" tabindex="0" aria-label="Guides">
  <a href="/guides/queues" class="m-card m-card-body">…</a>
  <a href="/guides/broadcast" class="m-card m-card-body">…</a>
</div>
```

```tsx tab=react
<MScrollArea x snap fade tabIndex={0} aria-label="Guides">
  <MCard href="/guides/queues" body>…</MCard>
  <MCard href="/guides/broadcast" body>…</MCard>
</MScrollArea>
```

```html tab=angular
<div mScrollArea x snap fade label="Guides">
  <a mCard body href="/guides/queues">…</a>
  <a mCard body href="/guides/broadcast">…</a>
</div>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-divider` (text inside is optional); `m-scroll-area` or `m-scroll-x`, plus `m-scroll-fade`, `m-scroll-snap`, `m-scroll-thin`, `m-scroll-auto`, `m-scroll-none`; `--fade-size` |
| React | `MDivider` (every `<div>` prop); `MScrollArea`: `thin`, `fade`, `x`, `snap`, plus every `<div>` prop |
| Angular | `m-divider`; `[mScrollArea]`: `x`, `snap`, `fade`, `thin`, `auto`, `none`, `label` (it is focusable on its own) |
| WPF | `Separator` and `ScrollViewer` get the Megh look with no extra markup |
