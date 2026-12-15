import {
  cloneVNode,
  computed,
  defineComponent,
  inject,
  onBeforeUnmount,
  provide,
  ref,
  watch,
  type CSSProperties,
  type InjectionKey,
  type PropType,
  type Ref,
  type VNode,
} from 'vue';
import { cx } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useId, useVModel } from './util.js';

// ---------- tabs ----------
export interface TabItem {
  value: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** A count after the label (.m-badge-count). */
  badge?: string | number;
  /** Link tabs: when items have an href, the tabs render as <a> links (page navigation, no tab panels). */
  href?: string;
}
export interface MTabsProps {
  items: TabItem[];
  /** The active tab (v-model). */
  modelValue?: string;
  /** Prefix for tab/panel ids so MTabPanel can find its tab. */
  idPrefix?: string;
}
interface TabsCtx { current: Ref<string>; prefix: () => string }
const TABS_KEY: InjectionKey<TabsCtx> = Symbol('megh-tabs');

/**
 * Tabs with roving keyboard focus. Panels: <MTabPanel value="…"> in the default slot.
 * Use v-model for the active value. A `label-<value>` slot overrides a tab's label.
 */
export const MTabs = defineComponent({
  name: 'MTabs',
  inheritAttrs: false,
  props: {
    items: { type: Array as PropType<TabItem[]>, required: true },
    modelValue: String,
    /** Prefix for tab/panel ids so MTabPanel can find its tab. */
    idPrefix: String,
  },
  emits: { 'update:modelValue': (_value: string) => true, change: (_value: string) => true },
  setup(props, { slots, emit, attrs }) {
    const auto = useId('m-tabs');
    const prefix = () => props.idPrefix ?? auto;
    const model = useVModel<string>(props, 'modelValue', emit, props.items[0]?.value ?? '');
    const current = computed<string>({
      get: () => model.value,
      set: (v) => { if (v !== model.value) { model.value = v; emit('change', v); } },
    });
    provide(TABS_KEY, { current, prefix });
    const refs: Record<string, HTMLButtonElement | null> = {};
    const onKey = (e: KeyboardEvent) => {
      const enabled = props.items.filter((i) => !i.disabled);
      const i = enabled.findIndex((t) => t.value === current.value);
      const to = e.key === 'ArrowRight' ? enabled[(i + 1) % enabled.length] : e.key === 'ArrowLeft' ? enabled[(i - 1 + enabled.length) % enabled.length] : e.key === 'Home' ? enabled[0] : e.key === 'End' ? enabled[enabled.length - 1] : null;
      if (!to) return;
      e.preventDefault();
      current.value = to.value;
      refs[to.value]?.focus();
    };
    const badge = (t: TabItem) => (t.badge != null ? [' ', <span class="m-badge m-badge-count">{t.badge}</span>] : null);
    return () => props.items.some((t) => t.href != null)
      // link tabs: plain links, the current page marked with aria-current
      ? (
        <nav {...attrs} class={cx('m-tabs', attrs.class as string)}>
          {props.items.map((t) => {
            const on = t.value === current.value;
            return (
              <a key={t.value} href={t.href} class={on ? 'is-active' : undefined} aria-current={on ? 'page' : undefined} onClick={() => { current.value = t.value; }}>
                {iconEl(t.icon)}{t.icon ? ' ' : null}{slots[`label-${t.value}`]?.() ?? t.label}{badge(t)}
              </a>
            );
          })}
        </nav>
      )
      : [
      <nav {...attrs} class={cx('m-tabs', attrs.class as string)} role="tablist" onKeydown={onKey}>
        {props.items.map((t) => {
          const on = t.value === current.value;
          return (
            <button
              key={t.value}
              ref={(el) => { refs[t.value] = el as HTMLButtonElement | null; }}
              type="button"
              role="tab"
              id={`${prefix()}-tab-${t.value}`}
              aria-selected={on}
              aria-controls={`${prefix()}-panel-${t.value}`}
              tabindex={on ? 0 : -1}
              disabled={t.disabled}
              class={on ? 'is-active' : undefined}
              onClick={() => { current.value = t.value; }}
            >
              {iconEl(t.icon)}{t.icon ? ' ' : null}{slots[`label-${t.value}`]?.() ?? t.label}{badge(t)}
            </button>
          );
        })}
      </nav>,
      slots.default?.(),
    ];
  },
});

export interface MTabPanelProps { value: string; idPrefix?: string }
/** A tab's panel; inside MTabs it hides itself unless its value is the active one. */
export const MTabPanel = defineComponent({
  name: 'MTabPanel',
  props: {
    value: { type: String, required: true },
    idPrefix: String,
  },
  setup(props, { slots }) {
    const tabs = inject(TABS_KEY, null);
    return () => {
      const prefix = props.idPrefix ?? tabs?.prefix();
      return (
        <div
          class="m-tab-panel"
          role="tabpanel"
          id={prefix ? `${prefix}-panel-${props.value}` : undefined}
          aria-labelledby={prefix ? `${prefix}-tab-${props.value}` : undefined}
          tabindex={0}
          hidden={tabs ? tabs.current.value !== props.value : undefined}
        >
          {slots.default?.()}
        </div>
      );
    };
  },
});

// ---------- segmented ----------
export interface MSegmentedProps {
  options: Array<string | { value: string; label: string }>;
  /** The selected value (v-model). */
  modelValue?: string;
}
export const MSegmented = defineComponent({
  name: 'MSegmented',
  props: {
    options: { type: Array as PropType<Array<string | { value: string; label: string }>>, required: true },
    modelValue: String,
  },
  emits: { 'update:modelValue': (_value: string) => true, change: (_value: string) => true },
  setup(props, { emit }) {
    const norm = () => props.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
    const current = useVModel<string>(props, 'modelValue', emit, norm()[0]?.value ?? '');
    const set = (v: string) => { if (v !== current.value) { current.value = v; emit('change', v); } };
    return () => (
      <nav class="m-segmented">
        {norm().map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === current.value} class={o.value === current.value ? 'is-active' : undefined} onClick={() => set(o.value)}>
            {o.label}
          </button>
        ))}
      </nav>
    );
  },
});

// ---------- breadcrumb ----------
export interface MBreadcrumbProps {
  items: Array<{ label: string; href?: string }>;
}
export const MBreadcrumb = defineComponent({
  name: 'MBreadcrumb',
  props: {
    items: { type: Array as PropType<Array<{ label: string; href?: string }>>, required: true },
  },
  setup(props) {
    return () => (
      <nav class="m-breadcrumb" aria-label="Breadcrumb">
        {props.items.map((it, i) => {
          const last = i === props.items.length - 1;
          return (
            <span key={i} style={{ display: 'contents' }}>
              {last || !it.href ? <span class="m-current" aria-current={last ? 'page' : undefined}>{it.label}</span> : <a href={it.href}>{it.label}</a>}
              {!last && <span class="m-sep" aria-hidden="true">/</span>}
            </span>
          );
        })}
      </nav>
    );
  },
});

// ---------- pagination ----------
export interface MPaginationProps {
  /** Current page, 1-based (v-model:page). */
  page?: number;
  pages: number;
  /** Pages shown each side of the current one (default 1). */
  siblings?: number;
}
/** Page links. Use v-model:page; `change` also fires with the new page. */
export const MPagination = defineComponent({
  name: 'MPagination',
  props: {
    page: Number,
    pages: { type: Number, required: true },
    /** Pages shown each side of the current one (default 1). */
    siblings: { type: Number, default: 1 },
  },
  emits: { 'update:page': (_page: number) => true, change: (_page: number) => true },
  setup(props, { emit }) {
    const page = useVModel<number>(props, 'page', emit, 1);
    const go = (p: number) => (e: MouseEvent) => {
      e.preventDefault();
      if (p >= 1 && p <= props.pages && p !== page.value) { page.value = p; emit('change', p); }
    };
    return () => {
      const cur = page.value;
      const list: Array<number | '…'> = [];
      for (let p = 1; p <= props.pages; p++) {
        if (p === 1 || p === props.pages || Math.abs(p - cur) <= props.siblings) list.push(p);
        else if (list[list.length - 1] !== '…') list.push('…');
      }
      return (
        <nav class="m-pagination" aria-label="Pagination">
          <a href="#" class={cur <= 1 ? 'is-disabled' : undefined} aria-disabled={cur <= 1 || undefined} aria-label="Previous page" onClick={go(cur - 1)}>‹</a>
          {list.map((p, i) =>
            p === '…' ? <span key={`e${i}`} class="m-ellipsis">…</span> : (
              <a key={p} href="#" class={p === cur ? 'is-current' : undefined} aria-current={p === cur ? 'page' : undefined} onClick={go(p)}>{p}</a>
            ),
          )}
          <a href="#" class={cur >= props.pages ? 'is-disabled' : undefined} aria-disabled={cur >= props.pages || undefined} aria-label="Next page" onClick={go(cur + 1)}>›</a>
        </nav>
      );
    };
  },
});

// ---------- dropdown ----------
export interface MDropdownProps {
  /** Trigger content; rendered in an m-btn unless the `trigger` slot is given. */
  label?: string;
  /** Icon in the default trigger, before the label. */
  icon?: IconName;
  /** The default trigger's look: a kit button variant, or 'icon' for a square icon button. */
  triggerVariant?: 'default' | 'icon' | 'ghost' | 'primary' | 'light';
  /** The chevron in the default trigger (default true). */
  caret?: boolean;
  /** aria-label for the default trigger (needed for an icon-only one). */
  triggerLabel?: string;
  align?: 'left' | 'right';
  up?: boolean;
  /** Open state (v-model:open). */
  open?: boolean;
  /** Close when an item is clicked (default true). */
  closeOnSelect?: boolean;
  /** CSS-only dropdown: opens on hover or focus, no click state (the kit's "no JS" variant). */
  hover?: boolean;
  menuClass?: string;
  menuStyle?: CSSProperties;
}
/** Props the `trigger` slot should bind on its button: <template #trigger="t"><button v-bind="t">…</button></template>. */
export interface DropdownToggleProps {
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string;
  onClick: () => void;
}
/**
 * Click dropdown: outside click and Esc close it, arrow keys move between items. Use v-model:open.
 * Slots: default (the menu), `label` (button content), `trigger` (a custom trigger, gets the toggle props).
 */
export const MDropdown = defineComponent({
  name: 'MDropdown',
  props: {
    /** Trigger content; rendered in an m-btn unless the `trigger` slot is given. */
    label: String,
    /** Icon in the default trigger, before the label. */
    icon: String as PropType<IconName>,
    /** The default trigger's look: a kit button variant, or 'icon' for a square icon button. */
    triggerVariant: { type: String as PropType<'default' | 'icon' | 'ghost' | 'primary' | 'light'>, default: 'default' },
    /** The chevron in the default trigger (default true). */
    caret: { type: Boolean, default: true },
    /** aria-label for the default trigger (needed for an icon-only one). */
    triggerLabel: String,
    align: String as PropType<'left' | 'right'>,
    up: Boolean,
    open: { type: Boolean, default: undefined },
    /** Close when an item is clicked (default true). */
    closeOnSelect: { type: Boolean, default: true },
    /** CSS-only dropdown: opens on hover or focus, no click state (the kit's "no JS" variant). */
    hover: Boolean,
    menuClass: String,
    menuStyle: [Object, String] as PropType<CSSProperties | string>,
  },
  emits: { 'update:open': (_open: boolean) => true },
  setup(props, { slots, emit }) {
    const isOpen = useVModel<boolean>(props, 'open', emit, false);
    const root = ref<HTMLDivElement | null>(null);
    const menuId = useId('m-dd');
    const onDown = (e: PointerEvent) => { if (!root.value?.contains(e.target as Node)) isOpen.value = false; };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { isOpen.value = false; root.value?.querySelector<HTMLElement>('[aria-haspopup]')?.focus(); }
    };
    const unlisten = () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onEsc);
    };
    watch(() => !props.hover && isOpen.value, (on) => {
      if (typeof document === 'undefined') return;
      unlisten();
      if (on) {
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onEsc);
      }
    }, { flush: 'post' });
    onBeforeUnmount(() => { if (typeof document !== 'undefined') unlisten(); });

    const items = () => [...(root.value?.querySelectorAll<HTMLElement>('.m-dropdown-menu a, .m-dropdown-menu button') ?? [])];
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      if (!isOpen.value) isOpen.value = true;
      requestAnimationFrame(() => {
        const list = items();
        const i = list.indexOf(document.activeElement as HTMLElement);
        list[e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length]?.focus();
      });
    };
    const defaultTrigger = (extra: Record<string, unknown>) => {
      const v = props.triggerVariant;
      const label = slots.label?.() ?? props.label;
      const hasLabel = label != null && label !== '';
      return (
        <button type="button" class={cx('m-btn', v === 'icon' ? 'm-btn-icon' : v !== 'default' && `m-btn-${v}`)} aria-label={props.triggerLabel} {...extra}>
          {props.icon && [<MIcon name={props.icon} />, hasLabel || props.caret ? ' ' : null]}
          {label}
          {props.caret && [hasLabel ? ' ' : null, <MIcon name={props.up ? 'chevron-up' : 'chevron-down'} />]}
        </button>
      );
    };
    const menuCls = () => cx('m-dropdown-menu', props.align === 'right' && 'is-right', props.up && 'is-up', props.menuClass);

    return () => {
      if (props.hover) {
        return (
          <div class="m-dropdown">
            {slots.trigger?.({}) ?? defaultTrigger({})}
            <div class={menuCls()} style={props.menuStyle}>{slots.default?.()}</div>
          </div>
        );
      }
      const toggleProps: DropdownToggleProps = {
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen.value,
        'aria-controls': menuId,
        onClick: () => { isOpen.value = !isOpen.value; },
      };
      return (
        <div ref={root} class={cx('m-dropdown', isOpen.value && 'is-open')} data-dropdown="" onKeydown={onKey}>
          {slots.trigger?.(toggleProps) ?? defaultTrigger(toggleProps as unknown as Record<string, unknown>)}
          <div
            id={menuId}
            class={menuCls()}
            style={props.menuStyle}
            role="menu"
            onClick={(e: MouseEvent) => { if (props.closeOnSelect && (e.target as HTMLElement).closest('a, button')) isOpen.value = false; }}
          >
            {slots.default?.()}
          </div>
        </div>
      );
    };
  },
});

export interface MDropdownItemProps { icon?: IconName; danger?: boolean; shortcut?: string; href?: string; type?: 'button' | 'submit' | 'reset' }
/** A menu item: an <a> with href, else a <button>. */
export const MDropdownItem = defineComponent({
  name: 'MDropdownItem',
  props: {
    icon: String as PropType<IconName>,
    danger: Boolean,
    shortcut: String,
    href: String,
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { slots }) {
    return () => {
      const inner = [iconEl(props.icon), props.icon ? ' ' : null, slots.default?.(), props.shortcut && <kbd>{props.shortcut}</kbd>];
      const cls = props.danger ? 'is-danger' : undefined;
      if (props.href != null) return <a role="menuitem" class={cls} href={props.href}>{inner}</a>;
      return <button role="menuitem" type={props.type} class={cls}>{inner}</button>;
    };
  },
});
export const MDropdownLabel = defineComponent({
  name: 'MDropdownLabel',
  setup(_, { slots }) {
    return () => <p class="m-menu-label">{slots.default?.()}</p>;
  },
});
export const MDropdownDivider = defineComponent({
  name: 'MDropdownDivider',
  setup() {
    return () => <hr />;
  },
});

// ---------- tooltip ----------
export interface MTooltipProps {
  text: string;
  placement?: 'top' | 'bottom';
}
/** Wraps one element (the default slot): it gets m-tooltip + data-tip. */
export const MTooltip = defineComponent({
  name: 'MTooltip',
  props: {
    text: { type: String, required: true },
    placement: String as PropType<'top' | 'bottom'>,
  },
  setup(props, { slots }) {
    return () => {
      const child = slots.default?.().find((v: VNode) => typeof v.type !== 'symbol');
      if (!child) return null;
      return cloneVNode(child, {
        class: cx('m-tooltip', props.placement === 'bottom' && 'm-tooltip-bottom'),
        'data-tip': props.text,
      });
    };
  },
});
