---
title: Code block
icon: code
group: Data display
order: 6
---

# Code block

A code block shows source code, a terminal session or a diff, highlighted, with a copy button. It stays dark
in both themes unless you make it follow the page theme. Use it for install steps, API examples and config
files.

## File with line numbers

:::preview
<div class="m-code-block">
  <div class="m-code-head"><span class="m-code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="m-code-file"><svg class="m-icon"><use href="#i-file"/></svg> app/controllers/order.controller.ts</span><span class="m-code-lang">ts</span><button class="m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip" data-tip="Copy" data-copy aria-label="Copy code"><svg class="m-icon"><use href="#i-copy"/></svg></button></div>
<pre class="m-code" data-lang="ts" data-lines data-highlight="7"><code>import { Controller, Get, Param } from '@meghjs/core';

@Controller('/orders')
export class OrderController {
  @Get('/:id')
  async show(@Param('id') id: string) {
    const order = await this.orders.find(id); // 404 when missing
    return view('orders/show', { order });
  }
}</code></pre>
</div>
:::

```html tab=html
<div class="m-code-block">
  <div class="m-code-head">
    <span class="m-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="m-code-file"><svg class="m-icon"><use href="#i-file"/></svg> app/controllers/order.controller.ts</span>
    <span class="m-code-lang">ts</span>
    <button class="m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip" data-tip="Copy" data-copy aria-label="Copy code"><svg class="m-icon"><use href="#i-copy"/></svg></button>
  </div>
  <pre class="m-code" data-lang="ts" data-lines data-highlight="2"><code>async show(id: string) {
  const order = await this.orders.find(id); // 404 when missing
  return view('orders/show', { order });
}</code></pre>
</div>
```

```tsx tab=react
import { MCodeBlock } from '@meghjs/meghui-react';

export function ControllerSource({ source }: { source: string }) {
  return (
    <MCodeBlock
      dots
      filename="app/controllers/order.controller.ts"
      lang="ts"
      lines
      highlight="7"
      code={source}
    />
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MCodeBlock } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-controller-source',
  imports: [MCodeBlock],
  template: `
    <m-code-block
      dots
      filename="app/controllers/order.controller.ts"
      lang="ts"
      lines
      highlight="7"
      [code]="source()" />
  `,
})
export class ControllerSource {
  readonly source = input('');
}
```

```vue tab=vue
<script setup lang="ts">
import { MCodeBlock } from '@meghjs/meghui-vue';

defineProps<{ source: string }>();
</script>

<template>
  <MCodeBlock
    dots
    filename="app/controllers/order.controller.ts"
    lang="ts"
    lines
    highlight="7"
    :code="source"
  />
</template>
```

Write the code as plain text: escape `<` as `&lt;` inside `pre`. `data-lines` numbers the lines (the numbers
are not copied), `data-highlight="2,4-6"` marks lines, and `data-collapse="12"` folds code longer than
12 lines behind "Show all N lines". Languages: `ts`, `js`, `html`, `css`, `json`, `sh`, `diff` and `console`.

## Files as tabs

:::preview
<div class="m-code-block">
  <div class="m-code-head"><nav class="m-code-tabs" role="tablist" aria-label="Files"><button type="button" role="tab" data-code-file="1" aria-selected="true">package.json</button><button type="button" role="tab" data-code-file="2" aria-selected="false">order.css</button></nav><button class="m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip" data-tip="Copy" data-copy aria-label="Copy code"><svg class="m-icon"><use href="#i-copy"/></svg></button></div>
<pre class="m-code" data-lang="json" data-code-panel="1"><code>{
  "name": "shop-events",
  "scripts": { "dev": "megh dev", "worker": "megh worker:run" },
  "dependencies": { "@meghjs/core": "^0.8.0" }
}</code></pre>
<pre class="m-code" data-lang="css" data-code-panel="2" hidden><code>.order-total {
  font-family: var(--mono);
  color: var(--accent);
}</code></pre>
</div>
:::

```html tab=html
<div class="m-code-block">
  <div class="m-code-head">
    <nav class="m-code-tabs" role="tablist" aria-label="Files">
      <button type="button" role="tab" data-code-file="1" aria-selected="true">package.json</button>
      <button type="button" role="tab" data-code-file="2" aria-selected="false">order.css</button>
    </nav>
    <button class="m-btn m-btn-sm m-btn-icon m-code-copy" data-copy aria-label="Copy code"><svg class="m-icon"><use href="#i-copy"/></svg></button>
  </div>
  <pre class="m-code" data-lang="json" data-code-panel="1"><code>{ "name": "shop-events" }</code></pre>
  <pre class="m-code" data-lang="css" data-code-panel="2" hidden><code>.order-total { color: var(--accent); }</code></pre>
</div>
```

```tsx tab=react
import { MCodeBlock } from '@meghjs/meghui-react';

export function ProjectFiles({ pkg, css }: { pkg: string; css: string }) {
  return (
    <MCodeBlock files={[
      { name: 'package.json', lang: 'json', code: pkg },
      { name: 'order.css', lang: 'css', code: css },
    ]} />
  );
}
```

```ts tab=angular
import { Component, computed, input } from '@angular/core';
import { MCodeBlock, type CodeFile } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-project-files',
  imports: [MCodeBlock],
  template: `<m-code-block [files]="files()" />`,
})
export class ProjectFiles {
  readonly pkg = input('');
  readonly css = input('');
  protected readonly files = computed<CodeFile[]>(() => [
    { name: 'package.json', lang: 'json', code: this.pkg() },
    { name: 'order.css', lang: 'css', code: this.css() },
  ]);
}
```

```vue tab=vue
<script setup lang="ts">
import { computed } from 'vue';
import { MCodeBlock, type CodeFile } from '@meghjs/meghui-vue';

const props = defineProps<{ pkg: string; css: string }>();
const files = computed<CodeFile[]>(() => [
  { name: 'package.json', lang: 'json', code: props.pkg },
  { name: 'order.css', lang: 'css', code: props.css },
]);
</script>

<template>
  <MCodeBlock :files="files" />
</template>
```

A tab `[data-code-file="2"]` shows `pre[data-code-panel="2"]`; arrow keys move between tabs. The copy button
(`data-copy` with no value) copies the visible panel.

## Terminal and diff

:::preview
<div class="m-code-block">
  <div class="m-code-head"><span class="m-code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="m-code-file">Terminal</span><span class="m-code-lang">zsh</span><button class="m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip" data-tip="Copy" data-copy aria-label="Copy code"><svg class="m-icon"><use href="#i-copy"/></svg></button></div>
<pre class="m-code" data-lang="console"><code>$ npx megh make:controller Order --resource
created  app/controllers/order.controller.ts
$ npm test
✓ 42 passed (1.8 s)</code></pre>
</div>
:::

```html tab=html
<pre class="m-code" data-lang="console"><code>$ npm test
✓ 42 passed (1.8 s)</code></pre>

<pre class="m-code" data-lang="diff" data-base="ts"><code>-    const order = await this.orders.find(id);
+    const order = await this.orders.findOrFail(id);</code></pre>
```

```tsx tab=react
import { MCodeBlock } from '@meghjs/meghui-react';

export function TestRun({ session, patch }: { session: string; patch: string }) {
  return (
    <>
      <MCodeBlock dots filename="Terminal" fileIcon={false} lang="console" label="zsh" code={session} />
      <MCodeBlock filename="order.controller.ts" lang="diff" base="ts" code={patch} />
    </>
  );
}
```

```ts tab=angular
import { Component, input } from '@angular/core';
import { MCodeBlock } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-test-run',
  imports: [MCodeBlock],
  template: `
    <m-code-block dots filename="Terminal" [fileIcon]="false" lang="console" label="zsh" [code]="session()" />
    <m-code-block filename="order.controller.ts" lang="diff" base="ts" [code]="patch()" />
  `,
})
export class TestRun {
  readonly session = input('');
  readonly patch = input('');
}
```

```vue tab=vue
<script setup lang="ts">
import { MCodeBlock } from '@meghjs/meghui-vue';

defineProps<{ session: string; patch: string }>();
</script>

<template>
  <MCodeBlock dots filename="Terminal" :file-icon="false" lang="console" label="zsh" :code="session" />
  <MCodeBlock filename="order.controller.ts" lang="diff" base="ts" :code="patch" />
</template>
```

In a `console` block, lines starting with `$ ` are commands: the prompt can't be selected and copy takes only
the commands. In a `diff`, `+` and `-` lines turn green and red and the rest is highlighted as `data-base`.

## Themed and inline

`.m-code-block.is-themed` turns light in light mode and drops the head bar (`themed` in React, Angular
and Vue). For code inside a sentence use `<code>`; Angular also has `<m-code>`. `MCode` (React and Vue) renders a
bare `pre.m-code` without the block, and `meghHighlight(text, lang)` returns highlighted HTML.

## API

| Platform | Props / attributes |
|---|---|
| HTML | `.m-code-block` (`is-themed`), `.m-code-head`, `.m-code-dots`, `.m-code-file`, `.m-code-tabs` + `[data-code-file]`, `.m-code-lang`, `.m-code-copy[data-copy]`; `pre.m-code[data-lang]`: `data-lines`, `data-highlight`, `data-collapse`, `data-base`, `data-code-panel` |
| React | `MCodeBlock`: `code`, `lang`, `lines`, `highlight`, `collapse`, `base`, `filename`, `fileIcon`, `dots`, `label`, `headExtra`, `files`, `themed`, `bare`, `noCopy`; `MCode`: `code`, `lang`, `lines`, `highlight`, `collapse`, `base`; `MCopyButton`: `text`, `label` |
| Angular | `<m-code-block>`: `code`, `lang`, `filename`, `fileIcon`, `dots`, `lines`, `highlight`, `collapse`, `base`, `files`, `label`, `themed`, `copy`, `copyLabel`; extra head items in `[mCodeHead]`; `<m-code>` (inline) |
| Vue | `MCodeBlock`: `code`, `lang`, `lines`, `highlight`, `collapse`, `base`, `filename`, `file-icon`, `dots`, `label`, `head-extra`, `files`, `themed`, `bare`, `no-copy`; slots `filename`, `label`, `headExtra`; `MCode`: `code`, `lang`, `lines`, `highlight`, `collapse`, `base`; `MCopyButton`: `text`, `label` |
