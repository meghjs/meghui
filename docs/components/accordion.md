---
title: Accordion
icon: chevron-down
group: Containers
order: 2
---

# Accordion

An accordion folds answers or settings away under a one-line summary. It is a native `<details>`, so
it opens with the keyboard and needs no script. Stack several in a card for an FAQ.

## In a card

:::preview
<div class="m-card">
  <details class="m-accordion" open><summary><svg class="m-icon m-text-accent"><use href="#i-server"/></svg> Where do listeners run?</summary><div>A shared listener runs on one replica per event. A broadcast listener runs on every replica.</div></details>
  <details class="m-accordion"><summary><svg class="m-icon m-text-accent"><use href="#i-layers"/></svg> Can workers run in their own process?</summary><div>Yes: <code>megh worker:run</code> boots the app without HTTP and starts its workers.</div></details>
  <details class="m-accordion"><summary><svg class="m-icon m-text-accent"><use href="#i-globe"/></svg> Which transports are supported?</summary><div>Memory, Redis and RabbitMQ.</div></details>
</div>
:::

```html tab=html
<div class="m-card">
  <details class="m-accordion" open>
    <summary><svg class="m-icon m-text-accent"><use href="#i-server"/></svg> Where do listeners run?</summary>
    <div>A shared listener runs on one replica per event. A broadcast listener runs on every replica.</div>
  </details>
  <details class="m-accordion">
    <summary><svg class="m-icon m-text-accent"><use href="#i-globe"/></svg> Which transports are supported?</summary>
    <div>Memory, Redis and RabbitMQ.</div>
  </details>
</div>
```

```tsx tab=react
import { MCard, MAccordion } from '@meghjs/meghui-react';

<MCard>
  <MAccordion summary="Where do listeners run?" icon="server" defaultOpen>
    A shared listener runs on one replica per event. A broadcast listener runs on every replica.
  </MAccordion>
  <MAccordion summary="Which transports are supported?" icon="globe">
    Memory, Redis and RabbitMQ.
  </MAccordion>
</MCard>
```

```html tab=angular
<m-card>
  <m-accordion summary="Where do listeners run?" icon="server" open>
    A shared listener runs on one replica per event. A broadcast listener runs on every replica.
  </m-accordion>
  <m-accordion summary="Which transports are supported?" icon="globe" [(open)]="transportsOpen">
    Memory, Redis and RabbitMQ.
  </m-accordion>
</m-card>
```

```xml tab=wpf
<HeaderedContentControl Style="{StaticResource Megh.Card}" Padding="0">
  <StackPanel>
    <Expander Style="{StaticResource Megh.Accordion}" Header="Where do listeners run?" IsExpanded="True">
      <TextBlock TextWrapping="Wrap" Text="A shared listener runs on one replica per event. A broadcast listener runs on every replica."/>
    </Expander>
    <Expander Style="{StaticResource Megh.Accordion}" Header="Which transports are supported?">
      <TextBlock Text="Memory, Redis and RabbitMQ."/>
    </Expander>
  </StackPanel>
</HeaderedContentControl>
```

In React, `MAccordion` passes the other `<details>` props through, so `open` and `onToggle` work for a
controlled accordion.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `<details class="m-accordion">` with `<summary>` and a content `<div>`; `open` starts it open |
| React | `summary`, `icon`, `defaultOpen`, plus every `<details>` prop |
| Angular | `summary`, `icon`, `open` / `[(open)]`, `(openChange)` |
| WPF | `Expander Style="{StaticResource Megh.Accordion}"`, `Header`, `IsExpanded` |
