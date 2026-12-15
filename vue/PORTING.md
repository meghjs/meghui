# Porting React components to Vue (internal notes)

`vue/src/components/<file>.tsx` mirrors `react/src/components/<file>.tsx`: **same file names, same
exported component names, same props where the meaning is the same.** Written as Vue 3 render
functions in TSX (`jsxImportSource: vue`), no SFCs, so plain `tsc` builds the package.

Reference files: `src/components/icons.tsx` (components), `src/components/util.ts` (helpers).

## Component shape

```tsx
import { defineComponent, type PropType } from 'vue';
import { cx } from '../core/core.js';
import { iconEl, type IconName } from './icons.js';
import type { ButtonVariant } from './util.js';

export const MButton = defineComponent({
  name: 'MButton',
  props: {
    variant: String as PropType<ButtonVariant>,
    size: String as PropType<'sm' | 'lg'>,
    block: Boolean,                       // flags are Boolean so <MButton block> works
    icon: String as PropType<IconName>,
    href: String,
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { slots }) {
    return () => {
      const cls = cx('m-btn', props.variant && `m-btn-${props.variant}`, props.block && 'm-btn-block');
      const inner = [iconEl(props.icon), slots.default?.()];
      return props.href ? <a class={cls} href={props.href}>{inner}</a> : <button class={cls} type={props.type}>{inner}</button>;
    };
  },
});
```

## Mapping

| React | Vue |
|---|---|
| `className`, `...rest` on the root | nothing: Vue passes `class`, `style`, `id`, `aria-*`, listeners to the root. If the root is a wrapper and the attrs belong on an inner element (e.g. MInput with an icon), use `inheritAttrs: false` and spread `attrs` where they belong. |
| `children` | `slots.default?.()` |
| ReactNode props (`title`, `footer`, `actions`, `label`, `help`, `error`…) | keep a **string prop** and add a **named slot** of the same name: `slots.footer?.() ?? props.footer` |
| `value` / `defaultValue` / `onChange` (controlled-or-not) | `modelValue` prop + `emits: ['update:modelValue', 'change']`, `const value = useVModel(props, 'modelValue', emit, <default>)`. Use `v-model`. |
| other controlled pairs: `open`/`onOpenChange`, `selected`/`onSelectedChange`, `sort`/`onSortChange`, `collapsed`/`onCollapsedChange`, `pressed`, `endValue` … | prop of the same name + `update:<name>` emit + `useVModel(props, '<name>', emit)` → `v-model:open`, `v-model:selected` … |
| `onX` callback props (`onBulk`, `onRowClick`, `onComplete`, `onEventClick` …) | an emit without the `on`, camelCase: `emits: ['bulk', 'rowClick', …]` (templates listen with `@bulk`, `@row-click`) |
| `render` functions in props (table column `render`) | keep the function prop **and** offer a scoped slot (`cell-<key>` with `{ row }`) |
| `forwardRef` to a native element | not needed (template refs reach `$el`); if the React ref gives a widget instance, `expose({ instance: () => inst })` and also emit `ready` with it |
| `useState` / `useRef` / `useMemo` | `ref` / `shallowRef` / `computed` |
| `useEffect` | `onMounted` + `watch` + `onBeforeUnmount` (never touch window/document outside them) |
| `useId` | `useId()` from `./util.js` |
| React context (`ToggleGroupContext`, toaster, tabs …) | `provide` / `inject` with an `InjectionKey` |
| hooks (`useToast`, `useTheme`, `useReplay` …) | composables of the same name |
| `dangerouslySetInnerHTML` | `innerHTML` |
| `htmlFor` / `className` in JSX | `for` / `class` |
| `onChange` on native inputs | `onInput` for text (v-model semantics), `onChange` for checkbox/select |
| `style={{ … }}` | same object syntax works |

Field context: `useField()` from `./util.js` returns a `Ref<FieldCtx> | null` (MField provides it with `provideField`).
Shared types `ButtonVariant`, `BadgeVariant` live in `./util.js`; basics.tsx re-exports them.
`useControllable` from React's layout.tsx is `useVModel` here: don't port it.

## Rules

- SSR-safe: no window/document at import time or in `setup` body; only in lifecycle hooks / handlers.
- Keep every exported name the React file exports (components, hooks, helpers, types), adapted as above.
  If something truly can't map, leave it out and list it in your report.
- Widgets load scripts with the same `loadWidget` helpers from `../core/core.js`.
- Doc comments: keep the React JSDoc on components and props.
- Check: `npx tsc -p tsconfig.json --noEmit` in vue/. Errors in files owned by other writers are not
  yours (they may not exist yet); your own files must be clean. When all files exist:
  `npm run build && npm test` (SSR smoke test).
