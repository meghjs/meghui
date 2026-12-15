---
title: Drawer
icon: panel-left
group: Overlays
order: 2
---

# Drawer

A drawer is a panel that slides in from an edge of the screen. Use it for filters, settings or a record's
details, when the user should keep the page in view. It is a native `<dialog>`, like the modal.

## Right (default)

:::preview
<button class="m-btn" data-open="doc-drawer-filters"><svg class="m-icon"><use href="#i-filter"/></svg> Filters</button>

<dialog class="m-drawer" id="doc-drawer-filters" aria-labelledby="doc-drawer-filters-title">
  <div class="m-modal-head"><h3 id="doc-drawer-filters-title">Filters</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-modal-body m-stack">
    <div class="m-field"><span class="m-label">State</span>
      <label class="m-check"><input type="checkbox" checked> Running</label>
      <label class="m-check"><input type="checkbox"> Retrying</label>
      <label class="m-check"><input type="checkbox"> Failed</label>
    </div>
    <div class="m-field"><label class="m-label" for="doc-drawer-queue">Queue</label><select class="m-select" id="doc-drawer-queue"><option>Any</option><option>email</option><option>reports</option></select></div>
  </div>
  <div class="m-modal-foot"><button class="m-btn m-btn-ghost" data-close>Reset</button><button class="m-btn m-btn-primary" data-close>Apply filters</button></div>
</dialog>
:::

```html tab=html
<button class="m-btn" data-open="filters"><svg class="m-icon"><use href="#i-filter"/></svg> Filters</button>

<dialog class="m-drawer" id="filters" aria-labelledby="filters-title">
  <div class="m-modal-head">
    <h3 id="filters-title">Filters</h3>
    <button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button>
  </div>
  <div class="m-modal-body m-stack">…</div>
  <div class="m-modal-foot">
    <button class="m-btn m-btn-ghost" data-close>Reset</button>
    <button class="m-btn m-btn-primary" data-close>Apply filters</button>
  </div>
</dialog>
```

```tsx tab=react
import { MDrawer, MButton } from '@meghjs/meghui-react';

<MButton icon="filter" onClick={() => setOpen(true)}>Filters</MButton>
<MDrawer
  open={open}
  onOpenChange={setOpen}
  title="Filters"
  bodyClassName="m-stack"
  footer={<>
    <MButton variant="ghost" onClick={reset}>Reset</MButton>
    <MButton variant="primary" onClick={apply}>Apply filters</MButton>
  </>}
>
  …
</MDrawer>
```

```html tab=angular
<button mButton (click)="filters = true"><m-icon name="filter" /> Filters</button>

<m-drawer [(open)]="filters" title="Filters" bodyClass="m-stack">
  …
  <div mModalFooter>
    <button mButton variant="ghost" (click)="reset()">Reset</button>
    <button mButton variant="primary" (click)="apply()">Apply filters</button>
  </div>
</m-drawer>
```

```csharp tab=wpf
// Slides in from the right; same API as MeghDialog, Width defaults to 420.
await new MeghDrawer { Header = "Filters", Content = panel, Footer = buttons }.ShowAsync();
```

## Other edges and sizes

:::preview
<button class="m-btn" data-open="doc-drawer-left"><svg class="m-icon"><use href="#i-panel-left"/></svg> Left: menu</button>
<button class="m-btn" data-open="doc-drawer-bottom"><svg class="m-icon"><use href="#i-share"/></svg> Bottom: share</button>

<dialog class="m-drawer m-drawer-left" id="doc-drawer-left" aria-labelledby="doc-drawer-left-title">
  <div class="m-modal-head"><h3 id="doc-drawer-left-title">Menu</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-modal-body">
    <a href="#" class="m-sidebar-link is-active"><svg class="m-icon"><use href="#i-dashboard"/></svg> Dashboard</a>
    <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-layers"/></svg> Jobs</a>
    <a href="#" class="m-sidebar-link"><svg class="m-icon"><use href="#i-server"/></svg> Workers</a>
  </div>
</dialog>

<dialog class="m-drawer m-drawer-bottom" id="doc-drawer-bottom" aria-labelledby="doc-drawer-bottom-title">
  <div class="m-modal-head"><h3 id="doc-drawer-bottom-title">Share report</h3><button class="m-btn m-btn-ghost m-btn-sm m-btn-icon" data-close aria-label="Close"><svg class="m-icon"><use href="#i-x"/></svg></button></div>
  <div class="m-modal-body"><div class="m-input-group"><input class="m-input" value="https://megh.app/r/8812" readonly aria-label="Link"><button class="m-btn" data-copy="https://megh.app/r/8812"><svg class="m-icon"><use href="#i-copy"/></svg> Copy</button></div></div>
  <div class="m-modal-foot"><button class="m-btn m-btn-primary" data-close>Done</button></div>
</dialog>
:::

```html tab=html
<dialog class="m-drawer m-drawer-left" id="menu">…</dialog>
<dialog class="m-drawer m-drawer-bottom" id="share">…</dialog>
<dialog class="m-drawer m-drawer-top" id="search">…</dialog>
<dialog class="m-drawer m-drawer-lg" id="job-detail">…</dialog>
```

```tsx tab=react
<MDrawer open={menu} onOpenChange={setMenu} side="left" title="Menu">…</MDrawer>
<MDrawer open={share} onOpenChange={setShare} side="bottom" title="Share report">…</MDrawer>
<MDrawer open={detail} onOpenChange={setDetail} size="lg" title="SendReceipt#8812">…</MDrawer>
```

```html tab=angular
<m-drawer [(open)]="menu" side="left" title="Menu">…</m-drawer>
<m-drawer [(open)]="share" side="bottom" title="Share report">…</m-drawer>
<m-drawer [(open)]="detail" size="lg" title="SendReceipt#8812">…</m-drawer>
```

```csharp tab=wpf
// Always from the right; set Width for a wider panel.
await new MeghDrawer { Header = "SendReceipt#8812", Content = detail, Width = 640 }.ShowAsync();
```

`.m-drawer-lg` makes a side drawer 640px wide. WPF drawers always slide in from the right.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `dialog.m-drawer` + `m-drawer-left` / `-top` / `-bottom`, `m-drawer-lg`; `m-modal-head`, `m-modal-body`, `m-modal-foot`; `data-open="id"`, `data-close` |
| React | `MDrawer`: `open`, `onOpenChange`, `title`, `footer`, `side`, `size`, `closeOnBackdrop`, `closeButton`, `bodyClassName` |
| Angular | `<m-drawer>`: `[(open)]`, `title`, `side`, `size`, `closeOnBackdrop`, `showClose`, `bodyClass`; footer in `[mModalFooter]` |
| WPF | `MeghDrawer` (same as `MeghDialog`): `Header`, `Content`, `Footer`, `CloseOnBackdrop`, `CloseOnEscape`, `ShowCloseButton`, `ShowAsync()`, `Close(result)` |
