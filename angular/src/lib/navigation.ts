import {
  ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, ViewEncapsulation, afterNextRender, contentChild,
  booleanAttribute, computed, inject, input, model, numberAttribute,
} from '@angular/core';
import { cx, nextId } from './core/core';
import { MIcon } from './icon';

export interface TabItem {
  value: string; label: string; icon?: string;
  /** Count pill after the label. */ badge?: string | number;
  /** Link tabs: when items have an href, the tabs render as <a> links (page navigation, no tab panels). */
  href?: string;
}

/**
 * <m-tabs [items]="tabs" [(value)]="tab">
 *   <m-tab-panel value="overview">…</m-tab-panel>
 * </m-tabs>
 * Arrow keys move between tabs; panels are wired with aria-controls.
 * Items with an href render link tabs instead: <nav class="m-tabs"><a href class="is-active">…</a></nav>.
 */
@Component({
  selector: 'm-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-tabs{display:block}'],
  imports: [MIcon],
  template: `@if (links()) {
  <nav class="m-tabs" [attr.aria-label]="label() ?? null">@for (t of items(); track t.value) {<a [href]="t.href" [class.is-active]="t.value === current()" [attr.aria-current]="t.value === current() ? 'page' : null" (click)="value.set(t.value)">@if (t.icon) {<m-icon [name]="t.icon" /> }{{ t.label }}@if (t.badge != null) { <span class="m-badge m-badge-count">{{ t.badge }}</span>}</a>}</nav>
  } @else {
  <nav class="m-tabs" role="tablist" [attr.aria-label]="label() ?? null" (keydown)="onKey($event)">
    @for (t of items(); track t.value) {
      <button type="button" role="tab" [id]="tabId(t.value)" [attr.aria-selected]="t.value === current()" [attr.aria-controls]="panelId(t.value)"
        [attr.tabindex]="t.value === current() ? 0 : -1" [class.is-active]="t.value === current()" (click)="value.set(t.value)">
        @if (t.icon) { <m-icon [name]="t.icon" /> } {{ t.label }}@if (t.badge != null) { <span class="m-badge m-badge-count">{{ t.badge }}</span>}
      </button>
    }
  </nav>
  }
  <ng-content />`,
})
export class MTabs {
  readonly items = input<TabItem[]>([]);
  readonly value = model<string | undefined>(undefined);
  readonly label = input<string>();
  readonly base = nextId('m-tabs');
  readonly current = computed(() => this.value() ?? this.items()[0]?.value);
  protected readonly links = computed(() => this.items().some((t) => t.href != null));
  tabId(v: string): string { return `${this.base}-tab-${v}`; }
  panelId(v: string): string { return `${this.base}-panel-${v}`; }
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected onKey(e: KeyboardEvent): void {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const list = this.items();
    const i = list.findIndex((t) => t.value === this.current());
    const step = keys[e.key];
    const next = step === -Infinity ? 0 : step === Infinity ? list.length - 1 : (i + step + list.length) % list.length;
    this.value.set(list[next].value);
    queueMicrotask(() => this.host.nativeElement.querySelector<HTMLElement>(`#${CSS.escape(this.tabId(list[next].value))}`)?.focus());
  }
}

/** <m-tab-panel value="logs">: shown while its tab is selected. */
@Component({
  selector: 'm-tab-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-tab-panel{display:block}'],
  host: {
    class: 'm-tab-panel', role: 'tabpanel', '[id]': 'tabs.panelId(value())',
    '[attr.aria-labelledby]': 'tabs.tabId(value())', '[hidden]': 'tabs.current() !== value()',
  },
  template: '<ng-content />',
})
export class MTabPanel {
  readonly value = input.required<string>();
  protected readonly tabs = inject(MTabs);
}

export interface SegmentOption { value: string; label: string; }

/** <m-segmented [options]="ranges" [(value)]="range" label="Range" />. */
@Component({
  selector: 'm-segmented',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-segmented{display:inline-flex}'],
  template: `<nav class="m-segmented" [attr.aria-label]="label() ?? null">
    @for (o of normalized(); track o.value) {
      <button type="button" [class.is-active]="o.value === value()" [attr.aria-pressed]="o.value === value()" (click)="value.set(o.value)">{{ o.label }}</button>
    }
  </nav>`,
})
export class MSegmented {
  readonly options = input<Array<SegmentOption | string>>([]);
  readonly value = model<string | undefined>(undefined);
  readonly label = input<string>();
  protected readonly normalized = computed(() => this.options().map((o) => (typeof o === 'string' ? { value: o, label: o } : o)));
}

export interface Crumb { label: string; href?: string; }

/** <m-breadcrumb [items]="[{ label: 'Users', href: '/users' }, { label: 'Humasha' }]" />. */
@Component({
  selector: 'm-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-breadcrumb{display:block}'],
  template: `<nav class="m-breadcrumb" aria-label="Breadcrumb">
    @for (c of items(); track $index; let last = $last) {
      @if (last) { <span class="m-current" aria-current="page">{{ c.label }}</span> }
      @else { <a [attr.href]="c.href ?? null">{{ c.label }}</a><span class="m-sep">/</span> }
    }
  </nav>`,
})
export class MBreadcrumb {
  readonly items = input<Crumb[]>([]);
}

/**
 * <m-pagination [(page)]="page" [pages]="428" />. Links are "#" unless
 * hrefFor is given (then they're real links, for server-rendered paging).
 */
@Component({
  selector: 'm-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-pagination{display:contents}'],
  template: `<nav class="m-pagination" aria-label="Pagination">
    <a [attr.href]="link(page() - 1)" [class.is-disabled]="page() <= 1" aria-label="Previous page" (click)="go($event, page() - 1)">‹</a>
    @for (p of list(); track $index) {
      @if (p === 0) { <span class="m-ellipsis">…</span> }
      @else { <a [attr.href]="link(p)" [class.is-current]="p === page()" [attr.aria-current]="p === page() ? 'page' : null" (click)="go($event, p)">{{ p }}</a> }
    }
    <a [attr.href]="link(page() + 1)" [class.is-disabled]="page() >= pages()" aria-label="Next page" (click)="go($event, page() + 1)">›</a>
  </nav>`,
})
export class MPagination {
  readonly page = model(1);
  readonly pages = input(1, { transform: numberAttribute });
  readonly hrefFor = input<(page: number) => string>();
  /** Page numbers to show, 0 = ellipsis: 1 … 4 5 6 … 20. */
  protected readonly list = computed(() => {
    const n = this.pages(), c = this.page();
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    const set = new Set([1, n, c - 1, c, c + 1].filter((p) => p >= 1 && p <= n));
    if (c <= 3) [2, 3, 4].forEach((p) => set.add(p));
    if (c >= n - 2) [n - 3, n - 2, n - 1].forEach((p) => set.add(p));
    const sorted = [...set].sort((a, b) => a - b);
    const out: number[] = [];
    sorted.forEach((p, i) => { if (i && p - sorted[i - 1] > 1) out.push(0); out.push(p); });
    return out;
  });
  protected link(p: number): string { return this.hrefFor()?.(p) ?? '#'; }
  protected go(e: Event, p: number): void {
    if (p < 1 || p > this.pages()) { e.preventDefault(); return; }
    if (!this.hrefFor()) e.preventDefault();
    this.page.set(p);
  }
}

/**
 * <m-dropdown label="Actions" align="right" [up]="false" [(open)]>
 *   <p mDropdownLabel>3 selected</p>
 *   <button mDropdownItem icon="refresh">Retry</button>
 *   <m-dropdown-divider />
 *   <button mDropdownItem icon="trash" danger>Delete</button>
 * </m-dropdown>
 * Click to open; outside click, Esc or picking an item closes; arrows move focus.
 * hover: the CSS-only menu that opens on hover or focus (no data-dropdown).
 * triggerClass replaces the trigger's button classes (e.g. "m-sidebar-account",
 * "m-header-box"); put custom trigger content in <span mTrigger>.
 */
@Component({
  selector: 'm-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: {
    class: 'm-dropdown', '[attr.data-dropdown]': 'hover() ? null : ""', '[class.is-open]': 'open()', '[style.display]': 'block() ? "block" : null',
    '(document:click)': 'onDocClick($event)', '(keydown)': 'onKey($event)',
  },
  template: `@if (!customTrigger()) {<button type="button" [class]="triggerCls()" [attr.aria-haspopup]="hover() ? null : 'menu'" [attr.aria-expanded]="hover() ? null : open()" [attr.aria-controls]="hover() ? null : menuId" [attr.aria-label]="ariaLabel() ?? null" (click)="!hover() && toggle()">
    <ng-content select="[mTrigger]" />
    @if (icon()) { <m-icon [name]="icon()!" /> }
    @if (label()) { {{ label() }} }
    @if (caret()) { <m-icon [name]="up() ? 'chevron-up' : 'chevron-down'" /> }
  </button>}
  <ng-content select="[mDropdownTrigger]" />
  <div class="m-dropdown-menu" [attr.role]="hover() ? null : 'menu'" [id]="menuId" [class.is-right]="align() === 'right'" [class.is-up]="up()" [attr.style]="menuStyle() ?? null" (click)="onMenuClick($event)">
    <ng-content />
  </div>`,
})
export class MDropdown {
  readonly label = input<string>();
  readonly icon = input<string>();
  readonly ariaLabel = input<string>();
  readonly align = input<'left' | 'right'>('left');
  readonly up = input(false, { transform: booleanAttribute });
  readonly caret = input(true, { transform: booleanAttribute });
  /** Trigger look: a kit button variant, or 'icon' for a square icon button. */
  readonly trigger = input<'default' | 'icon' | 'ghost' | 'primary' | 'light'>('default');
  readonly open = model(false);
  readonly hover = input(false, { transform: booleanAttribute });
  readonly triggerClass = input<string>();
  readonly menuStyle = input<string>();
  /** display:block, for a full-width trigger (sidebar account rows). */
  readonly block = input(false, { transform: booleanAttribute });
  readonly menuId = nextId('m-menu');
  protected readonly customTrigger = contentChild(MDropdownTrigger);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly triggerCls = computed(() => this.triggerClass() ?? cx('m-btn', this.trigger() === 'icon' ? 'm-btn-icon' : this.trigger() !== 'default' && `m-btn-${this.trigger()}`));

  toggle(): void {
    this.open.set(!this.open());
    // The menu is display:none until rendered open, so focus after the next render.
    if (this.open()) afterNextRender(() => this.items()[0]?.focus(), { injector: this.injector });
  }
  private items(): HTMLElement[] {
    return [...this.host.nativeElement.querySelectorAll<HTMLElement>('.m-dropdown-menu a, .m-dropdown-menu button:not(:disabled)')];
  }
  protected onDocClick(e: Event): void {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
  protected onMenuClick(e: Event): void {
    if (this.hover()) return;
    if ((e.target as Element).closest('a, button')) this.close();
  }
  private close(): void {
    this.open.set(false);
    this.host.nativeElement.querySelector<HTMLElement>(':scope > button')?.focus();
  }
  protected onKey(e: KeyboardEvent): void {
    if (!this.open()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = this.items();
    const i = items.indexOf(this.host.nativeElement.ownerDocument.activeElement as HTMLElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  }
}

/** <button mDropdownItem icon="edit" shortcut="F2" [danger]>Rename</button>, also on <a>. */
@Component({
  selector: 'button[mDropdownItem], a[mDropdownItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { role: 'menuitem', '[class.is-danger]': 'danger()', '[attr.type]': 'isButton ? "button" : null' },
  template: `@if (icon()) { <m-icon [name]="icon()!" /> } <ng-content />@if (shortcut()) { <kbd>{{ shortcut() }}</kbd> }`,
})
export class MDropdownItem {
  readonly icon = input<string>();
  readonly shortcut = input<string>();
  readonly danger = input(false, { transform: booleanAttribute });
  protected readonly isButton = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';
}

/**
 * <button mHeaderBox mDropdownTrigger>…</button> inside <m-dropdown>: your own
 * element opens the menu (aria-haspopup, aria-expanded and aria-controls are set).
 */
@Directive({
  selector: '[mDropdownTrigger]',
  host: { 'aria-haspopup': 'menu', '[attr.aria-expanded]': 'dropdown.open()', '[attr.aria-controls]': 'dropdown.menuId', '(click)': 'dropdown.toggle()' },
})
export class MDropdownTrigger {
  protected readonly dropdown = inject(MDropdown);
}

/** <span mTrigger>…</span>: custom content inside the dropdown's trigger button (display:contents, so its children lay out in the button). */
@Directive({ selector: '[mTrigger]', host: { style: 'display:contents' } })
export class MTrigger {}

@Directive({ selector: '[mDropdownLabel]', host: { class: 'm-menu-label' } })
export class MDropdownLabel {}

@Component({
  selector: 'm-dropdown-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-dropdown-divider{display:contents}'],
  template: '<hr role="separator" />',
})
export class MDropdownDivider {}

/** <button mButton mTooltip="Copy" tooltipPlacement="bottom">: the kit's CSS tooltip. */
@Directive({
  selector: '[mTooltip]',
  host: { class: 'm-tooltip', '[attr.data-tip]': 'text()', '[class.m-tooltip-bottom]': 'placement() === "bottom"' },
})
export class MTooltip {
  readonly text = input.required<string>({ alias: 'mTooltip' });
  readonly placement = input<'top' | 'bottom'>('top', { alias: 'tooltipPlacement' });
}

export const M_NAVIGATION = [
  MTabs, MTabPanel, MSegmented, MBreadcrumb, MPagination, MDropdown, MDropdownItem, MDropdownLabel, MTrigger, MDropdownTrigger, MDropdownDivider, MTooltip,
] as const;
