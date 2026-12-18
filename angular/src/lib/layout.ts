import {
  ChangeDetectionStrategy, Component, DOCUMENT, Directive, ElementRef, PLATFORM_ID, ViewEncapsulation,
  afterNextRender, afterRenderEffect, booleanAttribute, computed, inject, input, model, signal,
} from '@angular/core';
import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { cx, nextId, scrollLock } from './core/core';
import { MIcon } from './icon';

type Span = number | 'full';
const SIDEBAR_KEY = 'megh-ui-future-sidebar';
const span = (prefix: string, v: Span | undefined) => (v == null ? '' : v === 'full' ? `m-span-full` : `m-span-${prefix}${v}`);

// ---------- shell ----------

/** <m-shell [fixed]>: the page column (header, app row, footer). Use it when the root isn't <body>. */
@Component({
  selector: 'm-shell, [mShell]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-shell{display:block}'],
  host: { class: 'm-shell', '[class.m-shell-fixed]': 'fixed()' },
  template: '<ng-content />',
})
export class MShell {
  readonly fixed = input(false, { transform: booleanAttribute });
}

/** <header mAppHeader tone="dark">: the glass header bar. */
@Component({
  selector: 'header[mAppHeader], m-app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-app-header{display:block}'],
  host: { class: 'm-app-header', '[class.m-app-header-dark]': 'tone() === "dark"', '[class.m-app-header-light]': 'tone() === "light"' },
  template: '<ng-content />',
})
export class MAppHeader {
  readonly tone = input<'dark' | 'light' | undefined>();
}

/** <m-header-brand href="/" logo="/logo.svg" name="Admin" />. */
@Component({
  selector: 'm-header-brand',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-header-brand{display:contents}'],
  template: `<a class="m-header-box m-brand" [attr.href]="href()">
    @if (logo()) { <img [src]="logo()" [alt]="alt()" /> <span class="m-brand-divider"></span> }
    <span class="m-brand-name">{{ name() }}</span><ng-content />
  </a>`,
})
export class MHeaderBrand {
  readonly href = input('/');
  readonly logo = input<string>();
  readonly alt = input('Megh');
  readonly name = input('');
}

/** <nav mHeaderNav>: links in the header; give the current one class="is-active". */
@Directive({ selector: 'nav[mHeaderNav]', host: { class: 'm-header-nav' } })
export class MHeaderNav {}

/** <m-header-spacer />: pushes what follows to the right. */
@Component({
  selector: 'm-header-spacer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-header-spacer{display:block}'],
  host: { class: 'm-header-spacer' },
  template: '',
})
export class MHeaderSpacer {}

/** <button mHeaderBox>: a header button or link (notifications, account). */
/** <form mHeaderSearch><input type="search"><button type="submit">…</button></form>: the header search field. */
@Directive({ selector: 'form[mHeaderSearch]', host: { class: 'm-header-search' } })
export class MHeaderSearch {}

@Directive({ selector: '[mHeaderBox]', host: { class: 'm-header-box' } })
export class MHeaderBox {}

/** <m-app>: the row under the header (sidebar, page, panel). */
@Component({
  selector: 'm-app, [mApp]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-app{display:block}'],
  host: { class: 'm-app' },
  template: '<ng-content />',
})
export class MApp {}

/** <main mPage [contained] [narrow] [wide]>. */
@Component({
  selector: 'main[mPage], m-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-page{display:block}'],
  host: {
    class: 'm-page',
    '[class.m-page-contained]': 'contained()', '[class.m-page-narrow]': 'narrow()', '[class.m-page-wide]': 'wide()',
  },
  template: '<ng-content />',
})
export class MPage {
  readonly contained = input(false, { transform: booleanAttribute });
  readonly narrow = input(false, { transform: booleanAttribute });
  readonly wide = input(false, { transform: booleanAttribute });
}

/** <m-page-header title="Users" subtitle="…"> actions </m-page-header>; a breadcrumb with mPageCrumb goes above the title. */
@Component({
  selector: 'm-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-page-header{display:block}'],
  host: { '[attr.title]': 'null', class: 'm-page-header' },
  template: `<div>
    <ng-content select="[mPageCrumb]" />
    <h1 class="m-page-title">{{ title() }}</h1>
    @if (subtitle()) { <p class="m-page-subtitle">{{ subtitle() }}</p> }
  </div>
  <ng-content />`,
})
export class MPageHeader {
  readonly title = input('');
  readonly subtitle = input<string>();
}

// ---------- sidebar ----------

/**
 * <aside mSidebar [(collapsed)] [offcanvas] [(open)] remember>. Collapsed is the
 * icon rail on desktop: links show their name in a floating tip, and a group
 * header expands the sidebar again. remember keeps the rail across visits
 * (localStorage, like data-remember). offcanvas slides in on phones (open),
 * with a backdrop; Esc, the backdrop or a link click closes it.
 */
@Component({
  selector: 'aside[mSidebar], m-sidebar',
  exportAs: 'mSidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-sidebar{display:block}'],
  imports: [MIcon],
  host: {
    class: 'm-sidebar',
    '[class.is-collapsed]': 'collapsed()',
    '[class.m-sidebar-offcanvas]': 'offcanvas()',
    '[class.is-open]': 'open()',
    '[class.m-no-transition]': 'noTransition()',
    '[attr.aria-label]': 'label()',
    '(document:keydown.escape)': 'onEscape()',
    '(click)': 'onClick($event)',
    '(mouseover)': 'onHover($event)',
    '(mouseleave)': 'hideTip()',
    '(focusin)': 'onHover($event)',
    '(focusout)': 'hideTip()',
    '(document:scroll.capture)': 'hideTip()',
  },
  template: `<ng-content select="[mSidebarHeader]" />
  <nav class="m-sidebar-nav"><ng-content /></nav>
  <ng-content select="[mSidebarFooter]" />
  @if (collapsible()) {
    <div class="m-sidebar-footer">
      <button class="m-sidebar-collapse" type="button" [attr.aria-expanded]="!collapsed()" [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'" (click)="toggleCollapsed()">
        <m-icon name="chevrons-left" /> <span class="m-sidebar-text">Collapse</span>
      </button>
    </div>
  }`,
})
export class MSidebar {
  readonly collapsed = model(false);
  readonly open = model(false);
  readonly offcanvas = input(false, { transform: booleanAttribute });
  /** Shows a footer with the collapse button (or place <button mSidebarCollapse> yourself). */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** Keeps the collapsed rail across visits: a localStorage key, or a bare attribute for the kit's key. */
  readonly remember = input(null, { transform: (v: string | boolean | null | undefined) => (v === '' || v === true ? SIDEBAR_KEY : v || null) });
  readonly label = input('Main');

  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly noTransition = signal(false);
  private backdrop: HTMLElement | null = null;
  private tip: HTMLElement | null = null;
  private readonly lockKey = nextId('m-sidebar');

  constructor() {
    afterNextRender(() => {
      const key = this.remember();
      if (!key || this.collapsed()) return;
      let saved: string | null = null;
      try { saved = localStorage.getItem(key); } catch { /* private mode */ }
      if (saved !== 'collapsed') return;
      this.noTransition.set(true);
      this.collapsed.set(true);
      requestAnimationFrame(() => requestAnimationFrame(() => this.noTransition.set(false)));
    });
    // The backdrop sits before the sidebar, as in the kit: a fixed element inside the sliding (transformed) sidebar would be clipped.
    afterRenderEffect(() => {
      const show = this.offcanvas() && this.open();
      if (!this.browser) return;
      const el = this.host.nativeElement;
      if (show && !this.backdrop) {
        this.backdrop = this.doc.createElement('div');
        this.backdrop.className = 'm-sidebar-backdrop';
        this.backdrop.addEventListener('click', () => this.open.set(false));
        el.before(this.backdrop);
        scrollLock(this.lockKey, true);
        el.querySelector<HTMLElement>('a, button, input, summary')?.focus();
      } else if (!show && this.backdrop) {
        this.backdrop.remove();
        this.backdrop = null;
        scrollLock(this.lockKey, false);
      }
    });
  }

  /** Collapses or expands the rail, saving it when remember is on. */
  toggleCollapsed(on = !this.collapsed()): void {
    this.collapsed.set(on);
    this.hideTip();
    const key = this.remember();
    if (key) { try { on ? localStorage.setItem(key, 'collapsed') : localStorage.removeItem(key); } catch { /* private mode */ } }
  }

  ngOnDestroy(): void {
    this.hideTip();
    if (this.backdrop) { this.backdrop.remove(); scrollLock(this.lockKey, false); }
  }

  protected onEscape(): void {
    this.hideTip();
    if (this.open()) this.open.set(false);
  }

  protected onClick(e: Event): void {
    const t = e.target as Element;
    // A group header in the collapsed rail expands the sidebar and opens the group.
    const sum = this.collapsed() ? t.closest?.('.m-sidebar-group > summary') : null;
    if (sum) {
      e.preventDefault();
      this.toggleCollapsed(false);
      (sum.parentElement as HTMLDetailsElement).open = true;
      return;
    }
    if (this.open() && t.closest?.('a[href]')) this.open.set(false);
  }

  // Names for the collapsed rail: a fixed tip on <body>, so the nav's overflow can't clip it.
  protected onHover(e: Event): void {
    const link = this.collapsed() ? (e.target as Element).closest?.('.m-sidebar-link, .m-sidebar-account, .m-sidebar-collapse') : null;
    if (!link) { this.hideTip(); return; }
    const name = link.querySelector('.m-sidebar-text')?.textContent?.trim();
    if (!name) { this.hideTip(); return; }
    if (this.tip?.dataset['for'] === name) return;
    this.hideTip();
    const r = link.getBoundingClientRect();
    this.tip = this.doc.createElement('div');
    this.tip.className = 'm-tip-float';
    this.tip.dataset['for'] = name;
    this.tip.textContent = name;
    this.tip.style.left = r.right + 10 + 'px';
    this.tip.style.top = r.top + r.height / 2 + 'px';
    this.doc.body.appendChild(this.tip);
  }

  protected hideTip(): void { this.tip?.remove(); this.tip = null; }
}

/** <button mSidebarCollapse>: the collapse button, anywhere inside the sidebar (usually its footer). */
@Component({
  selector: 'button[mSidebarCollapse]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: {
    class: 'm-sidebar-collapse', type: 'button',
    '[attr.aria-expanded]': '!sidebar.collapsed()',
    '[attr.aria-label]': 'sidebar.collapsed() ? "Expand sidebar" : "Collapse sidebar"',
    '(click)': 'sidebar.toggleCollapsed()',
  },
  template: `<m-icon name="chevrons-left" /> <span class="m-sidebar-text">{{ text() }}</span>`,
})
export class MSidebarCollapse {
  protected readonly sidebar = inject(MSidebar);
  readonly text = input('Collapse');
}

/** <button [mSidebarToggle]="nav">: the header button that opens an off-canvas sidebar (m-menu-toggle). */
@Component({
  selector: 'button[mSidebarToggle]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { class: 'm-header-box m-menu-toggle', type: 'button', '[attr.aria-expanded]': 'for().open()', '[attr.aria-label]': 'label()', '(click)': 'for().open.set(!for().open())' },
  template: `<m-icon name="menu" style="font-size:20px" />`,
})
export class MSidebarToggle {
  readonly for = input.required<MSidebar>({ alias: 'mSidebarToggle' });
  readonly label = input('Menu');
}

/** <m-sidebar-search placeholder="Search" kbd="/" />: the search box at the top of the nav. */
@Component({
  selector: 'm-sidebar-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-sidebar-search{display:contents}'],
  imports: [MIcon],
  template: `<label class="m-sidebar-search"><m-icon name="search" /><input class="m-input" type="search" [placeholder]="placeholder()" [attr.aria-label]="ariaLabel()" [value]="value()" (input)="value.set($any($event.target).value)" />@if (kbd()) {<kbd>{{ kbd() }}</kbd>}</label>`,
})
export class MSidebarSearch {
  readonly placeholder = input('Search');
  readonly ariaLabel = input('Search');
  readonly kbd = input<string>();
  readonly value = model('');
}

/** <button mSidebarAccount title="Shop Events" subtitle="Production"><span mSidebarLogo>SH</span></button>: workspace / account switcher row. */
@Component({
  selector: 'button[mSidebarAccount]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { '[attr.title]': 'null', class: 'm-sidebar-account', type: 'button' },
  template: `<ng-content /><span class="m-sidebar-text"><strong>{{ title() }}</strong>@if (subtitle()) {<small>{{ subtitle() }}</small>}</span>@if (icon()) { <m-icon [name]="icon()!" /> }`,
})
export class MSidebarAccount {
  readonly title = input('');
  readonly subtitle = input<string>();
  readonly icon = input<string | undefined>('chevron-down');
}

/** <span mSidebarLogo>SH</span>: the square workspace mark. */
@Directive({ selector: '[mSidebarLogo]', host: { class: 'm-sidebar-logo' } })
export class MSidebarLogo {}

/** <div mSidebarHeader>: top of the sidebar (search, workspace switcher). */
@Directive({ selector: '[mSidebarHeader]', host: { class: 'm-sidebar-header' } })
export class MSidebarHeader {}

/** <div mSidebarFooter>: bottom of the sidebar (account, help). */
@Directive({ selector: '[mSidebarFooter]', host: { class: 'm-sidebar-footer' } })
export class MSidebarFooter {}

/** <p mSidebarLabel>Main</p>. */
@Directive({ selector: '[mSidebarLabel]', host: { class: 'm-sidebar-label' } })
export class MSidebarLabel {}

/** <a mSidebarLink href="/users" icon="users" [active]="true">Users <m-badge>3</m-badge></a>. */
@Component({
  selector: 'a[mSidebarLink], button[mSidebarLink]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { class: 'm-sidebar-link', '[class.is-active]': 'active()', '[attr.aria-current]': 'active() ? "page" : null' },
  template: `@if (icon()) { <m-icon [name]="icon()!" /> } <span class="m-sidebar-text"><ng-content /></span><ng-content select="m-badge, [mBadge]" />`,
})
export class MSidebarLink {
  readonly icon = input<string>();
  readonly active = input(false, { transform: booleanAttribute });
}

/** <m-sidebar-group label="Catalog" icon="package" [open]="true"> <a href>…</a> </m-sidebar-group>. */
@Component({
  selector: 'm-sidebar-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-sidebar-group{display:contents}'],
  imports: [MIcon],
  template: `<details class="m-sidebar-group" [open]="open()">
    <summary class="m-sidebar-link">@if (icon()) { <m-icon [name]="icon()!" /> } <span class="m-sidebar-text">{{ label() }}</span> <ng-content select="m-badge, [mBadge]" /></summary>
    <div class="m-sidebar-sub"><ng-content /></div>
  </details>`,
})
export class MSidebarGroup {
  readonly label = input('');
  readonly icon = input<string>();
  readonly open = input(false, { transform: booleanAttribute });
}

/** <aside mAppAside title="Details" [(open)]>: the right-hand panel; open shows it under 1024px. */
@Component({
  selector: 'aside[mAppAside], m-app-aside',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-app-aside{display:block}'],
  host: { '[attr.title]': 'null', class: 'm-app-aside', '[class.is-open]': 'open()', '(document:keydown.escape)': 'open() && open.set(false)' },
  template: `@if (title()) { <p class="m-app-aside-title">{{ title() }}</p> }<ng-content />`,
})
export class MAppAside {
  readonly title = input<string>();
  readonly open = model(false);
}

/** <footer mAppFooter>. */
@Directive({ selector: 'footer[mAppFooter]', host: { class: 'm-app-footer' } })
export class MAppFooter {}

// ---------- master-detail ----------

/** <m-split [(detail)]>: list + detail; on phones detail=true shows the detail pane. */
@Component({
  selector: 'm-split, [mSplit]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-split{display:block}'],
  host: { class: 'm-split', '[class.is-detail]': 'detail()', '[style.--split-w]': 'listWidth() ?? null' },
  template: '<ng-content />',
})
export class MSplit {
  readonly detail = model(false);
  readonly listWidth = input<string>();
}

@Directive({ selector: '[mSplitList]', host: { class: 'm-split-list' } })
export class MSplitList {}

@Directive({ selector: '[mSplitHead]', host: { class: 'm-split-head' } })
export class MSplitHead {}

/** <button mSplitItem [active]>: opens the detail pane on phones when clicked. */
@Directive({
  selector: 'button[mSplitItem], a[mSplitItem]',
  host: { class: 'm-split-item', '[class.is-active]': 'active()', '[attr.type]': 'isButton ? "button" : null', '(click)': 'openDetail()' },
})
export class MSplitItem {
  readonly active = input(false, { transform: booleanAttribute });
  protected readonly split = inject(MSplit, { optional: true });
  protected readonly isButton = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';
  protected openDetail(): void { this.split?.detail.set(true); }
}

@Directive({ selector: '[mSplitDetail]', host: { class: 'm-split-detail' } })
export class MSplitDetail {}

/** <button mSplitBack>Back</button>: back to the list (phones only). */
@Component({
  selector: 'button[mSplitBack]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { class: 'm-btn m-btn-sm m-btn-ghost m-split-back', type: 'button', '(click)': 'closeDetail()' },
  template: `<m-icon name="arrow-left" /> <ng-content>Back</ng-content>`,
})
export class MSplitBack {
  protected readonly split = inject(MSplit, { optional: true });
  protected closeDetail(): void { this.split?.detail.set(false); }
}

// ---------- sign-in ----------

/** <main mAuth [split]> <div mAuthPanel>…</div> <form>…</form> </main>. */
@Component({
  selector: 'main[mAuth], m-auth-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-auth-layout{display:block}'],
  imports: [NgTemplateOutlet],
  host: { class: 'm-auth', '[class.m-auth-split]': 'split()' },
  template: `<ng-template #body><ng-content /></ng-template>
  @if (split()) {
    <div class="m-auth-panel"><ng-content select="[mAuthPanel]" /></div>
    <div class="m-auth-main"><ng-container [ngTemplateOutlet]="body" /></div>
  } @else {
    <ng-container [ngTemplateOutlet]="body" />
  }`,
})
export class MAuthLayout {
  readonly split = input(false, { transform: booleanAttribute });
}

// ---------- grid & flex ----------

/** <m-container size="sm|md|lg|xl|fluid">. */
@Component({
  selector: 'm-container, [mContainer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-container{display:block}'],
  host: { '[class]': 'cls()' },
  template: '<ng-content />',
})
export class MContainer {
  readonly size = input<'sm' | 'md' | 'lg' | 'xl' | 'fluid' | undefined>();
  protected readonly cls = computed(() => cx('m-container', this.size() && `m-container-${this.size()}`));
}

/** <m-grid [cols]="12|1–6|'auto'" min="200px" [gap]="0–6">. */
@Component({
  selector: 'm-grid, [mGrid]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-grid{display:block}'],
  host: { '[class]': 'cls()', '[style.--grid-min]': 'min() ?? null' },
  template: '<ng-content />',
})
export class MGrid {
  readonly cols = input<1 | 2 | 3 | 4 | 5 | 6 | 12 | 'auto' | `${number}` | undefined>();
  readonly min = input<string>();
  readonly gap = input<0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined>();
  protected readonly cls = computed(() => cx('m-grid', this.cols() != null && `m-grid-${this.cols()}`, this.gap() != null && `m-gap-${this.gap()}`));
}

/** <m-col [span]="12" [md]="6" [lg]="3">: a cell of a 12-column grid. */
@Component({
  selector: 'm-col, [mCol]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-col{display:block}'],
  host: { '[class]': 'cls()' },
  template: '<ng-content />',
})
export class MCol {
  readonly span = input<Span>();
  readonly sm = input<Span>();
  readonly md = input<Span>();
  readonly lg = input<Span>();
  readonly xl = input<Span>();
  protected readonly cls = computed(() =>
    cx(span('', this.span()), span('sm-', this.sm()), span('md-', this.md()), span('lg-', this.lg()), span('xl-', this.xl())));
}

/** <m-stack gap="sm|lg">: a vertical column with gaps. */
@Component({
  selector: 'm-stack, [mStack]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-stack{display:block}'],
  host: { '[class]': 'cls()' },
  template: '<ng-content />',
})
export class MStack {
  readonly gap = input<'sm' | 'lg' | undefined>();
  protected readonly cls = computed(() => cx('m-stack', this.gap() && `m-stack-${this.gap()}`));
}

/** <m-row justify="between|end" [nowrap]>: a wrapping row with gaps. */
@Component({
  selector: 'm-row, [mRow]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-row{display:block}'],
  host: { '[class]': 'cls()' },
  template: '<ng-content />',
})
export class MRow {
  readonly justify = input<'between' | 'end' | undefined>();
  readonly nowrap = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => cx('m-row', this.justify() && `m-row-${this.justify()}`, this.nowrap() && 'm-row-nowrap'));
}

export const M_LAYOUT = [
  MHeaderSearch,
  MShell, MAppHeader, MHeaderBrand, MHeaderNav, MHeaderSpacer, MHeaderBox, MApp, MPage, MPageHeader,
  MSidebar, MSidebarHeader, MSidebarFooter, MSidebarLabel, MSidebarLink, MSidebarGroup, MSidebarCollapse, MSidebarToggle,
  MSidebarSearch, MSidebarAccount, MSidebarLogo, MAppAside, MAppFooter,
  MSplit, MSplitList, MSplitHead, MSplitItem, MSplitDetail, MSplitBack, MAuthLayout,
  MContainer, MGrid, MCol, MStack, MRow,
] as const;
