import {
  defineComponent,
  getCurrentInstance,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  shallowRef,
  Teleport,
  watch,
  type InjectionKey,
  type PropType,
  type Ref,
} from 'vue';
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
import { useId, useVModel } from './util.js';

/** True when the parent listens to `event` (e.g. @close), so optional × buttons can show. */
function useHasListener(event: string) {
  const vm = getCurrentInstance();
  const key = 'on' + event[0].toUpperCase() + event.slice(1);
  return () => !!vm?.vnode.props?.[key];
}

// ---------- modal & drawer ----------
const dialogProps = {
  open: { type: Boolean, default: undefined },
  /** Title text; or use the `title` slot. */
  title: String,
  /** Buttons in the footer; or use the `footer` slot. */
  footer: String,
  /** A click on the backdrop closes it (default true). */
  closeOnBackdrop: { type: Boolean, default: true },
  /** Shows the × in the header (default true). */
  closeButton: { type: Boolean, default: true },
  bodyClass: String,
};

interface DialogOwn {
  open?: boolean;
  title?: string;
  /** Buttons in the footer. */
  footer?: string;
  /** A click on the backdrop closes it (default true). */
  closeOnBackdrop?: boolean;
  /** Shows the × in the header (default true). */
  closeButton?: boolean;
  bodyClass?: string;
}

function useDialog(open: Ref<boolean>, closeOnBackdrop: () => boolean) {
  const el = ref<HTMLDialogElement | null>(null);
  const key = useId('m-dlg-lock');
  let opener: Element | null = null;
  const sync = () => {
    const d = el.value;
    if (!d) return;
    if (open.value && !d.open) {
      opener = document.activeElement;
      d.showModal();
      scrollLock(key, true);
    } else if (!open.value && d.open) {
      d.close();
    }
  };
  onMounted(sync);
  watch(open, sync, { flush: 'post' });
  onBeforeUnmount(() => scrollLock(key, false));
  return {
    el,
    // native close (Esc, form method=dialog, d.close()): sync state, unlock, return focus
    onClose: () => {
      scrollLock(key, false);
      if (opener instanceof HTMLElement) opener.focus();
      if (open.value) open.value = false;
    },
    onCancel: (e: Event) => { e.preventDefault(); open.value = false; },
    onClick: (e: MouseEvent) => {
      if (!closeOnBackdrop() || e.target !== e.currentTarget) return;
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) open.value = false;
    },
  };
}

function dialogInner(
  props: { title?: string; footer?: string; closeButton: boolean; bodyClass?: string },
  slots: Record<string, ((...a: any[]) => any) | undefined>,
  titleId: string,
  close: () => void,
) {
  const title = slots.title?.() ?? props.title;
  const footer = slots.footer?.() ?? props.footer;
  return [
    (title != null || props.closeButton) && (
      <div class="m-modal-head">
        {title != null ? <h3 id={titleId}>{title}</h3> : <span class="m-spacer" />}
        {props.closeButton && (
          <button type="button" class="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Close" onClick={close}>
            <MIcon name="x" />
          </button>
        )}
      </div>
    ),
    <div class={cx('m-modal-body', props.bodyClass)}>{slots.default?.()}</div>,
    footer != null && <div class="m-modal-foot">{footer}</div>,
  ];
}

export interface MModalProps extends DialogOwn {
  size?: 'sm' | 'lg' | 'xl' | 'full';
}
/** A native <dialog class="m-modal">: focus trap, Esc, backdrop, page scroll lock. Use v-model:open. */
export const MModal = defineComponent({
  name: 'MModal',
  props: {
    ...dialogProps,
    size: String as PropType<'sm' | 'lg' | 'xl' | 'full'>,
  },
  emits: { 'update:open': (_open: boolean) => true },
  setup(props, { slots, emit }) {
    const open = useVModel<boolean>(props, 'open', emit, false);
    const titleId = useId('m-dlg');
    const d = useDialog(open, () => props.closeOnBackdrop);
    return () => {
      const hasTitle = !!slots.title || props.title != null;
      return (
        <dialog ref={d.el} class={cx('m-modal', props.size && `m-modal-${props.size}`)} aria-labelledby={hasTitle ? titleId : undefined} onClose={d.onClose} onCancel={d.onCancel} onClick={d.onClick}>
          {open.value && dialogInner(props, slots, titleId, () => { open.value = false; })}
        </dialog>
      );
    };
  },
});

export interface MDrawerProps extends DialogOwn {
  side?: 'right' | 'left' | 'top' | 'bottom';
  size?: 'lg';
}
/** A native <dialog class="m-drawer"> sliding from a side. Use v-model:open. */
export const MDrawer = defineComponent({
  name: 'MDrawer',
  props: {
    ...dialogProps,
    side: { type: String as PropType<'right' | 'left' | 'top' | 'bottom'>, default: 'right' },
    size: String as PropType<'lg'>,
  },
  emits: { 'update:open': (_open: boolean) => true },
  setup(props, { slots, emit }) {
    const open = useVModel<boolean>(props, 'open', emit, false);
    const titleId = useId('m-drw');
    const d = useDialog(open, () => props.closeOnBackdrop);
    return () => {
      const hasTitle = !!slots.title || props.title != null;
      return (
        <dialog ref={d.el} class={cx('m-drawer', props.side !== 'right' && `m-drawer-${props.side}`, props.size && `m-drawer-${props.size}`)} aria-labelledby={hasTitle ? titleId : undefined} onClose={d.onClose} onCancel={d.onCancel} onClick={d.onClick}>
          {open.value && dialogInner(props, slots, titleId, () => { open.value = false; })}
        </dialog>
      );
    };
  },
});

// ---------- toasts ----------
const TOAST_KEY: InjectionKey<ToastStore> = Symbol('megh-toaster');
let fallbackStore: ToastStore | null = null;

export interface MToasterProps {
  /** Default position for toasts that don't pass one (default bottom-right). */
  position?: ToastPosition;
  /** Default timeout in ms; 0 keeps toasts until closed (default 4000). */
  timeout?: number;
  /** Share a store, e.g. to call toast() outside Vue. */
  store?: ToastStore;
}
/**
 * Renders the toast stacks (teleported to <body>) and provides useToast().
 * Wrap the app: <MToaster position="top-right"><App/></MToaster>.
 */
export const MToaster = defineComponent({
  name: 'MToaster',
  props: {
    /** Default position for toasts that don't pass one (default bottom-right). */
    position: { type: String as PropType<ToastPosition>, default: 'bottom-right' },
    /** Default timeout in ms; 0 keeps toasts until closed (default 4000). */
    timeout: { type: Number, default: 4000 },
    /** Share a store, e.g. to call toast() outside Vue. */
    store: Object as PropType<ToastStore>,
  },
  setup(props, { slots }) {
    const store = props.store ?? new ToastStore(props.position, props.timeout);
    fallbackStore = store;
    provide(TOAST_KEY, store);
    const items = shallowRef<ToastItem[]>([]);
    const mounted = ref(false);
    let off: (() => void) | null = null;
    onMounted(() => {
      off = store.subscribe((list) => { items.value = list; });
      mounted.value = true;
    });
    onBeforeUnmount(() => off?.());
    return () => {
      store.defaultPosition = props.position;
      store.defaultTimeout = props.timeout;
      const stacks = mounted.value
        ? h(Teleport, { to: 'body' }, store.stacks(items.value).map(({ position, items: list }) => (
          <div key={position} class={`m-toast-stack m-toast-${position}`} role="status" aria-live="polite" data-position={position}>
            {list.map((t) => (
              <div key={t.id} class={cx('m-toast', t.type !== 'info' && `is-${t.type}`)}>
                <MIcon name={TOAST_ICONS[t.type].slice(2) as IconName} />
                <span>{t.message}</span>
                <button class="m-toast-close" type="button" aria-label="Close" onClick={() => store.dismiss(t.id)}><MIcon name="x" /></button>
              </div>
            ))}
          </div>
        )))
        : null;
      return [slots.default?.(), stacks];
    };
  },
});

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

/** toast('Saved', { type: 'success', position: 'top-center' }). Call in setup under an <MToaster>. */
export function useToast(): ToastApi {
  const store = inject(TOAST_KEY, null);
  return makeApi(() => store ?? fallbackStore);
}
/** The same API outside components (uses the last mounted <MToaster>). */
export const toast: ToastApi = makeApi(() => fallbackStore);

/** A toast that renders in place (server flash). Listen to @close to show the ×. */
export interface MToastProps {
  type?: 'info' | 'success' | 'warning' | 'danger';
}
export const MToast = defineComponent({
  name: 'MToast',
  props: {
    type: { type: String as PropType<'info' | 'success' | 'warning' | 'danger'>, default: 'info' },
  },
  emits: { close: () => true },
  setup(props, { slots, emit }) {
    const hasClose = useHasListener('close');
    return () => (
      <div class={cx('m-toast is-static', props.type !== 'info' && `is-${props.type}`)} role="status">
        <MIcon name={TOAST_ICONS[props.type].slice(2) as IconName} />
        <span>{slots.default?.()}</span>
        {hasClose() && <button class="m-toast-close" type="button" aria-label="Close" onClick={() => emit('close')}><MIcon name="x" /></button>}
      </div>
    );
  },
});

// ---------- popover ----------
export const MPopover = defineComponent({
  name: 'MPopover',
  setup(_, { slots }) {
    return () => <div class="m-popover is-static">{slots.default?.()}</div>;
  },
});

// ---------- static modal (a preview in the page, no dialog) ----------
export interface MModalPanelProps {
  title?: string;
  footer?: string;
  size?: 'sm' | 'lg' | 'xl';
  bodyClass?: string;
}
/** div.m-modal: the modal's look in place, e.g. inside .m-modal-preview on a docs page. Listen to @close to show the ×. */
export const MModalPanel = defineComponent({
  name: 'MModalPanel',
  props: {
    title: String,
    footer: String,
    size: String as PropType<'sm' | 'lg' | 'xl'>,
    bodyClass: String,
  },
  emits: { close: () => true },
  setup(props, { slots, emit }) {
    const hasClose = useHasListener('close');
    return () => {
      const title = slots.title?.() ?? props.title;
      const footer = slots.footer?.() ?? props.footer;
      const closable = hasClose();
      return (
        <div class={cx('m-modal', props.size && `m-modal-${props.size}`)}>
          {(title != null || closable) && (
            <div class="m-modal-head">
              {title != null ? <h3>{title}</h3> : <span class="m-spacer" />}
              {closable && <button type="button" class="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Close" onClick={() => emit('close')}><MIcon name="x" /></button>}
            </div>
          )}
          <div class={cx('m-modal-body', props.bodyClass)}>{slots.default?.()}</div>
          {footer != null && <div class="m-modal-foot">{footer}</div>}
        </div>
      );
    };
  },
});
