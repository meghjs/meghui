import { Fragment, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { MToggleButton, MToggleGroup } from './buttons.js';

type Div = HTMLAttributes<HTMLDivElement>;
type Span = HTMLAttributes<HTMLSpanElement>;

// ---------- card parts ----------
export interface MCardMediaProps extends Div {
  /** Big icon in the middle of the picture. */
  icon?: IconName;
  /** Gradient: default blue, violet, teal, night, amber. */
  tone?: 'violet' | 'teal' | 'night' | 'amber';
  /** 1:1 instead of the default ratio. */
  square?: boolean;
  /** Badges at the top left (.m-media-badges). */
  badges?: ReactNode;
  /** A round button at the top right, e.g. <MMediaAction/>. */
  action?: ReactNode;
  /** Caption at the bottom (.m-media-caption), e.g. "1 / 14". */
  caption?: ReactNode;
  captionIcon?: IconName;
}
/** div.m-card-media: a picture area (gradient + icon, or your <img>). */
export function MCardMedia({ icon, tone, square, badges, action, caption, captionIcon = 'image', className, children, ...rest }: MCardMediaProps) {
  return (
    <div className={cx('m-card-media', square && 'is-square', tone && `m-media-${tone}`, className)} {...rest}>
      {icon && <MIcon name={icon} />}
      {children}
      {badges != null && <div className="m-media-badges">{badges}</div>}
      {action}
      {caption != null && <span className="m-media-caption"><MIcon name={captionIcon} /> {caption}</span>}
    </div>
  );
}
export interface MMediaActionProps {
  label: string;
  icon?: IconName;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
}
/** The heart on a picture: button.m-media-action with aria-pressed. */
export function MMediaAction({ label, icon = 'heart', className, ...rest }: MMediaActionProps) {
  return <MToggleButton unstyled className={cx('m-media-action', className)} aria-label={label} {...rest}><MIcon name={icon} /></MToggleButton>;
}
export function MCardCover({ className, ...rest }: Div) {
  return <div className={cx('m-card-cover', className)} {...rest} />;
}
export function MCardContent({ className, ...rest }: Div) {
  return <div className={cx('m-card-content', className)} {...rest} />;
}
export function MCardEyebrow({ className, ...rest }: Span) {
  return <span className={cx('m-card-eyebrow', className)} {...rest} />;
}
/** .m-card-actions: the bottom row of a card (price + button, author). */
export function MCardActions({ className, ...rest }: Div) {
  return <div className={cx('m-card-actions', className)} {...rest} />;
}
/** .m-card-side: the right column of a row card (score, price, button). */
export function MCardSide({ className, ...rest }: Div) {
  return <div className={cx('m-card-side', className)} {...rest} />;
}
/** .m-card-tile-footer: the link row at the bottom of a tile card. */
export function MCardTileFooter({ className, ...rest }: Div) {
  return <div className={cx('m-card-tile-footer', className)} {...rest} />;
}
export interface MCardStatsProps extends Div {
  items: Array<[ReactNode, ReactNode]>;
}
/** .m-card-stats: value / label pairs (profile card). */
export function MCardStats({ items, className, ...rest }: MCardStatsProps) {
  return (
    <div className={cx('m-card-stats', className)} {...rest}>
      {items.map(([v, l], i) => <div key={i}><strong>{v}</strong><span>{l}</span></div>)}
    </div>
  );
}

// ---------- commerce ----------
export interface MPriceProps extends Div {
  value: ReactNode;
  /** Old price, struck through. */
  was?: ReactNode;
  /** Unit, e.g. "/ night". */
  unit?: ReactNode;
  /** Old price before the new one (row cards). */
  wasFirst?: boolean;
  muted?: boolean;
}
export function MPrice({ value, was, unit, wasFirst, muted, className, children, ...rest }: MPriceProps) {
  const now = <strong className={muted ? 'm-muted' : undefined}>{value}</strong>;
  const old = was != null ? <s>{was}</s> : null;
  return (
    <div className={cx('m-price', className)} {...rest}>
      {wasFirst ? <>{old}{now}</> : <>{now}{old}</>}
      {unit != null && <small>{unit}</small>}
      {children}
    </div>
  );
}

export interface MRatingProps extends Omit<Span, 'onChange'> {
  /** 0–5, fractions allowed. */
  value: number;
  /** Star size, e.g. "16px". */
  size?: string;
  /** Makes it a 1–5 star picker. */
  onChange?: (value: number) => void;
  label?: string;
}
/** span.m-rating: read-only stars; with onChange, five buttons you can pick from. */
export function MRating({ value, size, onChange, label, className, style, ...rest }: MRatingProps) {
  const vars = { ...style, '--value': value, ...(size ? { '--size': size } : null) } as CSSProperties;
  if (!onChange) {
    return <span className={cx('m-rating', className)} style={vars} role="img" aria-label={label ?? `${value} out of 5`} {...rest} />;
  }
  return (
    <span className={cx('m-rating', className)} style={{ ...vars, position: 'relative' }} role="radiogroup" aria-label={label ?? 'Rating'} {...rest}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={Math.round(value) === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(5, Math.round(value) + 1)); }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(1, Math.round(value) - 1)); }
          }}
          tabIndex={Math.round(value) === n || (value < 1 && n === 1) ? 0 : -1}
          style={{ all: 'unset', position: 'absolute', top: 0, bottom: 0, left: `${(n - 1) * 20}%`, width: '20%', cursor: 'pointer' }}
        />
      ))}
    </span>
  );
}
export interface MRatingRowProps extends Span {
  value: number;
  /** Text after the score, e.g. "(1,204)". */
  count?: ReactNode;
}
/** span.m-rating-row: stars, the score, then your text. */
export function MRatingRow({ value, count, className, children, ...rest }: MRatingRowProps) {
  return (
    <span className={cx('m-rating-row', className)} {...rest}>
      <MRating value={value} /><strong>{value}</strong>{count != null && <> {count}</>}{children}
    </span>
  );
}

export interface Swatch { value: string; color: string; label: string }
export interface MSwatchesProps extends Omit<Div, 'onChange' | 'defaultValue'> {
  options: Swatch[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
/** div.m-swatches: colour dots, one pressed at a time. */
export function MSwatches({ options, value, defaultValue, onChange, className, ...rest }: MSwatchesProps) {
  return (
    <MToggleGroup className={cx('m-swatches', className)} value={value} defaultValue={defaultValue ?? options[0]?.value ?? null} onChange={onChange} {...rest}>
      {options.map((o) => <MToggleButton key={o.value} unstyled value={o.value} className="m-swatch-dot" style={{ '--c': o.color } as CSSProperties} aria-label={o.label} />)}
    </MToggleGroup>
  );
}

export interface MAmenitiesProps extends HTMLAttributes<HTMLUListElement> {
  items: Array<[IconName, ReactNode]>;
}
/** ul.m-amenities: icon + text facts (beds, size, Wi-Fi). */
export function MAmenities({ items, className, ...rest }: MAmenitiesProps) {
  return (
    <ul className={cx('m-amenities', className)} {...rest}>
      {items.map(([icon, text], i) => <li key={i}><MIcon name={icon} /> {text}</li>)}
    </ul>
  );
}
/** span.m-score: a review score tile. */
export function MScore({ value, className, ...rest }: Span & { value: ReactNode }) {
  return <span className={cx('m-score', className)} aria-label={rest['aria-label'] ?? `Rated ${value}`} {...rest}>{value}</span>;
}
export interface MDeltaProps extends Span {
  /** good = green, bad = red. */
  tone?: 'good' | 'bad';
  trend?: 'up' | 'down';
}
/** span.m-delta: ▲ 12% next to a figure. */
export function MDelta({ tone = 'good', trend = 'up', className, children, ...rest }: MDeltaProps) {
  return <span className={cx('m-delta', `is-${tone}`, className)} {...rest}>{trend === 'down' ? '▼' : '▲'} {children}</span>;
}

export interface MSummaryLineProps extends Omit<Div, 'title'> {
  /** The thumbnail (an MCardMedia). */
  media?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  /** Right column: price, stepper. */
  aside?: ReactNode;
}
/** div.m-summary-line: one cart line. */
export function MSummaryLine({ media, title, meta, aside, className, ...rest }: MSummaryLineProps) {
  return (
    <div className={cx('m-summary-line', className)} {...rest}>
      {media}
      <div><strong>{title}</strong>{meta != null && <span className="m-muted m-text-xs">{meta}</span>}</div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.4rem' }}>{aside}</div>
    </div>
  );
}
export interface MSummaryTotalsProps extends HTMLAttributes<HTMLDListElement> {
  items: Array<{ label: ReactNode; value: ReactNode; total?: boolean; className?: string }>;
}
/** dl.m-summary-totals: subtotal, shipping, total. */
export function MSummaryTotals({ items, className, ...rest }: MSummaryTotalsProps) {
  return (
    <dl className={cx('m-summary-totals', className)} {...rest}>
      {items.map((it, i) => (
        <Fragment key={i}>
          <dt className={it.total ? 'is-total' : undefined}>{it.label}</dt>
          <dd className={cx(it.total && 'is-total', it.className) || undefined}>{it.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

// ---------- ticket & quote ----------
export interface MTicketProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  month: ReactNode;
  day: ReactNode;
  weekday?: ReactNode;
  /** Text under the code on the stub, e.g. "GA · #0184". */
  stub?: ReactNode;
  /** Show the code square on the stub (default true). */
  code?: boolean;
}
/** article.m-card.m-ticket: date block, content, perforated stub. */
export function MTicket({ month, day, weekday, stub, code = true, className, children, ...rest }: MTicketProps) {
  return (
    <article className={cx('m-card m-ticket', className)} {...rest}>
      <div className="m-ticket-date"><span>{month}</span><strong>{day}</strong>{weekday != null && <span>{weekday}</span>}</div>
      <div className="m-card-content">{children}</div>
      {(stub != null || code) && (
        <div className="m-ticket-stub">{code && <span className="m-ticket-code" role="img" aria-label="Ticket code" />}{stub}</div>
      )}
    </article>
  );
}
export interface MQuoteCardProps extends Omit<HTMLAttributes<HTMLElement>, 'role'> {
  quote: ReactNode;
  /** Avatar / initials element. */
  avatar?: ReactNode;
  name: ReactNode;
  role?: ReactNode;
  /** Stars, 0–5. */
  rating?: number;
}
/** figure.m-card.m-quote-card: a testimonial. */
export function MQuoteCard({ quote, avatar, name, role, rating, className, ...rest }: MQuoteCardProps) {
  return (
    <figure className={cx('m-card m-quote-card', className)} {...rest}>
      {rating != null && <MRating value={rating} size="16px" />}
      <blockquote>{quote}</blockquote>
      <figcaption>{avatar}<span><strong>{name}</strong>{role != null && <span className="m-muted">{role}</span>}</span></figcaption>
    </figure>
  );
}

// ---------- CSS-only charts ----------
export interface MBarsProps extends Div {
  /** Heights in percent. */
  values: number[];
  label?: string;
}
/** div.m-bars > div.m-bar: a no-JS column chart. */
export function MBars({ values, label, className, ...rest }: MBarsProps) {
  return (
    <div className={cx('m-bars', className)} role={label ? 'img' : undefined} aria-label={label} {...rest}>
      {values.map((v, i) => <div key={i} className="m-bar" style={{ height: `${v}%` }} />)}
    </div>
  );
}
export interface MHBarsProps extends Div {
  items: Array<{ label: ReactNode; value: ReactNode; pct: number; muted?: boolean }>;
}
/** div.m-hbars: ranked horizontal bars without JS. */
export function MHBars({ items, className, ...rest }: MHBarsProps) {
  return (
    <div className={cx('m-hbars', className)} {...rest}>
      {items.map((it, i) => (
        <div key={i} className={cx('m-hbar', it.muted && 'is-muted')}>
          <span className="m-hbar-label">{it.label}</span>
          <span className="m-hbar-track"><span className="m-hbar-fill" style={{ width: `${it.pct}%` }} /></span>
          <span className="m-hbar-value">{it.value}</span>
        </div>
      ))}
    </div>
  );
}
export interface MSegmentsProps extends Div {
  items: Array<{ label: ReactNode; pct: number; slot?: number | 'success' | 'warning' | 'danger'; title?: string }>;
  thin?: boolean;
}
/** div.m-segments: one whole in parts, without JS. */
export function MSegments({ items, thin, className, ...rest }: MSegmentsProps) {
  return (
    <div className={cx('m-segments', thin && 'm-segments-thin', className)} {...rest}>
      {items.map((it, i) => (
        <span key={i} className={cx('m-segment', `m-s-${it.slot ?? i + 1}`)} style={{ width: `${it.pct}%` }} title={it.title} tabIndex={0}>{it.label}</span>
      ))}
    </div>
  );
}
