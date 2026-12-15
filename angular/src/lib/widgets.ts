import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, ViewEncapsulation,
  Directive, afterNextRender, afterRenderEffect, booleanAttribute, computed, contentChild, forwardRef, inject, input, output, signal, untracked, viewChild,
} from '@angular/core';
import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  buildPickerInputs, buildUploaderMarkup, loadWidget,
  type CalendarConfig, type CalendarEvent, type CalendarInstance, type ChartConfig, type ChartInstance,
  type CsvParseResult, type DataTableInstance, type DataTableOptions, type ImporterInstance, type ImporterOptions, type PickerOptions, type UploaderInstance, type UploaderOptions,
} from './core/core';

/**
 * Shared plumbing: the widget lives in a host element Angular renders empty
 * and never touches again. Widgets load on the client only, after render.
 */
function widgetHost() {
  const browser = isPlatformBrowser(inject(PLATFORM_ID));
  const destroyRef = inject(DestroyRef);
  let destroyed = false;
  destroyRef.onDestroy(() => { destroyed = true; });
  return { browser, isDestroyed: () => destroyed, onDestroy: (fn: () => void) => destroyRef.onDestroy(fn) };
}

/** Re-dispatches the widget's `megh:*` DOM events to outputs. */
function relay(el: HTMLElement, map: Record<string, (detail: any, e: CustomEvent) => void>): () => void {
  const entries = Object.entries(map).map(([name, fn]) => {
    const h = (e: Event) => fn((e as CustomEvent).detail, e as CustomEvent);
    el.addEventListener(name, h);
    return () => el.removeEventListener(name, h);
  });
  return () => entries.forEach((off) => off());
}

// ---------- chart ----------

/** Marks controls for the chart head: <m-segmented mChartActions …/>. */
@Directive({ selector: '[mChartActions]' })
export class MChartActions {}

/**
 * <m-chart title="Requests" subtitle="Per day" [config]="{ type: 'line', labels, series }" />
 * Updates in place when config changes; colours follow the theme without a re-render.
 */
@Component({
  selector: 'm-chart',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-chart{display:block}'],
  host: { class: 'm-chart', role: 'figure', '[attr.aria-label]': 'title() ?? null' },
  template: `<ng-template #heading>@if (title()) {<h3 class="m-chart-title">{{ title() }}</h3>}@if (subtitle()) {<p class="m-chart-subtitle">{{ subtitle() }}</p>}</ng-template>
  @if (title() || subtitle() || hasActions()) {
    <figcaption class="m-chart-head">@if (hasActions()) {<div><ng-container [ngTemplateOutlet]="heading" /></div><div class="m-chart-actions"><ng-content select="[mChartActions]" /></div>} @else {<ng-container [ngTemplateOutlet]="heading" />}</figcaption>
  }
  <div #host></div>`,
})
export class MChart {
  readonly config = input.required<ChartConfig>();
  readonly title = input<string>();
  readonly subtitle = input<string>();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private readonly actions = contentChild(MChartActions);
  protected readonly hasActions = computed(() => !!this.actions());
  private chart: ChartInstance | null = null;
  readonly instance = signal<ChartInstance | null>(null);

  constructor() {
    const w = widgetHost();
    afterRenderEffect(() => {
      const cfg = this.config();
      if (!w.browser) return;
      if (this.chart) { this.chart.update(cfg); return; }
      void loadWidget.chart().then((meghChart) => {
        if (w.isDestroyed() || this.chart) return;
        this.chart = meghChart(this.host().nativeElement, untracked(this.config));
        this.instance.set(this.chart);
      });
    });
    w.onDestroy(() => this.chart?.destroy());
  }
}

// ---------- data table ----------

/**
 * <m-data-table [options]="{ columns, rows, selectable: true, bulkActions }" (bulk)="…" (rowClick)="…" />
 * A new options object rebuilds the table; [rows] alone just swaps the data.
 */
@Component({
  selector: 'm-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-data-table{display:block}'],
  template: '<div #host></div>',
})
export class MDataTable<R = any> {
  readonly options = input.required<DataTableOptions<R>>();
  readonly rows = input<R[] | undefined>();
  readonly stateChange = output<{ page: number; pageSize: number; sort?: string; dir?: string; search: string; filters: Record<string, string>; total: number }>();
  readonly bulk = output<{ action: string; ids: unknown[] | null; rows: R[]; allMatching: boolean }>();
  readonly action = output<{ action: string }>();
  readonly rowClick = output<{ row: R; id: string }>();
  readonly instance = signal<DataTableInstance | null>(null);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private table: DataTableInstance | null = null;
  private builtFor: DataTableOptions<R> | null = null;

  constructor() {
    const w = widgetHost();
    let off = () => {};
    afterRenderEffect(() => {
      const opts = this.options();
      const rows = this.rows();
      if (!w.browser) return;
      if (this.table && this.builtFor === opts) { if (rows) this.table.setRows(rows); return; }
      void loadWidget.dataTable().then((meghDataTable) => {
        if (w.isDestroyed()) return;
        this.table?.destroy();
        off();
        const el = this.host().nativeElement;
        el.textContent = '';
        this.builtFor = opts;
        this.table = meghDataTable(el, { ...opts, ...(rows ? { rows } : {}) } as DataTableOptions);
        this.instance.set(this.table);
        off = relay(el, {
          'megh:datatable-change': (d) => this.stateChange.emit(d),
          'megh:datatable-bulk': (d) => this.bulk.emit(d),
          'megh:datatable-action': (d) => this.action.emit(d),
          'megh:datatable-row': (d) => this.rowClick.emit(d),
        });
      });
    });
    w.onDestroy(() => { off(); this.table?.destroy(); });
  }
}

// ---------- date picker ----------

export type PickerValue = string | { start: string; end: string };
type PickerApi = { refresh?(): void; open?(): void; close?(): void };

/**
 * <m-date-picker kind="date|datetime|time|range" [(ngModel)]="when" placeholder="Pick a date" clearable />
 * The native input keeps the ISO value (forms, min/max, required work). A
 * range's value is { start, end }.
 */
@Component({
  selector: 'm-date-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-date-picker{display:block}'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MDatePicker), multi: true }],
  template: '<span #host></span>',
})
export class MDatePicker implements ControlValueAccessor {
  readonly kind = input<PickerOptions['kind']>('date');
  readonly inline = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string>();
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly weekStart = input<0 | 1 | undefined>();
  readonly locale = input<string>();
  readonly hour12 = input(false, { transform: booleanAttribute });
  readonly disable = input<'weekends' | undefined>();
  readonly presets = input<'past' | 'future' | undefined>();
  readonly rangeUnit = input<'night' | undefined>();
  readonly oneMonth = input(false, { transform: booleanAttribute });
  readonly min = input<string>();
  readonly max = input<string>();
  readonly step = input<number | undefined>();
  readonly required = input(false, { transform: booleanAttribute });
  readonly name = input<string>();
  readonly endName = input<string>();
  readonly inputId = input<string | undefined>(undefined, { alias: 'id' });
  /** aria-label for the native input (inline pickers have no visible label). */
  readonly ariaLabel = input<string>();
  /** Fires with the new value (also without forms). */
  readonly valueChange = output<PickerValue>();

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private input: HTMLInputElement | null = null;
  private end: HTMLInputElement | null = null;
  private api: PickerApi | null = null;
  private pending: PickerValue | null = null;
  private disabled = false;
  private onChange: (v: PickerValue) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    const w = widgetHost();
    afterNextRender(() => {
      void loadWidget.picker().then((meghPicker) => {
        if (w.isDestroyed()) return;
        const { input, end } = buildPickerInputs(this.host().nativeElement, {
          kind: this.kind(), inline: this.inline(), placeholder: this.placeholder(), clearable: this.clearable(),
          weekStart: this.weekStart(), locale: this.locale(), hour12: this.hour12(), disable: this.disable(),
          presets: this.presets(), rangeUnit: this.rangeUnit(), oneMonth: this.oneMonth(), min: this.min(), max: this.max(),
          step: this.step(), required: this.required(), name: this.name(), endName: this.endName(), id: this.inputId(), disabled: this.disabled,
        });
        this.input = input;
        this.end = end;
        if (this.ariaLabel()) input.setAttribute('aria-label', this.ariaLabel()!);
        if (this.pending != null) this.apply(this.pending);
        const emit = () => {
          const v: PickerValue = this.end ? { start: input.value, end: this.end.value } : input.value;
          this.onChange(v);
          this.valueChange.emit(v);
        };
        input.addEventListener('change', emit);
        end?.addEventListener('change', emit);
        input.addEventListener('blur', () => this.onTouched());
        this.api = meghPicker(input) as PickerApi | null;
      });
    });
  }

  private apply(v: PickerValue | null): void {
    if (!this.input) { this.pending = v; return; }
    if (this.end) {
      const r = (v && typeof v === 'object' ? v : { start: (v as string) ?? '', end: '' });
      this.input.value = r.start ?? '';
      this.end.value = r.end ?? '';
    } else {
      this.input.value = typeof v === 'string' ? v : '';
    }
    this.api?.refresh?.();
  }

  writeValue(v: PickerValue | null): void { this.apply(v); }
  registerOnChange(fn: (v: PickerValue) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void {
    this.disabled = d;
    if (this.input) { this.input.disabled = d; this.api?.refresh?.(); }
  }
}

// ---------- calendar ----------

/**
 * <m-calendar [config]="{ view: 'week', calendars }" [events]="events" (eventClick)="…" (slotClick)="…" />
 */
@Component({
  selector: 'm-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-calendar{display:block}'],
  template: '<div #host></div>',
})
export class MCalendar {
  readonly config = input<CalendarConfig>({});
  readonly events = input<CalendarEvent[] | undefined>();
  /** A click on an event. Call detail.preventDefault() to skip the built-in popover. */
  readonly eventClick = output<{ event: CalendarEvent; preventDefault: () => void }>();
  readonly slotClick = output<{ start: string; end: string; allDay: boolean; date: string }>();
  readonly action = output<{ action: string; event: CalendarEvent }>();
  readonly viewChange = output<{ view: string; date: string; from: string; to: string }>();
  readonly instance = signal<CalendarInstance | null>(null);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private cal: CalendarInstance | null = null;
  private builtFor: CalendarConfig | null = null;

  constructor() {
    const w = widgetHost();
    let off = () => {};
    afterRenderEffect(() => {
      const cfg = this.config();
      const events = this.events();
      if (!w.browser) return;
      if (this.cal && this.builtFor === cfg) { if (events) this.cal.setEvents(events); return; }
      void loadWidget.calendar().then((meghCalendar) => {
        if (w.isDestroyed()) return;
        this.cal?.destroy();
        off();
        const el = this.host().nativeElement;
        el.textContent = '';
        this.builtFor = cfg;
        this.cal = meghCalendar(el, { ...cfg, ...(events ? { events } : {}) });
        this.instance.set(this.cal);
        off = relay(el, {
          'megh:calendar-event': (d, e) => this.eventClick.emit({ event: d.event, preventDefault: () => e.preventDefault() }),
          'megh:calendar-slot': (d) => this.slotClick.emit(d),
          'megh:calendar-action': (d) => this.action.emit(d),
          'megh:calendar-change': (d) => this.viewChange.emit(d),
        });
      });
    });
    w.onDestroy(() => { off(); this.cal?.destroy(); });
  }
}

// ---------- uploader ----------

/**
 * <m-uploader [options]="{ url: '/upload', accept: 'image/*', maxSize: '5MB', multiple: true }"
 *   title="Drop files here" hint="PNG or PDF, up to 5 MB" (uploaded)="…" />
 * Without url / upload the files stay in the input and post with the form (give it a name).
 */
@Component({
  selector: 'm-uploader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-uploader{display:block}'],
  template: '<div #host></div>',
})
export class MUploader {
  readonly options = input<UploaderOptions>({});
  readonly title = input<string>();
  readonly hint = input<string>();
  readonly name = input<string>();
  readonly compact = input(false, { transform: booleanAttribute });
  /** Sprite icon in the drop zone (default upload), e.g. "paperclip" for a compact one. */
  readonly icon = input<string>();
  readonly fileAdded = output<{ file: unknown }>();
  readonly uploaded = output<{ file: unknown; result: unknown }>();
  readonly uploadError = output<{ file: unknown; error: string }>();
  readonly removed = output<{ file: unknown }>();
  readonly done = output<{ files: unknown[] }>();
  readonly instance = signal<UploaderInstance | null>(null);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  constructor() {
    const w = widgetHost();
    let off = () => {};
    afterNextRender(() => {
      void loadWidget.files().then(({ uploader }) => {
        if (w.isDestroyed()) return;
        const el = this.host().nativeElement;
        buildUploaderMarkup(el, { title: this.title(), hint: this.hint(), name: this.name(), compact: this.compact() });
        const ic = this.icon();
        if (ic) el.querySelector('.m-dropzone use')?.setAttribute('href', `#i-${ic}`);
        if (this.compact()) {
          // compact zone: <span><strong>title</strong> <span hint></span></span>, as in the kit
          const zone = el.querySelector('.m-dropzone')!, strong = zone.querySelector('strong')!, hintEl = zone.querySelector('[data-uploader-hint]')!;
          const wrap = document.createElement('span');
          strong.before(wrap);
          wrap.append(strong, ' ', hintEl);
        }
        this.instance.set(uploader(el, this.options()));
        off = relay(el, {
          'megh:file-added': (d) => this.fileAdded.emit(d),
          'megh:file-uploaded': (d) => this.uploaded.emit(d),
          'megh:file-error': (d) => this.uploadError.emit(d),
          'megh:file-removed': (d) => this.removed.emit(d),
          'megh:upload-done': (d) => this.done.emit(d),
        });
      });
    });
    w.onDestroy(() => { off(); this.instance()?.destroy?.(); });
  }
}

/** Downloads data as a file: rows become CSV / TSV / JSON by the file's extension. */
export async function meghDownload(data: unknown, filename: string, opts?: { type?: string; columns?: string[] }): Promise<void> {
  const { download } = await loadWidget.files();
  download(data, filename, opts);
}

// ---------- CSV import ----------

/**
 * <m-importer [options]="{ fields, onImport }" (done)="…" />
 * meghImport: upload → match columns → review → import. instance() gives
 * reset() and loadText(text, name).
 */
@Component({
  selector: 'm-importer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-importer{display:block}'],
  template: '<div #host></div>',
})
export class MImporter {
  readonly options = input.required<ImporterOptions>();
  readonly done = output<{ rows: Record<string, unknown>[]; created: number; updated?: number }>();
  readonly instance = signal<ImporterInstance | null>(null);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  constructor() {
    const w = widgetHost();
    let off = () => {};
    afterNextRender(() => {
      if (!w.browser) return;
      void loadWidget.files().then(({ importer }) => {
        if (w.isDestroyed()) return;
        const el = this.host().nativeElement;
        this.instance.set(importer(el, this.options()));
        off = relay(el, { 'megh:import-done': (d) => this.done.emit(d) });
      });
    });
    w.onDestroy(() => off());
  }
}

/** meghCsv.parse, loaded on demand: quotes, "" escapes, CRLF, BOM; , ; tab | detected. */
export async function parseCsv(text: string, opts?: { delimiter?: string; header?: boolean }): Promise<CsvParseResult> {
  const { csv } = await loadWidget.files();
  return csv.parse(text, opts);
}

/** meghCsv.stringify, loaded on demand. */
export async function stringifyCsv(rows: unknown[], columns?: string[] | null, delimiter?: string): Promise<string> {
  const { csv } = await loadWidget.files();
  return csv.stringify(rows, columns, delimiter);
}

export const M_WIDGETS = [MChart, MChartActions, MDataTable, MDatePicker, MCalendar, MUploader, MImporter] as const;
