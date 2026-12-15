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

<MCard>
  <MCardHeader title="Production" icon="server" actions={<MBadge variant="success" dot>Healthy</MBadge>} />
  <MCardBody><p className="m-muted">4 workers · Node 22 · 38 ms p95</p></MCardBody>
  <MCardFooter>
    <span className="m-muted">Deployed 2h ago</span>
    <span className="m-spacer" />
    <MButton size="sm">Logs</MButton>
    <MButton variant="primary" size="sm">Redeploy</MButton>
  </MCardFooter>
</MCard>
```

```html tab=angular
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
    <button mButton size="sm">Logs</button>
    <button mButton variant="primary" size="sm">Redeploy</button>
  </m-card-footer>
</m-card>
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

For a simple card with no header, put `m-card-body` on the card itself (`body` in React and Angular).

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
<MCard brand body><h3>Upgrade to Megh 0.8</h3><p>…</p></MCard>
<MCard dark body><h3>megh monit</h3><p>…</p></MCard>
<MCard hoverable body><h3>Team plan</h3><p>…</p></MCard>
<MCard selected body><h3>Business plan</h3><p>…</p></MCard>
<MCard href="/guides/admin" body>A link card lifts on hover too</MCard>
```

```html tab=angular
<m-card brand body><h3>Upgrade to Megh 0.8</h3><p>…</p></m-card>
<m-card dark body><h3>megh monit</h3><p>…</p></m-card>
<m-card hoverable body><h3>Team plan</h3><p>…</p></m-card>
<m-card [selected]="plan() === 'business'" body><h3>Business plan</h3><p>…</p></m-card>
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

<MCard as="article" layout="stack">
  <MCardMedia icon="layers" tone="violet" badges={<MBadge variant="solid">Guide</MBadge>} />
  <MCardContent>
    <MCardEyebrow>Messaging · 6 min read</MCardEyebrow>
    <h3><a href="/guides/broadcast">Broadcast listeners: one event, every replica</a></h3>
    <p>When a cache must clear on every web process, not just one.</p>
    <MCardActions><MAvatar initials="HI" size="sm" /><span className="m-text-sm">Humasha Iqra</span></MCardActions>
  </MCardContent>
</MCard>
```

```html tab=angular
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
<MCard as="article" layout="profile">
  <MCardMedia tone="night" />
  <MAvatar initials="HI" size="lg" status="online" />
  <MCardContent>
    <h3>Humasha Iqra</h3>
    <p>Platform engineer · Kuala Lumpur</p>
    <MCardStats items={[['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']]} />
  </MCardContent>
</MCard>
```

```html tab=angular
<article mCard profile>
  <div mCardMedia tone="night"></div>
  <m-avatar initials="HI" size="lg" status="online" />
  <div mCardContent>
    <h3>Humasha Iqra</h3>
    <p>Platform engineer · Kuala Lumpur</p>
    <m-card-stats [items]="[['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']]" />
  </div>
</article>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-card` + `m-card-brand` / `-dark` / `-tile`, `m-card-stack` / `-row` / `-profile`, `is-hoverable`, `is-selected`; parts `m-card-header`, `m-card-actions`, `m-card-body`, `m-card-footer`, `m-card-cover`, `m-card-media` (`is-square`, `m-media-{tone}`, `m-media-badges`, `m-media-caption`), `m-card-content`, `m-card-eyebrow`, `m-card-side`, `m-card-stats` |
| React | `MCard`: `hoverable`, `selected`, `tile`, `dark`, `brand`, `body`, `layout` (`stack` / `row` / `profile`), `href`, `as`, `disabled`; `MCardHeader`: `title`, `icon`, `iconClassName`, `actions`; `MCardBody`, `MCardFooter`; `MCardMedia`: `icon`, `tone`, `square`, `badges`, `action`, `caption`, `captionIcon`; `MCardCover`, `MCardContent`, `MCardEyebrow`, `MCardActions`, `MCardSide`; `MCardStats`: `items` |
| Angular | `m-card` / `[mCard]`: `body`, `hoverable`, `selected`, `tile`, `dark`, `brand`, `stack`, `row`, `profile`; `m-card-header`: `title`; `[mCardActions]`, `m-card-body`, `m-card-footer`; `[mCardMedia]`: `square`, `tone`; `[mMediaBadges]`, `[mMediaCaption]`, `[mCardCover]`, `[mCardContent]`, `[mCardEyebrow]`, `[mCardSide]`; `m-card-stats`: `items` |
| WPF | `HeaderedContentControl` + `Megh.Card` / `.Brand` / `.Dark` / `.Hoverable`; optional `Header`, `megh:Ui.Icon`, `Tag="Selected"`; `Border Style="{StaticResource Megh.CardFooter}"` |
