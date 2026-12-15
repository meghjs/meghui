import {
  Teleport,
  defineComponent,
  getCurrentInstance,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  inject,
  provide,
  type ExtractPublicPropTypes,
  type InjectionKey,
  type PropType,
  type Ref,
} from 'vue';
import { cx, scrollLock } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useVModel } from './util.js';

// ---------- shells ----------
const shellProps = {
  /** Header and footer stay put; sidebar, page and panel scroll on their own. */
  fixed: Boolean,
} as const;
export type MShellProps = ExtractPublicPropTypes<typeof shellProps>;
export const MShell = defineComponent({
  name: 'MShell',
  props: shellProps,
  setup(props, { slots }) {
    return () => <div class={cx('m-shell', props.fixed && 'm-shell-fixed')}>{slots.default?.()}</div>;
  },
});

const appHeaderProps = {
  /** Pin the header dark or light; by default it follows the theme. */
  tone: String as PropType<'dark' | 'light'>,
} as const;
export type MAppHeaderProps = ExtractPublicPropTypes<typeof appHeaderProps>;
export const MAppHeader = defineComponent({
  name: 'MAppHeader',
  props: appHeaderProps,
  setup(props, { slots }) {
    return () => <header class={cx('m-app-header', props.tone && `m-app-header-${props.tone}`)}>{slots.default?.()}</header>;
  },
});

const headerBrandProps = {
  logo: String,
  logoAlt: { type: String, default: 'Megh' },
  /** Brand name (or the `name` slot). */
  name: String,
  href: { type: String, default: '/' },
} as const;
export type MHeaderBrandProps = ExtractPublicPropTypes<typeof headerBrandProps>;
export const MHeaderBrand = defineComponent({
  name: 'MHeaderBrand',
  props: headerBrandProps,
  setup(props, { slots }) {
    return () => {
      const name = slots.name?.() ?? props.name;
      return (
        <a href={props.href} class="m-header-box m-brand">
          {props.logo && <img src={props.logo} alt={props.logoAlt} />}
          {props.logo && name != null && <span class="m-brand-divider" />}
          {name != null && <span class="m-brand-name">{name}</span>}
          {slots.default?.()}
        </a>
      );
    };
  },
});

export const MHeaderNav = defineComponent({
  name: 'MHeaderNav',
  setup(_, { slots }) {
    // a passed aria-label falls through and overrides the default
    return () => <nav class="m-header-nav" aria-label="Main">{slots.default?.()}</nav>;
  },
});

export const MHeaderSpacer = defineComponent({
  name: 'MHeaderSpacer',
  setup() {
    return () => <div class="m-header-spacer" />;
  },
});

const headerBoxProps = {
  /** Renders an <a> when given, else a <button>. */
  href: String,
  type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
} as const;
export type MHeaderBoxProps = ExtractPublicPropTypes<typeof headerBoxProps>;
/** A header button or link (theme toggle, notifications, account). */
export const MHeaderBox = defineComponent({
  name: 'MHeaderBox',
  props: headerBoxProps,
  setup(props, { slots }) {
    return () =>
      props.href != null
        ? <a class="m-header-box" href={props.href}>{slots.default?.()}</a>
        : <button type={props.type} class="m-header-box">{slots.default?.()}</button>;
  },
});

export const MApp = defineComponent({
  name: 'MApp',
  setup(_, { slots }) {
    return () => <div class="m-app">{slots.default?.()}</div>;
  },
});

const pageProps = {
  /** Centered, max 1200px (or --container): for top-nav apps. */
  contained: Boolean,
  /** Centered, max 760px: forms and settings. */
  narrow: Boolean,
  /** Centered, max 1440px. */
  wide: Boolean,
} as const;
export type MPageProps = ExtractPublicPropTypes<typeof pageProps>;
export const MPage = defineComponent({
  name: 'MPage',
  props: pageProps,
  setup(props, { slots }) {
    return () => (
      <main class={cx('m-page', props.contained && 'm-page-contained', props.narrow && 'm-page-narrow', props.wide && 'm-page-wide')}>
        {slots.default?.()}
      </main>
    );
  },
});

const pageHeaderProps = {
  /** Page title (or the `title` slot). */
  title: String,
  subtitle: String,
  /** Above the title, e.g. an MBreadcrumb (or the `before` slot). */
  before: String,
  /** Buttons on the right (or the `actions` slot). */
  actions: String,
} as const;
export type MPageHeaderProps = ExtractPublicPropTypes<typeof pageHeaderProps>;
export const MPageHeader = defineComponent({
  name: 'MPageHeader',
  props: pageHeaderProps,
  setup(props, { slots }) {
    return () => {
      const subtitle = slots.subtitle?.() ?? props.subtitle;
      return (
        <div class="m-page-header">
          <div>
            {slots.before?.() ?? props.before}
            <h1 class="m-page-title">{slots.title?.() ?? props.title}</h1>
            {subtitle != null && <p class="m-page-subtitle">{subtitle}</p>}
          </div>
          {slots.actions?.() ?? props.actions}
          {slots.default?.()}
        </div>
      );
    };
  },
});

export const MAppFooter = defineComponent({
  name: 'MAppFooter',
  setup(_, { slots }) {
    return () => <footer class="m-app-footer">{slots.default?.()}</footer>;
  },
});

// ---------- sidebar ----------
const SIDEBAR_KEY = 'megh-ui-future-sidebar';
const sidebarProps = {
  /** Icon rail on desktop (v-model:collapsed). */
  collapsed: { type: Boolean, default: undefined },
  defaultCollapsed: Boolean,
  /** Shows the collapse button in the footer (default true when v-model:collapsed or remember is given). */
  collapsible: { type: Boolean, default: undefined },
  /** Keep the collapsed state in localStorage (like data-remember). true uses the kit's key. */
  remember: [Boolean, String] as PropType<boolean | string>,
  /** Slides in on phones instead of wrapping into a row. */
  offcanvas: Boolean,
  /** Off-canvas open state (v-model:open). */
  open: { type: Boolean, default: undefined },
  defaultOpen: Boolean,
  header: String,
  /** Footer content before the collapse button. */
  footer: String,
  /** Footer content after the collapse button (an account menu). */
  footerEnd: String,
  /** Children go straight into the aside (no .m-sidebar-nav column): a short sidebar inside a small frame. */
  plain: Boolean,
} as const;
export type MSidebarProps = ExtractPublicPropTypes<typeof sidebarProps>;
/**
 * aside.m-sidebar: icon rail (collapse button, remembered), names in a floating
 * tip on the rail, a click on a rail group expands the sidebar and opens it,
 * off-canvas on phones with a backdrop, Esc and link clicks closing it.
 */
export const MSidebar = defineComponent({
  name: 'MSidebar',
  inheritAttrs: false,
  props: sidebarProps,
  emits: { 'update:collapsed': (_collapsed: boolean) => true, 'update:open': (_open: boolean) => true },
  setup(props, { slots, emit, attrs }) {
    const vm = getCurrentInstance();
    const key = () => (props.remember ? (typeof props.remember === 'string' ? props.remember : SIDEBAR_KEY) : null);
    const collapsed = useVModel<boolean>(props, 'collapsed', emit, props.defaultCollapsed);
    const open = useVModel<boolean>(props, 'open', emit, props.defaultOpen);
    const noTransition = ref(false);
    const tip = ref<{ text: string; left: number; top: number } | null>(null);
    const el = ref<HTMLElement | null>(null);
    const showCollapse = () => {
      if (props.collapsible !== undefined) return props.collapsible;
      const raw = vm?.vnode.props ?? {};
      return !!raw['onUpdate:collapsed'] || !!key();
    };
    const setCollapsed = (on: boolean) => {
      collapsed.value = on;
      const k = key();
      if (k) { try { on ? localStorage.setItem(k, 'collapsed') : localStorage.removeItem(k); } catch { /* private mode */ } }
    };
    let raf = 0;
    onMounted(() => {
      // restore the remembered rail without animating it in
      const k = key();
      if (k) {
        let saved: string | null = null;
        try { saved = localStorage.getItem(k); } catch { /* private mode */ }
        if (saved === 'collapsed' && !collapsed.value) {
          noTransition.value = true;
          collapsed.value = true;
          raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { noTransition.value = false; }); });
        }
      }
      watch(
        () => [props.offcanvas, open.value] as const,
        ([offcanvas, isOpen], _, onCleanup) => {
          if (!offcanvas || !isOpen) return;
          scrollLock('m-sidebar', true);
          el.value?.querySelector<HTMLElement>('a, button, input, summary')?.focus();
          const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false; };
          document.addEventListener('keydown', onKey);
          onCleanup(() => { scrollLock('m-sidebar', false); document.removeEventListener('keydown', onKey); });
        },
        { immediate: true, flush: 'post' },
      );
      // the rail's floating name tip: hide on scroll, Esc, or when the rail opens
      watch(
        () => tip.value !== null,
        (shown, _, onCleanup) => {
          if (!shown) return;
          const hide = () => { tip.value = null; };
          const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') hide(); };
          document.addEventListener('scroll', hide, true);
          document.addEventListener('keydown', onKey);
          onCleanup(() => { document.removeEventListener('scroll', hide, true); document.removeEventListener('keydown', onKey); });
        },
      );
    });
    onBeforeUnmount(() => cancelAnimationFrame(raf));
    watch(collapsed, (c) => { if (!c) tip.value = null; });
    const railItem = (t: EventTarget | null) =>
      collapsed.value && t instanceof Element ? t.closest<HTMLElement>('.m-sidebar-link, .m-sidebar-account, .m-sidebar-collapse') : null;
    const showTip = (t: EventTarget | null) => {
      const link = railItem(t);
      const name = link?.querySelector('.m-sidebar-text')?.textContent?.trim();
      if (!link || !name) { tip.value = null; return; }
      const r = link.getBoundingClientRect();
      tip.value = { text: name, left: r.right + 10, top: r.top + r.height / 2 };
    };
    const onClickCapture = (e: MouseEvent) => {
      const t = e.target as Element;
      // a group header in the rail expands the sidebar and opens the group
      const sum = collapsed.value ? t.closest('.m-sidebar-group > summary') : null;
      if (sum) {
        e.preventDefault();
        setCollapsed(false);
        (sum.parentElement as HTMLDetailsElement).open = true;
        return;
      }
      if (props.offcanvas && open.value && t.closest('a[href]')) open.value = false;
    };
    return () => {
      const isCollapsed = collapsed.value;
      const header = slots.header?.() ?? props.header;
      const footer = slots.footer?.() ?? props.footer;
      const footerEnd = slots.footerEnd?.() ?? props.footerEnd;
      const withCollapse = showCollapse();
      const asideProps = mergeProps({ 'aria-label': 'Main' }, attrs, {
        ref: el,
        class: cx('m-sidebar', props.offcanvas && 'm-sidebar-offcanvas', open.value && 'is-open', isCollapsed && 'is-collapsed', noTransition.value && 'm-no-transition'),
        onMouseover: (e: MouseEvent) => showTip(e.target),
        onMouseleave: () => { tip.value = null; },
        onFocusin: (e: FocusEvent) => showTip(e.target),
        onFocusout: () => { tip.value = null; },
        onClickCapture,
      });
      return [
        props.offcanvas && open.value ? <div class="m-sidebar-backdrop" onClick={() => { open.value = false; }} /> : null,
        <aside {...asideProps}>
          {header ? <div class="m-sidebar-header">{header}</div> : null}
          {props.plain ? slots.default?.() : <nav class="m-sidebar-nav">{slots.default?.()}</nav>}
          {(footer || footerEnd || withCollapse) ? (
            <div class="m-sidebar-footer">
              {footer}
              {withCollapse && (
                <button
                  class="m-sidebar-collapse"
                  type="button"
                  aria-expanded={!isCollapsed}
                  aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  onClick={() => setCollapsed(!isCollapsed)}
                >
                  <MIcon name={isCollapsed ? 'chevrons-right' : 'chevrons-left'} />{' '}
                  <span class="m-sidebar-text">Collapse</span>
                </button>
              )}
              {footerEnd}
            </div>
          ) : null}
        </aside>,
        tip.value ? (
          <Teleport to="body">
            <div class="m-tip-float" style={{ left: `${tip.value.left}px`, top: `${tip.value.top}px` }}>{tip.value.text}</div>
          </Teleport>
        ) : null,
      ];
    };
  },
});

export const MSidebarLabel = defineComponent({
  name: 'MSidebarLabel',
  setup(_, { slots }) {
    return () => <p class="m-sidebar-label">{slots.default?.()}</p>;
  },
});

const sidebarLinkProps = {
  icon: String as PropType<IconName>,
  active: Boolean,
  /** Badge after the text (or the `badge` slot). */
  badge: String,
} as const;
export type MSidebarLinkProps = ExtractPublicPropTypes<typeof sidebarLinkProps>;
export const MSidebarLink = defineComponent({
  name: 'MSidebarLink',
  props: sidebarLinkProps,
  setup(props, { slots }) {
    return () => {
      const badge = slots.badge?.() ?? props.badge;
      return (
        <a class={cx('m-sidebar-link', props.active && 'is-active')} aria-current={props.active ? 'page' : undefined}>
          {iconEl(props.icon)} <span class="m-sidebar-text">{slots.default?.()}</span>
          {badge != null && [' ', badge]}
        </a>
      );
    };
  },
});

const sidebarGroupProps = {
  /** Group header text (or the `label` slot). */
  label: String,
  icon: String as PropType<IconName>,
  badge: String,
  defaultOpen: Boolean,
} as const;
export type MSidebarGroupProps = ExtractPublicPropTypes<typeof sidebarGroupProps>;
/** A collapsible group of sub-links (<details>). Children: <a> elements. */
export const MSidebarGroup = defineComponent({
  name: 'MSidebarGroup',
  props: sidebarGroupProps,
  setup(props, { slots }) {
    return () => {
      const badge = slots.badge?.() ?? props.badge;
      return (
        <details class="m-sidebar-group" open={props.defaultOpen}>
          <summary class="m-sidebar-link">
            {iconEl(props.icon)} <span class="m-sidebar-text">{slots.label?.() ?? props.label}</span>
            {badge != null && [' ', badge]}
          </summary>
          <div class="m-sidebar-sub">{slots.default?.()}</div>
        </details>
      );
    };
  },
});

/** The square initials / logo tile of a workspace switcher. */
export const MSidebarLogo = defineComponent({
  name: 'MSidebarLogo',
  setup(_, { slots }) {
    return () => <span class="m-sidebar-logo">{slots.default?.()}</span>;
  },
});

const sidebarSearchProps = {
  /** Key hint on the right, e.g. "/". */
  kbd: String,
  placeholder: { type: String, default: 'Search' },
  /** The search text (v-model). */
  modelValue: String,
} as const;
export type MSidebarSearchProps = ExtractPublicPropTypes<typeof sidebarSearchProps>;
/** label.m-sidebar-search: a filter box with a key hint. class/style go on the label, other attrs on the input. */
export const MSidebarSearch = defineComponent({
  name: 'MSidebarSearch',
  inheritAttrs: false,
  props: sidebarSearchProps,
  emits: { 'update:modelValue': (_value: string) => true, change: (_value: string) => true },
  setup(props, { emit, attrs }) {
    const value = useVModel<string>(props, 'modelValue', emit, '');
    return () => {
      const { class: cls, style, ...rest } = attrs;
      return (
        <label class={['m-sidebar-search', cls]} style={style as any}>
          <MIcon name="search" />
          <input
            {...mergeProps({ 'aria-label': props.placeholder }, rest)}
            class="m-input"
            type="search"
            placeholder={props.placeholder}
            value={value.value}
            onInput={(e: Event) => { value.value = (e.target as HTMLInputElement).value; }}
            onChange={(e: Event) => emit('change', (e.target as HTMLInputElement).value)}
          />
          {props.kbd && <kbd>{props.kbd}</kbd>}
        </label>
      );
    };
  },
});

const sidebarAccountProps = {
  /** Left: an MAvatar or MSidebarLogo (or the `avatar` slot). */
  avatar: String,
  /** Name (or the `name` slot). */
  name: String,
  meta: String,
  /** Right icon (default chevron-down). */
  icon: { type: String as PropType<IconName>, default: 'chevron-down' },
  type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
} as const;
export type MSidebarAccountProps = ExtractPublicPropTypes<typeof sidebarAccountProps>;
/** button.m-sidebar-account: workspace switcher or signed-in user; use it as an MDropdown trigger. */
export const MSidebarAccount = defineComponent({
  name: 'MSidebarAccount',
  props: sidebarAccountProps,
  setup(props, { slots }) {
    return () => {
      const meta = slots.meta?.() ?? props.meta;
      return (
        <button type={props.type} class="m-sidebar-account">
          {slots.avatar?.() ?? props.avatar}
          <span class="m-sidebar-text"><strong>{slots.name?.() ?? props.name}</strong>{meta != null && <small>{meta}</small>}</span>
          <MIcon name={props.icon} />
        </button>
      );
    };
  },
});

const headerSearchProps = {
  placeholder: { type: String, default: 'Search' },
  /** Attributes for the inner input. */
  inputProps: Object as PropType<Record<string, unknown>>,
} as const;
export type MHeaderSearchProps = ExtractPublicPropTypes<typeof headerSearchProps>;
/** form.m-header-search: a search field with its button, for MAppHeader. Emits `search` with the text on submit. */
export const MHeaderSearch = defineComponent({
  name: 'MHeaderSearch',
  props: headerSearchProps,
  emits: { search: (_value: string) => true },
  setup(props, { emit }) {
    const onSubmit = (e: Event) => {
      e.preventDefault();
      emit('search', String(new FormData(e.currentTarget as HTMLFormElement).get('q') ?? ''));
    };
    return () => (
      <form class="m-header-search" onSubmit={onSubmit}>
        <input {...mergeProps({ type: 'search', name: 'q', placeholder: props.placeholder, 'aria-label': props.placeholder }, props.inputProps ?? {})} />
        <button type="submit" aria-label="Search"><MIcon name="search" /></button>
      </form>
    );
  },
});

// ---------- vertical nav & aside layout ----------
export const MNavVertical = defineComponent({
  name: 'MNavVertical',
  setup(_, { slots }) {
    return () => <nav class="m-nav-vertical">{slots.default?.()}</nav>;
  },
});

const navItemProps = {
  icon: String as PropType<IconName>,
  active: Boolean,
  danger: Boolean,
} as const;
export type MNavItemProps = ExtractPublicPropTypes<typeof navItemProps>;
export const MNavItem = defineComponent({
  name: 'MNavItem',
  props: navItemProps,
  setup(props, { slots }) {
    return () => (
      <a class={cx(props.active && 'is-active', props.danger && 'is-danger') || undefined} aria-current={props.active ? 'page' : undefined}>
        {iconEl(props.icon)}{props.icon ? ' ' : null}{slots.default?.()}
      </a>
    );
  },
});

export const MNavLabel = defineComponent({
  name: 'MNavLabel',
  setup(_, { slots }) {
    return () => <span class="m-menu-label">{slots.default?.()}</span>;
  },
});

const layoutAsideProps = {
  /** Aside on the left (settings nav) instead of the right. */
  left: Boolean,
} as const;
export type MLayoutAsideProps = ExtractPublicPropTypes<typeof layoutAsideProps>;
/** div.m-layout-aside: content + a side column that stacks on small screens. */
export const MLayoutAside = defineComponent({
  name: 'MLayoutAside',
  props: layoutAsideProps,
  setup(props, { slots }) {
    return () => <div class={cx('m-layout-aside', props.left && 'is-left')}>{slots.default?.()}</div>;
  },
});

// ---------- aside panel ----------
const appAsideProps = {
  title: String,
  /** Shows the panel under 1024px, where it's hidden by default (the data-toggle behaviour). Esc emits update:open false. */
  open: Boolean,
} as const;
export type MAppAsideProps = ExtractPublicPropTypes<typeof appAsideProps>;
export const MAppAside = defineComponent({
  name: 'MAppAside',
  props: appAsideProps,
  emits: { 'update:open': (_open: boolean) => true },
  setup(props, { slots, emit }) {
    onMounted(() => {
      watch(
        () => props.open,
        (isOpen, _, onCleanup) => {
          if (!isOpen) return;
          const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') emit('update:open', false); };
          document.addEventListener('keydown', onKey);
          onCleanup(() => document.removeEventListener('keydown', onKey));
        },
        { immediate: true },
      );
    });
    return () => {
      const title = slots.title?.() ?? props.title;
      return (
        <aside class={cx('m-app-aside', props.open && 'is-open')}>
          {title != null && <p class="m-app-aside-title">{title}</p>}
          {slots.default?.()}
        </aside>
      );
    };
  },
});

// ---------- master-detail ----------
const SPLIT_KEY: InjectionKey<Ref<boolean>> = Symbol('megh-split');
const splitProps = {
  /**
   * On phones: show the detail pane instead of the list. v-model:detail: an MSplitItem click
   * sets it true and MSplitBack sets it false.
   */
  detail: { type: Boolean, default: undefined },
  /** List width (default 340px). */
  listWidth: String,
} as const;
export type MSplitProps = ExtractPublicPropTypes<typeof splitProps>;
export const MSplit = defineComponent({
  name: 'MSplit',
  props: splitProps,
  emits: { 'update:detail': (_detail: boolean) => true },
  setup(props, { slots, emit }) {
    const detail = useVModel<boolean>(props, 'detail', emit, false);
    provide(SPLIT_KEY, detail);
    return () => (
      <div class={cx('m-split', detail.value && 'is-detail')} style={props.listWidth ? { '--split-w': props.listWidth } : undefined}>
        {slots.default?.()}
      </div>
    );
  },
});

const splitListProps = {
  header: String,
} as const;
export type MSplitListProps = ExtractPublicPropTypes<typeof splitListProps>;
export const MSplitList = defineComponent({
  name: 'MSplitList',
  props: splitListProps,
  setup(props, { slots }) {
    return () => {
      const header = slots.header?.() ?? props.header;
      return (
        <nav class="m-split-list">
          {header ? <div class="m-split-head">{header}</div> : null}
          {slots.default?.()}
        </nav>
      );
    };
  },
});

const splitItemProps = {
  active: Boolean,
  type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
} as const;
export type MSplitItemProps = ExtractPublicPropTypes<typeof splitItemProps>;
export const MSplitItem = defineComponent({
  name: 'MSplitItem',
  props: splitItemProps,
  setup(props, { slots }) {
    const detail = inject(SPLIT_KEY, null);
    return () => (
      <button type={props.type} class={cx('m-split-item', props.active && 'is-active')} aria-current={props.active || undefined} onClick={() => { if (detail) detail.value = true; }}>
        {slots.default?.()}
      </button>
    );
  },
});

export const MSplitDetail = defineComponent({
  name: 'MSplitDetail',
  setup(_, { slots }) {
    return () => <article class="m-split-detail">{slots.default?.()}</article>;
  },
});

/** "Back to the list" button, shown on phones only. */
export const MSplitBack = defineComponent({
  name: 'MSplitBack',
  props: {
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { slots }) {
    const detail = inject(SPLIT_KEY, null);
    return () => (
      <button type={props.type} class="m-btn m-btn-sm m-btn-ghost m-split-back" onClick={() => { if (detail) detail.value = false; }}>
        <MIcon name="arrow-left" /> {slots.default?.() ?? 'Back'}
      </button>
    );
  },
});

// ---------- auth ----------
const authLayoutProps = {
  /** Brand panel next to the form (or the `panel` slot); omit for a centered card. */
  panel: String,
} as const;
export type MAuthLayoutProps = ExtractPublicPropTypes<typeof authLayoutProps>;
export const MAuthLayout = defineComponent({
  name: 'MAuthLayout',
  props: authLayoutProps,
  setup(props, { slots }) {
    return () => {
      const panel = slots.panel?.() ?? props.panel;
      if (!panel) return <main class="m-auth">{slots.default?.()}</main>;
      return (
        <main class="m-auth m-auth-split">
          <div class="m-auth-panel">{panel}</div>
          <div class="m-auth-main">{slots.default?.()}</div>
        </main>
      );
    };
  },
});

// ---------- grid & flex ----------
const containerProps = {
  size: String as PropType<'sm' | 'md' | 'lg' | 'xl' | 'fluid'>,
} as const;
export type MContainerProps = ExtractPublicPropTypes<typeof containerProps>;
export const MContainer = defineComponent({
  name: 'MContainer',
  props: containerProps,
  setup(props, { slots }) {
    return () => <div class={cx('m-container', props.size && `m-container-${props.size}`)}>{slots.default?.()}</div>;
  },
});

const gridProps = {
  cols: [Number, String] as PropType<1 | 2 | 3 | 4 | 5 | 6 | 12 | 'auto'>,
  /** Auto grid: smallest column width, e.g. "200px". */
  min: String,
  gap: Number as PropType<0 | 1 | 2 | 3 | 4 | 5 | 6>,
} as const;
export type MGridProps = ExtractPublicPropTypes<typeof gridProps>;
export const MGrid = defineComponent({
  name: 'MGrid',
  props: gridProps,
  setup(props, { slots }) {
    return () => (
      <div
        class={cx('m-grid', props.cols != null && `m-grid-${props.cols}`, props.gap != null && `m-gap-${props.gap}`)}
        style={props.min ? { '--grid-min': props.min } : undefined}
      >
        {slots.default?.()}
      </div>
    );
  },
});

type Span = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 'full';
const spanProp = [Number, String] as PropType<Span>;
const colProps = {
  /** Columns on a 12-column grid at every width. */
  span: spanProp,
  /** From 640px up. */ sm: spanProp,
  /** From 768px up. */ md: spanProp,
  /** From 1024px up. */ lg: spanProp,
  /** From 1280px up. */ xl: spanProp,
} as const;
export type MColProps = ExtractPublicPropTypes<typeof colProps>;
export const MCol = defineComponent({
  name: 'MCol',
  props: colProps,
  setup(props, { slots }) {
    const at = (bp: string, v?: Span) => (v == null ? null : v === 'full' ? (bp ? null : 'm-span-full') : `m-span${bp}-${v}`);
    return () => (
      <div class={cx(at('', props.span), at('-sm', props.sm), at('-md', props.md), at('-lg', props.lg), at('-xl', props.xl)) || undefined}>
        {slots.default?.()}
      </div>
    );
  },
});

const stackProps = {
  gap: String as PropType<'sm' | 'lg'>,
} as const;
export type MStackProps = ExtractPublicPropTypes<typeof stackProps>;
export const MStack = defineComponent({
  name: 'MStack',
  props: stackProps,
  setup(props, { slots }) {
    return () => <div class={cx('m-stack', props.gap && `m-stack-${props.gap}`)}>{slots.default?.()}</div>;
  },
});

const rowProps = {
  justify: String as PropType<'between' | 'end'>,
  nowrap: Boolean,
} as const;
export type MRowProps = ExtractPublicPropTypes<typeof rowProps>;
export const MRow = defineComponent({
  name: 'MRow',
  props: rowProps,
  setup(props, { slots }) {
    return () => <div class={cx('m-row', props.justify && `m-row-${props.justify}`, props.nowrap && 'm-row-nowrap')}>{slots.default?.()}</div>;
  },
});
