# @meghjs/meghui-vue

Megh UI for Vue 3: typed components that render the kit's `m-` markup, with `v-model`, slots and
emits. The same component set as `@meghjs/meghui-react`; widgets (charts, data table, date picker,
calendar, uploader, CSV import) load lazily. SSR-safe (Nuxt).

**Docs:** https://meghjs.github.io/meghui/vue.html · every component page has a Vue tab.

```sh
npm install @meghjs/meghui-vue
```

```ts
// main.ts
import { createApp } from 'vue';
import { MeghUI } from '@meghjs/meghui-vue';
import '@meghjs/meghui-vue/styles.css';
import App from './App.vue';

createApp(App).use(MeghUI).mount('#app');   // or import components where you use them
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MToaster, MIconSprite, MButton, MModal } from '@meghjs/meghui-vue';
const open = ref(false);
</script>

<template>
  <MToaster>
    <MIconSprite />
    <MButton variant="primary" icon="plus" @click="open = true">Invite</MButton>
    <MModal v-model:open="open" title="Invite a teammate">They get an email with a link.</MModal>
  </MToaster>
</template>
```

## Development

- `src/components/*.tsx` mirror `react/src/components/*.tsx` (same names); see `PORTING.md`.
- `src/{styles,core,vendor}` are generated: `npm run sync`.
- `npm run build`: tsc to `dist/`, then `scripts/copy-assets.mjs` copies the CSS and points the
  compiled JSX at `src/jsx-runtime.ts` (Vue's runtime, minus printing a lone `false` child).
- `npm test`: server-renders every component, then type-checks `test-types/*.vue` with vue-tsc.
- `npm run demo`: a Vite page using the components from TSX (`/`) and from templates (`/template.html`).
