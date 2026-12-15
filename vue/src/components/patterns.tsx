import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ExtractPublicPropTypes,
  type PropType,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from 'vue';
import { cx, fold } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useId, useVModel } from './util.js';

/** Text props that also take numbers (counts, codes, prices). */
const Text = [String, Number] as PropType<string | number>;

// ---------- command palette ----------
export interface CommandItem {
  id?: string;
  label: string;
  icon?: IconName;
  /** Extra words that match (data-keywords). */
  keywords?: string;
  /** Right side, e.g. a shortcut "G D". */
  meta?: VNodeChild;
  group?: string;
  /** Run on Enter or click; the palette closes after. */
  onRun?: () => void;
  /** Or follow a link. */
  href?: string;
}
const commandProps = {
  items: { type: Array as PropType<CommandItem[]>, required: true as const },
  /** v-model:open. */
  open: { type: Boolean, default: undefined },
  defaultOpen: Boolean,
  /** Ctrl/⌘ + this key toggles the palette (data-hotkey), e.g. "k". */
  hotkey: String,
  placeholder: { type: String, default: 'Search…' },
  /** Shown when nothing matches (or the `#emptyText` slot). */
  emptyText: { type: String, default: 'Nothing matches.' },
  /** Footer (default: ↑↓ move · Enter run · Esc close), or the `#footer` slot; false hides it. */
  footer: { type: [String, Boolean] as PropType<string | false>, default: undefined },
  id: String,
};
export type MCommandPaletteProps = ExtractPublicPropTypes<typeof commandProps>;
/**
 * dialog.m-command: filter by text + keywords (accent-folded), groups hide when
 * empty, arrows wrap, Enter runs, click runs, Ctrl/⌘+hotkey toggles, Esc closes.
 */
export const MCommandPalette = defineComponent({
  name: 'MCommandPalette',
  props: commandProps,
  emits: { 'update:open': (_open: boolean) => true },
  setup(props, { emit, slots }) {
    const autoId = useId('cmd');
    const uid = computed(() => props.id ?? autoId);
    const isOpen = useVModel<boolean>(props, 'open', emit, props.defaultOpen);
    const query = ref('');
    const active = ref(0);
    const dlg = ref<HTMLDialogElement>();
    const input = ref<HTMLInputElement>();
    const visible = computed(() => {
      const q = fold(query.value.trim());
      return props.items.map((it, i) => ({ it, i, show: !q || fold(`${it.label} ${it.keywords ?? ''}`).includes(q) }));
    });
    const shown = computed(() => visible.value.filter((v) => v.show));
    const cur = computed(() => shown.value[Math.min(active.value, shown.value.length - 1)]);
    const itemId = (i: number) => `${uid.value}-i${i}`;
    const setOpen = (v: boolean) => { isOpen.value = v; };

    const sync = () => {
      const d = dlg.value;
      if (!d) return;
      if (isOpen.value && !d.open) { d.showModal(); query.value = ''; active.value = 0; input.value?.focus(); }
      else if (!isOpen.value && d.open) d.close();
    };
    const onKey = (e: KeyboardEvent) => {
      const hk = props.hotkey;
      if (hk && (e.ctrlKey || e.metaKey) && !e.altKey && e.key.length === 1 && e.key.toLowerCase() === hk.toLowerCase()) {
        e.preventDefault();
        setOpen(!isOpen.value);
      }
    };
    onMounted(() => { sync(); document.addEventListener('keydown', onKey); });
    onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
    watch(isOpen, sync, { flush: 'post' });
    watch(() => cur.value?.i, (i) => {
      if (i == null) return;
      document.getElementById(itemId(i))?.scrollIntoView({ block: 'nearest' });
    }, { flush: 'post' });
    const run = (it: CommandItem) => {
      setOpen(false);
      if (it.onRun) it.onRun();
      else if (it.href) location.href = it.href;
    };

    return () => {
      const c = cur.value;
      const rows: VNodeChild[] = [];
      let lastGroup: string | undefined;
      visible.value.forEach(({ it, i, show }) => {
        if (it.group && it.group !== lastGroup) {
          const g = it.group;
          rows.push(<li key={`g-${g}-${i}`} class="m-command-group" role="presentation" hidden={!visible.value.some((v) => v.it.group === g && v.show)}>{g}</li>);
        }
        lastGroup = it.group;
        rows.push(
          <li
            key={it.id ?? i}
            id={itemId(i)}
            class={cx('m-command-item', c?.i === i && 'is-active')}
            role="option"
            aria-selected={c?.i === i ? 'true' : 'false'}
            data-keywords={it.keywords}
            hidden={!show}
            onClick={() => run(it)}
            onMousemove={() => { const k = shown.value.findIndex((s) => s.i === i); if (k !== active.value) active.value = k; }}
          >
            {iconEl(it.icon)} {it.label}{it.meta != null && [' ', <span class="m-list-meta">{it.meta}</span>]}
          </li>,
        );
      });
      return (
        <dialog
          ref={dlg}
          class="m-command"
          id={uid.value}
          data-command=""
          data-hotkey={props.hotkey}
          aria-label="Command palette"
          onClose={() => { if (isOpen.value) setOpen(false); }}
          onClick={(e: MouseEvent) => { if (e.target === e.currentTarget) setOpen(false); }}
          onKeydown={(e: KeyboardEvent) => {
            const list = shown.value;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              if (!list.length) return;
              const d = e.key === 'ArrowDown' ? 1 : -1;
              active.value = ((cur.value ? list.indexOf(cur.value) : -1) + d + list.length) % list.length;
            } else if (e.key === 'Enter' && cur.value) { e.preventDefault(); run(cur.value.it); }
          }}
        >
          <div class="m-command-input">
            <MIcon name="search" />
            <input
              ref={input}
              type="text"
              placeholder={props.placeholder}
              aria-label="Search commands"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${uid.value}-list`}
              aria-activedescendant={c ? itemId(c.i) : undefined}
              autocomplete="off"
              value={query.value}
              onInput={(e: Event) => { query.value = (e.target as HTMLInputElement).value; active.value = 0; }}
            />
            <kbd>Esc</kbd>
          </div>
          <ul class="m-command-list" id={`${uid.value}-list`} role="listbox">{rows}</ul>
          <div class="m-command-empty" hidden={shown.value.length > 0}>{slots.emptyText?.() ?? props.emptyText}</div>
          {props.footer !== false && (
            <div class="m-command-foot">
              {slots.footer?.() ?? props.footer ?? [
                <span><kbd>↑</kbd><kbd>↓</kbd> move</span>,
                <span><kbd>Enter</kbd> run</span>,
                <span><kbd>Esc</kbd> close</span>,
              ]}
            </div>
          )}
        </dialog>
      );
    };
  },
});

// ---------- dirty form + save bar ----------
const saveBarProps = {
  /** Shown when true (the form has unsaved edits). */
  show: { type: Boolean, required: true as const },
  discardLabel: { type: String, default: 'Discard' },
  saveLabel: { type: String, default: 'Save changes' },
  saving: Boolean,
  /** Text after the dot (default "Unsaved changes"). */
  message: { type: String, default: 'Unsaved changes' },
};
export type MSaveBarProps = ExtractPublicPropTypes<typeof saveBarProps>;
/** div.m-save-bar: sticks to the bottom of the screen while a form has unsaved edits. Emits `discard`. */
export const MSaveBar = defineComponent({
  name: 'MSaveBar',
  props: saveBarProps,
  emits: { discard: () => true },
  setup(props, { emit, slots }) {
    return () => (
      <div class="m-save-bar" hidden={!props.show} role="status">
        <span class="m-dot" /> {slots.message?.() ?? props.message}
        <span class="m-spacer" />
        {slots.default?.() ?? [
          <button type="reset" class="m-btn m-btn-ghost m-btn-sm" onClick={() => emit('discard')}>{slots.discardLabel?.() ?? props.discardLabel}</button>,
          <button type="submit" class={cx('m-btn m-btn-primary m-btn-sm', props.saving && 'is-loading')} disabled={props.saving}>{slots.saveLabel?.() ?? props.saveLabel}</button>,
        ]}
      </div>
    );
  },
});

const dirtyFormProps = {
  /** Render the save bar at the end of the form (default true). */
  saveBar: { type: Boolean, default: true },
  /** Props for the save bar (discardLabel, saveLabel, saving, message, onDiscard, class …). */
  saveBarProps: Object as PropType<Record<string, any>>,
};
export type MDirtyFormProps = ExtractPublicPropTypes<typeof dirtyFormProps>;
/**
 * form[data-dirty]: any edit shows MSaveBar; reset (Discard) or submit hides it.
 * Typing in a search-select's search box, the bulk bar or the save bar doesn't count.
 * Emits `dirtyChange`; your @input / @change / @reset / @submit still reach the form.
 */
export const MDirtyForm = defineComponent({
  name: 'MDirtyForm',
  props: dirtyFormProps,
  emits: { dirtyChange: (_dirty: boolean) => true },
  setup(props, { emit, slots }) {
    const dirty = ref(false);
    const setDirty = (v: boolean) => { if (dirty.value !== v) { dirty.value = v; emit('dirtyChange', v); } };
    const mark = (e: Event) => {
      if (!(e.target as Element).closest?.('.m-bulk-bar, .m-save-bar, .m-ms-search')) setDirty(true);
    };
    return () => (
      <form data-dirty="" onInput={mark} onChange={mark} onReset={() => setDirty(false)} onSubmit={() => setDirty(false)}>
        {slots.default?.()}
        {props.saveBar && <MSaveBar {...props.saveBarProps} show={dirty.value} />}
      </form>
    );
  },
});

// ---------- page pieces ----------
const statIconProps = {
  icon: { type: String as PropType<IconName>, required: true as const },
  tone: String as PropType<'green' | 'red' | 'amber'>,
};
export type MStatIconProps = ExtractPublicPropTypes<typeof statIconProps>;
/** span.m-stat-icon: a tinted icon tile. */
export const MStatIcon = defineComponent({
  name: 'MStatIcon',
  props: statIconProps,
  setup(props) {
    return () => <span class={cx('m-stat-icon', props.tone && `is-${props.tone}`)}><MIcon name={props.icon} /></span>;
  },
});

const recordHeaderProps = {
  title: String,
  /** Badges after the title (or the `#badges` slot). */
  badges: String,
  /** Icon + text facts. */
  meta: Array as PropType<Array<[IconName, VNodeChild]>>,
  actions: String,
};
export type MRecordHeaderProps = ExtractPublicPropTypes<typeof recordHeaderProps>;
/** div.m-record-head: the head of a detail page. Slots: `media` (an MStatIcon or avatar), `title`, `badges`, `actions`. */
export const MRecordHeader = defineComponent({
  name: 'MRecordHeader',
  props: recordHeaderProps,
  setup(props, { slots }) {
    return () => {
      const badges = slots.badges?.() ?? props.badges;
      const actions = slots.actions?.() ?? props.actions;
      return (
        <div class="m-record-head">
          {slots.media?.()}
          <div>
            <h3 class="m-record-title">{slots.title?.() ?? props.title}{badges != null && [' ', badges]}</h3>
            {props.meta && <div class="m-record-meta">{props.meta.map(([icon, text], i) => <span key={i}><MIcon name={icon} /> {text}</span>)}</div>}
          </div>
          {actions != null && <div class="m-row">{actions}</div>}
        </div>
      );
    };
  },
});

const errorPageProps = {
  code: Text,
  title: String,
  description: String,
  actions: String,
  /** The request line under the actions. */
  detail: String,
};
export type MErrorPageProps = ExtractPublicPropTypes<typeof errorPageProps>;
/** div.m-error-page: 404 / 500 screen. Every text prop also has a slot of the same name. */
export const MErrorPage = defineComponent({
  name: 'MErrorPage',
  props: errorPageProps,
  setup(props, { slots }) {
    return () => {
      const description = slots.description?.() ?? props.description;
      const actions = slots.actions?.() ?? props.actions;
      const detail = slots.detail?.() ?? props.detail;
      return (
        <div class="m-error-page">
          <div class="m-error-code">{slots.code?.() ?? props.code}</div>
          <h1>{slots.title?.() ?? props.title}</h1>
          {description != null && <p>{description}</p>}
          {actions != null && <div class="m-row" style={{ justifyContent: 'center' }}>{actions}</div>}
          {detail != null && <code>{detail}</code>}
        </div>
      );
    };
  },
});

// ---------- steps, timeline, checklist ----------
const stepsProps = {
  steps: { type: Array as PropType<VNodeChild[]>, required: true as const },
  /** Index of the current step; the ones before are done. */
  current: { type: Number, required: true as const },
};
export type MStepsProps = ExtractPublicPropTypes<typeof stepsProps>;
/** ol.m-steps: done → active → todo. */
export const MSteps = defineComponent({
  name: 'MSteps',
  props: stepsProps,
  setup(props) {
    return () => (
      <ol class="m-steps">
        {props.steps.map((s, i) => (
          <li key={i} class={i < props.current ? 'is-done' : i === props.current ? 'is-active' : undefined} aria-current={i === props.current ? 'step' : undefined}>{s}</li>
        ))}
      </ol>
    );
  },
});

export interface TimelineEntry { time?: VNodeChild; content: VNodeChild; className?: string }
const timelineProps = {
  items: { type: Array as PropType<TimelineEntry[]>, required: true as const },
  /** List element (default ol; ul for an unordered feed). */
  as: { type: String as PropType<'ol' | 'ul'>, default: 'ol' },
};
export type MTimelineProps = ExtractPublicPropTypes<typeof timelineProps>;
/** ol.m-timeline. Slot `item` ({ item, index }) renders an entry's content (the time stays). */
export const MTimeline = defineComponent({
  name: 'MTimeline',
  props: timelineProps,
  slots: Object as SlotsType<{ item?: (p: { item: TimelineEntry; index: number }) => VNode[] }>,
  setup(props, { slots }) {
    return () => {
      const items = props.items.map((it, i) => (
        <li key={i} class={it.className}>{it.time != null && [<span class="m-timeline-time">{it.time}</span>, ' ']}{slots.item?.({ item: it, index: i }) ?? it.content}</li>
      ));
      return props.as === 'ul' ? <ul class="m-timeline">{items}</ul> : <ol class="m-timeline">{items}</ol>;
    };
  },
});

export interface ChecklistStep { title: VNodeChild; description?: VNodeChild; done?: boolean; active?: boolean; action?: VNodeChild }
const checklistProps = { items: { type: Array as PropType<ChecklistStep[]>, required: true as const } };
export type MChecklistProps = ExtractPublicPropTypes<typeof checklistProps>;
type ChecklistSlot = { item: ChecklistStep; index: number };
/**
 * ol.m-checklist: onboarding steps. Slots `description` and `action` ({ item, index }) render
 * rich content, e.g. a button per step.
 */
export const MChecklist = defineComponent({
  name: 'MChecklist',
  props: checklistProps,
  slots: Object as SlotsType<{ description?: (p: ChecklistSlot) => VNode[]; action?: (p: ChecklistSlot) => VNode[] }>,
  setup(props, { slots }) {
    return () => (
      <ol class="m-checklist">
        {props.items.map((it, i) => {
          const p = { item: it, index: i };
          const desc = slots.description?.(p) ?? it.description;
          return (
            <li key={i} class={cx(it.done && 'is-done', it.active && 'is-active') || undefined}>
              <div><strong>{it.title}</strong>{desc != null && <p>{desc}</p>}</div>
              {slots.action?.(p) ?? it.action}
            </li>
          );
        })}
      </ol>
    );
  },
});

// ---------- list ----------
export const MList = defineComponent({
  name: 'MList',
  setup(_, { slots }) {
    return () => <ul class="m-list">{slots.default?.()}</ul>;
  },
});
const listItemProps = {
  /** Makes the row a link (a.m-list-link). */
  href: String,
  unread: Boolean,
  /** Right-side text (.m-list-meta), or the `#meta` slot. */
  meta: Text,
};
export type MListItemProps = ExtractPublicPropTypes<typeof listItemProps>;
export const MListItem = defineComponent({
  name: 'MListItem',
  props: listItemProps,
  setup(props, { slots }) {
    return () => {
      const meta = slots.meta?.() ?? props.meta;
      const inner = [slots.default?.(), meta != null && <span class="m-list-meta">{meta}</span>];
      return (
        <li class={props.unread ? 'is-unread' : undefined}>
          {props.href != null ? <a href={props.href} class="m-list-link">{inner}</a> : inner}
        </li>
      );
    };
  },
});

// ---------- pricing ----------
export const MPricing = defineComponent({
  name: 'MPricing',
  setup(_, { slots }) {
    return () => <div class="m-pricing">{slots.default?.()}</div>;
  },
});
const planProps = {
  name: String,
  price: Text,
  unit: String,
  description: String,
  /** Feature strings; prefix with "-" for a missing one, or pass [text, false]. */
  features: { type: Array as PropType<Array<string | [VNodeChild, boolean]>>, required: true as const },
  featured: Boolean,
  ribbon: String,
  /** The button under the features (or the `#action` slot). */
  action: String,
};
export type MPlanProps = ExtractPublicPropTypes<typeof planProps>;
/** div.m-card.m-plan: one pricing column. Every text prop also has a slot of the same name. */
export const MPlan = defineComponent({
  name: 'MPlan',
  props: planProps,
  setup(props, { slots }) {
    return () => {
      const ribbon = slots.ribbon?.() ?? props.ribbon;
      const unit = slots.unit?.() ?? props.unit;
      const description = slots.description?.() ?? props.description;
      return (
        <div class={cx('m-card m-plan', props.featured && 'is-featured')}>
          {ribbon != null && <span class="m-badge m-badge-solid m-plan-ribbon">{ribbon}</span>}
          <h3>{slots.name?.() ?? props.name}</h3>
          <div class="m-plan-price">{slots.price?.() ?? props.price}{unit != null && [' ', <small>{unit}</small>]}</div>
          {description != null && <p class="m-muted m-text-sm m-m-0">{description}</p>}
          <ul class="m-plan-features">
            {props.features.map((f, i) => {
              const [text, on] = typeof f === 'string' ? (f.startsWith('-') ? [f.slice(1), false] : [f, true]) : f;
              return <li key={i} class={on ? undefined : 'is-off'}>{text}</li>;
            })}
          </ul>
          {slots.action?.() ?? props.action}
        </div>
      );
    };
  },
});

// ---------- uptime ----------
export type UptimeDay = 'ok' | 'degraded' | 'down' | { state: 'ok' | 'degraded' | 'down'; title?: string };
const uptimeProps = {
  days: { type: Array as PropType<UptimeDay[]>, required: true as const },
  label: { type: String, required: true as const },
  /** Labels under the bars (default "N days ago" / "today"); false hides them. */
  scale: { type: [Array, Boolean] as PropType<[VNodeChild, VNodeChild] | false>, default: undefined },
};
export type MUptimeProps = ExtractPublicPropTypes<typeof uptimeProps>;
/** div.m-uptime + .m-uptime-scale: one bar per day, oldest first. */
export const MUptime = defineComponent({
  name: 'MUptime',
  inheritAttrs: false,
  props: uptimeProps,
  setup(props, { attrs }) {
    return () => {
      const n = props.days.length;
      const sc = props.scale === false ? null : props.scale ?? [`${n} days ago`, 'today'];
      return [
        <div {...attrs} class={['m-uptime', attrs.class]} role="img" aria-label={props.label}>
          {props.days.map((d, i) => {
            const st = typeof d === 'string' ? d : d.state;
            const ago = n - i;
            const title = (typeof d === 'object' && d.title) || `${ago} days ago: ${st === 'ok' ? 'no incidents' : st === 'down' ? 'outage' : 'degraded'}`;
            return <i key={i} class={st === 'ok' ? undefined : `is-${st}`} title={title} />;
          })}
        </div>,
        sc && <div class="m-uptime-scale"><span>{sc[0]}</span><span>{sc[1]}</span></div>,
      ];
    };
  },
});

// ---------- misc display ----------
export const MDivider = defineComponent({
  name: 'MDivider',
  setup(_, { slots }) {
    return () => {
      const content = slots.default?.();
      return <div class="m-divider" role={content ? undefined : 'separator'}>{content}</div>;
    };
  },
});
const bannerProps = {
  icon: String as PropType<IconName>,
  /** is-warning / is-danger; neutral by default. */
  tone: String as PropType<'warning' | 'danger'>,
  /** Rounded corners, for a banner inside a page rather than across it. */
  rounded: Boolean,
  /** Shows a × that hides the banner and emits dismiss. */
  dismissible: Boolean,
};
export type MBannerProps = ExtractPublicPropTypes<typeof bannerProps>;
/** div.m-banner: a full-width notice bar (impersonation, maintenance). */
export const MBanner = defineComponent({
  name: 'MBanner',
  props: bannerProps,
  emits: { dismiss: () => true },
  setup(props, { slots, emit }) {
    const closed = ref(false);
    return () => closed.value ? null : (
      <div class={cx('m-banner', props.tone && `is-${props.tone}`)} role="status" style={props.rounded ? { borderRadius: 'var(--radius-btn)' } : undefined}>
        {props.icon && [<MIcon name={props.icon} />, ' ']}{slots.default?.()}
        {props.dismissible && (
          <button type="button" class="m-toast-close" aria-label="Dismiss" onClick={() => { closed.value = true; emit('dismiss'); }}><MIcon name="x" /></button>
        )}
      </div>
    );
  },
});
const loadingOverlayProps = {
  title: String,
  description: String,
};
export type MLoadingOverlayProps = ExtractPublicPropTypes<typeof loadingOverlayProps>;
/** div.m-loading-overlay: covers a card while it reloads. Slots: `spinner` (default an MSpinner-like comet), `title`, `description`. */
export const MLoadingOverlay = defineComponent({
  name: 'MLoadingOverlay',
  props: loadingOverlayProps,
  setup(props, { slots }) {
    return () => {
      const title = slots.title?.() ?? props.title;
      const description = slots.description?.() ?? props.description;
      return (
        <div class="m-loading-overlay" role="status">
          {slots.spinner?.() ?? <span class="m-spinner-comet m-spinner-lg" />}
          {title != null && <span>{title}</span>}
          {description != null && <span class="m-muted">{description}</span>}
        </div>
      );
    };
  },
});
const scrollAreaProps = {
  thin: Boolean,
  fade: Boolean,
  /** Horizontal scrolling (.m-scroll-x). */
  x: Boolean,
  snap: Boolean,
};
export type MScrollAreaProps = ExtractPublicPropTypes<typeof scrollAreaProps>;
export const MScrollArea = defineComponent({
  name: 'MScrollArea',
  props: scrollAreaProps,
  setup(props, { slots }) {
    return () => (
      <div class={cx(props.x ? 'm-scroll-x' : 'm-scroll-area', props.thin && 'm-scroll-thin', props.fade && 'm-scroll-fade', props.snap && 'm-scroll-snap')}>
        {slots.default?.()}
      </div>
    );
  },
});
/** div.m-table-foot: count, notes and pagination under a list page table. */
export const MTableFoot = defineComponent({
  name: 'MTableFoot',
  setup(_, { slots }) {
    return () => <div class="m-table-foot">{slots.default?.()}</div>;
  },
});
const chartLegendProps = {
  items: { type: Array as PropType<Array<{ label: VNodeChild; slot?: number | 'other' }>>, required: true as const },
};
export type MChartLegendProps = ExtractPublicPropTypes<typeof chartLegendProps>;
/** ul.m-chart-legend: series keys in the chart palette order. */
export const MChartLegend = defineComponent({
  name: 'MChartLegend',
  props: chartLegendProps,
  setup(props) {
    return () => (
      <ul class="m-chart-legend">
        {props.items.map((it, i) => <li key={i} class={`m-s-${it.slot ?? i + 1}`}><span class="m-chart-key" />{it.label}</li>)}
      </ul>
    );
  },
});
