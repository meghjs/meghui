import { defineComponent, getCurrentInstance, h, type ExtractPublicPropTypes, type PropType, type Slots, type VNodeChild } from 'vue';
import { cx } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { MToggleButton, MToggleGroup } from './buttons.js';
import { useVModel } from './util.js';

/** A named slot, else the prop of the same name. */
const slotOr = (slots: Slots, name: string, prop: unknown) => slots[name]?.() ?? (prop as any);
/** True when the parent listens to `event` (e.g. 'onChange'). Call inside render. */
const listens = (event: string) => !!getCurrentInstance()?.vnode.props?.[event];

/** Text-like prop (ReactNode in React): a string or number; use the slot of the same name for markup. */
const Txt = [String, Number] as PropType<string | number>;

// ---------- card parts ----------
const cardMediaProps = {
  /** Big icon in the middle of the picture. */
  icon: String as PropType<IconName>,
  /** Gradient: default blue, violet, teal, night, amber. */
  tone: String as PropType<'violet' | 'teal' | 'night' | 'amber'>,
  /** 1:1 instead of the default ratio. */
  square: Boolean,
  /** Badges at the top left (.m-media-badges). */
  badges: Txt,
  /** A round button at the top right, e.g. <MMediaAction/> (use the `action` slot). */
  action: Txt,
  /** Caption at the bottom (.m-media-caption), e.g. "1 / 14". */
  caption: Txt,
  captionIcon: { type: String as PropType<IconName>, default: 'image' },
};
export type MCardMediaProps = ExtractPublicPropTypes<typeof cardMediaProps>;
/** div.m-card-media: a picture area (gradient + icon, or your <img>). */
export const MCardMedia = defineComponent({
  name: 'MCardMedia',
  props: cardMediaProps,
  setup(props, { slots }) {
    return () => {
      const badges = slotOr(slots, 'badges', props.badges);
      const caption = slotOr(slots, 'caption', props.caption);
      return (
        <div class={cx('m-card-media', props.square && 'is-square', props.tone && `m-media-${props.tone}`)}>
          {props.icon && <MIcon name={props.icon} />}
          {slots.default?.()}
          {badges != null && <div class="m-media-badges">{badges}</div>}
          {slotOr(slots, 'action', props.action)}
          {caption != null && <span class="m-media-caption"><MIcon name={props.captionIcon} /> {caption}</span>}
        </div>
      );
    };
  },
});

const mediaActionProps = {
  label: { type: String, required: true as const },
  icon: { type: String as PropType<IconName>, default: 'heart' },
  /** v-model:pressed */
  pressed: { type: Boolean, default: undefined },
  defaultPressed: Boolean,
};
export type MMediaActionProps = ExtractPublicPropTypes<typeof mediaActionProps>;
/** The heart on a picture: button.m-media-action with aria-pressed. */
export const MMediaAction = defineComponent({
  name: 'MMediaAction',
  props: mediaActionProps,
  emits: { 'update:pressed': (_pressed: boolean) => true },
  setup(props, { emit }) {
    const pressed = useVModel<boolean>(props, 'pressed', emit, props.defaultPressed);
    return () => h(
      MToggleButton,
      { unstyled: true, class: 'm-media-action', 'aria-label': props.label, pressed: !!pressed.value, 'onUpdate:pressed': (v: boolean) => { pressed.value = v; } },
      { default: () => <MIcon name={props.icon} /> },
    );
  },
});

const wrap = (name: string, tag: 'div' | 'span', cls: string) => defineComponent({
  name,
  setup(_, { slots }) {
    return () => h(tag, { class: cls }, slots.default?.());
  },
});
export const MCardCover = wrap('MCardCover', 'div', 'm-card-cover');
export const MCardContent = wrap('MCardContent', 'div', 'm-card-content');
export const MCardEyebrow = wrap('MCardEyebrow', 'span', 'm-card-eyebrow');
/** .m-card-actions: the bottom row of a card (price + button, author). */
export const MCardActions = wrap('MCardActions', 'div', 'm-card-actions');
/** .m-card-side: the right column of a row card (score, price, button). */
export const MCardSide = wrap('MCardSide', 'div', 'm-card-side');
/** .m-card-tile-footer: the link row at the bottom of a tile card. */
export const MCardTileFooter = wrap('MCardTileFooter', 'div', 'm-card-tile-footer');

const cardStatsProps = {
  items: { type: Array as PropType<Array<[VNodeChild, VNodeChild]>>, required: true as const },
};
export type MCardStatsProps = ExtractPublicPropTypes<typeof cardStatsProps>;
/** .m-card-stats: value / label pairs (profile card). */
export const MCardStats = defineComponent({
  name: 'MCardStats',
  props: cardStatsProps,
  setup(props) {
    return () => (
      <div class="m-card-stats">
        {props.items.map(([v, l], i) => <div key={i}><strong>{v}</strong><span>{l}</span></div>)}
      </div>
    );
  },
});

// ---------- commerce ----------
const priceProps = {
  value: Txt,
  /** Old price, struck through. */
  was: Txt,
  /** Unit, e.g. "/ night". */
  unit: Txt,
  /** Old price before the new one (row cards). */
  wasFirst: Boolean,
  muted: Boolean,
};
export type MPriceProps = ExtractPublicPropTypes<typeof priceProps>;
export const MPrice = defineComponent({
  name: 'MPrice',
  props: priceProps,
  setup(props, { slots }) {
    return () => {
      const now = <strong class={props.muted ? 'm-muted' : undefined}>{slotOr(slots, 'value', props.value)}</strong>;
      const was = slotOr(slots, 'was', props.was);
      const old = was != null ? <s>{was}</s> : null;
      const unit = slotOr(slots, 'unit', props.unit);
      return (
        <div class="m-price">
          {props.wasFirst ? [old, now] : [now, old]}
          {unit != null && <small>{unit}</small>}
          {slots.default?.()}
        </div>
      );
    };
  },
});

const ratingProps = {
  /** 0–5, fractions allowed. v-model. */
  modelValue: { type: Number, default: 0 },
  /** Star size, e.g. "16px". */
  size: String,
  label: String,
};
export type MRatingProps = ExtractPublicPropTypes<typeof ratingProps>;
/** span.m-rating: read-only stars; with v-model (or @change), five buttons you can pick from. */
export const MRating = defineComponent({
  name: 'MRating',
  props: ratingProps,
  emits: { 'update:modelValue': (_value: number) => true, change: (_value: number) => true },
  setup(props, { emit }) {
    const value = useVModel<number>(props, 'modelValue', emit, 0);
    const pick = (n: number) => { value.value = n; emit('change', n); };
    return () => {
      const v = value.value;
      const vars: Record<string, string | number> = { '--value': v, ...(props.size ? { '--size': props.size } : null) };
      if (!listens('onUpdate:modelValue') && !listens('onChange')) {
        return <span class="m-rating" style={vars} role="img" aria-label={props.label ?? `${v} out of 5`} />;
      }
      const r = Math.round(v);
      return (
        <span class="m-rating" style={{ ...vars, position: 'relative' }} role="radiogroup" aria-label={props.label ?? 'Rating'}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={r === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => pick(n)}
              onKeydown={(e: KeyboardEvent) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); pick(Math.min(5, r + 1)); }
                if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); pick(Math.max(1, r - 1)); }
              }}
              tabindex={r === n || (v < 1 && n === 1) ? 0 : -1}
              style={{ all: 'unset', position: 'absolute', top: 0, bottom: 0, left: `${(n - 1) * 20}%`, width: '20%', cursor: 'pointer' }}
            />
          ))}
        </span>
      );
    };
  },
});

const ratingRowProps = {
  value: { type: Number, required: true as const },
  /** Text after the score, e.g. "(1,204)". */
  count: Txt,
};
export type MRatingRowProps = ExtractPublicPropTypes<typeof ratingRowProps>;
/** span.m-rating-row: stars, the score, then your text. */
export const MRatingRow = defineComponent({
  name: 'MRatingRow',
  props: ratingRowProps,
  setup(props, { slots }) {
    return () => {
      const count = slotOr(slots, 'count', props.count);
      return (
        <span class="m-rating-row">
          <MRating modelValue={props.value} /><strong>{props.value}</strong>{count != null && [' ', count]}{slots.default?.()}
        </span>
      );
    };
  },
});

export interface Swatch { value: string; color: string; label: string }
const swatchesProps = {
  options: { type: Array as PropType<Swatch[]>, required: true as const },
  /** v-model */
  modelValue: { type: String, default: undefined },
  defaultValue: String,
};
export type MSwatchesProps = ExtractPublicPropTypes<typeof swatchesProps>;
/** div.m-swatches: colour dots, one pressed at a time. */
export const MSwatches = defineComponent({
  name: 'MSwatches',
  props: swatchesProps,
  emits: { 'update:modelValue': (_value: string | null) => true, change: (_value: string | null) => true },
  setup(props, { emit }) {
    const value = useVModel<string | null>(props, 'modelValue', emit, props.defaultValue ?? props.options[0]?.value ?? null);
    return () => h(
      MToggleGroup,
      { class: 'm-swatches', modelValue: value.value, 'onUpdate:modelValue': (v: string | null) => { value.value = v; }, onChange: (v: string | null) => emit('change', v) },
      {
        default: () => props.options.map((o) => (
          <MToggleButton key={o.value} unstyled value={o.value} class="m-swatch-dot" style={{ '--c': o.color }} aria-label={o.label} />
        )),
      },
    );
  },
});

const amenitiesProps = {
  items: { type: Array as PropType<Array<[IconName, VNodeChild]>>, required: true as const },
};
export type MAmenitiesProps = ExtractPublicPropTypes<typeof amenitiesProps>;
/** ul.m-amenities: icon + text facts (beds, size, Wi-Fi). */
export const MAmenities = defineComponent({
  name: 'MAmenities',
  props: amenitiesProps,
  setup(props) {
    return () => (
      <ul class="m-amenities">
        {props.items.map(([icon, text], i) => <li key={i}><MIcon name={icon} /> {text}</li>)}
      </ul>
    );
  },
});

/** span.m-score: a review score tile. */
export const MScore = defineComponent({
  name: 'MScore',
  props: { value: Txt },
  setup(props, { slots }) {
    // an aria-label from the parent falls through and wins
    return () => <span class="m-score" aria-label={`Rated ${props.value}`}>{slotOr(slots, 'value', props.value)}</span>;
  },
});

const deltaProps = {
  /** good = green, bad = red. */
  tone: { type: String as PropType<'good' | 'bad'>, default: 'good' },
  trend: { type: String as PropType<'up' | 'down'>, default: 'up' },
};
export type MDeltaProps = ExtractPublicPropTypes<typeof deltaProps>;
/** span.m-delta: ▲ 12% next to a figure. */
export const MDelta = defineComponent({
  name: 'MDelta',
  props: deltaProps,
  setup(props, { slots }) {
    return () => <span class={cx('m-delta', `is-${props.tone}`)}>{props.trend === 'down' ? '▼' : '▲'} {slots.default?.()}</span>;
  },
});

const summaryLineProps = {
  /** The thumbnail (an MCardMedia; use the `media` slot). */
  media: Txt,
  title: Txt,
  meta: Txt,
  /** Right column: price, stepper (use the `aside` slot). */
  aside: Txt,
};
export type MSummaryLineProps = ExtractPublicPropTypes<typeof summaryLineProps>;
/** div.m-summary-line: one cart line. */
export const MSummaryLine = defineComponent({
  name: 'MSummaryLine',
  props: summaryLineProps,
  setup(props, { slots }) {
    return () => {
      const meta = slotOr(slots, 'meta', props.meta);
      return (
        <div class="m-summary-line">
          {slotOr(slots, 'media', props.media)}
          <div><strong>{slotOr(slots, 'title', props.title)}</strong>{meta != null && <span class="m-muted m-text-xs">{meta}</span>}</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.4rem' }}>{slotOr(slots, 'aside', props.aside)}</div>
        </div>
      );
    };
  },
});

const summaryTotalsProps = {
  items: { type: Array as PropType<Array<{ label: VNodeChild; value: VNodeChild; total?: boolean; className?: string }>>, required: true as const },
};
export type MSummaryTotalsProps = ExtractPublicPropTypes<typeof summaryTotalsProps>;
/** dl.m-summary-totals: subtotal, shipping, total. */
export const MSummaryTotals = defineComponent({
  name: 'MSummaryTotals',
  props: summaryTotalsProps,
  setup(props) {
    return () => (
      <dl class="m-summary-totals">
        {props.items.flatMap((it, i) => [
          <dt key={`t${i}`} class={it.total ? 'is-total' : undefined}>{it.label}</dt>,
          <dd key={`d${i}`} class={cx(it.total && 'is-total', it.className) || undefined}>{it.value}</dd>,
        ])}
      </dl>
    );
  },
});

// ---------- ticket & quote ----------
const ticketProps = {
  month: Txt,
  day: Txt,
  weekday: Txt,
  /** Text under the code on the stub, e.g. "GA · #0184". */
  stub: Txt,
  /** Show the code square on the stub (default true). */
  code: { type: Boolean, default: true },
};
export type MTicketProps = ExtractPublicPropTypes<typeof ticketProps>;
/** article.m-card.m-ticket: date block, content, perforated stub. */
export const MTicket = defineComponent({
  name: 'MTicket',
  props: ticketProps,
  setup(props, { slots }) {
    return () => {
      const weekday = slotOr(slots, 'weekday', props.weekday);
      const stub = slotOr(slots, 'stub', props.stub);
      return (
        <article class="m-card m-ticket">
          <div class="m-ticket-date"><span>{slotOr(slots, 'month', props.month)}</span><strong>{slotOr(slots, 'day', props.day)}</strong>{weekday != null && <span>{weekday}</span>}</div>
          <div class="m-card-content">{slots.default?.()}</div>
          {(stub != null || props.code) && (
            <div class="m-ticket-stub">{props.code && <span class="m-ticket-code" role="img" aria-label="Ticket code" />}{stub}</div>
          )}
        </article>
      );
    };
  },
});

const quoteCardProps = {
  quote: Txt,
  /** Avatar / initials element (use the `avatar` slot). */
  avatar: Txt,
  name: Txt,
  role: Txt,
  /** Stars, 0–5. */
  rating: Number,
};
export type MQuoteCardProps = ExtractPublicPropTypes<typeof quoteCardProps>;
/** figure.m-card.m-quote-card: a testimonial. */
export const MQuoteCard = defineComponent({
  name: 'MQuoteCard',
  props: quoteCardProps,
  setup(props, { slots }) {
    return () => {
      const role = slotOr(slots, 'role', props.role);
      return (
        <figure class="m-card m-quote-card">
          {props.rating != null && <MRating modelValue={props.rating} size="16px" />}
          <blockquote>{slotOr(slots, 'quote', props.quote)}</blockquote>
          <figcaption>{slotOr(slots, 'avatar', props.avatar)}<span><strong>{slotOr(slots, 'name', props.name)}</strong>{role != null && <span class="m-muted">{role}</span>}</span></figcaption>
        </figure>
      );
    };
  },
});

// ---------- CSS-only charts ----------
const barsProps = {
  /** Heights in percent. */
  values: { type: Array as PropType<number[]>, required: true as const },
  label: String,
};
export type MBarsProps = ExtractPublicPropTypes<typeof barsProps>;
/** div.m-bars > div.m-bar: a no-JS column chart. */
export const MBars = defineComponent({
  name: 'MBars',
  props: barsProps,
  setup(props) {
    return () => (
      <div class="m-bars" role={props.label ? 'img' : undefined} aria-label={props.label}>
        {props.values.map((v, i) => <div key={i} class="m-bar" style={{ height: `${v}%` }} />)}
      </div>
    );
  },
});

const hbarsProps = {
  items: { type: Array as PropType<Array<{ label: VNodeChild; value: VNodeChild; pct: number; muted?: boolean }>>, required: true as const },
};
export type MHBarsProps = ExtractPublicPropTypes<typeof hbarsProps>;
/** div.m-hbars: ranked horizontal bars without JS. */
export const MHBars = defineComponent({
  name: 'MHBars',
  props: hbarsProps,
  setup(props) {
    return () => (
      <div class="m-hbars">
        {props.items.map((it, i) => (
          <div key={i} class={cx('m-hbar', it.muted && 'is-muted')}>
            <span class="m-hbar-label">{it.label}</span>
            <span class="m-hbar-track"><span class="m-hbar-fill" style={{ width: `${it.pct}%` }} /></span>
            <span class="m-hbar-value">{it.value}</span>
          </div>
        ))}
      </div>
    );
  },
});

const segmentsProps = {
  items: { type: Array as PropType<Array<{ label: VNodeChild; pct: number; slot?: number | 'success' | 'warning' | 'danger'; title?: string }>>, required: true as const },
  thin: Boolean,
};
export type MSegmentsProps = ExtractPublicPropTypes<typeof segmentsProps>;
/** div.m-segments: one whole in parts, without JS. */
export const MSegments = defineComponent({
  name: 'MSegments',
  props: segmentsProps,
  setup(props) {
    return () => (
      <div class={cx('m-segments', props.thin && 'm-segments-thin')}>
        {props.items.map((it, i) => (
          <span key={i} class={cx('m-segment', `m-s-${it.slot ?? i + 1}`)} style={{ width: `${it.pct}%` }} title={it.title} tabindex={0}>{it.label}</span>
        ))}
      </div>
    );
  },
});
