import {
  ChangeDetectionStrategy, Component, Directive, ElementRef, ViewEncapsulation,
  afterRenderEffect, booleanAttribute, computed, inject, input, numberAttribute, output, signal, viewChildren,
} from '@angular/core';
import { cx } from './core/core';
import { MIcon } from './icon';
import { ThemeService } from './overlays';
import type { Theme } from './core/core';

// ---------- layout parts ----------

/** <div mLayoutAside [left]>: main column + a side column (.m-layout-aside, .is-left puts the aside first). */
@Directive({ selector: '[mLayoutAside]', host: { class: 'm-layout-aside', '[class.is-left]': 'left()' } })
export class MLayoutAside {
  readonly left = input(false, { transform: booleanAttribute });
}

/**
 * <nav mNavVertical aria-label="Settings"> <span mMenuLabel>Workspace</span> <a mNavLink icon="settings" active>General</a> </nav>
 * .m-nav-vertical: a settings-style side menu.
 */
@Directive({ selector: 'nav[mNavVertical]', host: { class: 'm-nav-vertical' } })
export class MNavVertical {}

/** <a mNavLink icon="users" [active] [danger]>: a link in .m-nav-vertical. */
@Component({
  selector: 'a[mNavLink], button[mNavLink]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { '[class.is-active]': 'active()', '[class.is-danger]': 'danger()', '[attr.aria-current]': 'active() ? "page" : null' },
  template: `@if (icon()) { <m-icon [name]="icon()!" /> } <ng-content />`,
})
export class MNavLink {
  readonly icon = input<string>();
  readonly active = input(false, { transform: booleanAttribute });
  readonly danger = input(false, { transform: booleanAttribute });
}

/** <span mMenuLabel>: a small caps label in menus and vertical navs. */
@Directive({ selector: '[mMenuLabel]', host: { class: 'm-menu-label' } })
export class MMenuLabel {}

/** <fieldset mFieldset legend="Deployment">: a framed group of fields. */
@Component({
  selector: 'fieldset[mFieldset]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'm-fieldset' },
  template: `@if (legend()) { <legend>{{ legend() }}</legend> }<ng-content />`,
})
export class MFieldset {
  readonly legend = input<string>();
}

/** <m-form-section title="Workspace" description="Shown in emails" [danger]>fields</m-form-section>: a settings row. */
@Component({
  selector: 'm-form-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-form-section{display:grid}'],
  host: { '[attr.title]': 'null', class: 'm-form-section', '[class.is-danger]': 'danger()' },
  template: `<div><h3>{{ title() }}</h3>@if (description()) {<p>{{ description() }}</p>}</div><div [class]="stack() ? 'm-stack' : ''"><ng-content /></div>`,
})
export class MFormSection {
  readonly title = input('');
  readonly description = input<string>();
  readonly danger = input(false, { transform: booleanAttribute });
  readonly stack = input(true, { transform: booleanAttribute });
}

/** <div mToolbar>: the bar above a table (search, filters, actions). */
@Directive({ selector: '[mToolbar]', host: { class: 'm-toolbar' } })
export class MToolbar {}

/** <div mFilterRow>: filters that scope a dashboard. */
@Directive({ selector: '[mFilterRow]', host: { class: 'm-filter-row' } })
export class MFilterRow {}

/** <span mSpacer>: pushes what follows to the end of a row. */
@Directive({ selector: '[mSpacer]', host: { class: 'm-spacer' } })
export class MSpacer {}

// ---------- scroll ----------

/**
 * <div mScrollArea fade thin auto snap x none label="Event log">: Megh scrollbars.
 * x makes a horizontal strip (.m-scroll-x); keyboard focusable so it scrolls with arrows.
 */
@Directive({
  selector: '[mScrollArea]',
  host: {
    tabindex: '0',
    '[class]': 'cls()',
    '[attr.aria-label]': 'label() ?? null',
  },
})
export class MScrollArea {
  readonly x = input(false, { transform: booleanAttribute });
  readonly snap = input(false, { transform: booleanAttribute });
  readonly fade = input(false, { transform: booleanAttribute });
  readonly thin = input(false, { transform: booleanAttribute });
  readonly auto = input(false, { transform: booleanAttribute });
  readonly none = input(false, { transform: booleanAttribute });
  readonly label = input<string>();
  protected readonly cls = computed(() => cx(
    this.x() ? 'm-scroll-x' : 'm-scroll-area', this.snap() && 'm-scroll-snap', this.fade() && 'm-scroll-fade',
    this.thin() && 'm-scroll-thin', this.auto() && 'm-scroll-auto', this.none() && 'm-scroll-none',
  ));
}

/** <m-scroll-progress />: the reading-progress line under the header (CSS scroll-driven, no JS). */
@Component({
  selector: 'm-scroll-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-scroll-progress{display:contents}'],
  template: '<span class="m-scroll-progress" aria-hidden="true"></span>',
})
export class MScrollProgress {}

// ---------- nav ----------

/** <m-steps [steps]="['Account', 'Database', 'Messaging', 'Deploy']" [current]="2" />: .m-steps; earlier steps are done. */
@Component({
  selector: 'm-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-steps{display:contents}'],
  template: `<ol class="m-steps">@for (s of steps(); track $index) {<li [class.is-done]="$index < current()" [class.is-active]="$index === current()" [attr.aria-current]="$index === current() ? 'step' : null">{{ s }}</li>}</ol>`,
})
export class MSteps {
  readonly steps = input<string[]>([]);
  readonly current = input(0, { transform: numberAttribute });
}

// ---------- badges & banners ----------

/** <m-banner icon="eye" [dismissible] (dismiss)="…">text <a href>Stop</a></m-banner>: a full-width notice strip. */
@Component({
  selector: 'm-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-banner{display:contents}'],
  imports: [MIcon],
  template: `@if (!closed()) {
    <div class="m-banner" [class]="tone() ? 'is-' + tone() : ''" [attr.style]="rounded() ? 'border-radius:var(--radius-btn)' : null" role="status">
      @if (icon()) { <m-icon [name]="icon()!" /> } <span><ng-content /></span> <ng-content select="a, button, [mBannerAction]" />
      @if (dismissible()) { <button type="button" class="m-toast-close" aria-label="Dismiss" (click)="closed.set(true); dismiss.emit()"><m-icon name="x" /></button> }
    </div>
  }`,
})
export class MBanner {
  readonly icon = input<string>();
  readonly tone = input<string>();
  readonly rounded = input(false, { transform: booleanAttribute });
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismiss = output<void>();
  protected readonly closed = signal(false);
}

/** <m-delta value="12%" trend="good|bad|flat" />: ▲ / ▼ change next to a figure. */
@Component({
  selector: 'm-delta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'm-delta', '[class.is-good]': 'trend() === "good"', '[class.is-bad]': 'trend() === "bad"', '[class.is-flat]': 'trend() === "flat"' },
  template: `{{ arrow() }} {{ value() }}<ng-content />`,
})
export class MDelta {
  readonly value = input<string | number>('');
  readonly trend = input<'good' | 'bad' | 'flat'>('good');
  /** Direction of the arrow (defaults: good = up, bad = up for "more failures"; set it to be sure). */
  readonly dir = input<'up' | 'down' | 'none' | undefined>();
  protected readonly arrow = computed(() => {
    const d = this.dir() ?? (this.trend() === 'flat' ? 'none' : 'up');
    return d === 'up' ? '▲' : d === 'down' ? '▼' : '–';
  });
}

// ---------- feedback ----------

/** <m-loading-overlay [show]="busy" title="Refreshing" text="Fetching the latest numbers" />: inside a position:relative card. */
@Component({
  selector: 'm-loading-overlay',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-loading-overlay{display:contents}'],
  template: `<div class="m-loading-overlay" role="status" [hidden]="!show()"><span [class]="spinnerCls()"></span>@if (title()) {<span>{{ title() }}</span>}@if (text()) {<span class="m-muted">{{ text() }}</span>}</div>`,
})
export class MLoadingOverlay {
  readonly show = input(false, { transform: booleanAttribute });
  /** Bold line under the spinner (none by default, as in React and Vue). */
  readonly title = input<string>();
  readonly text = input<string>();
  readonly spinner = input<'ring' | 'comet' | 'dual' | 'pulse' | 'orbit' | 'radar'>('comet');
  protected readonly spinnerCls = computed(() => cx(this.spinner() === 'ring' ? 'm-spinner' : `m-spinner-${this.spinner()}`, 'm-spinner-lg'));
}

// ---------- data display ----------

/** <ul mTimeline> <li mTimelineItem time="12:04" tone="success">…</li> </ul>: also on <ol>. */
@Directive({ selector: 'ul[mTimeline], ol[mTimeline]', host: { class: 'm-timeline' } })
export class MTimeline {}

@Component({
  selector: 'li[mTimelineItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'tone() ? "is-" + tone() : ""' },
  template: `@if (time()) {<span class="m-timeline-time">{{ time() }}</span>}<ng-content />`,
})
export class MTimelineItem {
  readonly time = input<string>();
  readonly tone = input<'success' | 'danger' | 'warning' | 'muted' | undefined>();
}

/** <ul mList> <li mListItem [unread]> <a mListLink>…<span mListMeta>2h</span></a> </li> </ul>. */
@Directive({ selector: 'ul[mList], ol[mList]', host: { class: 'm-list' } })
export class MList {}

@Directive({ selector: 'li[mListItem]', host: { '[class.is-unread]': 'unread()' } })
export class MListItem {
  readonly unread = input(false, { transform: booleanAttribute });
}

@Directive({ selector: '[mListLink]', host: { class: 'm-list-link' } })
export class MListLink {}

@Directive({ selector: '[mListMeta]', host: { class: 'm-list-meta' } })
export class MListMeta {}

/** <ol mChecklist> <li mChecklistItem title="Start a worker" state="active">text<button …/></li> </ol>: onboarding steps. */
@Directive({ selector: 'ol[mChecklist], ul[mChecklist]', host: { class: 'm-checklist' } })
export class MChecklist {}

@Component({
  selector: 'li[mChecklistItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null', '[class.is-done]': 'state() === "done"', '[class.is-active]': 'state() === "active"' },
  template: `<div><strong>{{ title() }}</strong><p>{{ text() }}<ng-content select="[mChecklistText]" /></p></div><ng-content />`,
})
export class MChecklistItem {
  readonly title = input('');
  readonly text = input<string>();
  readonly state = input<'done' | 'active' | undefined>();
}

/** <m-divider>or</m-divider>: a rule with optional text in the middle. */
@Component({
  selector: 'm-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-divider{display:flex}'],
  host: { class: 'm-divider', role: 'separator' },
  template: '<ng-content />',
})
export class MDivider {}

/** <m-uptime label="API" [days]="['ok', 'degraded', …]" [titles]="[…]" />: the status-page strip. */
@Component({
  selector: 'm-uptime',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-uptime{display:contents}'],
  template: `<div class="m-uptime" [class]="cls()" role="img" [attr.aria-label]="ariaLabel()">@for (d of days(); track $index) {<i [class]="d === 'ok' ? '' : 'is-' + d" [attr.title]="titles()[$index] ?? null"></i>}</div>
  @if (scale()) {<div class="m-uptime-scale"><span>{{ scale()![0] }}</span><span>{{ scale()![1] }}</span></div>}`,
})
export class MUptime {
  readonly days = input<Array<'ok' | 'degraded' | 'down'>>([]);
  readonly titles = input<string[]>([]);
  readonly ariaLabel = input('');
  readonly scale = input<[string, string] | undefined>();
  readonly class = input('');
  protected readonly cls = computed(() => cx('m-uptime', this.class()));
}

// ---------- CSS charts ----------

/** <m-bars [values]="[30, 45, 38]" />: tiny CSS column chart (heights relative to the max). */
@Component({
  selector: 'm-bars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-bars{display:contents}'],
  template: `<div class="m-bars" role="img" [attr.aria-label]="label() ?? null">@for (h of heights(); track $index) {<div class="m-bar" [style.height.%]="h"></div>}</div>`,
})
export class MBars {
  readonly values = input<number[]>([]);
  readonly label = input<string>();
  protected readonly heights = computed(() => { const max = Math.max(...this.values(), 0) || 1; return this.values().map((v) => Math.round((v / max) * 100)); });
}

export interface HBarItem { label: string; value: number; display?: string; muted?: boolean }

/** <m-hbars [items]="[{ label: 'reserve-stock', value: 412 }]" />: ranked horizontal bars (.m-hbars). */
@Component({
  selector: 'm-hbars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-hbars{display:contents}'],
  template: `<div class="m-hbars" [class.is-glass]="glass()">@for (it of rows(); track it.label) {
    <div class="m-hbar" [class.is-muted]="it.muted"><span class="m-hbar-label">{{ it.label }}</span><span class="m-hbar-track"><span class="m-hbar-fill" [style.width.%]="it.w"></span></span><span class="m-hbar-value">{{ it.display ?? it.value }}</span></div>
  }</div>`,
})
export class MHBars {
  readonly items = input<HBarItem[]>([]);
  readonly glass = input(false, { transform: booleanAttribute });
  protected readonly rows = computed(() => {
    const max = Math.max(...this.items().map((i) => i.value), 0) || 1;
    return this.items().map((i) => ({ ...i, w: Math.round((i.value / max) * 100) }));
  });
}

export interface SegmentItem { label: string; value: number; slot?: number | string }

/** <m-segments [items]="[{ label: 'Done', value: 912, slot: 'success' }]" thin />: one whole split into parts. */
@Component({
  selector: 'm-segments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-segments{display:block}'],
  template: `<div [class]="thin() ? 'm-segments m-segments-thin' : 'm-segments'" role="img" [attr.aria-label]="aria()">
    @for (p of parts(); track p.label) {
      <div #seg [class]="p.cls" [style.flex]="p.value + ' 1 0'" tabindex="0" [attr.aria-label]="p.label + ': ' + p.value + ', ' + p.share + '%'">{{ thin() ? '' : p.share + '%' }}</div>
    }
  </div>
  @if (legend()) {
    <ul class="m-chart-legend" style="margin-top:.65rem">@for (p of parts(); track p.label) {<li [class]="'m-s-' + p.slot"><span class="m-chart-key"></span><span>{{ p.label }}</span></li>}</ul>
  }`,
})
export class MSegments {
  readonly items = input<SegmentItem[]>([]);
  readonly thin = input(false, { transform: booleanAttribute });
  readonly legend = input(true, { transform: booleanAttribute });
  private readonly segs = viewChildren<ElementRef<HTMLElement>>('seg');
  protected readonly parts = computed(() => {
    const total = this.items().reduce((a, i) => a + i.value, 0) || 1;
    return this.items().filter((i) => i.value > 0).map((i, n) => {
      const slot = i.slot ?? n + 1;
      return { ...i, slot, share: Math.round((i.value / total) * 100), cls: cx('m-segment', `m-s-${slot}`, String(slot) === 'warning' && 'is-dark-text') };
    });
  });
  protected readonly aria = computed(() => this.parts().map((p) => `${p.label} ${p.share}%`).join(', '));
  constructor() {
    // A block too narrow for its label prints none (as the charts widget does).
    afterRenderEffect(() => { for (const s of this.segs()) { const el = s.nativeElement; el.classList.toggle('is-tight', el.scrollWidth > el.clientWidth + 1); } });
  }
}

/** <m-sparkline [values]="[…]" label="Events" />: the de-emphasised trend line with the end dot. */
@Component({
  selector: 'm-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-sparkline{display:block;position:relative}'],
  template: `<svg class="m-sparkline" viewBox="0 0 120 32" preserveAspectRatio="none" role="img" [attr.aria-label]="aria()">
    <path class="m-chart-area" [attr.d]="path() + 'L120,32L0,32Z'" />
    <path class="m-chart-line" [attr.d]="path()" vector-effect="non-scaling-stroke" />
  </svg>
  <span [style]="dot()"></span>`,
})
export class MSparkline {
  readonly values = input<number[]>([]);
  readonly label = input('Trend');
  private readonly pts = computed(() => {
    const v = this.values(), n = v.length;
    if (n < 2) return [[0, 16], [120, 16]];
    const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
    return v.map((x, i) => [(i / (n - 1)) * 120, 32 - 3 - ((x - lo) / span) * 26]);
  });
  protected readonly path = computed(() => this.pts().map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(''));
  protected readonly aria = computed(() => { const v = this.values(); return `${this.label()}: ${v[0] ?? ''} to ${v[v.length - 1] ?? ''}`; });
  protected readonly dot = computed(() => {
    const last = this.pts()[this.pts().length - 1];
    return `position:absolute;width:8px;height:8px;border-radius:99px;background:var(--series-1);box-shadow:0 0 0 2px var(--chart-surface);right:-4px;top:calc(${(last[1] / 32) * 100}% - 4px)`;
  });
}

export interface LegendItem { label: string; slot: number | string; meta?: string }

/** <m-chart-legend [items]="[{ label: 'web-1', slot: 1 }]" />: a static legend (.m-chart-legend). */
@Component({
  selector: 'm-chart-legend',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-chart-legend{display:contents}'],
  template: `<ul class="m-chart-legend" [attr.aria-label]="label() ?? null">@for (it of items(); track $index) {<li [class]="'m-s-' + it.slot"><span class="m-chart-key"></span>@if (it.meta) {<span class="m-mono m-text-xs">{{ it.meta }}</span> }{{ it.label }}</li>}</ul>`,
})
export class MChartLegend {
  readonly items = input<LegendItem[]>([]);
  readonly label = input<string>();
}

// ---------- page patterns ----------

export interface RecordMeta { icon?: string; text: string }

/**
 * <m-record-header title="worker-3" icon="server" [meta]="[{ icon: 'globe', text: 'ap-southeast-5' }]">
 *   <m-badge mRecordBadge variant="success">Running</m-badge>
 *   <button mButton size="sm">Logs</button>
 * </m-record-header>
 */
@Component({
  selector: 'm-record-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-record-header{display:grid}'],
  imports: [MIcon],
  host: { '[attr.title]': 'null', class: 'm-record-head' },
  template: `@if (icon()) {<span class="m-stat-icon" style="width:3.25rem;height:3.25rem;font-size:1.4rem"><m-icon [name]="icon()!" /></span>}<ng-content select="[mRecordIcon]" />
  <div>
    <h3 class="m-record-title">{{ title() }} <ng-content select="[mRecordBadge]" /></h3>
    @if (meta().length) {<div class="m-record-meta">@for (m of meta(); track $index) {<span>@if (m.icon) {<m-icon [name]="m.icon" />} {{ m.text }}</span>}</div>}
  </div>
  <div class="m-row"><ng-content /></div>`,
})
export class MRecordHeader {
  readonly title = input('');
  readonly icon = input<string>();
  readonly meta = input<RecordMeta[]>([]);
}

/** <m-error-page code="404" title="This page drifted off" text="…" detail="GET /x · request id …">actions</m-error-page>. */
@Component({
  selector: 'm-error-page',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-error-page{display:contents}'],
  template: `<div class="m-error-page">
    <div class="m-error-code">{{ code() }}</div>
    <h1>{{ title() }}</h1>
    @if (text()) {<p>{{ text() }}</p>}
    <div class="m-row" style="justify-content:center"><ng-content /></div>
    @if (detail()) {<code>{{ detail() }}</code>}
  </div>`,
})
export class MErrorPage {
  readonly code = input<string | number>('404');
  readonly title = input('');
  readonly text = input<string>();
  readonly detail = input<string>();
}

// ---------- files ----------

/** <ul mFileList> <li mFileItem name="users.csv" meta="140 rows · CSV" kind="sheet">button</li> </ul>: a downloads page. */
@Directive({ selector: 'ul[mFileList]', host: { class: 'm-download-list' } })
export class MFileList {}

@Component({
  selector: 'li[mFileItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  template: `<span class="m-file-thumb" [class]="kind() ? 'is-' + kind() : ''"><m-icon [name]="icon()" /></span><span><strong class="m-text-strong">{{ name() }}</strong><span class="m-muted m-text-sm" style="display:block">{{ meta() }}</span>@if (progress() != null) {<div class="m-progress"><span [style.width.%]="progress()"></span></div>}</span><ng-content />`,
})
export class MFileItem {
  readonly name = input('');
  readonly meta = input('');
  readonly kind = input<'sheet' | 'pdf' | 'zip' | undefined>();
  readonly icon = input('file');
  /** 0-100 while preparing; null hides the bar. */
  readonly progress = input<number | null | undefined>(null);
}

// ---------- code & theme ----------

/** <m-code>npx megh dev</m-code>: inline code. */
@Component({
  selector: 'm-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-code{display:contents}'],
  template: '<code><ng-content /></code>',
})
export class MCode {}

/** <m-theme-select />: System / Light / Dark as a button group (or segmented="true"). */
@Component({
  selector: 'm-theme-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-theme-select{display:contents}'],
  imports: [MIcon],
  template: `<div [class]="segmented() ? 'm-segmented' : 'm-btn-group'" role="group" [attr.aria-label]="label()">
    @for (o of options; track o.value) {
      <button type="button" [class]="segmented() ? '' : 'm-btn'" [class.is-active]="theme.theme() === o.value" [attr.aria-pressed]="theme.theme() === o.value" (click)="theme.set(o.value)">@if (o.icon) {<m-icon [name]="o.icon" />} {{ o.label }}</button>
    }
  </div>`,
})
export class MThemeSelect {
  readonly segmented = input(false, { transform: booleanAttribute });
  readonly label = input('Theme');
  protected readonly theme = inject(ThemeService);
  protected readonly options: Array<{ value: Theme; label: string; icon?: string }> = [
    { value: 'system', label: 'System' }, { value: 'light', label: 'Light', icon: 'sun' }, { value: 'dark', label: 'Dark', icon: 'moon' },
  ];
}

export const M_DISPLAY = [
  MLayoutAside, MNavVertical, MNavLink, MMenuLabel, MFieldset, MFormSection, MToolbar, MFilterRow, MSpacer,
  MScrollArea, MScrollProgress, MSteps, MBanner, MDelta, MLoadingOverlay,
  MTimeline, MTimelineItem, MList, MListItem, MListLink, MListMeta, MChecklist, MChecklistItem, MDivider, MUptime,
  MBars, MHBars, MSegments, MSparkline, MChartLegend, MRecordHeader, MErrorPage, MFileList, MFileItem, MCode, MThemeSelect,
] as const;
