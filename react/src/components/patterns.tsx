import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type FormHTMLAttributes,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx, fold } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useControllable } from './layout.js';

type Div = HTMLAttributes<HTMLDivElement>;

// ---------- command palette ----------
export interface CommandItem {
  id?: string;
  label: string;
  icon?: IconName;
  /** Extra words that match (data-keywords). */
  keywords?: string;
  /** Right side, e.g. a shortcut "G D". */
  meta?: ReactNode;
  group?: string;
  /** Run on Enter or click; the palette closes after. */
  onRun?: () => void;
  /** Or follow a link. */
  href?: string;
}
export interface MCommandPaletteProps {
  items: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Ctrl/⌘ + this key toggles the palette (data-hotkey), e.g. "k". */
  hotkey?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText?: ReactNode;
  /** Footer (default: ↑↓ move · Enter run · Esc close); false hides it. */
  footer?: ReactNode | false;
  id?: string;
  className?: string;
  'aria-label'?: string;
}
/**
 * dialog.m-command: filter by text + keywords (accent-folded), groups hide when
 * empty, arrows wrap, Enter runs, click runs, Ctrl/⌘+hotkey toggles, Esc closes.
 */
export function MCommandPalette({
  items, open, defaultOpen = false, onOpenChange, hotkey, placeholder = 'Search…', emptyText = 'Nothing matches.',
  footer, id, className, 'aria-label': ariaLabel = 'Command palette',
}: MCommandPaletteProps) {
  const uid = id ?? `cmd${useId().replace(/:/g, '')}`;
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listEl = useRef<HTMLUListElement>(null);
  const openRef = useRef(isOpen);
  openRef.current = isOpen;
  const q = fold(query.trim());
  const visible = items.map((it, i) => ({ it, i, show: !q || fold(`${it.label} ${it.keywords ?? ''}`).includes(q) }));
  const shown = visible.filter((v) => v.show);
  const cur = shown[Math.min(active, shown.length - 1)];
  const itemId = (i: number) => `${uid}-i${i}`;

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (isOpen && !d.open) { d.showModal(); setQuery(''); setActive(0); input.current?.focus(); }
    else if (!isOpen && d.open) d.close();
  }, [isOpen]);
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.length === 1 && e.key.toLowerCase() === hotkey.toLowerCase()) {
        e.preventDefault();
        setOpen(!openRef.current);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotkey]);
  useEffect(() => {
    if (!cur) return;
    document.getElementById(itemId(cur.i))?.scrollIntoView({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.i]);
  const run = (it: CommandItem) => {
    setOpen(false);
    if (it.onRun) it.onRun();
    else if (it.href) location.href = it.href;
  };

  const rows: ReactNode[] = [];
  let lastGroup: string | undefined;
  visible.forEach(({ it, i, show }) => {
    if (it.group && it.group !== lastGroup) {
      const g = it.group;
      rows.push(<li key={`g-${g}-${i}`} className="m-command-group" role="presentation" hidden={!visible.some((v) => v.it.group === g && v.show)}>{g}</li>);
    }
    lastGroup = it.group;
    rows.push(
      <li
        key={it.id ?? i}
        id={itemId(i)}
        className={cx('m-command-item', cur?.i === i && 'is-active')}
        role="option"
        aria-selected={cur?.i === i}
        data-keywords={it.keywords}
        hidden={!show}
        onClick={() => run(it)}
        onMouseMove={() => { const k = shown.findIndex((s) => s.i === i); if (k !== active) setActive(k); }}
      >
        {iconEl(it.icon)} {it.label}{it.meta != null && <> <span className="m-list-meta">{it.meta}</span></>}
      </li>,
    );
  });
  return (
    <dialog
      ref={dlg}
      className={cx('m-command', className)}
      id={uid}
      data-command=""
      data-hotkey={hotkey}
      aria-label={ariaLabel}
      onClose={() => { if (openRef.current) setOpen(false); }}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!shown.length) return;
          const d = e.key === 'ArrowDown' ? 1 : -1;
          setActive(((cur ? shown.indexOf(cur) : -1) + d + shown.length) % shown.length);
        } else if (e.key === 'Enter' && cur) { e.preventDefault(); run(cur.it); }
      }}
    >
      <div className="m-command-input">
        <MIcon name="search" />
        <input
          ref={input}
          type="text"
          placeholder={placeholder}
          aria-label="Search commands"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${uid}-list`}
          aria-activedescendant={cur ? itemId(cur.i) : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        />
        <kbd>Esc</kbd>
      </div>
      <ul ref={listEl} className="m-command-list" id={`${uid}-list`} role="listbox">{rows}</ul>
      <div className="m-command-empty" hidden={shown.length > 0}>{emptyText}</div>
      {footer !== false && (
        <div className="m-command-foot">
          {footer ?? <><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></>}
        </div>
      )}
    </dialog>
  );
}

// ---------- dirty form + save bar ----------
export interface MSaveBarProps extends Div {
  /** Shown when true (the form has unsaved edits). */
  show: boolean;
  onDiscard?: () => void;
  discardLabel?: ReactNode;
  saveLabel?: ReactNode;
  saving?: boolean;
  /** Text after the dot (default "Unsaved changes"). */
  message?: ReactNode;
}
/** div.m-save-bar: sticks to the bottom of the screen while a form has unsaved edits. */
export function MSaveBar({ show, onDiscard, discardLabel = 'Discard', saveLabel = 'Save changes', saving, message = 'Unsaved changes', className, children, ...rest }: MSaveBarProps) {
  return (
    <div className={cx('m-save-bar', className)} hidden={!show} role="status" {...rest}>
      <span className="m-dot" /> {message}
      <span className="m-spacer" />
      {children ?? (
        <>
          <button type="reset" className="m-btn m-btn-ghost m-btn-sm" onClick={onDiscard}>{discardLabel}</button>
          <button type="submit" className={cx('m-btn m-btn-primary m-btn-sm', saving && 'is-loading')} disabled={saving}>{saveLabel}</button>
        </>
      )}
    </div>
  );
}
export interface MDirtyFormProps extends FormHTMLAttributes<HTMLFormElement> {
  /** Render the save bar at the end of the form (default true). */
  saveBar?: boolean;
  saveBarProps?: Omit<MSaveBarProps, 'show'>;
  onDirtyChange?: (dirty: boolean) => void;
}
/**
 * form[data-dirty]: any edit shows MSaveBar; reset (Discard) or submit hides it.
 * Typing in a search-select's search box, the bulk bar or the save bar doesn't count.
 */
export function MDirtyForm({ saveBar = true, saveBarProps, onDirtyChange, onInput, onChange, onReset, onSubmit, children, ...rest }: MDirtyFormProps) {
  const [dirty, setDirtyRaw] = useState(false);
  const setDirty = (v: boolean) => { setDirtyRaw((d) => { if (d !== v) onDirtyChange?.(v); return v; }); };
  const mark = (e: FormEvent<HTMLFormElement>) => {
    if (!(e.target as Element).closest?.('.m-bulk-bar, .m-save-bar, .m-ms-search')) setDirty(true);
  };
  return (
    <form
      data-dirty=""
      onInput={(e) => { mark(e); onInput?.(e); }}
      onChange={(e) => { mark(e); onChange?.(e); }}
      onReset={(e) => { setDirty(false); onReset?.(e); }}
      onSubmit={(e) => { setDirty(false); onSubmit?.(e); }}
      {...rest}
    >
      {children}
      {saveBar && <MSaveBar show={dirty} {...saveBarProps} />}
    </form>
  );
}

// ---------- page pieces ----------
export interface MStatIconProps extends HTMLAttributes<HTMLSpanElement> {
  icon: IconName;
  tone?: 'green' | 'red' | 'amber';
}
/** span.m-stat-icon: a tinted icon tile. */
export function MStatIcon({ icon, tone, className, ...rest }: MStatIconProps) {
  return <span className={cx('m-stat-icon', tone && `is-${tone}`, className)} {...rest}><MIcon name={icon} /></span>;
}
export interface MRecordHeaderProps extends Omit<Div, 'title'> {
  /** Left: an MStatIcon or avatar. */
  media?: ReactNode;
  title: ReactNode;
  /** Badges after the title. */
  badges?: ReactNode;
  /** Icon + text facts. */
  meta?: Array<[IconName, ReactNode]>;
  actions?: ReactNode;
}
/** div.m-record-head: the head of a detail page. */
export function MRecordHeader({ media, title, badges, meta, actions, className, ...rest }: MRecordHeaderProps) {
  return (
    <div className={cx('m-record-head', className)} {...rest}>
      {media}
      <div>
        <h3 className="m-record-title">{title}{badges != null && <> {badges}</>}</h3>
        {meta && <div className="m-record-meta">{meta.map(([icon, text], i) => <span key={i}><MIcon name={icon} /> {text}</span>)}</div>}
      </div>
      {actions != null && <div className="m-row">{actions}</div>}
    </div>
  );
}
export interface MErrorPageProps extends Omit<Div, 'title'> {
  code: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** The request line under the actions. */
  detail?: ReactNode;
}
/** div.m-error-page: 404 / 500 screen. */
export function MErrorPage({ code, title, description, actions, detail, className, ...rest }: MErrorPageProps) {
  return (
    <div className={cx('m-error-page', className)} {...rest}>
      <div className="m-error-code">{code}</div>
      <h1>{title}</h1>
      {description != null && <p>{description}</p>}
      {actions != null && <div className="m-row" style={{ justifyContent: 'center' }}>{actions}</div>}
      {detail != null && <code>{detail}</code>}
    </div>
  );
}

// ---------- steps, timeline, checklist ----------
export interface MStepsProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  steps: ReactNode[];
  /** Index of the current step; the ones before are done. */
  current: number;
}
/** ol.m-steps: done → active → todo. */
export function MSteps({ steps, current, className, ...rest }: MStepsProps) {
  return (
    <ol className={cx('m-steps', className)} {...rest}>
      {steps.map((s, i) => <li key={i} className={i < current ? 'is-done' : i === current ? 'is-active' : undefined} aria-current={i === current ? 'step' : undefined}>{s}</li>)}
    </ol>
  );
}
export interface TimelineEntry { time?: ReactNode; content: ReactNode; className?: string }
export interface MTimelineProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: TimelineEntry[];
  /** List element (default ol; ul for an unordered feed). */
  as?: 'ol' | 'ul';
}
export function MTimeline({ items, as: Tag = 'ol', className, ...rest }: MTimelineProps) {
  return (
    <Tag className={cx('m-timeline', className)} {...rest}>
      {items.map((it, i) => <li key={i} className={it.className}>{it.time != null && <><span className="m-timeline-time">{it.time}</span> </>}{it.content}</li>)}
    </Tag>
  );
}
export interface ChecklistStep { title: ReactNode; description?: ReactNode; done?: boolean; active?: boolean; action?: ReactNode }
export interface MChecklistProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> { items: ChecklistStep[] }
/** ol.m-checklist: onboarding steps. */
export function MChecklist({ items, className, ...rest }: MChecklistProps) {
  return (
    <ol className={cx('m-checklist', className)} {...rest}>
      {items.map((it, i) => (
        <li key={i} className={cx(it.done && 'is-done', it.active && 'is-active') || undefined}>
          <div><strong>{it.title}</strong>{it.description != null && <p>{it.description}</p>}</div>
          {it.action}
        </li>
      ))}
    </ol>
  );
}

// ---------- list ----------
export const MList = forwardRef<HTMLUListElement, HTMLAttributes<HTMLUListElement>>(function MList({ className, ...rest }, ref) {
  return <ul ref={ref} className={cx('m-list', className)} {...rest} />;
});
export interface MListItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** Makes the row a link (a.m-list-link). */
  href?: string;
  unread?: boolean;
  /** Right-side text (.m-list-meta). */
  meta?: ReactNode;
}
export function MListItem({ href, unread, meta, className, children, ...rest }: MListItemProps) {
  const inner = <>{children}{meta != null && <span className="m-list-meta">{meta}</span>}</>;
  return (
    <li className={cx(unread && 'is-unread', className) || undefined} {...rest}>
      {href != null ? <a href={href} className="m-list-link">{inner}</a> : inner}
    </li>
  );
}

// ---------- pricing ----------
export function MPricing({ className, ...rest }: Div) {
  return <div className={cx('m-pricing', className)} {...rest} />;
}
export interface MPlanProps extends Omit<Div, 'title'> {
  name: ReactNode;
  price: ReactNode;
  unit?: ReactNode;
  description?: ReactNode;
  /** Feature strings; prefix with "-" for a missing one, or pass [text, false]. */
  features: Array<string | [ReactNode, boolean]>;
  featured?: boolean;
  ribbon?: ReactNode;
  action?: ReactNode;
}
/** div.m-card.m-plan: one pricing column. */
export function MPlan({ name, price, unit, description, features, featured, ribbon, action, className, ...rest }: MPlanProps) {
  return (
    <div className={cx('m-card m-plan', featured && 'is-featured', className)} {...rest}>
      {ribbon != null && <span className="m-badge m-badge-solid m-plan-ribbon">{ribbon}</span>}
      <h3>{name}</h3>
      <div className="m-plan-price">{price}{unit != null && <> <small>{unit}</small></>}</div>
      {description != null && <p className="m-muted m-text-sm m-m-0">{description}</p>}
      <ul className="m-plan-features">
        {features.map((f, i) => {
          const [text, on] = typeof f === 'string' ? (f.startsWith('-') ? [f.slice(1), false] : [f, true]) : f;
          return <li key={i} className={on ? undefined : 'is-off'}>{text}</li>;
        })}
      </ul>
      {action}
    </div>
  );
}

// ---------- uptime ----------
export type UptimeDay = 'ok' | 'degraded' | 'down' | { state: 'ok' | 'degraded' | 'down'; title?: string };
export interface MUptimeProps extends Div {
  days: UptimeDay[];
  label: string;
  /** Labels under the bars (default "N days ago" / "today"); false hides them. */
  scale?: [ReactNode, ReactNode] | false;
}
/** div.m-uptime + .m-uptime-scale: one bar per day, oldest first. */
export function MUptime({ days, label, scale, className, ...rest }: MUptimeProps) {
  const n = days.length;
  const sc = scale === false ? null : scale ?? [`${n} days ago`, 'today'];
  return (
    <>
      <div className={cx('m-uptime', className)} role="img" aria-label={label} {...rest}>
        {days.map((d, i) => {
          const st = typeof d === 'string' ? d : d.state;
          const ago = n - i;
          const title = (typeof d === 'object' && d.title) || `${ago} days ago: ${st === 'ok' ? 'no incidents' : st === 'down' ? 'outage' : 'degraded'}`;
          return <i key={i} className={st === 'ok' ? undefined : `is-${st}`} title={title} />;
        })}
      </div>
      {sc && <div className="m-uptime-scale"><span>{sc[0]}</span><span>{sc[1]}</span></div>}
    </>
  );
}

// ---------- misc display ----------
export function MDivider({ className, ...rest }: Div) {
  return <div className={cx('m-divider', className)} role={rest.children ? undefined : 'separator'} {...rest} />;
}
export interface MBannerProps extends Div {
  icon?: IconName;
  /** is-warning / is-danger; neutral by default. */
  tone?: 'warning' | 'danger';
  /** Rounded corners, for a banner inside a page rather than across it. */
  rounded?: boolean;
  /** Shows a × that hides the banner and calls onDismiss. */
  dismissible?: boolean;
  onDismiss?: () => void;
}
/** div.m-banner: a full-width notice bar (impersonation, maintenance). */
export function MBanner({ icon, tone, rounded, dismissible, onDismiss, className, style, children, ...rest }: MBannerProps) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <div
      className={cx('m-banner', tone && `is-${tone}`, className)}
      role="status"
      style={rounded ? { borderRadius: 'var(--radius-btn)', ...style } : style}
      {...rest}
    >
      {icon && <><MIcon name={icon} /> </>}{children}
      {dismissible && (
        <button type="button" className="m-toast-close" aria-label="Dismiss" onClick={() => { setClosed(true); onDismiss?.(); }}><MIcon name="x" /></button>
      )}
    </div>
  );
}
export interface MLoadingOverlayProps extends Omit<Div, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  /** The spinner node (default an MSpinner-like comet). */
  spinner?: ReactNode;
}
/** div.m-loading-overlay: covers a card while it reloads. */
export function MLoadingOverlay({ title, description, spinner, className, ...rest }: MLoadingOverlayProps) {
  return (
    <div className={cx('m-loading-overlay', className)} role="status" {...rest}>
      {spinner ?? <span className="m-spinner-comet m-spinner-lg" />}
      {title != null && <span>{title}</span>}
      {description != null && <span className="m-muted">{description}</span>}
    </div>
  );
}
export interface MScrollAreaProps extends Div {
  thin?: boolean;
  fade?: boolean;
  /** Horizontal scrolling (.m-scroll-x). */
  x?: boolean;
  snap?: boolean;
}
export function MScrollArea({ thin, fade, x, snap, className, ...rest }: MScrollAreaProps) {
  return <div className={cx(x ? 'm-scroll-x' : 'm-scroll-area', thin && 'm-scroll-thin', fade && 'm-scroll-fade', snap && 'm-scroll-snap', className)} {...rest} />;
}
/** div.m-table-foot: count, notes and pagination under a list page table. */
export function MTableFoot({ className, ...rest }: Div) {
  return <div className={cx('m-table-foot', className)} {...rest} />;
}
export interface MChartLegendProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children'> {
  items: Array<{ label: ReactNode; slot?: number | 'other' }>;
}
/** ul.m-chart-legend: series keys in the chart palette order. */
export function MChartLegend({ items, className, ...rest }: MChartLegendProps) {
  return (
    <ul className={cx('m-chart-legend', className)} {...rest}>
      {items.map((it, i) => <li key={i} className={`m-s-${it.slot ?? i + 1}`}><span className="m-chart-key" />{it.label}</li>)}
    </ul>
  );
}
