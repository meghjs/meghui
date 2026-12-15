import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type DetailsHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';

type Div = HTMLAttributes<HTMLDivElement>;

// ---------- buttons ----------
export type ButtonVariant = 'primary' | 'solid' | 'accent' | 'dark' | 'success' | 'danger' | 'light' | 'outline' | 'ghost' | 'danger-light';
interface ButtonOwn {
  variant?: ButtonVariant;
  size?: 'sm' | 'lg';
  block?: boolean;
  /** Square icon-only button: give it an aria-label. */
  iconOnly?: boolean;
  /** Icon before the text. */
  icon?: IconName;
  /** Icon after the text ("View all →"). */
  iconAfter?: IconName;
  loading?: boolean;
  /** Pressed look inside an MButtonGroup (.is-active). */
  active?: boolean;
}
export type MButtonProps =
  | (ButtonOwn & { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | (ButtonOwn & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>);

const btnClass = (o: ButtonOwn, className?: string) =>
  cx('m-btn', o.variant && `m-btn-${o.variant}`, o.size && `m-btn-${o.size}`, o.block && 'm-btn-block', o.iconOnly && 'm-btn-icon', o.loading && 'is-loading', o.active && 'is-active', className);

/** <button class="m-btn …">, or <a> when href is given. */
export const MButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, MButtonProps>(function MButton(props, ref) {
  const { variant, size, block, iconOnly, icon, iconAfter, loading, active, className, children, ...rest } = props as ButtonOwn & { className?: string; children?: ReactNode; href?: string };
  const cls = btnClass({ variant, size, block, iconOnly, loading, active }, className);
  const content = <>{iconEl(icon)}{icon && children != null && !iconOnly ? ' ' : null}{children}{iconAfter && children != null ? ' ' : null}{iconEl(iconAfter)}</>;
  if (rest.href != null) {
    return <a ref={ref as React.Ref<HTMLAnchorElement>} className={cls} aria-busy={loading || undefined} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{content}</a>;
  }
  const b = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={b.type ?? 'button'}
      className={cls}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      {...b}
      // a loading button keeps its colour (.is-loading) but ignores clicks
      onClick={loading ? (e) => e.preventDefault() : b.onClick}
    >
      {content}
    </button>
  );
});

export function MButtonGroup({ className, ...rest }: Div) {
  return <div className={cx('m-btn-group', className)} role="group" {...rest} />;
}

export type SpinnerVariant = 'ring' | 'arc' | 'dual' | 'comet' | 'pulse' | 'orbit' | 'radar' | 'flip' | 'hud' | 'dots' | 'bars' | 'wave' | 'spokes' | 'grid';
const SPINNER_DOTS: Partial<Record<SpinnerVariant, number>> = { dots: 3, bars: 5, wave: 5, spokes: 8, grid: 9 };
export interface MSpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: SpinnerVariant;
  size?: 'sm' | 'lg' | 'xl';
  color?: 'green' | 'amber' | 'red' | 'white' | 'current';
  /** Screen-reader text (default "Loading"). */
  label?: string;
  /** Only the spinner element, no role="status" wrapper (inside a button or a status row that already speaks). */
  bare?: boolean;
}
export function MSpinner({ variant = 'ring', size, color, label = 'Loading', bare, className, style, ...rest }: MSpinnerProps) {
  const n = SPINNER_DOTS[variant] ?? 0;
  const cls = cx(variant === 'ring' ? 'm-spinner' : `m-spinner-${variant}`, size && `m-spinner-${size}`, color && `is-${color}`, bare && className);
  const el = variant === 'arc'
    ? <svg className={cls} viewBox="0 0 50 50" style={bare ? style : undefined}><circle cx="25" cy="25" r="20" /></svg>
    : <span className={cls} style={bare ? style : undefined}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>;
  if (bare) return el;
  return (
    <span role="status" {...rest} className={className} style={style}>
      {el}
      <span className="m-sr-only">{label}</span>
    </span>
  );
}

// ---------- cards ----------
export interface MCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  hoverable?: boolean;
  selected?: boolean;
  tile?: boolean;
  dark?: boolean;
  /** Blue gradient card (.m-card-brand). */
  brand?: boolean;
  /** Put the padding on the card itself (no MCardBody needed). */
  body?: boolean;
  /** Layout variants: stack (media on top), row (result list), profile. */
  layout?: 'stack' | 'row' | 'profile';
  /** The whole card is a link (<a class="m-card">). */
  href?: string;
  /** Element to render (default div; article, figure, section, form, aside). */
  as?: 'div' | 'article' | 'figure' | 'section' | 'form' | 'aside' | 'li';
  disabled?: boolean;
}
export const MCard = forwardRef<HTMLElement, MCardProps>(function MCard(
  { hoverable, selected, tile, dark, brand, body, layout, href, as = 'div', disabled, className, ...rest },
  ref,
) {
  const cls = cx('m-card', layout && `m-card-${layout}`, brand && 'm-card-brand', body && 'm-card-body', tile && 'm-card-tile', dark && 'm-card-dark', hoverable && 'is-hoverable', selected && 'is-selected', className);
  if (href != null) return <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} />;
  const Tag = as as 'div';
  return <Tag ref={ref as React.Ref<HTMLDivElement>} className={cls} aria-disabled={disabled || undefined} {...(rest as HTMLAttributes<HTMLDivElement>)} />;
});
export interface MCardHeaderProps extends Omit<Div, 'title'> {
  title?: ReactNode;
  /** An icon before the title. */
  icon?: IconName;
  iconClassName?: string;
  /** Right side: buttons in .m-card-actions. */
  actions?: ReactNode;
}
export function MCardHeader({ title, icon, iconClassName = 'm-text-accent', actions, className, children, ...rest }: MCardHeaderProps) {
  return (
    <div className={cx('m-card-header', className)} {...rest}>
      {icon && <MIcon name={icon} className={iconClassName} />}
      {title != null && <h3>{title}</h3>}
      {children}
      {actions != null && <div className="m-card-actions">{actions}</div>}
    </div>
  );
}
export function MCardBody({ className, ...rest }: Div) {
  return <div className={cx('m-card-body', className)} {...rest} />;
}
export function MCardFooter({ className, ...rest }: Div) {
  return <div className={cx('m-card-footer', className)} {...rest} />;
}

export interface MStatProps extends Div {
  label: ReactNode;
  value: ReactNode;
  icon?: IconName;
  iconTone?: 'green' | 'red' | 'amber';
  /** e.g. "12%"; shown with ▲ / ▼ by trend. */
  delta?: ReactNode;
  trend?: 'up' | 'down';
}
export function MStat({ label, value, icon, iconTone, delta, trend = 'up', className, ...rest }: MStatProps) {
  return (
    <div className={cx('m-card m-stat', className)} {...rest}>
      {icon && <span className={cx('m-stat-icon', iconTone && `is-${iconTone}`)}><MIcon name={icon} /></span>}
      <div>
        <div className="m-stat-value">{value}</div>
        <div className="m-stat-label">
          {label}
          {delta != null && <> <span className={cx('m-trend', trend === 'down' ? 'm-down' : 'm-up')}>{trend === 'down' ? '▼' : '▲'} {delta}</span></>}
        </div>
      </div>
    </div>
  );
}

export interface MEmptyProps extends Omit<Div, 'title'> {
  icon?: IconName;
  title?: ReactNode;
}
export function MEmpty({ icon, title, className, children, ...rest }: MEmptyProps) {
  return (
    <div className={cx('m-empty', className)} {...rest}>
      {icon && <span className="m-stat-icon"><MIcon name={icon} /></span>}
      {title != null && <h3>{title}</h3>}
      {typeof children === 'string' ? <p className="m-muted">{children}</p> : children}
    </div>
  );
}

export interface MAccordionProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
  summary: ReactNode;
  icon?: IconName;
  defaultOpen?: boolean;
  /** Called with the new state when the user opens or closes it (use with `open` to control it). */
  onOpenChange?: (open: boolean) => void;
}
export function MAccordion({ summary, icon, defaultOpen, open, onOpenChange, onToggle, className, children, ...rest }: MAccordionProps) {
  return (
    <details
      className={cx('m-accordion', className)}
      open={open ?? defaultOpen}
      onToggle={(e) => { const now = e.currentTarget.open; if (now !== open) onOpenChange?.(now); onToggle?.(e); }}
      {...rest}
    >
      <summary>{icon && <MIcon name={icon} className="m-text-accent" />}{icon ? ' ' : null}{summary}</summary>
      <div>{children}</div>
    </details>
  );
}

// ---------- status ----------
export type BadgeVariant = 'brand' | 'success' | 'warning' | 'danger' | 'accent' | 'solid';
export interface MBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Round number badge (counts). */
  count?: boolean;
  /** Filled: with a variant, e.g. danger + solid (−20% on a photo). */
  solid?: boolean;
  /** A status dot before the text. */
  dot?: boolean;
}
export function MBadge({ variant, count, solid, dot, className, children, ...rest }: MBadgeProps) {
  return <span className={cx('m-badge', count && 'm-badge-count', variant && `m-badge-${variant}`, solid && variant !== 'solid' && 'm-badge-solid', className)} {...rest}>{dot && <><span className="m-dot" /> </>}{children}</span>;
}

export interface MAlertProps extends Omit<Div, 'title'> {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  icon?: IconName | false;
  title?: ReactNode;
  /** Shows a close button that calls onDismiss. */
  onDismiss?: () => void;
}
const ALERT_ICON: Record<string, IconName> = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'x-circle' };
export function MAlert({ variant = 'info', icon, title, onDismiss, className, children, ...rest }: MAlertProps) {
  const ic = icon === false ? null : icon ?? ALERT_ICON[variant];
  return (
    <div className={cx('m-alert', `m-alert-${variant}`, className)} role={variant === 'danger' ? 'alert' : 'status'} {...rest}>
      {ic && <MIcon name={ic} />}
      <div>{title != null && <strong>{title}</strong>}{children}</div>
      {onDismiss && (
        <button className="m-alert-close" type="button" aria-label="Dismiss" onClick={onDismiss}><MIcon name="x" /></button>
      )}
    </div>
  );
}

export interface MProgressProps extends Div {
  /** 0–100 */
  value?: number;
  indeterminate?: boolean;
  tone?: 'green' | 'red';
  label?: string;
}
export function MProgress({ value = 0, indeterminate, tone, label = 'Progress', className, ...rest }: MProgressProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cx('m-progress', indeterminate && 'is-indeterminate', tone && `is-${tone}`, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : v}
      {...rest}
    >
      <span style={indeterminate ? undefined : { width: `${v}%` }} />
    </div>
  );
}

export interface MRingProps extends Div {
  value: number;
  small?: boolean;
  tone?: 'green' | 'red';
}
export function MRing({ value, small, tone, className, style, children, ...rest }: MRingProps) {
  return (
    <div className={cx('m-ring', small && 'm-ring-sm', tone && `is-${tone}`, className)} style={{ ...style, '--value': value } as CSSProperties} {...rest}>
      <span>{children ?? `${value}%`}</span>
    </div>
  );
}

export interface MSkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'text' | 'title' | 'circle';
  width?: string;
}
export function MSkeleton({ variant = 'text', width, className, style, ...rest }: MSkeletonProps) {
  return <span className={cx('m-skeleton', `m-skeleton-${variant}`, className)} style={width ? { ...style, width } : style} aria-hidden="true" {...rest} />;
}

export interface MAvatarProps extends HTMLAttributes<HTMLSpanElement> {
  initials?: string;
  src?: string;
  alt?: string;
  size?: 'sm' | 'lg';
  tone?: 'red' | 'dark' | 'muted';
  status?: 'online' | 'away' | 'busy';
}
export function MAvatar({ initials, src, alt = '', size, tone, status, className, children, ...rest }: MAvatarProps) {
  return (
    <span className={cx('m-avatar', size && `m-avatar-${size}`, tone && `m-avatar-${tone}`, className)} {...rest}>
      {src ? <img src={src} alt={alt} /> : initials}
      {children}
      {status && <span className={cx('m-status', `is-${status}`)} />}
    </span>
  );
}
export function MAvatarStack({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('m-avatar-stack', className)} {...rest} />;
}

export interface MChipProps extends HTMLAttributes<HTMLSpanElement> {
  onRemove?: () => void;
  removeLabel?: string;
}
export function MChip({ onRemove, removeLabel, className, children, ...rest }: MChipProps) {
  return (
    <span className={cx('m-chip', className)} {...rest}>
      {children}
      {onRemove && (
        <button className="m-chip-remove" type="button" aria-label={removeLabel ?? `Remove ${typeof children === 'string' ? children : ''}`.trim()} onClick={onRemove}>
          <MIcon name="x" />
        </button>
      )}
    </span>
  );
}

export function MDot({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('m-dot', className)} {...rest} />;
}
