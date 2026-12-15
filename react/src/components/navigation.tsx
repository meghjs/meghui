import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useControllable } from './layout.js';

// ---------- tabs ----------
export interface TabItem {
  value: string;
  label: ReactNode;
  icon?: IconName;
  disabled?: boolean;
  /** A count after the label (.m-badge-count). */
  badge?: ReactNode;
  /** Link tabs: when items have an href, the tabs render as <a> links (page navigation, no tab panels). */
  href?: string;
}
export interface MTabsProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Prefix for tab/panel ids so MTabPanel can find its tab. */
  idPrefix?: string;
  /** Pass MTabPanel elements; only the active one shows. */
  children?: ReactNode;
}
/** Tabs with roving keyboard focus. Panels: <MTabPanel value="…">. */
export function MTabs({ items, value, defaultValue, onChange, idPrefix, className, children, ...rest }: MTabsProps) {
  const auto = useId().replace(/:/g, '');
  const prefix = idPrefix ?? `m-tabs${auto}`;
  const [current, setCurrent] = useControllable(value, defaultValue ?? items[0]?.value ?? '', onChange);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: KeyboardEvent) => {
    const enabled = items.filter((i) => !i.disabled);
    const i = enabled.findIndex((t) => t.value === current);
    const to = e.key === 'ArrowRight' ? enabled[(i + 1) % enabled.length] : e.key === 'ArrowLeft' ? enabled[(i - 1 + enabled.length) % enabled.length] : e.key === 'Home' ? enabled[0] : e.key === 'End' ? enabled[enabled.length - 1] : null;
    if (!to) return;
    e.preventDefault();
    setCurrent(to.value);
    refs.current[to.value]?.focus();
  };
  const badge = (t: TabItem) => (t.badge != null ? <> <span className="m-badge m-badge-count">{t.badge}</span></> : null);
  if (items.some((t) => t.href != null)) {
    // link tabs: plain links, the current page marked with aria-current
    return (
      <nav className={cx('m-tabs', className)} {...rest}>
        {items.map((t) => {
          const on = t.value === current;
          return (
            <a key={t.value} href={t.href} className={on ? 'is-active' : undefined} aria-current={on ? 'page' : undefined} onClick={() => setCurrent(t.value)}>
              {iconEl(t.icon)}{t.icon ? ' ' : null}{t.label}{badge(t)}
            </a>
          );
        })}
      </nav>
    );
  }
  return (
    <>
      <nav className={cx('m-tabs', className)} role="tablist" onKeyDown={onKey} {...rest}>
        {items.map((t) => {
          const on = t.value === current;
          return (
            <button
              key={t.value}
              ref={(el) => { refs.current[t.value] = el; }}
              type="button"
              role="tab"
              id={`${prefix}-tab-${t.value}`}
              aria-selected={on}
              aria-controls={`${prefix}-panel-${t.value}`}
              tabIndex={on ? 0 : -1}
              disabled={t.disabled}
              className={on ? 'is-active' : undefined}
              onClick={() => setCurrent(t.value)}
            >
              {iconEl(t.icon)}{t.icon ? ' ' : null}{t.label}{badge(t)}
            </button>
          );
        })}
      </nav>
      {Children.map(children, (child) =>
        isValidElement<MTabPanelProps>(child) && child.type === MTabPanel
          ? cloneElement(child as ReactElement<MTabPanelProps>, { hidden: child.props.value !== current, idPrefix: prefix })
          : child,
      )}
    </>
  );
}
export interface MTabPanelProps extends HTMLAttributes<HTMLDivElement> { value: string; idPrefix?: string }
export function MTabPanel({ value, idPrefix, className, ...rest }: MTabPanelProps) {
  return (
    <div
      className={cx('m-tab-panel', className)}
      role="tabpanel"
      id={idPrefix ? `${idPrefix}-panel-${value}` : undefined}
      aria-labelledby={idPrefix ? `${idPrefix}-tab-${value}` : undefined}
      tabIndex={0}
      {...rest}
    />
  );
}

// ---------- segmented ----------
export interface MSegmentedProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  options: Array<string | { value: string; label: ReactNode }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
export function MSegmented({ options, value, defaultValue, onChange, className, ...rest }: MSegmentedProps) {
  const norm = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const [current, setCurrent] = useControllable(value, defaultValue ?? norm[0]?.value ?? '', onChange);
  return (
    <nav className={cx('m-segmented', className)} {...rest}>
      {norm.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === current} className={o.value === current ? 'is-active' : undefined} onClick={() => setCurrent(o.value)}>
          {o.label}
        </button>
      ))}
    </nav>
  );
}

// ---------- breadcrumb ----------
export interface MBreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: Array<{ label: ReactNode; href?: string }>;
}
export function MBreadcrumb({ items, className, ...rest }: MBreadcrumbProps) {
  return (
    <nav className={cx('m-breadcrumb', className)} aria-label="Breadcrumb" {...rest}>
      {items.map((it, i) => {
        const last = i === items.length - 1;
        return (
          <span key={i} style={{ display: 'contents' }}>
            {last || !it.href ? <span className="m-current" aria-current={last ? 'page' : undefined}>{it.label}</span> : <a href={it.href}>{it.label}</a>}
            {!last && <span className="m-sep" aria-hidden="true">/</span>}
          </span>
        );
      })}
    </nav>
  );
}

// ---------- pagination ----------
export interface MPaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  /** Pages shown each side of the current one (default 1). */
  siblings?: number;
}
export function MPagination({ page, pages, onChange, siblings = 1, className, ...rest }: MPaginationProps) {
  const list: Array<number | '…'> = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= siblings) list.push(p);
    else if (list[list.length - 1] !== '…') list.push('…');
  }
  const go = (p: number) => (e: React.MouseEvent) => { e.preventDefault(); if (p >= 1 && p <= pages && p !== page) onChange(p); };
  return (
    <nav className={cx('m-pagination', className)} aria-label="Pagination" {...rest}>
      <a href="#" className={page <= 1 ? 'is-disabled' : undefined} aria-disabled={page <= 1 || undefined} aria-label="Previous page" onClick={go(page - 1)}>‹</a>
      {list.map((p, i) =>
        p === '…' ? <span key={`e${i}`} className="m-ellipsis">…</span> : (
          <a key={p} href="#" className={p === page ? 'is-current' : undefined} aria-current={p === page ? 'page' : undefined} onClick={go(p)}>{p}</a>
        ),
      )}
      <a href="#" className={page >= pages ? 'is-disabled' : undefined} aria-disabled={page >= pages || undefined} aria-label="Next page" onClick={go(page + 1)}>›</a>
    </nav>
  );
}

// ---------- dropdown ----------
export interface MDropdownProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Trigger content; rendered in an m-btn unless `trigger` is given. */
  label?: ReactNode;
  /** A custom trigger element (gets the toggle props). */
  trigger?: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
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
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Close when an item is clicked (default true). */
  closeOnSelect?: boolean;
  /** CSS-only dropdown: opens on hover or focus, no click state (the kit's "no JS" variant). */
  hover?: boolean;
  menuClassName?: string;
  menuStyle?: React.CSSProperties;
}
/** Click dropdown: outside click and Esc close it, arrow keys move between items. */
/** The default trigger button: icon, label and chevron. */
function DefaultTrigger({ label, icon, triggerVariant = 'default', caret = true, triggerLabel, up, ...extra }: Pick<MDropdownProps, 'label' | 'icon' | 'triggerVariant' | 'caret' | 'triggerLabel' | 'up'> & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cx('m-btn', triggerVariant === 'icon' ? 'm-btn-icon' : triggerVariant !== 'default' && `m-btn-${triggerVariant}`);
  const hasLabel = label != null && label !== false && label !== '';
  return (
    <button type="button" className={cls} aria-label={triggerLabel} {...extra}>
      {icon && <><MIcon name={icon} />{hasLabel || caret ? ' ' : null}</>}
      {label}
      {caret && <>{hasLabel ? ' ' : null}<MIcon name={up ? 'chevron-up' : 'chevron-down'} /></>}
    </button>
  );
}

export function MDropdown(props: MDropdownProps) {
  if (props.hover) {
    const { label, icon, triggerVariant, caret, triggerLabel, trigger, align, up, className, children, menuClassName, menuStyle, hover: _h, open: _o, defaultOpen: _d, onOpenChange: _c, closeOnSelect: _s, ...rest } = props;
    return (
      <div className={cx('m-dropdown', className)} {...rest}>
        {trigger ?? <DefaultTrigger label={label} icon={icon} triggerVariant={triggerVariant} caret={caret} triggerLabel={triggerLabel} up={up} />}
        <div className={cx('m-dropdown-menu', align === 'right' && 'is-right', up && 'is-up', menuClassName)} style={menuStyle}>{children}</div>
      </div>
    );
  }
  return <ClickDropdown {...props} />;
}
function ClickDropdown({ label, icon, triggerVariant, caret, triggerLabel, trigger, align, up, open, defaultOpen = false, onOpenChange, closeOnSelect = true, hover: _h, menuClassName, menuStyle, className, children, ...rest }: MDropdownProps) {
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const root = useRef<HTMLDivElement>(null);
  const menuId = `m-dd${useId().replace(/:/g, '')}`;
  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); root.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus(); }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('.m-dropdown-menu a, .m-dropdown-menu button') ?? [])];
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!isOpen) setOpen(true);
    requestAnimationFrame(() => {
      const list = items();
      const i = list.indexOf(document.activeElement as HTMLElement);
      list[e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length]?.focus();
    });
  };
  const toggleProps = {
    'aria-haspopup': 'menu' as const,
    'aria-expanded': isOpen,
    'aria-controls': menuId,
    onClick: () => setOpen(!isOpen),
  };
  return (
    <div ref={root} className={cx('m-dropdown', isOpen && 'is-open', className)} data-dropdown="" onKeyDown={onKey} {...rest}>
      {trigger ? cloneElement(trigger, toggleProps) : (
        <DefaultTrigger label={label} icon={icon} triggerVariant={triggerVariant} caret={caret} triggerLabel={triggerLabel} up={up} {...toggleProps} />
      )}
      <div
        id={menuId}
        className={cx('m-dropdown-menu', align === 'right' && 'is-right', up && 'is-up', menuClassName)}
        style={menuStyle}
        role="menu"
        onClick={(e) => { if (closeOnSelect && (e.target as HTMLElement).closest('a, button')) setOpen(false); }}
      >
        {children}
      </div>
    </div>
  );
}

interface ItemOwn { icon?: IconName; danger?: boolean; shortcut?: string }
export type MDropdownItemProps =
  | (ItemOwn & { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | (ItemOwn & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>);
export function MDropdownItem(props: MDropdownItemProps) {
  const { icon, danger, shortcut, className, children, ...rest } = props as ItemOwn & { className?: string; children?: ReactNode; href?: string };
  const inner = <>{iconEl(icon)}{icon ? ' ' : null}{children}{shortcut && <kbd>{shortcut}</kbd>}</>;
  const cls = cx(danger && 'is-danger', className) || undefined;
  if (rest.href != null) return <a role="menuitem" className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{inner}</a>;
  const b = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return <button role="menuitem" type={b.type ?? 'button'} className={cls} {...b}>{inner}</button>;
}
export function MDropdownLabel({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx('m-menu-label', className)} {...rest} />;
}
export function MDropdownDivider() {
  return <hr />;
}

// ---------- tooltip ----------
export interface MTooltipProps {
  text: string;
  placement?: 'top' | 'bottom';
  /** One element: it gets m-tooltip + data-tip. */
  children: ReactElement<{ className?: string; 'data-tip'?: string }>;
}
export function MTooltip({ text, placement, children }: MTooltipProps) {
  return cloneElement(children, {
    className: cx(children.props.className, 'm-tooltip', placement === 'bottom' && 'm-tooltip-bottom'),
    'data-tip': text,
  });
}
