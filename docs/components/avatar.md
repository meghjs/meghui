---
title: Avatar
icon: user
group: Feedback
order: 6
---

# Avatar

An avatar stands for a person: initials on the Megh gradient, or their photo. Add a status dot for
presence, and overlap several in a stack to show who is on a team or a ticket.

## Sizes, tones and status

:::preview
<div class="m-row" style="gap:1rem">
  <span class="m-avatar m-avatar-sm">HI</span>
  <span class="m-avatar">TH</span>
  <span class="m-avatar m-avatar-lg">MJ</span>
  <span class="m-avatar m-avatar-dark">JS</span>
  <span class="m-avatar m-avatar-red">MK</span>
  <span class="m-avatar m-avatar-muted">LP</span>
  <span class="m-avatar">HI<span class="m-status is-online"></span></span>
  <span class="m-avatar">JS<span class="m-status is-away"></span></span>
  <span class="m-avatar">MK<span class="m-status is-busy"></span></span>
</div>
:::

```html tab=html
<span class="m-avatar m-avatar-sm">HI</span>
<span class="m-avatar">TH</span>
<span class="m-avatar m-avatar-lg">MJ</span>
<span class="m-avatar m-avatar-dark">JS</span>
<span class="m-avatar m-avatar-red">MK</span>
<span class="m-avatar m-avatar-muted">LP</span>
<span class="m-avatar">HI<span class="m-status is-online"></span></span>
<span class="m-avatar"><img src="/avatars/jin.jpg" alt="Jin Song"></span>
```

```tsx tab=react
import { MAvatar } from '@meghjs/meghui-react';

<MAvatar initials="HI" size="sm" />
<MAvatar initials="TH" />
<MAvatar initials="MJ" size="lg" />
<MAvatar initials="JS" tone="dark" />
<MAvatar initials="MK" tone="red" />
<MAvatar initials="LP" tone="muted" />
<MAvatar initials="HI" status="online" />
<MAvatar src="/avatars/jin.jpg" alt="Jin Song" />
```

```html tab=angular
<m-avatar initials="HI" size="sm" />
<m-avatar initials="TH" />
<m-avatar initials="MJ" size="lg" />
<m-avatar initials="JS" tone="dark" />
<m-avatar initials="MK" tone="red" />
<m-avatar initials="LP" tone="muted" />
<m-avatar initials="HI" status="online" />
<m-avatar src="/avatars/jin.jpg" alt="Jin Song" />
```

```xml tab=wpf
<ContentControl Style="{StaticResource Megh.Avatar}" Content="TH"/>
<ContentControl Style="{StaticResource Megh.Avatar.Large}" Content="MJ"/>
```

Status is `is-online`, `is-away` or `is-busy`.

## Avatar stack

:::preview
<span class="m-avatar-stack"><span class="m-avatar">HI</span><span class="m-avatar m-avatar-dark">JS</span><span class="m-avatar m-avatar-red">MK</span><span class="m-avatar m-avatar-muted">+5</span></span>
:::

```html tab=html
<span class="m-avatar-stack">
  <span class="m-avatar">HI</span>
  <span class="m-avatar m-avatar-dark">JS</span>
  <span class="m-avatar m-avatar-red">MK</span>
  <span class="m-avatar m-avatar-muted">+5</span>
</span>
```

```tsx tab=react
import { MAvatar, MAvatarStack } from '@meghjs/meghui-react';

<MAvatarStack>
  <MAvatar initials="HI" />
  <MAvatar initials="JS" tone="dark" />
  <MAvatar initials="MK" tone="red" />
  <MAvatar initials="+5" tone="muted" />
</MAvatarStack>
```

```html tab=angular
<span mAvatarStack>
  <m-avatar initials="HI" />
  <m-avatar initials="JS" tone="dark" />
  <m-avatar initials="MK" tone="red" />
  <m-avatar initials="+5" tone="muted" />
</span>
```

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-avatar` + `m-avatar-sm` / `-lg`, `m-avatar-dark` / `-red` / `-muted`; `<img>` inside for a photo; `m-status` + `is-online` / `is-away` / `is-busy`; `m-avatar-stack` |
| React | `MAvatar`: `initials`, `src`, `alt`, `size` (`sm` / `lg`), `tone` (`red` / `dark` / `muted`), `status` (`online` / `away` / `busy`); `MAvatarStack` |
| Angular | `m-avatar`: `initials`, `src`, `alt`, `size`, `tone`, `status`; `[mAvatarStack]` |
| WPF | `ContentControl` + `Megh.Avatar` / `Megh.Avatar.Large` with the initials as `Content` |
