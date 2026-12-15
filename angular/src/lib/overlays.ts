import {
  ChangeDetectionStrategy, Component, DOCUMENT, Directive, ElementRef, Injectable, PLATFORM_ID, ViewEncapsulation,
  afterRenderEffect, booleanAttribute, computed, contentChild, inject, input, model, output, signal, viewChild, type OnDestroy,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  TOAST_ICONS, ToastStore, cx, nextId, scrollLock, cycleTheme, getTheme, onThemeChange, setTheme, THEME_NAMES,
  type Theme, type ToastItem, type ToastOptions, type ToastPosition,
} from './core/core';
import { MIcon } from './icon';

/** Marks the footer of a modal or drawer: <div mModalFooter><button mButton>Save</button></div>. */
@Directive({ selector: '[mModalFooter]' })
export class MModalFooter {}

/** The host keeps no native title: it is the dialog's heading, not a tooltip. */
@Directive({ host: { '[attr.title]': 'null' } })
abstract class DialogBase implements OnDestroy {
  /** Two-way: [(open)]. Esc, the close button and (by default) a backdrop click set it false. */
  readonly open = model(false);
  readonly title = input<string>();
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });
  readonly showClose = input(true, { transform: booleanAttribute });
  protected readonly footer = contentChild(MModalFooter);
  protected readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  protected readonly titleId = nextId('m-dialog-title');
  private readonly lockKey = nextId('m-dialog');
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private opener: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => {
      const want = this.open();
      if (!this.browser) return;
      const dlg = this.dialog().nativeElement;
      if (want && !dlg.open) {
        this.opener = this.doc.activeElement as HTMLElement | null;
        dlg.showModal();
        scrollLock(this.lockKey, true);
      } else if (!want && dlg.open) {
        dlg.close();
      }
    });
  }

  /** The native dialog closed (Esc, close(), form method=dialog). */
  protected onClosed(): void {
    scrollLock(this.lockKey, false);
    if (this.open()) this.open.set(false);
    this.opener?.focus?.();
    this.opener = null;
  }

  protected onDialogClick(e: MouseEvent): void {
    if (!this.closeOnBackdrop() || e.target !== this.dialog().nativeElement) return;
    const r = this.dialog().nativeElement.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) this.open.set(false);
  }

  close(): void { this.open.set(false); }

  ngOnDestroy(): void { scrollLock(this.lockKey, false); }
}

const DIALOG_BODY = `
  @if (title() || showClose()) {
    <div class="m-modal-head">
      @if (title()) { <h3 [id]="titleId">{{ title() }}</h3> } @else { <span class="m-spacer"></span> }
      @if (showClose()) {
        <button type="button" class="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Close" (click)="close()"><m-icon name="x" /></button>
      }
    </div>
  }
  <div [class]="bodyCls()"><ng-content /></div>
  @if (footer()) { <div class="m-modal-foot"><ng-content select="[mModalFooter]" /></div> }`;

/**
 * <m-modal [(open)]="show" title="Invite a teammate" size="sm|lg|xl|full">
 *   body…
 *   <div mModalFooter><button mButton (click)="show = false">Cancel</button></div>
 * </m-modal>
 * A native <dialog> opened with showModal(): focus trap, Esc, top layer, page scroll locked.
 */
@Component({
  selector: 'm-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-modal{display:contents}'],
  imports: [MIcon],
  template: `<dialog #dlg [class]="cls()" [attr.aria-labelledby]="title() ? titleId : null" (close)="onClosed()" (click)="onDialogClick($event)">${DIALOG_BODY}</dialog>`,
})
export class MModal extends DialogBase {
  readonly size = input<'sm' | 'lg' | 'xl' | 'full' | undefined>();
  readonly bodyClass = input<string>('');
  protected readonly cls = computed(() => cx('m-modal', this.size() && `m-modal-${this.size()}`));
  protected readonly bodyCls = computed(() => cx('m-modal-body', this.bodyClass()));
}

/** <m-drawer [(open)] title="Filters" side="right|left|top|bottom" size="lg">…</m-drawer>. */
@Component({
  selector: 'm-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-drawer{display:contents}'],
  imports: [MIcon],
  template: `<dialog #dlg [class]="cls()" [attr.aria-labelledby]="title() ? titleId : null" (close)="onClosed()" (click)="onDialogClick($event)">${DIALOG_BODY}</dialog>`,
})
export class MDrawer extends DialogBase {
  readonly side = input<'right' | 'left' | 'top' | 'bottom'>('right');
  readonly size = input<'lg' | undefined>();
  readonly bodyClass = input<string>('');
  protected readonly cls = computed(() => cx('m-drawer', this.side() !== 'right' && `m-drawer-${this.side()}`, this.size() && `m-drawer-${this.size()}`));
  protected readonly bodyCls = computed(() => cx('m-modal-body', this.bodyClass()));
}

// ---------- toasts ----------

/**
 * inject(ToastService).show('Saved', { type: 'success', position: 'top-right' }).
 * Needs <m-toaster /> once in the root component.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly store = new ToastStore();
  private readonly items = signal<ToastItem[]>([]);
  readonly toasts = this.items.asReadonly();
  readonly stacks = computed(() => this.store.stacks(this.items()));
  constructor() { this.store.subscribe((list) => this.items.set(list)); }
  show(message: string, opts?: ToastOptions): number { return this.store.show(message, opts); }
  success(message: string, opts?: Omit<ToastOptions, 'type'>): number { return this.show(message, { ...opts, type: 'success' }); }
  warning(message: string, opts?: Omit<ToastOptions, 'type'>): number { return this.show(message, { ...opts, type: 'warning' }); }
  danger(message: string, opts?: Omit<ToastOptions, 'type'>): number { return this.show(message, { ...opts, type: 'danger' }); }
  dismiss(id: number): void { this.store.dismiss(id); }
  clear(): void { this.store.clear(); }
  /** Where toasts go when show() names no position (default bottom-right). */
  set defaultPosition(p: ToastPosition) { this.store.defaultPosition = p; }
  get defaultPosition(): ToastPosition { return this.store.defaultPosition; }
  set defaultTimeout(ms: number) { this.store.defaultTimeout = ms; }
}

/** <m-toaster position="top-right" />: renders the toast stacks. Put it once in the root. */
@Component({
  selector: 'm-toaster',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-toaster{display:contents}'],
  imports: [MIcon],
  template: `@for (s of service.stacks(); track s.position) {
    <div class="m-toast-stack" [class]="'m-toast-' + s.position" [attr.data-position]="s.position" role="status" aria-live="polite">
      @for (t of s.items; track t.id) {
        <div class="m-toast" [class]="t.type === 'info' ? '' : 'is-' + t.type">
          <m-icon [name]="icons[t.type].slice(2)" /><span>{{ t.message }}</span>
          <button type="button" class="m-toast-close" aria-label="Close" (click)="service.dismiss(t.id)"><m-icon name="x" /></button>
        </div>
      }
    </div>
  }`,
})
export class MToaster {
  protected readonly service = inject(ToastService);
  protected readonly icons = TOAST_ICONS;
  readonly position = input<ToastPosition | undefined>();
  readonly timeout = input<number | undefined>();
  constructor() {
    afterRenderEffect(() => {
      const p = this.position(), t = this.timeout();
      if (p) this.service.defaultPosition = p;
      if (t != null) this.service.defaultTimeout = t;
    });
  }
}

/** A toast rendered in place (server flash): <m-toast type="success" [dismissible]>User invited</m-toast>. */
@Component({
  selector: 'm-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-toast{display:contents}'],
  imports: [MIcon],
  template: `@if (!gone()) {
    <div class="m-toast is-static" [class]="type() === 'info' ? '' : 'is-' + type()" role="status">
      <m-icon [name]="icons[type()].slice(2)" /><span><ng-content /></span>
      @if (dismissible()) { <button type="button" class="m-toast-close" aria-label="Close" (click)="dismiss()"><m-icon name="x" /></button> }
    </div>
  }`,
})
export class MToast {
  readonly type = input<'info' | 'success' | 'warning' | 'danger'>('info');
  readonly dismissible = input(true, { transform: booleanAttribute });
  /** The × was clicked (the toast hides itself), e.g. to clear the flash message it shows. */
  readonly closed = output<void>();
  protected readonly gone = signal(false);
  protected dismiss(): void { this.gone.set(true); this.closed.emit(); }
  protected readonly icons = TOAST_ICONS;
}

// ---------- theme ----------

/**
 * The page theme: inject(ThemeService).cycle() / .set('dark'); theme() is a
 * signal. Keep the pre-paint script in index.html so there's no flash.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly current = signal<Theme>('system');
  readonly theme = this.current.asReadonly();
  readonly label = computed(() => THEME_NAMES[this.current()]);
  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    this.current.set(getTheme());
    onThemeChange((t) => this.current.set(t));
  }
  set(theme: Theme): void { this.current.set(setTheme(theme)); }
  cycle(): void { this.current.set(cycleTheme()); }
}

/**
 * <m-theme-toggle />: the kit's header button (button.m-header-box[data-theme-toggle]):
 * moon icon + "Theme" / System|Light|Dark; a click cycles System → Light → Dark, saved.
 */
@Component({
  selector: 'm-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-theme-toggle{display:contents}'],
  imports: [MIcon],
  template: `<button class="m-header-box" type="button" data-theme-toggle [attr.aria-label]="showLabel() ? null : 'Theme: ' + theme.label()" (click)="theme.cycle()">
    <m-icon name="moon" size="18px" />
    @if (showLabel()) {<span><span class="m-line-1">Theme</span><span class="m-line-2" data-theme-label>{{ theme.label() }}</span></span>}
  </button>`,
})
export class MThemeToggle {
  protected readonly theme = inject(ThemeService);
  readonly showLabel = input(true, { transform: booleanAttribute });
}

/**
 * <m-modal-panel title="Delete user?" closable (close)="…">body<ng-container mModalFooter>…</ng-container></m-modal-panel>
 * The modal's look in place (div.m-modal), e.g. inside .m-modal-preview on a docs page.
 * Put the footer buttons in <ng-container mModalFooter> so they land straight in .m-modal-foot.
 */
@Component({
  selector: 'm-modal-panel',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-modal-panel{display:contents}'],
  imports: [MIcon],
  template: `<div [class]="cls()">
    @if (title() != null || closable()) {
      <div class="m-modal-head">@if (title() != null) {<h3>{{ title() }}</h3>} @else {<span class="m-spacer"></span>}@if (closable()) {<button type="button" class="m-btn m-btn-ghost m-btn-sm m-btn-icon" aria-label="Close" (click)="close.emit()"><m-icon name="x" /></button>}</div>
    }
    <div [class]="bodyCls()"><ng-content /></div>
    @if (footer()) {<div class="m-modal-foot"><ng-content select="[mModalFooter]" /></div>}
  </div>`,
})
export class MModalPanel {
  readonly title = input<string>();
  /** Shows the × button, which emits (close). */
  readonly closable = input(false, { transform: booleanAttribute });
  readonly size = input<'sm' | 'lg' | 'xl'>();
  readonly bodyClass = input<string>();
  readonly close = output<void>();
  protected readonly footer = contentChild(MModalFooter);
  protected readonly cls = computed(() => cx('m-modal', this.size() && `m-modal-${this.size()}`));
  protected readonly bodyCls = computed(() => cx('m-modal-body', this.bodyClass()));
}

/** <div mPopover>: the kit's floating card, shown in place. */
@Directive({ selector: '[mPopover]', host: { class: 'm-popover is-static' } })
export class MPopover {}

export const M_OVERLAYS = [MPopover, MModal, MModalPanel, MDrawer, MModalFooter, MToaster, MToast, MThemeToggle] as const;

