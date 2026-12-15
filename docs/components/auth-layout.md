---
title: Auth layout
icon: log-in
group: Layout
order: 5
---

# Auth layout

The auth layout frames sign-in, sign-up and password reset pages. Use the centered card for most
apps, or the split layout to put a brand panel next to the form.

## Centered card

:::preview
<div class="docs-block" style="border:1px solid var(--border);border-radius:var(--radius-card)">
  <div class="m-auth">
    <div class="m-card">
      <form class="m-card-body m-stack" action="#">
        <img src="assets/megh-logo.svg" alt="Megh" class="m-auth-logo" style="margin-bottom:0">
        <h3 class="m-text-center m-m-0">Welcome back</h3>
        <div class="m-field"><label class="m-label" for="auth-demo-email">Email</label><input class="m-input" id="auth-demo-email" type="email" placeholder="you@example.com"></div>
        <div class="m-field"><label class="m-label" for="auth-demo-pass">Password</label><input class="m-input" id="auth-demo-pass" type="password"></div>
        <button class="m-btn m-btn-primary m-btn-block" type="button">Sign in</button>
        <p class="m-auth-foot m-m-0">No account? <a href="#">Create one</a></p>
      </form>
    </div>
  </div>
</div>
:::

```html tab=html
<main class="m-auth">
  <div class="m-card">
    <form class="m-card-body m-stack" method="post" action="/login">
      <img src="/logo.svg" alt="Megh" class="m-auth-logo">
      <h2 class="m-text-center">Welcome back</h2>
      <div class="m-field"><label class="m-label" for="email">Email</label><input class="m-input" id="email" name="email" type="email"></div>
      <div class="m-field"><label class="m-label" for="password">Password</label><input class="m-input" id="password" name="password" type="password"></div>
      <button class="m-btn m-btn-primary m-btn-block" type="submit">Sign in</button>
      <p class="m-auth-foot">No account? <a href="/register">Create one</a></p>
    </form>
  </div>
</main>
```

```tsx tab=react
import { MAuthLayout, MCard, MField, MInput, MButton } from '@meghjs/meghui-react';

<MAuthLayout>
  <MCard>
    <form className="m-card-body m-stack" onSubmit={signIn}>
      <img src="/logo.svg" alt="Megh" className="m-auth-logo" />
      <h2 className="m-text-center">Welcome back</h2>
      <MField label="Email"><MInput type="email" name="email" /></MField>
      <MField label="Password"><MInput type="password" name="password" /></MField>
      <MButton type="submit" variant="primary" block>Sign in</MButton>
    </form>
  </MCard>
</MAuthLayout>
```

```html tab=angular
<main mAuth>
  <m-card>
    <form class="m-card-body m-stack" (submit)="signIn($event)">
      <img src="/logo.svg" alt="Megh" class="m-auth-logo" />
      <h2 class="m-text-center">Welcome back</h2>
      <m-field label="Email" for="email"><input mInput id="email" type="email" /></m-field>
      <m-field label="Password" for="password"><input mInput id="password" type="password" /></m-field>
      <button mButton variant="primary" type="submit" block>Sign in</button>
    </form>
  </m-card>
</main>
```

The card inside `m-auth` is at most 400px wide. `m-auth-logo` is the glowing logo above the form,
`m-auth-foot` the small centered line under it, and `m-auth-alt` puts two sign-in buttons (Google,
GitHub) side by side.

## Brand panel

:::preview
<div class="docs-block" style="border:1px solid var(--border);border-radius:var(--radius-card);overflow:hidden">
  <div class="m-auth m-auth-split">
    <div class="m-auth-panel">
      <img src="assets/megh-logo.svg" alt="" style="height:36px;width:auto;align-self:flex-start">
      <h3 style="color:#fff;margin:0">Ship faster with Megh</h3>
      <p class="m-m-0">One framework for the API, the views and the workers.</p>
    </div>
    <div class="m-auth-main">
      <div class="m-card">
        <form class="m-card-body m-stack" action="#">
          <h3 class="m-m-0">Sign in</h3>
          <div class="m-field"><label class="m-label" for="auth-demo-split-email">Email</label><input class="m-input" id="auth-demo-split-email" type="email" placeholder="you@example.com"></div>
          <button class="m-btn m-btn-primary m-btn-block" type="button">Continue</button>
        </form>
      </div>
    </div>
  </div>
</div>
:::

```html tab=html
<main class="m-auth m-auth-split">
  <div class="m-auth-panel">
    <img src="/logo.svg" alt="" class="m-auth-logo">
    <h2>Ship faster with Megh</h2>
    <p>One framework for the API, the views and the workers.</p>
  </div>
  <div class="m-auth-main">
    <div class="m-card">…form…</div>
  </div>
</main>
```

```tsx tab=react
<MAuthLayout
  panel={<>
    <img src="/logo.svg" alt="" className="m-auth-logo" />
    <h2>Ship faster with Megh</h2>
    <p>One framework for the API, the views and the workers.</p>
  </>}
>
  <MCard>…form…</MCard>
</MAuthLayout>
```

```html tab=angular
<main mAuth split>
  <div mAuthPanel>
    <img src="/logo.svg" alt="" class="m-auth-logo" />
    <h2>Ship faster with Megh</h2>
    <p>One framework for the API, the views and the workers.</p>
  </div>
  <m-card>…form…</m-card>
</main>
```

The panel uses the Megh gradient with a faint grid; its logo turns white and sits at the top.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `m-auth`, `m-auth-split` + `m-auth-panel` / `m-auth-main`, `m-auth-logo`, `m-auth-foot`, `m-auth-alt` |
| React | `MAuthLayout` (`panel`: a brand panel; without it a centered card) |
| Angular | `main[mAuth]` / `m-auth-layout` (`split`), `[mAuthPanel]` slot |
