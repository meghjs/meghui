import {
  ChangeDetectionStrategy, Component, DOCUMENT, Directive, ElementRef, Injector, PLATFORM_ID, ViewEncapsulation,
  afterNextRender, afterRenderEffect, computed, effect, inject, input, model, output, signal, viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { matchesQuery, nextId, scrollLock } from './core/core';
import { MIcon } from './icon';

export interface CommandItem {
  label: string;
  icon?: string;
  group?: string;
  /** Extra words that match (data-keywords). */
  keywords?: string;
  /** Right-hand hint, e.g. a shortcut "G D". */
  meta?: string;
  href?: string;
  /** Runs on Enter or click (after the palette closes). */
  action?: () => void;
  id?: string;
}

interface Row { kind: 'group'; label: string }
interface ItemRow { kind: 'item'; item: CommandItem; id: string; index: number }

/**
 * <m-command-palette [(open)]="cmd" hotkey="k" [items]="commands" (select)="run($event)" />
 * dialog.m-command: type to filter (label + keywords, accents folded), groups
 * hide when empty, arrows move (wrapping), Enter runs, mouse hover sets the
 * active item, aria-activedescendant, Ctrl/⌘ + hotkey toggles it anywhere.
 */
@Component({
  selector: 'm-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-command-palette{display:contents}'],
  imports: [MIcon],
  host: { '(document:keydown)': 'onHotkey($event)' },
  template: `<dialog #dlg class="m-command" [attr.data-hotkey]="hotkey() ?? null" [attr.aria-label]="label()" (close)="onClosed()" (click)="onDialogClick($event)" (keydown)="onKey($event)">
    <div class="m-command-input"><m-icon name="search" /><input #q type="text" [placeholder]="placeholder()" [attr.aria-label]="inputLabel()" role="combobox" aria-expanded="true" [attr.aria-controls]="listId" autocomplete="off" [attr.aria-activedescendant]="activeId()" [value]="query()" (input)="setQuery($any($event.target).value)" /><kbd>Esc</kbd></div>
    <ul class="m-command-list" [id]="listId" role="listbox">
      @for (r of rows(); track $index) {
        @if (r.kind === 'group') {
          <li class="m-command-group" role="presentation">{{ r.label }}</li>
        } @else {
          <li class="m-command-item" role="option" [id]="r.id" [class.is-active]="r.index === active()" [attr.aria-selected]="r.index === active()" (mousemove)="active.set(r.index)" (click)="run(r.item)">
            @if (r.item.icon) {<m-icon [name]="r.item.icon" />} {{ r.item.label }}@if (r.item.meta) { <span class="m-list-meta">{{ r.item.meta }}</span>}
          </li>
        }
      }
    </ul>
    <div class="m-command-empty" [hidden]="visible().length > 0">{{ emptyText() }}</div>
    <div class="m-command-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div>
  </dialog>`,
})
export class MCommandPalette {
  readonly items = input<CommandItem[]>([]);
  readonly open = model(false);
  /** Ctrl/⌘ + this key toggles the palette. */
  readonly hotkey = input<string>();
  readonly placeholder = input('Search…');
  readonly label = input('Command palette');
  readonly inputLabel = input('Search commands');
  readonly emptyText = input('Nothing matches.');
  readonly select = output<CommandItem>();

  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('q');
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly lockKey = nextId('m-command');
  protected readonly listId = nextId('m-command-list');
  private readonly ids = new WeakMap<CommandItem, string>();
  protected readonly query = signal('');
  protected readonly active = signal(0);
  private opener: HTMLElement | null = null;

  protected readonly visible = computed(() => this.items().filter((i) => matchesQuery(this.query(), i.label, i.keywords)));
  protected readonly rows = computed<Array<Row | ItemRow>>(() => {
    const out: Array<Row | ItemRow> = [];
    let group: string | undefined;
    this.visible().forEach((item, index) => {
      if (item.group && item.group !== group) out.push({ kind: 'group', label: item.group });
      group = item.group;
      out.push({ kind: 'item', item, id: this.idOf(item), index });
    });
    return out;
  });
  protected readonly activeId = computed(() => { const it = this.visible()[this.active()]; return it ? this.idOf(it) : null; });

  constructor() {
    afterRenderEffect(() => {
      const want = this.open();
      if (!this.browser) return;
      const dlg = this.dlg().nativeElement;
      if (want && !dlg.open) {
        this.opener = this.doc.activeElement as HTMLElement | null;
        this.query.set('');
        this.active.set(0);
        dlg.showModal();
        scrollLock(this.lockKey, true);
        this.input().nativeElement.focus();
      } else if (!want && dlg.open) dlg.close();
    });
    // keep the active row in view
    effect(() => {
      const id = this.activeId();
      if (!id || !this.browser) return;
      afterNextRender(() => this.doc.getElementById(id)?.scrollIntoView({ block: 'nearest' }), { injector: this.injector });
    });
  }

  private idOf(item: CommandItem): string {
    let id = item.id ?? this.ids.get(item);
    if (!id) { id = nextId('cmd'); this.ids.set(item, id); }
    return id;
  }

  protected setQuery(v: string): void { this.query.set(v); this.active.set(0); }

  protected onHotkey(e: KeyboardEvent): void {
    const key = this.hotkey();
    if (!key || !(e.ctrlKey || e.metaKey) || e.altKey || e.key.length !== 1 || e.key.toLowerCase() !== key.toLowerCase()) return;
    e.preventDefault();
    this.open.set(!this.open());
  }

  protected onKey(e: KeyboardEvent): void {
    const vis = this.visible();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!vis.length) return;
      const d = e.key === 'ArrowDown' ? 1 : -1;
      this.active.set((this.active() + d + vis.length) % vis.length);
    } else if (e.key === 'Enter' && vis[this.active()]) {
      e.preventDefault();
      this.run(vis[this.active()]);
    }
  }

  protected run(item: CommandItem): void {
    this.open.set(false);
    this.select.emit(item);
    item.action?.();
    if (item.href && typeof location !== 'undefined') location.assign(item.href);
  }

  protected onDialogClick(e: MouseEvent): void {
    if (e.target !== this.dlg().nativeElement) return;
    const r = this.dlg().nativeElement.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.open.set(false);
  }

  protected onClosed(): void {
    scrollLock(this.lockKey, false);
    if (this.open()) this.open.set(false);
    this.opener?.focus?.();
    this.opener = null;
  }

  ngOnDestroy(): void { scrollLock(this.lockKey, false); }
}

// ---------- unsaved changes ----------

/** <m-save-bar [dirty]="form.dirty" text="Unsaved changes">buttons</m-save-bar>; inside a form with mDirty it follows the form. */
@Component({
  selector: 'm-save-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-save-bar{display:contents}'],
  template: `<div class="m-save-bar" [hidden]="!shown()" role="status"><span class="m-dot"></span> {{ text() }}<span class="m-spacer"></span><ng-content /></div>`,
})
export class MSaveBar {
  readonly dirty = input<boolean | undefined>(undefined);
  readonly text = input('Unsaved changes');
  private readonly form = inject(MDirty, { optional: true });
  protected readonly shown = computed(() => this.dirty() ?? this.form?.dirty() ?? false);
}

/**
 * <form mDirty (dirtyChange)="…">…<m-save-bar>…</m-save-bar></form>: any input or
 * change marks the form dirty (not the search inside a search select, nor the
 * bars themselves); reset or submit clears it. dirty() is a signal.
 */
@Directive({
  selector: 'form[mDirty]',
  exportAs: 'mDirty',
  host: { '(input)': 'mark($event)', '(change)': 'mark($event)', '(reset)': 'clear()', '(submit)': 'clear()' },
})
export class MDirty {
  readonly dirty = signal(false);
  readonly dirtyChange = output<boolean>();
  protected mark(e: Event): void {
    if ((e.target as Element).closest?.('.m-bulk-bar, .m-save-bar, .m-ms-search')) return;
    if (!this.dirty()) { this.dirty.set(true); this.dirtyChange.emit(true); }
  }
  /** Marks the form clean (after a save). */
  clear(): void {
    if (this.dirty()) { this.dirty.set(false); this.dirtyChange.emit(false); }
  }
}

export const M_COMMAND = [MCommandPalette, MSaveBar, MDirty] as const;

