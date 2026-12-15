import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type InputHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cx, scrollLock } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';

type Div = HTMLAttributes<HTMLDivElement>;

// ---------- shells ----------
export interface MShellProps extends Div {
  /** Header and footer stay put; sidebar, page and panel scroll on their own. */
  fixed?: boolean;
}
export function MShell({ fixed, className, ...rest }: MShellProps) {
  return <div className={cx('m-shell', fixed && 'm-shell-fixed', className)} {...rest} />;
}

export interface MAppHeaderProps extends HTMLAttributes<HTMLElement> {
  /** Pin the header dark or light; by default it follows the theme. */
  tone?: 'dark' | 'light';
}
export function MAppHeader({ tone, className, ...rest }: MAppHeaderProps) {
  return <header className={cx('m-app-header', tone && `m-app-header-${tone}`, className)} {...rest} />;
}

export interface MHeaderBrandProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  logo?: string;
  logoAlt?: string;
  name?: ReactNode;
}
export function MHeaderBrand({ logo, logoAlt = 'Megh', name, className, href = '/', children, ...rest }: MHeaderBrandProps) {
  return (
    <a href={href} className={cx('m-header-box m-brand', className)} {...rest}>
      {logo && <img src={logo} alt={logoAlt} />}
      {logo && name != null && <span className="m-brand-divider" />}
      {name != null && <span className="m-brand-name">{name}</span>}
      {children}
    </a>
  );
}

export function MHeaderNav({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <nav className={cx('m-header-nav', className)} aria-label={rest['aria-label'] ?? 'Main'} {...rest} />;
}

export function MHeaderSpacer() {
  return <div className="m-header-spacer" />;
}

export type MHeaderBoxProps =
  | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>);
/** A header button or link (theme toggle, notifications, account). */
export function MHeaderBox(props: MHeaderBoxProps) {
  if (props.href != null) {
    const { className, ...rest } = props;
    return <a className={cx('m-header-box', className)} {...rest} />;
  }
  const { className, type = 'button', ...rest } = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return <button type={type} className={cx('m-header-box', className)} {...rest} />;
}

export function MApp({ className, ...rest }: Div) {
  return <div className={cx('m-app', className)} {...rest} />;
}

export interface MPageProps extends HTMLAttributes<HTMLElement> {
  /** Centered, max 1200px (or --container): for top-nav apps. */
  contained?: boolean;
  /** Centered, max 760px: forms and settings. */
  narrow?: boolean;
  /** Centered, max 1440px. */
  wide?: boolean;
}
export function MPage({ contained, narrow, wide, className, ...rest }: MPageProps) {
  return (
    <main
      className={cx('m-page', contained && 'm-page-contained', narrow && 'm-page-narrow', wide && 'm-page-wide', className)}
      {...rest}
    />
  );
}

export interface MPageHeaderProps extends Omit<Div, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Above the title, e.g. an MBreadcrumb. */
  before?: ReactNode;
  /** Buttons on the right. */
  actions?: ReactNode;
}
export function MPageHeader({ title, subtitle, before, actions, className, children, ...rest }: MPageHeaderProps) {
  return (
    <div className={cx('m-page-header', className)} {...rest}>
      <div>
        {before}
        <h1 className="m-page-title">{title}</h1>
        {subtitle != null && <p className="m-page-subtitle">{subtitle}</p>}
      </div>
      {actions}
      {children}
    </div>
  );
}

export function MAppFooter({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <footer className={cx('m-app-footer', className)} {...rest} />;
}

// ---------- sidebar ----------
const SIDEBAR_KEY = 'megh-ui-future-sidebar';
export interface MSidebarProps extends HTMLAttributes<HTMLElement> {
  /** Icon rail on desktop (controlled). */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Shows the collapse button in the footer (default true when onCollapsedChange or remember is given). */
  collapsible?: boolean;
  /** Keep the collapsed state in localStorage (like data-remember). true uses the kit's key. */
  remember?: boolean | string;
  /** Slides in on phones instead of wrapping into a row. */
  offcanvas?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  header?: ReactNode;
  /** Footer content before the collapse button. */
  footer?: ReactNode;
  /** Footer content after the collapse button (an account menu). */
  footerEnd?: ReactNode;
  /** Children go straight into the aside (no .m-sidebar-nav column): a short sidebar inside a small frame. */
  plain?: boolean;
}
/**
 * aside.m-sidebar: icon rail (collapse button, remembered), names in a floating
 * tip on the rail, a click on a rail group expands the sidebar and opens it,
 * off-canvas on phones with a backdrop, Esc and link clicks closing it.
 */
export function MSidebar({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible,
  remember,
  offcanvas,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  header,
  footer,
  footerEnd,
  plain,
  className,
  children,
  onClickCapture,
  ...rest
}: MSidebarProps) {
  const key = remember ? (typeof remember === 'string' ? remember : SIDEBAR_KEY) : null;
  const [collapsed, setCollapsedRaw] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [noTransition, setNoTransition] = useState(false);
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  const ref = useRef<HTMLElement>(null);
  const showCollapse = collapsible ?? (!!onCollapsedChange || !!key);
  const setCollapsed = (on: boolean) => {
    setCollapsedRaw(on);
    if (key) { try { on ? localStorage.setItem(key, 'collapsed') : localStorage.removeItem(key); } catch { /* private mode */ } }
  };
  // restore the remembered rail without animating it in
  useEffect(() => {
    if (!key) return;
    let saved: string | null = null;
    try { saved = localStorage.getItem(key); } catch { /* private mode */ }
    if (saved !== 'collapsed' || collapsed) return;
    setNoTransition(true);
    setCollapsedRaw(true);
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setNoTransition(false)));
    return () => cancelAnimationFrame(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    if (!offcanvas || !open) return;
    scrollLock('m-sidebar', true);
    ref.current?.querySelector<HTMLElement>('a, button, input, summary')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { scrollLock('m-sidebar', false); document.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offcanvas, open]);
  // the rail's floating name tip: hide on scroll, Esc, or when the rail opens
  useEffect(() => {
    if (!tip) return;
    const hide = () => setTip(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') hide(); };
    document.addEventListener('scroll', hide, true);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('scroll', hide, true); document.removeEventListener('keydown', onKey); };
  }, [tip]);
  useEffect(() => { if (!collapsed) setTip(null); }, [collapsed]);
  const railItem = (t: EventTarget | null) =>
    collapsed && t instanceof Element ? t.closest<HTMLElement>('.m-sidebar-link, .m-sidebar-account, .m-sidebar-collapse') : null;
  const showTip = (t: EventTarget | null) => {
    const link = railItem(t);
    const name = link?.querySelector('.m-sidebar-text')?.textContent?.trim();
    if (!link || !name) { setTip(null); return; }
    const r = link.getBoundingClientRect();
    setTip({ text: name, left: r.right + 10, top: r.top + r.height / 2 });
  };
  return (
    <>
      {offcanvas && open && <div className="m-sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside
        ref={ref}
        className={cx('m-sidebar', offcanvas && 'm-sidebar-offcanvas', open && 'is-open', collapsed && 'is-collapsed', noTransition && 'm-no-transition', className)}
        aria-label={rest['aria-label'] ?? 'Main'}
        onMouseOver={(e) => showTip(e.target)}
        onMouseLeave={() => setTip(null)}
        onFocus={(e) => showTip(e.target)}
        onBlur={() => setTip(null)}
        onClickCapture={(e) => {
          onClickCapture?.(e);
          const t = e.target as Element;
          // a group header in the rail expands the sidebar and opens the group
          const sum = collapsed ? t.closest('.m-sidebar-group > summary') : null;
          if (sum) {
            e.preventDefault();
            setCollapsed(false);
            (sum.parentElement as HTMLDetailsElement).open = true;
            return;
          }
          if (offcanvas && open && t.closest('a[href]')) setOpen(false);
        }}
        {...rest}
      >
        {header && <div className="m-sidebar-header">{header}</div>}
        {plain ? children : <nav className="m-sidebar-nav">{children}</nav>}
        {(footer || footerEnd || showCollapse) && (
          <div className="m-sidebar-footer">
            {footer}
            {showCollapse && (
              <button
                className="m-sidebar-collapse"
                type="button"
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                onClick={() => setCollapsed(!collapsed)}
              >
                <MIcon name={collapsed ? 'chevrons-right' : 'chevrons-left'} />{' '}
                <span className="m-sidebar-text">Collapse</span>
              </button>
            )}
            {footerEnd}
          </div>
        )}
      </aside>
      {tip && typeof document !== 'undefined' && createPortal(
        <div className="m-tip-float" style={{ left: tip.left, top: tip.top }}>{tip.text}</div>,
        document.body,
      )}
    </>
  );
}

export function MSidebarLabel({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx('m-sidebar-label', className)} {...rest} />;
}

export interface MSidebarLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  icon?: IconName;
  active?: boolean;
  badge?: ReactNode;
}
export function MSidebarLink({ icon, active, badge, className, children, ...rest }: MSidebarLinkProps) {
  return (
    <a className={cx('m-sidebar-link', active && 'is-active', className)} aria-current={active ? 'page' : undefined} {...rest}>
      {iconEl(icon)} <span className="m-sidebar-text">{children}</span>
      {badge != null && <> {badge}</>}
    </a>
  );
}

export interface MSidebarGroupProps extends Omit<HTMLAttributes<HTMLDetailsElement>, 'title'> {
  label: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  defaultOpen?: boolean;
}
/** A collapsible group of sub-links (<details>). Children: <a> elements. */
export function MSidebarGroup({ label, icon, badge, defaultOpen, className, children, ...rest }: MSidebarGroupProps) {
  return (
    <details className={cx('m-sidebar-group', className)} open={defaultOpen} {...rest}>
      <summary className="m-sidebar-link">
        {iconEl(icon)} <span className="m-sidebar-text">{label}</span>
        {badge != null && <> {badge}</>}
      </summary>
      <div className="m-sidebar-sub">{children}</div>
    </details>
  );
}

/** The square initials / logo tile of a workspace switcher. */
export function MSidebarLogo({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('m-sidebar-logo', className)} {...rest} />;
}

export interface MSidebarSearchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Key hint on the right, e.g. "/". */
  kbd?: string;
}
/** label.m-sidebar-search: a filter box with a key hint. */
export const MSidebarSearch = forwardRef<HTMLInputElement, MSidebarSearchProps>(function MSidebarSearch({ kbd, className, placeholder = 'Search', ...rest }, ref) {
  return (
    <label className={cx('m-sidebar-search', className)}>
      <MIcon name="search" />
      <input ref={ref} className="m-input" type="search" placeholder={placeholder} aria-label={rest['aria-label'] ?? placeholder} {...rest} />
      {kbd && <kbd>{kbd}</kbd>}
    </label>
  );
});

export interface MSidebarAccountProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'name'> {
  /** Left: an MAvatar or MSidebarLogo. */
  avatar?: ReactNode;
  name: ReactNode;
  meta?: ReactNode;
  /** Right icon (default chevron-down). */
  icon?: IconName;
}
/** button.m-sidebar-account: workspace switcher or signed-in user; use it as an MDropdown trigger. */
export const MSidebarAccount = forwardRef<HTMLButtonElement, MSidebarAccountProps>(function MSidebarAccount({ avatar, name, meta, icon = 'chevron-down', className, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={cx('m-sidebar-account', className)} {...rest}>
      {avatar}
      <span className="m-sidebar-text"><strong>{name}</strong>{meta != null && <small>{meta}</small>}</span>
      <MIcon name={icon} />
    </button>
  );
});

export interface MHeaderSearchProps extends Omit<HTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  placeholder?: string;
  /** Called with the text on submit. */
  onSearch?: (value: string) => void;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}
/** form.m-header-search: a search field with its button, for MAppHeader. */
export function MHeaderSearch({ placeholder = 'Search', onSearch, inputProps, className, ...rest }: MHeaderSearchProps) {
  return (
    <form
      className={cx('m-header-search', className)}
      onSubmit={(e) => { e.preventDefault(); onSearch?.(String(new FormData(e.currentTarget).get('q') ?? '')); }}
      {...rest}
    >
      <input type="search" name="q" placeholder={placeholder} aria-label={inputProps?.['aria-label'] ?? placeholder} {...inputProps} />
      <button type="submit" aria-label="Search"><MIcon name="search" /></button>
    </form>
  );
}

// ---------- vertical nav & aside layout ----------
export function MNavVertical({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <nav className={cx('m-nav-vertical', className)} {...rest} />;
}
export interface MNavItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  icon?: IconName;
  active?: boolean;
  danger?: boolean;
}
export function MNavItem({ icon, active, danger, className, children, ...rest }: MNavItemProps) {
  return (
    <a className={cx(active && 'is-active', danger && 'is-danger', className) || undefined} aria-current={active ? 'page' : undefined} {...rest}>
      {iconEl(icon)}{icon ? ' ' : null}{children}
    </a>
  );
}
export function MNavLabel({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('m-menu-label', className)} {...rest} />;
}
export interface MLayoutAsideProps extends Div {
  /** Aside on the left (settings nav) instead of the right. */
  left?: boolean;
}
/** div.m-layout-aside: content + a side column that stacks on small screens. */
export function MLayoutAside({ left, className, ...rest }: MLayoutAsideProps) {
  return <div className={cx('m-layout-aside', left && 'is-left', className)} {...rest} />;
}

// ---------- aside panel ----------
export interface MAppAsideProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  /** Shows the panel under 1024px, where it's hidden by default (the data-toggle behaviour). */
  open?: boolean;
  /** Esc closes an open panel. */
  onOpenChange?: (open: boolean) => void;
}
export function MAppAside({ title, open, onOpenChange, className, children, ...rest }: MAppAsideProps) {
  useEffect(() => {
    if (!open || !onOpenChange) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onOpenChange(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);
  return (
    <aside className={cx('m-app-aside', open && 'is-open', className)} {...rest}>
      {title != null && <p className="m-app-aside-title">{title}</p>}
      {children}
    </aside>
  );
}

// ---------- master-detail ----------
const SplitContext = createContext<((detail: boolean) => void) | null>(null);
export interface MSplitProps extends Div {
  /** On phones: show the detail pane instead of the list. An MSplitItem click sets it true, MSplitBack false. */
  detail?: boolean;
  defaultDetail?: boolean;
  onDetailChange?: (detail: boolean) => void;
  /** List width (default 340px). */
  listWidth?: string;
}
export function MSplit({ detail, defaultDetail = false, onDetailChange, listWidth, className, style, ...rest }: MSplitProps) {
  const [shown, setShown] = useControllable(detail, defaultDetail, onDetailChange);
  return (
    <SplitContext.Provider value={setShown}>
      <div
        className={cx('m-split', shown && 'is-detail', className)}
        style={listWidth ? ({ ...style, '--split-w': listWidth } as CSSProperties) : style}
        {...rest}
      />
    </SplitContext.Provider>
  );
}
export interface MSplitListProps extends HTMLAttributes<HTMLElement> {
  header?: ReactNode;
}
export function MSplitList({ header, className, children, ...rest }: MSplitListProps) {
  return (
    <nav className={cx('m-split-list', className)} {...rest}>
      {header && <div className="m-split-head">{header}</div>}
      {children}
    </nav>
  );
}
export interface MSplitItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}
export function MSplitItem({ active, className, type = 'button', onClick, ...rest }: MSplitItemProps) {
  const setDetail = useContext(SplitContext);
  return <button type={type} className={cx('m-split-item', active && 'is-active', className)} aria-current={active || undefined} onClick={(e) => { setDetail?.(true); onClick?.(e); }} {...rest} />;
}
export function MSplitDetail({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <article className={cx('m-split-detail', className)} {...rest} />;
}
/** "Back to the list" button, shown on phones only. */
export function MSplitBack({ className, children = 'Back', type = 'button', onClick, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const setDetail = useContext(SplitContext);
  return (
    <button type={type} className={cx('m-btn m-btn-sm m-btn-ghost m-split-back', className)} onClick={(e) => { setDetail?.(false); onClick?.(e); }} {...rest}>
      <MIcon name="arrow-left" /> {children}
    </button>
  );
}

// ---------- auth ----------
export interface MAuthLayoutProps extends HTMLAttributes<HTMLElement> {
  /** Brand panel next to the form; omit for a centered card. */
  panel?: ReactNode;
}
export function MAuthLayout({ panel, className, children, ...rest }: MAuthLayoutProps) {
  if (!panel) return <main className={cx('m-auth', className)} {...rest}>{children}</main>;
  return (
    <main className={cx('m-auth m-auth-split', className)} {...rest}>
      <div className="m-auth-panel">{panel}</div>
      <div className="m-auth-main">{children}</div>
    </main>
  );
}

// ---------- grid & flex ----------
export interface MContainerProps extends Div {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fluid';
}
export function MContainer({ size, className, ...rest }: MContainerProps) {
  return <div className={cx('m-container', size && `m-container-${size}`, className)} {...rest} />;
}

export interface MGridProps extends Div {
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12 | 'auto';
  /** Auto grid: smallest column width, e.g. "200px". */
  min?: string;
  gap?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}
export function MGrid({ cols, min, gap, className, style, ...rest }: MGridProps) {
  return (
    <div
      className={cx('m-grid', cols != null && `m-grid-${cols}`, gap != null && `m-gap-${gap}`, className)}
      style={min ? ({ ...style, '--grid-min': min } as CSSProperties) : style}
      {...rest}
    />
  );
}

type Span = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 'full';
export interface MColProps extends Div {
  /** Columns on a 12-column grid at every width. */
  span?: Span;
  /** From 640px up. */ sm?: Span;
  /** From 768px up. */ md?: Span;
  /** From 1024px up. */ lg?: Span;
  /** From 1280px up. */ xl?: Span;
}
export function MCol({ span, sm, md, lg, xl, className, ...rest }: MColProps) {
  const at = (bp: string, v?: Span) => (v == null ? null : v === 'full' ? (bp ? null : 'm-span-full') : `m-span${bp}-${v}`);
  return <div className={cx(at('', span), at('-sm', sm), at('-md', md), at('-lg', lg), at('-xl', xl), className)} {...rest} />;
}

export interface MStackProps extends Div {
  gap?: 'sm' | 'lg';
}
export function MStack({ gap, className, ...rest }: MStackProps) {
  return <div className={cx('m-stack', gap && `m-stack-${gap}`, className)} {...rest} />;
}

export interface MRowProps extends Div {
  justify?: 'between' | 'end';
  nowrap?: boolean;
}
export function MRow({ justify, nowrap, className, ...rest }: MRowProps) {
  return <div className={cx('m-row', justify && `m-row-${justify}`, nowrap && 'm-row-nowrap', className)} {...rest} />;
}

/** Small state helper for uncontrolled/controlled props. */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const set = (v: T) => {
    if (!controlled) setInner(v);
    onChange?.(v);
  };
  return [current, set];
}
