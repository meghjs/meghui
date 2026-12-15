import { Text, defineComponent, getCurrentInstance, type ExtractPublicPropTypes, type PropType, type Slots, type VNode } from 'vue';
import { cx } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import type { BadgeVariant, ButtonVariant } from './util.js';

export type { ButtonVariant, BadgeVariant } from './util.js';

/** True when the parent listens to `event` (e.g. 'onDismiss'). Call inside render. */
const listens = (event: string) => !!getCurrentInstance()?.vnode.props?.[event];
/** A named slot, else the prop of the same name. */
const slotOr = (slots: Slots, name: string, prop: unknown) => slots[name]?.() ?? (prop as any);
/** Calls a fallthrough listener (a function or an array of them). */
const callAll = (fn: unknown, e: Event) => {
  if (Array.isArray(fn)) fn.forEach((f) => typeof f === 'function' && f(e));
  else if (typeof fn === 'function') fn(e);
};

// ---------- buttons ----------
const buttonProps = {
  variant: String as PropType<ButtonVariant>,
  size: String as PropType<'sm' | 'lg'>,
  block: Boolean,
  /** Square icon-only button: give it an aria-label. */
  iconOnly: Boolean,
  /** Icon before the text. */
  icon: String as PropType<IconName>,
  /** Icon after the text ("View all →"). */
  iconAfter: String as PropType<IconName>,
  loading: Boolean,
  /** Pressed look inside an MButtonGroup (.is-active). */
  active: Boolean,
  /** Renders an <a> instead of a <button>. */
  href: String,
  type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
};
export type MButtonProps = ExtractPublicPropTypes<typeof buttonProps>;

/** <button class="m-btn …">, or <a> when href is given. */
export const MButton = defineComponent({
  name: 'MButton',
  inheritAttrs: false,
  props: buttonProps,
  setup(props, { slots, attrs }) {
    return () => {
      const cls = cx('m-btn', props.variant && `m-btn-${props.variant}`, props.size && `m-btn-${props.size}`, props.block && 'm-btn-block', props.iconOnly && 'm-btn-icon', props.loading && 'is-loading', props.active && 'is-active');
      const kids = slots.default?.();
      const has = kids != null && kids.length > 0;
      const content = [iconEl(props.icon), props.icon && has && !props.iconOnly ? ' ' : null, kids, props.iconAfter && has ? ' ' : null, iconEl(props.iconAfter)];
      const busy = props.loading || undefined;
      if (props.href != null) {
        return <a {...attrs} class={[cls, attrs.class]} href={props.href} aria-busy={busy}>{content}</a>;
      }
      return (
        <button
          {...attrs}
          class={[cls, attrs.class]}
          type={props.type}
          aria-busy={busy}
          aria-disabled={busy}
          // a loading button keeps its colour (.is-loading) but ignores clicks
          onClick={(e: MouseEvent) => (props.loading ? e.preventDefault() : callAll(attrs.onClick, e))}
        >
          {content}
        </button>
      );
    };
  },
});

export const MButtonGroup = defineComponent({
  name: 'MButtonGroup',
  setup(_, { slots }) {
    return () => <div class="m-btn-group" role="group">{slots.default?.()}</div>;
  },
});

export type SpinnerVariant = 'ring' | 'arc' | 'dual' | 'comet' | 'pulse' | 'orbit' | 'radar' | 'flip' | 'hud' | 'dots' | 'bars' | 'wave' | 'spokes' | 'grid';
const SPINNER_DOTS: Partial<Record<SpinnerVariant, number>> = { dots: 3, bars: 5, wave: 5, spokes: 8, grid: 9 };
const spinnerProps = {
  variant: { type: String as PropType<SpinnerVariant>, default: 'ring' },
  size: String as PropType<'sm' | 'lg' | 'xl'>,
  color: String as PropType<'green' | 'amber' | 'red' | 'white' | 'current'>,
  /** Screen-reader text (default "Loading"). */
  label: { type: String, default: 'Loading' },
  /** Only the spinner element, no role="status" wrapper (inside a button or a status row that already speaks). */
  bare: Boolean,
};
export type MSpinnerProps = ExtractPublicPropTypes<typeof spinnerProps>;
export const MSpinner = defineComponent({
  name: 'MSpinner',
  props: spinnerProps,
  setup(props) {
    // class/style fall through to the root: the spinner itself when bare, else the status wrapper
    return () => {
      const v = props.variant;
      const n = SPINNER_DOTS[v] ?? 0;
      const cls = cx(v === 'ring' ? 'm-spinner' : `m-spinner-${v}`, props.size && `m-spinner-${props.size}`, props.color && `is-${props.color}`);
      const el = v === 'arc'
        ? <svg class={cls} viewBox="0 0 50 50"><circle cx="25" cy="25" r="20" /></svg>
        : <span class={cls}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>;
      if (props.bare) return el;
      return (
        <span role="status">
          {el}
          <span class="m-sr-only">{props.label}</span>
        </span>
      );
    };
  },
});

// ---------- cards ----------
const cardProps = {
  hoverable: Boolean,
  selected: Boolean,
  tile: Boolean,
  dark: Boolean,
  /** Blue gradient card (.m-card-brand). */
  brand: Boolean,
  /** Put the padding on the card itself (no MCardBody needed). */
  body: Boolean,
  /** Layout variants: stack (media on top), row (result list), profile. */
  layout: String as PropType<'stack' | 'row' | 'profile'>,
  /** The whole card is a link (<a class="m-card">). */
  href: String,
  /** Element to render (default div; article, figure, section, form, aside). */
  as: { type: String as PropType<'div' | 'article' | 'figure' | 'section' | 'form' | 'aside' | 'li'>, default: 'div' },
  disabled: Boolean,
};
export type MCardProps = ExtractPublicPropTypes<typeof cardProps>;
export const MCard = defineComponent({
  name: 'MCard',
  props: cardProps,
  setup(props, { slots }) {
    return () => {
      const cls = cx('m-card', props.layout && `m-card-${props.layout}`, props.brand && 'm-card-brand', props.body && 'm-card-body', props.tile && 'm-card-tile', props.dark && 'm-card-dark', props.hoverable && 'is-hoverable', props.selected && 'is-selected');
      if (props.href != null) return <a href={props.href} class={cls}>{slots.default?.()}</a>;
      const Tag = props.as as 'div';
      return <Tag class={cls} aria-disabled={props.disabled || undefined}>{slots.default?.()}</Tag>;
    };
  },
});

const cardHeaderProps = {
  title: String,
  /** An icon before the title. */
  icon: String as PropType<IconName>,
  iconClassName: { type: String, default: 'm-text-accent' },
  /** Right side: buttons in .m-card-actions. */
  actions: String,
};
export type MCardHeaderProps = ExtractPublicPropTypes<typeof cardHeaderProps>;
export const MCardHeader = defineComponent({
  name: 'MCardHeader',
  props: cardHeaderProps,
  setup(props, { slots }) {
    return () => {
      const title = slotOr(slots, 'title', props.title);
      const actions = slotOr(slots, 'actions', props.actions);
      return (
        <div class="m-card-header">
          {props.icon && <MIcon name={props.icon} class={props.iconClassName} />}
          {title != null && <h3>{title}</h3>}
          {slots.default?.()}
          {actions != null && <div class="m-card-actions">{actions}</div>}
        </div>
      );
    };
  },
});
export const MCardBody = defineComponent({
  name: 'MCardBody',
  setup(_, { slots }) {
    return () => <div class="m-card-body">{slots.default?.()}</div>;
  },
});
export const MCardFooter = defineComponent({
  name: 'MCardFooter',
  setup(_, { slots }) {
    return () => <div class="m-card-footer">{slots.default?.()}</div>;
  },
});

const statProps = {
  label: [String, Number],
  value: [String, Number],
  icon: String as PropType<IconName>,
  iconTone: String as PropType<'green' | 'red' | 'amber'>,
  /** e.g. "12%"; shown with ▲ / ▼ by trend. */
  delta: [String, Number],
  trend: { type: String as PropType<'up' | 'down'>, default: 'up' },
};
export type MStatProps = ExtractPublicPropTypes<typeof statProps>;
export const MStat = defineComponent({
  name: 'MStat',
  props: statProps,
  setup(props, { slots }) {
    return () => {
      const delta = slotOr(slots, 'delta', props.delta);
      const down = props.trend === 'down';
      return (
        <div class="m-card m-stat">
          {props.icon && <span class={cx('m-stat-icon', props.iconTone && `is-${props.iconTone}`)}><MIcon name={props.icon} /></span>}
          <div>
            <div class="m-stat-value">{slotOr(slots, 'value', props.value)}</div>
            <div class="m-stat-label">
              {slotOr(slots, 'label', props.label)}
              {delta != null && [' ', <span class={cx('m-trend', down ? 'm-down' : 'm-up')}>{down ? '▼' : '▲'} {delta}</span>]}
            </div>
          </div>
        </div>
      );
    };
  },
});

const emptyProps = {
  icon: String as PropType<IconName>,
  title: String,
};
export type MEmptyProps = ExtractPublicPropTypes<typeof emptyProps>;
export const MEmpty = defineComponent({
  name: 'MEmpty',
  props: emptyProps,
  setup(props, { slots }) {
    return () => {
      const title = slotOr(slots, 'title', props.title);
      const kids = slots.default?.() as VNode[] | undefined;
      // plain text becomes a muted paragraph, like a string child in React
      const textOnly = kids != null && kids.length > 0 && kids.every((k) => k.type === Text);
      return (
        <div class="m-empty">
          {props.icon && <span class="m-stat-icon"><MIcon name={props.icon} /></span>}
          {title != null && <h3>{title}</h3>}
          {textOnly ? <p class="m-muted">{kids}</p> : kids}
        </div>
      );
    };
  },
});

const accordionProps = {
  summary: String,
  icon: String as PropType<IconName>,
  /** v-model:open, kept in sync with the user's toggles. */
  open: { type: Boolean, default: undefined },
  defaultOpen: Boolean,
};
export type MAccordionProps = ExtractPublicPropTypes<typeof accordionProps>;
export const MAccordion = defineComponent({
  name: 'MAccordion',
  props: accordionProps,
  emits: { 'update:open': (_open: boolean) => true },
  setup(props, { slots, emit }) {
    // without v-model:open, defaultOpen is read once and the <details> element owns its state
    const initial = props.defaultOpen || undefined;
    const onToggle = (e: Event) => {
      const now = (e.target as HTMLDetailsElement).open;
      if (now !== props.open) emit('update:open', now);
    };
    return () => (
      <details class="m-accordion" open={props.open !== undefined ? props.open : initial} onToggle={onToggle}>
        <summary>{props.icon && <MIcon name={props.icon} class="m-text-accent" />}{props.icon ? ' ' : null}{slotOr(slots, 'summary', props.summary)}</summary>
        <div>{slots.default?.()}</div>
      </details>
    );
  },
});

// ---------- status ----------
const badgeProps = {
  variant: String as PropType<BadgeVariant>,
  /** Round number badge (counts). */
  count: Boolean,
  /** Filled: with a variant, e.g. danger + solid (−20% on a photo). */
  solid: Boolean,
  /** A status dot before the text. */
  dot: Boolean,
};
export type MBadgeProps = ExtractPublicPropTypes<typeof badgeProps>;
export const MBadge = defineComponent({
  name: 'MBadge',
  props: badgeProps,
  setup(props, { slots }) {
    return () => (
      <span class={cx('m-badge', props.count && 'm-badge-count', props.variant && `m-badge-${props.variant}`, props.solid && props.variant !== 'solid' && 'm-badge-solid')}>
        {props.dot && [<span class="m-dot" />, ' ']}
        {slots.default?.()}
      </span>
    );
  },
});

const alertProps = {
  variant: { type: String as PropType<'info' | 'success' | 'warning' | 'danger'>, default: 'info' },
  /** An icon name, or false for none (default: one per variant). */
  icon: { type: [String, Boolean] as PropType<IconName | false>, default: undefined },
  title: String,
};
export type MAlertProps = ExtractPublicPropTypes<typeof alertProps>;
const ALERT_ICON: Record<string, IconName> = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'x-circle' };
/** Listen to @dismiss to show a close button. */
export const MAlert = defineComponent({
  name: 'MAlert',
  props: alertProps,
  emits: { dismiss: () => true },
  setup(props, { slots, emit }) {
    return () => {
      const ic = props.icon === false ? null : props.icon ?? ALERT_ICON[props.variant];
      const title = slotOr(slots, 'title', props.title);
      return (
        <div class={cx('m-alert', `m-alert-${props.variant}`)} role={props.variant === 'danger' ? 'alert' : 'status'}>
          {ic && <MIcon name={ic} />}
          <div>{title != null && <strong>{title}</strong>}{slots.default?.()}</div>
          {listens('onDismiss') && (
            <button class="m-alert-close" type="button" aria-label="Dismiss" onClick={() => emit('dismiss')}><MIcon name="x" /></button>
          )}
        </div>
      );
    };
  },
});

const progressProps = {
  /** 0–100 */
  value: { type: Number, default: 0 },
  indeterminate: Boolean,
  tone: String as PropType<'green' | 'red'>,
  label: { type: String, default: 'Progress' },
};
export type MProgressProps = ExtractPublicPropTypes<typeof progressProps>;
export const MProgress = defineComponent({
  name: 'MProgress',
  props: progressProps,
  setup(props) {
    return () => {
      const v = Math.max(0, Math.min(100, props.value));
      return (
        <div
          class={cx('m-progress', props.indeterminate && 'is-indeterminate', props.tone && `is-${props.tone}`)}
          role="progressbar"
          aria-label={props.label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={props.indeterminate ? undefined : v}
        >
          <span style={props.indeterminate ? undefined : { width: `${v}%` }} />
        </div>
      );
    };
  },
});

const ringProps = {
  value: { type: Number, required: true as const },
  small: Boolean,
  tone: String as PropType<'green' | 'red'>,
};
export type MRingProps = ExtractPublicPropTypes<typeof ringProps>;
export const MRing = defineComponent({
  name: 'MRing',
  props: ringProps,
  setup(props, { slots }) {
    return () => (
      <div class={cx('m-ring', props.small && 'm-ring-sm', props.tone && `is-${props.tone}`)} style={{ '--value': props.value }}>
        <span>{slots.default?.() ?? `${props.value}%`}</span>
      </div>
    );
  },
});

const skeletonProps = {
  variant: { type: String as PropType<'text' | 'title' | 'circle'>, default: 'text' },
  width: String,
};
export type MSkeletonProps = ExtractPublicPropTypes<typeof skeletonProps>;
export const MSkeleton = defineComponent({
  name: 'MSkeleton',
  props: skeletonProps,
  setup(props) {
    return () => <span class={cx('m-skeleton', `m-skeleton-${props.variant}`)} style={props.width ? { width: props.width } : undefined} aria-hidden="true" />;
  },
});

const avatarProps = {
  initials: String,
  src: String,
  alt: { type: String, default: '' },
  size: String as PropType<'sm' | 'lg'>,
  tone: String as PropType<'red' | 'dark' | 'muted'>,
  status: String as PropType<'online' | 'away' | 'busy'>,
};
export type MAvatarProps = ExtractPublicPropTypes<typeof avatarProps>;
export const MAvatar = defineComponent({
  name: 'MAvatar',
  props: avatarProps,
  setup(props, { slots }) {
    return () => (
      <span class={cx('m-avatar', props.size && `m-avatar-${props.size}`, props.tone && `m-avatar-${props.tone}`)}>
        {props.src ? <img src={props.src} alt={props.alt} /> : props.initials}
        {slots.default?.()}
        {props.status && <span class={cx('m-status', `is-${props.status}`)} />}
      </span>
    );
  },
});
export const MAvatarStack = defineComponent({
  name: 'MAvatarStack',
  setup(_, { slots }) {
    return () => <span class="m-avatar-stack">{slots.default?.()}</span>;
  },
});

const chipProps = {
  removeLabel: String,
};
export type MChipProps = ExtractPublicPropTypes<typeof chipProps>;
/** Listen to @remove to show a remove button. */
export const MChip = defineComponent({
  name: 'MChip',
  props: chipProps,
  emits: { remove: () => true },
  setup(props, { slots, emit }) {
    return () => {
      const kids = slots.default?.() as VNode[] | undefined;
      const text = kids?.every((k) => k.type === Text) ? kids.map((k) => String(k.children ?? '')).join('') : '';
      return (
        <span class="m-chip">
          {kids}
          {listens('onRemove') && (
            <button class="m-chip-remove" type="button" aria-label={props.removeLabel ?? `Remove ${text}`.trim()} onClick={() => emit('remove')}>
              <MIcon name="x" />
            </button>
          )}
        </span>
      );
    };
  },
});

export const MDot = defineComponent({
  name: 'MDot',
  setup() {
    return () => <span class="m-dot" />;
  },
});
