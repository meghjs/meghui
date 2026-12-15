---
title: Card
icon: layers
group: Containers
order: 1
---

# Card

A card groups one subject on a glass surface: a server, an order, a guide. Give it a header with a
title and actions, a padded body, and a footer for the buttons.

## Header, body and footer

:::preview
<div class="m-card" style="max-width:420px">
  <div class="m-card-header"><svg class="m-icon m-text-accent"><use href="#i-server"/></svg><h3>Production</h3><div class="m-card-actions"><span class="m-badge m-badge-success"><span class="m-dot"></span> Healthy</span></div></div>
  <div class="m-card-body"><p class="m-muted" style="margin:0">4 workers · Node 22 · 38 ms p95 · uptime 14d 6h</p></div>
  <div class="m-card-footer"><span class="m-muted" style="font-size:12px">Deployed 2h ago</span><span class="m-spacer"></span><button class="m-btn m-btn-sm">Logs</button><button class="m-btn m-btn-sm m-btn-primary">Redeploy</button></div>
</div>
:::

```html tab=html
<div class="m-card">
  <div class="m-card-header">
    <svg class="m-icon m-text-accent"><use href="#i-server"/></svg>
    <h3>Production</h3>
    <div class="m-card-actions"><span class="m-badge m-badge-success"><span class="m-dot"></span> Healthy</span></div>
  </div>
  <div class="m-card-body"><p class="m-muted">4 workers · Node 22 · 38 ms p95</p></div>
  <div class="m-card-footer">
    <span class="m-muted">Deployed 2h ago</span>
    <span class="m-spacer"></span>
    <button class="m-btn m-btn-sm">Logs</button>
    <button class="m-btn m-btn-sm m-btn-primary">Redeploy</button>
  </div>
</div>
```

```tsx tab=react
import { MCard, MCardHeader, MCardBody, MCardFooter, MBadge, MButton } from '@meghjs/meghui-react';

export function ServerCard({ onLogs, onRedeploy }: { onLogs: () => void; onRedeploy: () => void }) {
  return (
    <MCard>
      <MCardHeader title="Production" icon="server" actions={<MBadge variant="success" dot>Healthy</MBadge>} />
      <MCardBody><p className="m-muted">4 workers · Node 22 · 38 ms p95</p></MCardBody>
      <MCardFooter>
        <span className="m-muted">Deployed 2h ago</span>
        <span className="m-spacer" />
        <MButton size="sm" onClick={onLogs}>Logs</MButton>
        <MButton variant="primary" size="sm" onClick={onRedeploy}>Redeploy</MButton>
      </MCardFooter>
    </MCard>
  );
}
```

```ts tab=angular
import { Component, output } from '@angular/core';
import { MCard, MCardHeader, MCardActions, MCardBody, MCardFooter, MBadge, MDot, MButton, MIcon, MSpacer } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-server-card',
  imports: [MCard, MCardHeader, MCardActions, MCardBody, MCardFooter, MBadge, MDot, MButton, MIcon, MSpacer],
  template: `
    <m-card>
      <m-card-header>
        <m-icon name="server" svgClass="m-text-accent" />
        <h3>Production</h3>
        <div mCardActions><m-badge variant="success"><span mDot></span> Healthy</m-badge></div>
      </m-card-header>
      <m-card-body><p class="m-muted">4 workers · Node 22 · 38 ms p95</p></m-card-body>
      <m-card-footer>
        <span class="m-muted">Deployed 2h ago</span>
        <span mSpacer></span>
        <button mButton size="sm" (click)="logs.emit()">Logs</button>
        <button mButton variant="primary" size="sm" (click)="redeploy.emit()">Redeploy</button>
      </m-card-footer>
    </m-card>
  `,
})
export class ServerCard {
  readonly logs = output<void>();
  readonly redeploy = output<void>();
}
```

```vue tab=vue
<script setup lang="ts">
import { MCard, MCardHeader, MCardBody, MCardFooter, MBadge, MButton } from '@meghjs/meghui-vue';

const emit = defineEmits<{ logs: []; redeploy: [] }>();
</script>

<template>
  <MCard>
    <MCardHeader title="Production" icon="server">
      <template #actions><MBadge variant="success" dot>Healthy</MBadge></template>
    </MCardHeader>
    <MCardBody><p class="m-muted">4 workers · Node 22 · 38 ms p95</p></MCardBody>
    <MCardFooter>
      <span class="m-muted">Deployed 2h ago</span>
      <span class="m-spacer" />
      <MButton size="sm" @click="emit('logs')">Logs</MButton>
      <MButton variant="primary" size="sm" @click="emit('redeploy')">Redeploy</MButton>
    </MCardFooter>
  </MCard>
</template>
```

```xml tab=wpf
<HeaderedContentControl Style="{StaticResource Megh.Card}" Header="Production" megh:Ui.Icon="server" Padding="0">
  <StackPanel>
    <TextBlock Style="{StaticResource Megh.MutedText}" Margin="20,17" Text="4 workers · Node 22 · 38 ms p95"/>
    <Border Style="{StaticResource Megh.CardFooter}">
      <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
        <Button megh:Ui.Size="Small" Content="Logs" Margin="0,0,8,0"/>
        <Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.Size="Small" Content="Redeploy"/>
      </StackPanel>
    </Border>
  </StackPanel>
</HeaderedContentControl>
```

For a simple card with no header, put `m-card-body` on the card itself (`body` in React, Angular and Vue).

## Brand, dark, hoverable and selected

:::preview
<div class="m-grid m-grid-2">
  <div class="m-card m-card-brand m-card-body"><h3>Upgrade to Megh 0.8</h3><p style="margin:0;opacity:.9">Inertia, the unified transport layer and a new CLI.</p></div>
  <div class="m-card m-card-dark m-card-body"><h3>megh monit</h3><p style="margin:0">Requests, slowest routes and process stats in your terminal.</p></div>
  <div class="m-card m-card-body is-hoverable"><h3>Team plan</h3><p class="m-muted" style="margin:0">10 seats · $49 / month</p></div>
  <div class="m-card m-card-body is-selected"><h3>Business plan</h3><p class="m-muted" style="margin:0">50 seats · $199 / month</p></div>
</div>
:::

```html tab=html
<div class="m-card m-card-brand m-card-body"><h3>Upgrade to Megh 0.8</h3><p>…</p></div>
<div class="m-card m-card-dark m-card-body"><h3>megh monit</h3><p>…</p></div>
<div class="m-card m-card-body is-hoverable"><h3>Team plan</h3><p>…</p></div>
<div class="m-card m-card-body is-selected"><h3>Business plan</h3><p>…</p></div>
<a class="m-card m-card-body" href="/guides/admin">A link card lifts on hover too</a>
```

```tsx tab=react
import { useState } from 'react';
import { MCard } from '@meghjs/meghui-react';

type Plan = 'team' | 'business';

export function PlanCards() {
  const [plan, setPlan] = useState<Plan>('business');

  return (
    <>
      <MCard brand body><h3>Upgrade to Megh 0.8</h3><p>Typed routes and faster workers.</p></MCard>
      <MCard dark body><h3>megh monit</h3><p>Live CPU and memory per worker.</p></MCard>
      <MCard hoverable selected={plan === 'team'} body onClick={() => setPlan('team')}><h3>Team plan</h3></MCard>
      <MCard hoverable selected={plan === 'business'} body onClick={() => setPlan('business')}><h3>Business plan</h3></MCard>
      <MCard href="/guides/admin" body>A link card lifts on hover too</MCard>
    </>
  );
}
```

```ts tab=angular
import { Component, signal } from '@angular/core';
import { MCard } from '@meghjs/meghui-angular';

type Plan = 'team' | 'business';

@Component({
  selector: 'app-plan-cards',
  imports: [MCard],
  template: `
    <m-card brand body><h3>Upgrade to Megh 0.8</h3><p>Typed routes and faster workers.</p></m-card>
    <m-card dark body><h3>megh monit</h3><p>Live CPU and memory per worker.</p></m-card>
    <m-card hoverable [selected]="plan() === 'team'" body (click)="plan.set('team')"><h3>Team plan</h3></m-card>
    <m-card hoverable [selected]="plan() === 'business'" body (click)="plan.set('business')"><h3>Business plan</h3></m-card>
  `,
})
export class PlanCards {
  protected readonly plan = signal<Plan>('business');
}
```

```vue tab=vue
<script setup lang="ts">
import { ref } from 'vue';
import { MCard } from '@meghjs/meghui-vue';

type Plan = 'team' | 'business';
const plan = ref<Plan>('business');
</script>

<template>
  <MCard brand body><h3>Upgrade to Megh 0.8</h3><p>Typed routes and faster workers.</p></MCard>
  <MCard dark body><h3>megh monit</h3><p>Live CPU and memory per worker.</p></MCard>
  <MCard hoverable :selected="plan === 'team'" body @click="plan = 'team'"><h3>Team plan</h3></MCard>
  <MCard hoverable :selected="plan === 'business'" body @click="plan = 'business'"><h3>Business plan</h3></MCard>
  <MCard href="/guides/admin" body>A link card lifts on hover too</MCard>
</template>
```

```xml tab=wpf
<HeaderedContentControl Style="{StaticResource Megh.Card.Brand}" Header="Upgrade to Megh 0.8">…</HeaderedContentControl>
<HeaderedContentControl Style="{StaticResource Megh.Card.Dark}" Header="megh monit">…</HeaderedContentControl>
<HeaderedContentControl Style="{StaticResource Megh.Card.Hoverable}" Header="Team plan">…</HeaderedContentControl>
<HeaderedContentControl Style="{StaticResource Megh.Card}" Tag="Selected" Header="Business plan">…</HeaderedContentControl>
```

## Media

:::preview
<article class="m-card m-card-stack" style="max-width:300px">
  <div class="m-card-media m-media-violet"><svg class="m-icon"><use href="#i-layers"/></svg><div class="m-media-badges"><span class="m-badge m-badge-solid">Guide</span></div></div>
  <div class="m-card-content">
    <span class="m-card-eyebrow">Messaging · 6 min read</span>
    <h3><a href="#">Broadcast listeners: one event, every replica</a></h3>
    <p>When a cache must clear on every web process, not just one.</p>
    <div class="m-card-actions"><span class="m-avatar m-avatar-sm">HI</span><span class="m-text-sm"><strong class="m-text-strong">Humasha Iqra</strong> <span class="m-muted">· Dec 6</span></span></div>
  </div>
</article>
:::

```html tab=html
<article class="m-card m-card-stack">
  <div class="m-card-media m-media-violet">
    <svg class="m-icon"><use href="#i-layers"/></svg>
    <div class="m-media-badges"><span class="m-badge m-badge-solid">Guide</span></div>
  </div>
  <div class="m-card-content">
    <span class="m-card-eyebrow">Messaging · 6 min read</span>
    <h3><a href="/guides/broadcast">Broadcast listeners: one event, every replica</a></h3>
    <p>When a cache must clear on every web process, not just one.</p>
    <div class="m-card-actions"><span class="m-avatar m-avatar-sm">HI</span><span class="m-text-sm">Humasha Iqra</span></div>
  </div>
</article>
```

```tsx tab=react
import { MCard, MCardMedia, MCardContent, MCardEyebrow, MCardActions, MBadge, MAvatar } from '@meghjs/meghui-react';

export function GuideCard() {
  return (
    <MCard as="article" layout="stack">
      <MCardMedia icon="layers" tone="violet" badges={<MBadge variant="solid">Guide</MBadge>} />
      <MCardContent>
        <MCardEyebrow>Messaging · 6 min read</MCardEyebrow>
        <h3><a href="/guides/broadcast">Broadcast listeners: one event, every replica</a></h3>
        <p>When a cache must clear on every web process, not just one.</p>
        <MCardActions><MAvatar initials="HI" size="sm" /><span className="m-text-sm">Humasha Iqra</span></MCardActions>
      </MCardContent>
    </MCard>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MCard, MCardMedia, MMediaBadges, MCardContent, MCardEyebrow, MCardActions, MBadge, MAvatar, MIcon } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-guide-card',
  imports: [MCard, MCardMedia, MMediaBadges, MCardContent, MCardEyebrow, MCardActions, MBadge, MAvatar, MIcon],
  template: `
    <article mCard stack>
      <div mCardMedia tone="violet">
        <m-icon name="layers" />
        <div mMediaBadges><m-badge solid>Guide</m-badge></div>
      </div>
      <div mCardContent>
        <span mCardEyebrow>Messaging · 6 min read</span>
        <h3><a href="/guides/broadcast">Broadcast listeners: one event, every replica</a></h3>
        <p>When a cache must clear on every web process, not just one.</p>
        <div mCardActions><m-avatar initials="HI" size="sm" /><span class="m-text-sm">Humasha Iqra</span></div>
      </div>
    </article>
  `,
})
export class GuideCard {}
```

```vue tab=vue
<script setup lang="ts">
import { MCard, MCardMedia, MCardContent, MCardEyebrow, MCardActions, MBadge, MAvatar } from '@meghjs/meghui-vue';
</script>

<template>
  <MCard as="article" layout="stack">
    <MCardMedia icon="layers" tone="violet">
      <template #badges><MBadge variant="solid">Guide</MBadge></template>
    </MCardMedia>
    <MCardContent>
      <MCardEyebrow>Messaging · 6 min read</MCardEyebrow>
      <h3><a href="/guides/broadcast">Broadcast listeners: one event, every replica</a></h3>
      <p>When a cache must clear on every web process, not just one.</p>
      <MCardActions><MAvatar initials="HI" size="sm" /><span class="m-text-sm">Humasha Iqra</span></MCardActions>
    </MCardContent>
  </MCard>
</template>
```

Media tones are `m-media-violet`, `-teal`, `-night` and `-amber` (default blue); `is-square` makes it 1:1.
`m-card-row` puts the media on the left with an `m-card-side` column for result lists.

## Stats

:::preview
<article class="m-card m-card-profile" style="max-width:300px">
  <div class="m-card-media m-media-night"></div>
  <span class="m-avatar m-avatar-lg">HI<span class="m-status is-online"></span></span>
  <div class="m-card-content">
    <h3>Humasha Iqra</h3>
    <p>Platform engineer · Kuala Lumpur</p>
    <div class="m-card-stats"><div><strong>214</strong><span>Commits</span></div><div><strong>38</strong><span>PRs</span></div><div><strong>4.9</strong><span>Rating</span></div></div>
  </div>
</article>
:::

```html tab=html
<article class="m-card m-card-profile">
  <div class="m-card-media m-media-night"></div>
  <span class="m-avatar m-avatar-lg">HI<span class="m-status is-online"></span></span>
  <div class="m-card-content">
    <h3>Humasha Iqra</h3>
    <p>Platform engineer · Kuala Lumpur</p>
    <div class="m-card-stats">
      <div><strong>214</strong><span>Commits</span></div>
      <div><strong>38</strong><span>PRs</span></div>
      <div><strong>4.9</strong><span>Rating</span></div>
    </div>
  </div>
</article>
```

```tsx tab=react
import { MCard, MCardMedia, MCardContent, MCardStats, MAvatar } from '@meghjs/meghui-react';

export function ProfileCard() {
  return (
    <MCard as="article" layout="profile">
      <MCardMedia tone="night" />
      <MAvatar initials="HI" size="lg" status="online" />
      <MCardContent>
        <h3>Humasha Iqra</h3>
        <p>Platform engineer · Kuala Lumpur</p>
        <MCardStats items={[['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']]} />
      </MCardContent>
    </MCard>
  );
}
```

```ts tab=angular
import { Component } from '@angular/core';
import { MCard, MCardMedia, MCardContent, MCardStats, MAvatar } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-profile-card',
  imports: [MCard, MCardMedia, MCardContent, MCardStats, MAvatar],
  template: `
    <article mCard profile>
      <div mCardMedia tone="night"></div>
      <m-avatar initials="HI" size="lg" status="online" />
      <div mCardContent>
        <h3>Humasha Iqra</h3>
        <p>Platform engineer · Kuala Lumpur</p>
        <m-card-stats [items]="stats" />
      </div>
    </article>
  `,
})
export class ProfileCard {
  protected readonly stats: [string, string][] = [['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']];
}
```

```vue tab=vue
<script setup lang="ts">
import { MCard, MCardMedia, MCardContent, MCardStats, MAvatar } from '@meghjs/meghui-vue';
</script>

<template>
  <MCard as="article" layout="profile">
    <MCardMedia tone="night" />
    <MAvatar initials="HI" size="lg" status="online" />
    <MCardContent>
      <h3>Humasha Iqra</h3>
      <p>Platform engineer · Kuala Lumpur</p>
      <MCardStats :items="[['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']]" />
    </MCardContent>
  </MCard>
</template>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-card` + `m-card-brand` / `-dark` / `-tile`, `m-card-stack` / `-row` / `-profile`, `is-hoverable`, `is-selected`; parts `m-card-header`, `m-card-actions`, `m-card-body`, `m-card-footer`, `m-card-cover`, `m-card-media` (`is-square`, `m-media-{tone}`, `m-media-badges`, `m-media-caption`), `m-card-content`, `m-card-eyebrow`, `m-card-side`, `m-card-stats` |
| React | `MCard`: `hoverable`, `selected`, `tile`, `dark`, `brand`, `body`, `layout` (`stack` / `row` / `profile`), `href`, `as`, `disabled`; `MCardHeader`: `title`, `icon`, `iconClassName`, `actions`; `MCardBody`, `MCardFooter`; `MCardMedia`: `icon`, `tone`, `square`, `badges`, `action`, `caption`, `captionIcon`; `MCardCover`, `MCardContent`, `MCardEyebrow`, `MCardActions`, `MCardSide`; `MCardStats`: `items` |
| Angular | `m-card` / `[mCard]`: `body`, `hoverable`, `selected`, `tile`, `dark`, `brand`, `stack`, `row`, `profile`; `m-card-header`: `title`; `[mCardActions]`, `m-card-body`, `m-card-footer`; `[mCardMedia]`: `square`, `tone`; `[mMediaBadges]`, `[mMediaCaption]`, `[mCardCover]`, `[mCardContent]`, `[mCardEyebrow]`, `[mCardSide]`; `m-card-stats`: `items` |
| Vue | `MCard`: `hoverable`, `selected`, `tile`, `dark`, `brand`, `body`, `layout` (`stack` / `row` / `profile`), `href`, `as`, `disabled`; `MCardHeader`: `title`, `icon`, `icon-class-name`, `actions` (`#title`, `#actions` slots); `MCardBody`, `MCardFooter`; `MCardMedia`: `icon`, `tone`, `square`, `badges`, `action`, `caption`, `caption-icon` (`#badges`, `#action`, `#caption` slots); `MCardCover`, `MCardContent`, `MCardEyebrow`, `MCardActions`, `MCardSide`; `MCardStats`: `items` |
| WPF | `HeaderedContentControl` + `Megh.Card` / `.Brand` / `.Dark` / `.Hoverable`; optional `Header`, `megh:Ui.Icon`, `Tag="Selected"`; `Border Style="{StaticResource Megh.CardFooter}"` |
