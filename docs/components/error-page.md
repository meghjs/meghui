---
title: Error page
icon: alert-circle
group: Data display
order: 9
---

# Error page

The error page fills a 404, 403 or 500 screen: a large glowing code, a plain title, a short explanation,
a way out, and the request details for a bug report.

## Not found

:::preview
<div class="m-card">
  <div class="m-error-page">
    <div class="m-error-code">404</div>
    <h1>This page drifted off</h1>
    <p>The link may be old, or the page moved. Check the address, or head back to the dashboard.</p>
    <div class="m-row" style="justify-content:center"><a href="#" class="m-btn"><svg class="m-icon"><use href="#i-chevron-left"/></svg> Go back</a><a href="#" class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-dashboard"/></svg> Dashboard</a></div>
    <code>GET /workers/wkr_0000 · request id 7f3a-91c2</code>
  </div>
</div>
:::

```html tab=html
<div class="m-error-page">
  <div class="m-error-code">404</div>
  <h1>This page drifted off</h1>
  <p>The link may be old, or the page moved. Check the address, or head back to the dashboard.</p>
  <div class="m-row" style="justify-content:center">
    <a href="javascript:history.back()" class="m-btn"><svg class="m-icon"><use href="#i-chevron-left"/></svg> Go back</a>
    <a href="/" class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-dashboard"/></svg> Dashboard</a>
  </div>
  <code>GET /workers/wkr_0000 · request id 7f3a-91c2</code>
</div>
```

```tsx tab=react
import { MErrorPage, MButton } from '@meghjs/meghui-react';

<MErrorPage
  code="404"
  title="This page drifted off"
  description="The link may be old, or the page moved. Check the address, or head back to the dashboard."
  actions={<>
    <MButton icon="chevron-left" onClick={() => history.back()}>Go back</MButton>
    <MButton variant="primary" icon="dashboard" href="/">Dashboard</MButton>
  </>}
  detail={`GET ${path} · request id ${requestId}`}
/>
```

```html tab=angular
<m-error-page
  code="404"
  title="This page drifted off"
  text="The link may be old, or the page moved. Check the address, or head back to the dashboard."
  [detail]="'GET ' + path + ' · request id ' + requestId">
  <button mButton (click)="back()"><m-icon name="chevron-left" /> Go back</button>
  <a mButton variant="primary" routerLink="/"><m-icon name="dashboard" /> Dashboard</a>
</m-error-page>
```

## Server error

:::preview
<div class="m-card">
  <div class="m-error-page">
    <div class="m-error-code">500</div>
    <h1>Something broke on our side</h1>
    <p>We've been told about it. Try again in a minute; your data is safe.</p>
    <div class="m-row" style="justify-content:center"><a href="#" class="m-btn m-btn-primary"><svg class="m-icon"><use href="#i-refresh"/></svg> Try again</a></div>
    <code>POST /api/invoices · request id 91c2-7f3a</code>
  </div>
</div>
:::

```html tab=html
<div class="m-error-page">
  <div class="m-error-code">500</div>
  <h1>Something broke on our side</h1>
  <p>We've been told about it. Try again in a minute; your data is safe.</p>
  <div class="m-row" style="justify-content:center"><a href="" class="m-btn m-btn-primary">Try again</a></div>
  <code>POST /api/invoices · request id 91c2-7f3a</code>
</div>
```

```tsx tab=react
<MErrorPage
  code="500"
  title="Something broke on our side"
  description="We've been told about it. Try again in a minute; your data is safe."
  actions={<MButton variant="primary" icon="refresh" onClick={retry}>Try again</MButton>}
  detail="POST /api/invoices · request id 91c2-7f3a"
/>
```

```html tab=angular
<m-error-page code="500" title="Something broke on our side"
  text="We've been told about it. Try again in a minute; your data is safe."
  detail="POST /api/invoices · request id 91c2-7f3a">
  <button mButton variant="primary" (click)="retry()"><m-icon name="refresh" /> Try again</button>
</m-error-page>
```

Put it in a card, or straight in the page's main area. Keep the title short and human, and show the request id
so people can quote it to support.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-error-page` > `.m-error-code`, `h1`, `p`, `.m-row` of buttons, `code` |
| React | `MErrorPage`: `code`, `title`, `description`, `actions`, `detail`, plus every `<div>` prop |
| Angular | `<m-error-page>`: `code`, `title`, `text`, `detail`; buttons as content |
