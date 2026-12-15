import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ToastStore,
  TOAST_ICONS,
  cx,
  scrollLock,
  type ToastItem,
  type ToastOptions,
  type ToastPosition,
} from '../core/core.js';
import { MIcon, type IconName } from './icons.js';

// ---------- modal & drawer ----------
interface DialogOwn {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  /** Buttons in the footer. */
  footer?: ReactNode;
  /** A click on the backdrop closes it (default true). */
  closeOnBackdrop?: boolean;
  /** Shows the × in the header (default true). */
  closeButton?: boolean;
  bodyClassName?: string;
  children?: ReactNode;
}

function useDialog(open: boolean, onOpenChange: (o: boolean) => void, closeOnBackdrop: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  const key = useId();
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement;
      d.showModal();
      scrollLock(key, true);
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, key]);
  useEffect(() => () => scrollLock(key, false), [key]);
  return {
    ref,
    // native close (Esc, form method=dialog, d.close()): sync state, unlock, return focus
    onClose: () => {
      scrollLock(key, false);
      if (opener.current instanceof HTMLElement) opener.current.focus();
      if (open) onOpenChange(false);
    },
    onCancel: (e: React.SyntheticEvent) => { e.preventDefault(); onOpenChange(false); },
    onClick: (e: React.MouseEvent<HTMLDialogElement>) => {
      if (!closeOnBackdrop || e.target !== e.currentTarget) return;
      const r = e.currentTarget.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) onOpenChange(false);
    },
  };
}

function DialogInner({ title, titleId, closeButton, onOpenChange, bodyClassName, footer, children }: DialogOwn & { titleId: string }) {
  return (
    <>
      {(title != null || closeButton) && (
        <div className="m-modal-head">
          {title != null ? <h3 id={titleId}>{title}</h3> : <span className="m-spacer" />}
          {closeButton && (
            <button type="button" className="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Close" onClick={() => onOpenChange(false)}>
              <MIcon name="x" />
            </button>
          )}
        </div>
      )}
      <div className={cx('m-modal-body', bodyClassName)}>{children}</div>
      {footer != null && <div className="m-modal-foot">{footer}</div>}
    </>
  );
}

export interface MModalProps extends DialogOwn, Omit<HTMLAttributes<HTMLDialogElement>, 'title' | 'children'> {
  size?: 'sm' | 'lg' | 'xl' | 'full';
}
/** A native <dialog class="m-modal">: focus trap, Esc, backdrop, page scroll lock. */
export function MModal({ open, onOpenChange, title, footer, closeOnBackdrop = true, closeButton = true, bodyClassName, size, className, children, ...rest }: MModalProps) {
  const titleId = `m-dlg${useId().replace(/:/g, '')}`;
  const d = useDialog(open, onOpenChange, closeOnBackdrop);
  return (
    <dialog ref={d.ref} className={cx('m-modal', size && `m-modal-${size}`, className)} aria-labelledby={title != null ? titleId : undefined} onClose={d.onClose} onCancel={d.onCancel} onClick={d.onClick} {...rest}>
      {open && <DialogInner {...{ open, onOpenChange, title, footer, closeButton, bodyClassName, children }} titleId={titleId} />}
    </dialog>
  );
}

export interface MDrawerProps extends DialogOwn, Omit<HTMLAttributes<HTMLDialogElement>, 'title' | 'children'> {
  side?: 'right' | 'left' | 'top' | 'bottom';
  size?: 'lg';
}
export function MDrawer({ open, onOpenChange, title, footer, closeOnBackdrop = true, closeButton = true, bodyClassName, side = 'right', size, className, children, ...rest }: MDrawerProps) {
  const titleId = `m-drw${useId().replace(/:/g, '')}`;
  const d = useDialog(open, onOpenChange, closeOnBackdrop);
  return (
    <dialog ref={d.ref} className={cx('m-drawer', side !== 'right' && `m-drawer-${side}`, size && `m-drawer-${size}`, className)} aria-labelledby={title != null ? titleId : undefined} onClose={d.onClose} onCancel={d.onCancel} onClick={d.onClick} {...rest}>
      {open && <DialogInner {...{ open, onOpenChange, title, footer, closeButton, bodyClassName, children }} titleId={titleId} />}
    </dialog>
  );
}

// ---------- toasts ----------
const ToastContext = createContext<ToastStore | null>(null);
let fallbackStore: ToastStore | null = null;

export interface MToasterProps {
  /** Default position for toasts that don't pass one (default bottom-right). */
  position?: ToastPosition;
  /** Default timeout in ms; 0 keeps toasts until closed (default 4000). */
  timeout?: number;
  /** Share a store, e.g. to call toast() outside React. */
  store?: ToastStore;
  children?: ReactNode;
}
/**
 * Renders the toast stacks (portalled to <body>) and provides useToast().
 * Wrap the app: <MToaster position="top-right"><App/></MToaster>.
 */
export function MToaster({ position = 'bottom-right', timeout = 4000, store: given, children }: MToasterProps) {
  const store = useMemo(() => given ?? new ToastStore(position, timeout), [given]); // eslint-disable-line react-hooks/exhaustive-deps
  store.defaultPosition = position;
  store.defaultTimeout = timeout;
  fallbackStore = store;
  return (
    <ToastContext.Provider value={store}>
      {children}
      <ToastStacks store={store} />
    </ToastContext.Provider>
  );
}

function ToastStacks({ store }: { store: ToastStore }) {
  const items = useSyncExternalStore<ToastItem[]>(
    (cb) => store.subscribe(cb),
    () => store.list,
    () => [],
  );
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <>
      {store.stacks(items).map(({ position, items: list }) => (
        <div key={position} className={`m-toast-stack m-toast-${position}`} role="status" aria-live="polite" data-position={position}>
          {list.map((t) => (
            <div key={t.id} className={cx('m-toast', t.type !== 'info' && `is-${t.type}`)}>
              <MIcon name={TOAST_ICONS[t.type].slice(2) as IconName} />
              <span>{t.message}</span>
              <button className="m-toast-close" type="button" aria-label="Close" onClick={() => store.dismiss(t.id)}><MIcon name="x" /></button>
            </div>
          ))}
        </div>
      ))}
    </>,
    document.body,
  );
}

export interface ToastApi {
  (message: string, opts?: ToastOptions): number;
  success: (message: string, opts?: Omit<ToastOptions, 'type'>) => number;
  warning: (message: string, opts?: Omit<ToastOptions, 'type'>) => number;
  danger: (message: string, opts?: Omit<ToastOptions, 'type'>) => number;
  dismiss: (id: number) => void;
}
const makeApi = (store: () => ToastStore | null): ToastApi => {
  const show = (message: string, opts?: ToastOptions) => {
    const s = store();
    if (!s) { console.warn('[megh-ui] toast() needs an <MToaster> in the tree'); return -1; }
    return s.show(message, opts);
  };
  return Object.assign(show, {
    success: (m: string, o?: Omit<ToastOptions, 'type'>) => show(m, { ...o, type: 'success' }),
    warning: (m: string, o?: Omit<ToastOptions, 'type'>) => show(m, { ...o, type: 'warning' }),
    danger: (m: string, o?: Omit<ToastOptions, 'type'>) => show(m, { ...o, type: 'danger' }),
    dismiss: (id: number) => store()?.dismiss(id),
  });
};

/** toast('Saved', { type: 'success', position: 'top-center' }) */
export function useToast(): ToastApi {
  const store = useContext(ToastContext);
  return useMemo(() => makeApi(() => store), [store]);
}
/** The same API outside components (uses the last mounted <MToaster>). */
export const toast: ToastApi = makeApi(() => fallbackStore);

/** A toast that renders in place (server flash). */
export interface MToastProps extends HTMLAttributes<HTMLDivElement> {
  type?: 'info' | 'success' | 'warning' | 'danger';
  onClose?: () => void;
}
export function MToast({ type = 'info', onClose, className, children, ...rest }: MToastProps) {
  return (
    <div className={cx('m-toast is-static', type !== 'info' && `is-${type}`, className)} role="status" {...rest}>
      <MIcon name={TOAST_ICONS[type].slice(2) as IconName} />
      <span>{children}</span>
      {onClose && <button className="m-toast-close" type="button" aria-label="Close" onClick={onClose}><MIcon name="x" /></button>}
    </div>
  );
}

// ---------- popover ----------
export function MPopover({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('m-popover is-static', className)} {...rest} />;
}

// ---------- static modal (a preview in the page, no dialog) ----------
export interface MModalPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  footer?: ReactNode;
  /** Shows the × (calls onClose). */
  onClose?: () => void;
  size?: 'sm' | 'lg' | 'xl';
  bodyClassName?: string;
}
/** div.m-modal: the modal's look in place, e.g. inside .m-modal-preview on a docs page. */
export function MModalPanel({ title, footer, onClose, size, bodyClassName, className, children, ...rest }: MModalPanelProps) {
  return (
    <div className={cx('m-modal', size && `m-modal-${size}`, className)} {...rest}>
      {(title != null || onClose) && (
        <div className="m-modal-head">
          {title != null ? <h3>{title}</h3> : <span className="m-spacer" />}
          {onClose && <button type="button" className="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Close" onClick={onClose}><MIcon name="x" /></button>}
        </div>
      )}
      <div className={cx('m-modal-body', bodyClassName)}>{children}</div>
      {footer != null && <div className="m-modal-foot">{footer}</div>}
    </div>
  );
}
