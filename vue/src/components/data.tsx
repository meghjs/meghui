import { Fragment, computed, defineComponent, onBeforeUnmount, onMounted, ref, type ExtractPublicPropTypes, type PropType, type SlotsType, type VNode, type VNodeChild } from 'vue';
import { THEME_NAMES, cx, cycleTheme, getTheme, onThemeChange, setTheme as applyTheme, type Theme } from '../core/core.js';
import { MIcon } from './icons.js';

const kvProps = {
  /** [term, description] pairs. */
  items: { type: Array as PropType<Array<[VNodeChild, VNodeChild]>>, required: true },
} as const;
export type MKvProps = ExtractPublicPropTypes<typeof kvProps>;
type KvSlot = { term: VNodeChild; value: VNodeChild; index: number };
/**
 * dl.m-kv from [term, description] pairs. Slots `term` / `value` ({ term, value, index }) render
 * rich content (a badge, a link) instead of the plain item.
 */
export const MKv = defineComponent({
  name: 'MKv',
  props: kvProps,
  slots: Object as SlotsType<{ term?: (p: KvSlot) => VNode[]; value?: (p: KvSlot) => VNode[] }>,
  setup(props, { slots }) {
    return () => (
      <dl class="m-kv">
        {props.items.map(([k, v], i) => {
          const p = { term: k, value: v, index: i };
          return <Fragment key={i}><dt>{slots.term?.(p) ?? k}</dt><dd>{slots.value?.(p) ?? v}</dd></Fragment>;
        })}
      </dl>
    );
  },
});

// ---------- theme ----------
/** The current theme, kept in sync with every toggle on the page. `theme` and `label` are refs. */
export function useTheme() {
  const theme = ref<Theme>('system');
  let off: (() => void) | undefined;
  onMounted(() => {
    theme.value = getTheme();
    off = onThemeChange((t) => { theme.value = t; });
  });
  onBeforeUnmount(() => off?.());
  return {
    theme,
    label: computed(() => THEME_NAMES[theme.value]),
    setTheme: (t: Theme) => applyTheme(t),
    cycle: () => cycleTheme(),
  };
}

const themeToggleProps = {
  /** Hide the "Theme / System" text (icon only). */
  compact: Boolean,
} as const;
export type MThemeToggleProps = ExtractPublicPropTypes<typeof themeToggleProps>;
/** Header button: System → Light → Dark, saved to localStorage. */
export const MThemeToggle = defineComponent({
  name: 'MThemeToggle',
  props: themeToggleProps,
  setup(props) {
    const { theme, label, cycle } = useTheme();
    return () => {
      const icon = theme.value === 'light' ? 'sun' : theme.value === 'dark' ? 'moon' : 'sun-moon';
      return (
        <button type="button" class={cx('m-header-box')} aria-label={`Theme: ${label.value}`} onClick={cycle}>
          <MIcon name={icon} style={{ fontSize: '18px' }} />
          {!props.compact && <span class="m-hide-mobile"><span class="m-line-1">Theme</span><span class="m-line-2">{label.value}</span></span>}
        </button>
      );
    };
  },
});

/** The pre-paint theme script, as a string for your index.html / root layout <head>. */
export const THEME_PREPAINT_SCRIPT =
  "try{const t=localStorage.getItem('megh-ui-future-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch{}";
