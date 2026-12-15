---
title: Alert
icon: alert
group: Feedback
order: 1
---

# Alert

An alert is a message inside the page about something that matters now: a saved form, an expiring
session, a failed payment. Use the tone that matches, and a bold title when the message needs one.

## Tones

:::preview
<div class="m-stack">
  <div class="m-alert m-alert-info"><svg class="m-icon"><use href="#i-info"/></svg><div><strong>Heads up</strong>Megh 0.8.0 is out. Run <code>megh upgrade</code> to update.</div></div>
  <div class="m-alert m-alert-success"><svg class="m-icon"><use href="#i-check-circle"/></svg><div>Invoice #1042 sent to the customer.</div></div>
  <div class="m-alert m-alert-warning"><svg class="m-icon"><use href="#i-alert"/></svg><div>Your session expires in 5 minutes.</div></div>
  <div class="m-alert m-alert-danger"><svg class="m-icon"><use href="#i-x-circle"/></svg><div><strong>Couldn't save</strong>The email is already taken.</div></div>
</div>
:::

```html tab=html
<div class="m-alert m-alert-info" role="status">
  <svg class="m-icon"><use href="#i-info"/></svg>
  <div><strong>Heads up</strong>Megh 0.8.0 is out. Run <code>megh upgrade</code> to update.</div>
</div>
<div class="m-alert m-alert-success" role="status">
  <svg class="m-icon"><use href="#i-check-circle"/></svg><div>Invoice #1042 sent to the customer.</div>
</div>
<div class="m-alert m-alert-warning" role="status">
  <svg class="m-icon"><use href="#i-alert"/></svg><div>Your session expires in 5 minutes.</div>
</div>
<div class="m-alert m-alert-danger" role="alert">
  <svg class="m-icon"><use href="#i-x-circle"/></svg><div><strong>Couldn't save</strong>The email is already taken.</div>
</div>
```

```tsx tab=react
import { MAlert } from '@meghjs/meghui-react';

<MAlert title="Heads up">Megh 0.8.0 is out. Run <code>megh upgrade</code> to update.</MAlert>
<MAlert variant="success">Invoice #1042 sent to the customer.</MAlert>
<MAlert variant="warning">Your session expires in 5 minutes.</MAlert>
<MAlert variant="danger" title="Couldn't save">The email is already taken.</MAlert>
```

```html tab=angular
<m-alert title="Heads up">Megh 0.8.0 is out. Run <code>megh upgrade</code> to update.</m-alert>
<m-alert variant="success">Invoice #1042 sent to the customer.</m-alert>
<m-alert variant="warning">Your session expires in 5 minutes.</m-alert>
<m-alert variant="danger" title="Couldn't save">The email is already taken.</m-alert>
```

```xml tab=wpf
<HeaderedContentControl Style="{StaticResource Megh.Alert.Info}" Header="Heads up" Content="Megh 0.8.0 is out. Run megh upgrade to update."/>
<HeaderedContentControl Style="{StaticResource Megh.Alert.Success}" Content="Invoice #1042 sent to the customer."/>
<HeaderedContentControl Style="{StaticResource Megh.Alert.Warning}" Content="Your session expires in 5 minutes."/>
<HeaderedContentControl Style="{StaticResource Megh.Alert.Danger}" Header="Couldn't save" Content="The email is already taken."/>
```

Each tone has a default icon. Pass another with `icon` (React, Angular) or `megh:Ui.Icon` (WPF).
To show none, use `icon={false}` in React and `[showIcon]="false"` in Angular.

## Dismissible

:::preview
<div class="m-alert m-alert-info"><svg class="m-icon"><use href="#i-bell"/></svg><div>3 workers restarted after the deploy.</div><button class="m-alert-close" data-dismiss aria-label="Dismiss"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
:::

```html tab=html
<div class="m-alert m-alert-info" role="status">
  <svg class="m-icon"><use href="#i-bell"/></svg>
  <div>3 workers restarted after the deploy.</div>
  <button class="m-alert-close" data-dismiss aria-label="Dismiss"><svg class="m-icon"><use href="#i-x"/></svg></button>
</div>
```

```tsx tab=react
{showNotice && (
  <MAlert icon="bell" onDismiss={() => setShowNotice(false)}>3 workers restarted after the deploy.</MAlert>
)}
```

```html tab=angular
<m-alert icon="bell" dismissible (dismiss)="noticeSeen()">3 workers restarted after the deploy.</m-alert>
```

`data-dismiss` needs `megh-ui-future.js`. The React alert calls `onDismiss` and leaves hiding it to you;
the Angular one hides itself and emits `dismiss`.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-alert` + `m-alert-info` / `-success` / `-warning` / `-danger`; `m-alert-close` with `data-dismiss` |
| React | `variant`, `title`, `icon` (or `false`), `onDismiss`, plus every `<div>` prop |
| Angular | `variant`, `title`, `icon`, `showIcon`, `dismissible`, `(dismiss)` |
| WPF | `HeaderedContentControl` + `Megh.Alert.Info` / `.Success` / `.Warning` / `.Danger`; optional `Header`, `megh:Ui.Icon` |
