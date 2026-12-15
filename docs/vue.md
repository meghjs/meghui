---
title: Vue
icon: code
---

# Vue

`@meghjs/meghui-vue` is Megh UI as typed Vue 3 components. They render the kit's `m-` markup and
ship its stylesheet. Behaviour (dropdowns, tabs, sidebar, dialogs, toasts, theme) is written in
Vue, so you never load `megh-ui-future.js`. The heavy widgets (chart, data table, date picker,
calendar, uploader) wrap the kit's own scripts and load lazily. It has the same components as
[React](react.html), with Vue's conventions: `v-model`, slots and emits.

## Install

```sh
npm install @meghjs/meghui-vue
```

Peer dependency: `vue` 3.5 or later.

## Set up

1. Import the stylesheet once, in `main.ts`. Optionally register every component globally:

   ```ts
   import { createApp } from 'vue';
   import { MeghUI } from '@meghjs/meghui-vue';
   import '@meghjs/meghui-vue/styles.css';
   import App from './App.vue';

   createApp(App).use(MeghUI).mount('#app');   // or import components where you use them
   ```

2. Add the fonts and the pre-paint theme script to `index.html` (see
   [Getting started](getting-started.html)). The script is also exported as
   `THEME_PREPAINT_SCRIPT` for Nuxt and other server-rendered apps.

3. Wrap the app in `MToaster` and render `MIconSprite` once:

```vue
<!-- App.vue -->
<script setup lang="ts">
import {
  MToaster, MIconSprite, MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MThemeToggle,
  MApp, MSidebar, MSidebarLabel, MSidebarLink, MPage, MPageHeader,
} from '@meghjs/meghui-vue';
import SaveButton from './SaveButton.vue';
</script>

<template>
  <MToaster position="top-right">
    <MIconSprite />
    <MShell>
      <MAppHeader>
        <MHeaderBrand href="/" logo="/logo.svg" name="Admin" />
        <MHeaderSpacer />
        <MThemeToggle />
      </MAppHeader>
      <MApp>
        <MSidebar offcanvas remember="nav">
          <MSidebarLabel>Main</MSidebarLabel>
          <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
          <MSidebarLink href="/users" icon="users">Users</MSidebarLink>
        </MSidebar>
        <MPage>
          <MPageHeader title="Dashboard">
            <template #actions><SaveButton /></template>
          </MPageHeader>
          <RouterView />
        </MPage>
      </MApp>
    </MShell>
  </MToaster>
</template>
```

```vue
<!-- SaveButton.vue -->
<script setup lang="ts">
import { MButton, useToast } from '@meghjs/meghui-vue';
const toast = useToast();
</script>

<template>
  <MButton variant="primary" icon="check" @click="toast.success('Saved')">Save</MButton>
</template>
```

## Conventions

- **Names:** every component is `M` + the kit name, like React: `MButton`, `MCard`, `MModal`.
- **Attributes fall through:** `class`, `style`, `id`, `aria-*` and listeners land on the root
  element. On form controls they land on the native `<input>` / `<select>`.
- **Icons:** props called `icon` take an `IconName` (typed), e.g. `icon="trash"`.
- **`v-model` everywhere:** inputs, checkboxes, switches, selects, tabs, segmented, search select,
  OTP, stepper, chip input, rating and date picker use `v-model`. Other state uses named models:
  `v-model:open` (modal, drawer, dropdown, command palette, app aside), `v-model:selected` and
  `v-model:sort` (table), `v-model:collapsed` (sidebar), `v-model:page` (pagination),
  `v-model:pressed` (toggle button), `v-model:endValue` (date range). Without a `v-model`, the
  component keeps its own state.
- **Content props are also slots:** `title`, `footer`, `actions`, `label`, `help`, `error`… take a
  string, or a slot of the same name for markup (`<template #footer>`).
- **Events instead of callbacks:** React's `onBulk`, `onRowClick`, `onComplete` are `@bulk`,
  `@row-click`, `@complete`.
- **Types:** with `vue-tsc` (or Volar in the editor), props are checked in templates: a wrong
  variant or an unknown icon name is a type error. `app.use(MeghUI)` also types the global
  components.

## Forms

```vue
<script setup lang="ts">
import { ref, computed } from 'vue';
import { MField, MInput, MSelect, MCheckbox, MSwitch } from '@meghjs/meghui-vue';

const email = ref('');
const role = ref<'Member' | 'Editor' | 'Admin'>('Member');
const broadcast = ref(false);
const notify = ref(true);
const emailError = computed(() => (email.value.includes('@') ? false : 'Enter a valid email'));
</script>

<template>
  <MField label="Email" html-for="email" :error="emailError" required>
    <MInput id="email" type="email" icon="mail" v-model="email" />
  </MField>
  <MField label="Role">
    <MSelect :options="['Member', 'Editor', 'Admin']" v-model="role" />
  </MField>
  <MCheckbox label="Broadcast" description="Every replica handles it" v-model="broadcast" />
  <MSwitch label="Notifications" v-model="notify" />
</template>
```

`MField` connects its label, help and error to the control inside it (ids and `aria-*`), and
marks the control invalid when `error` is set. `MInput type="number"` gives back a number.

Smart inputs: `MSearchSelect` (searchable single or multiple select, keeps a hidden native
`<select name>` for forms), `MPasswordInput` (show/hide, `strength`, `rules`), `MOtp`
(`@complete`), `MStepper`, `MChipInput`, `MDatePicker`.

## Overlays and feedback

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MModal } from '@meghjs/meghui-vue';
const open = ref(false);
</script>

<template>
  <MButton @click="open = true">Invite</MButton>
  <MModal v-model:open="open" title="Invite a teammate">
    They get an email with a link.
    <template #footer>
      <MButton @click="open = false">Cancel</MButton>
      <MButton variant="primary">Send</MButton>
    </template>
  </MModal>
</template>
```

- `MModal` and `MDrawer` (`side="left"`…) are native `<dialog>`s: focus trap, Esc, scroll lock,
  focus returns to the opener. Props: `size`, `closeOnBackdrop`, `closeButton`.
- Toasts: `useToast()` returns `show(message, options)`, `success`, `warning`, `danger`.
- `MCommandPalette`, `MDropdown` + `MDropdownItem` (custom trigger:
  `<template #trigger="t"><button v-bind="t">…</button></template>`), `MTooltip`, `MPopover`.

## Navigation and data

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MTabs, MTabPanel, MTable, MBadge, type TableColumn } from '@meghjs/meghui-vue';

interface Worker { id: number; name: string; status: 'running' | 'failed'; cpu: string }
const tab = ref('overview');
const selected = ref<number[]>([]);
const columns: TableColumn<Worker>[] = [
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status' },
  { key: 'cpu', label: 'CPU', align: 'right' },
];
const workers = ref<Worker[]>([{ id: 1, name: 'web-1', status: 'running', cpu: '38%' }]);
</script>

<template>
  <MTabs :items="[{ value: 'overview', label: 'Overview' }, { value: 'logs', label: 'Logs' }]" v-model="tab">
    <MTabPanel value="overview">…</MTabPanel>
    <MTabPanel value="logs">…</MTabPanel>
  </MTabs>

  <MTable :columns="columns" :rows="workers" :row-key="(w: Worker) => w.id"
          selectable v-model:selected="selected" striped>
    <template #cell-status="{ row }">
      <MBadge :variant="row.status === 'failed' ? 'danger' : 'success'">{{ row.status }}</MBadge>
    </template>
  </MTable>
</template>
```

Each table column has a `#cell-<key>` slot (or a `render` function on the column). `v-model:sort`
means you sort; without it the table sorts by itself. For search, filters, paging and server
data, use `MDataTable`.

## Widgets

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MChart, MDataTable, MDatePicker, type ChartConfig, type ChartInstance } from '@meghjs/meghui-vue';

const config = ref<ChartConfig>({ type: 'line', labels: ['Mon', 'Tue', 'Wed'], series: [{ name: 'web-1', values: [12, 19, 9] }] });
const from = ref<string>();
const to = ref<string>();
let chart: ChartInstance | undefined;
</script>

<template>
  <MChart title="Requests" subtitle="per day" :config="config" @ready="(c: ChartInstance) => (chart = c)" />
  <MDatePicker kind="range" presets="past" v-model="from" v-model:endValue="to" />
  <MDataTable :options="{ columns: [{ key: 'name', label: 'Name' }], rows: [], selectable: true }"
              @bulk="(e) => console.log(e.action, e.ids)" />
</template>
```

- Each widget's script is a dynamic `import()` in `onMounted`, so it is its own chunk, only loads
  on pages that use it, and never runs on the server.
- Changing `config` updates a chart in place; new rows or events are swapped in without a rebuild.
- `@ready` (or a template ref's `instance()`) gives you the widget instance.
- The kit's `megh:*` DOM events become emits (`@bulk`, `@row-click`, `@event-click`, `@uploaded`…).

Also: `MCalendar`, `MUploader`, `MImporter` (CSV import wizard), `download()`, `parseCsv()`,
`stringifyCsv()`.

## Theme

```ts
import { useTheme } from '@meghjs/meghui-vue';
const { theme, label, setTheme, cycle } = useTheme();   // theme is a Ref<'system' | 'light' | 'dark'>
```

`<MThemeToggle />` is the header button.

## Server rendering (Nuxt)

Nothing touches `window` or `document` during setup or render, so the components work with Nuxt
and `@vue/server-renderer`. Widgets render an empty host on the server and fill in after
hydration. With Nuxt, register the plugin in `plugins/megh.ts`
(`nuxtApp.vueApp.use(MeghUI)`) and add the stylesheet to `css` in `nuxt.config.ts`.

## All components

The same set as React: see [the React list](react.html#all-components). Every page under
**Components** in the sidebar has a Vue tab.
