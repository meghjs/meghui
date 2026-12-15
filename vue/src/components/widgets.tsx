import { computed, defineComponent, onBeforeUnmount, onMounted, ref, toRaw, watch, type PropType } from 'vue';
import {
  buildPickerInputs,
  buildUploaderMarkup,
  cx,
  loadWidget,
  type CalendarConfig,
  type CalendarEvent,
  type CalendarInstance,
  type ChartConfig,
  type ChartInstance,
  type DataTableInstance,
  type DataTableOptions,
  type PickerOptions,
  type CsvParseResult,
  type ImporterInstance,
  type ImporterOptions,
  type UploaderInstance,
  type UploaderOptions,
} from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useField, useVModel } from './util.js';

/**
 * The widgets build their DOM imperatively inside a host element Vue never
 * renders children into, so Vue and the widget never fight over nodes.
 */

type Emit = (event: any, ...args: any[]) => void;

/** Plain copy for the widget: no reactive proxies inside the kit's code. */
const raw = <T,>(v: T): T => toRaw(v);

/** Keys for "options changed": JSON of the data (functions are kept fresh by wrappers instead). */
const keyOf = (o: unknown) => JSON.stringify(o, (_k, v) => (typeof v === 'function' ? '[fn]' : v));

/**
 * Mounts a widget in the host element on the client: `prepare` runs synchronously on the host,
 * `load` resolves to the factory. Re-binds `megh:*` DOM events to emits, emits `ready`,
 * tears down in onBeforeUnmount and supports a rebuild when options change.
 */
function useWidget<I>(
  emit: Emit,
  events: Record<string, string>,
  load: () => Promise<(el: HTMLElement) => I>,
  teardown: (el: HTMLElement, inst: I | null) => void,
  prepare?: (el: HTMLElement) => void,
) {
  const host = ref<HTMLElement | null>(null);
  let inst: I | null = null;
  let gen = 0;
  let bound: HTMLElement | null = null;
  const fns = Object.keys(events).map((n) => [n, (e: Event) => emit(events[n], (e as CustomEvent).detail, e)] as const);
  const start = () => {
    const el = host.value;
    if (!el) return;
    const g = ++gen;
    prepare?.(el);
    load().then((make) => {
      if (g !== gen || host.value !== el) return;
      inst = make(el);
      emit('ready', inst);
    });
  };
  const stop = () => {
    gen++;
    const el = host.value;
    if (el) teardown(el, inst);
    inst = null;
  };
  onMounted(() => {
    bound = host.value;
    fns.forEach(([n, fn]) => bound?.addEventListener(n, fn));
    start();
  });
  onBeforeUnmount(() => {
    fns.forEach(([n, fn]) => bound?.removeEventListener(n, fn));
    bound = null;
    stop();
  });
  return { host, get: () => inst, rebuild: () => { stop(); start(); } };
}

// ---------- chart ----------
export const MChart = defineComponent({
  name: 'MChart',
  props: {
    config: { type: Object as PropType<ChartConfig>, required: true },
    title: String,
    subtitle: String,
    /** Right side of the chart head (badges, a segmented control). */
    actions: String,
  },
  emits: { ready: (_chart: ChartInstance) => true },
  setup(props, { slots, emit, expose }) {
    const w = useWidget<ChartInstance>(
      emit,
      {},
      () => loadWidget.chart().then((meghChart) => (el: HTMLElement) => meghChart(el, raw(props.config))),
      (el, inst) => { inst?.destroy(); el.textContent = ''; },
    );
    expose({ instance: () => w.get() });
    watch(() => props.config, (c) => w.get()?.update(raw(c)), { deep: true });
    // returned (not only exposed) so the template ref type has instance()
    return { instance: () => w.get(), view: () => {
      const title = slots.title?.() ?? props.title;
      const subtitle = slots.subtitle?.() ?? props.subtitle;
      const actions = slots.actions?.() ?? props.actions;
      const text = [
        title != null && <h3 class="m-chart-title">{title}</h3>,
        subtitle != null && <p class="m-chart-subtitle">{subtitle}</p>,
      ];
      return (
        <figure class="m-chart">
          {(title != null || subtitle != null || actions != null) && (
            <figcaption class="m-chart-head">
              {actions != null ? <div>{text}</div> : text}
              {actions != null && <div class="m-chart-actions">{actions}</div>}
            </figcaption>
          )}
          {/* the widget draws legend, plot and table into this element */}
          <div ref={w.host} />
        </figure>
      );
    } };
  },
  render() { return this.view(); },
});

// ---------- data table ----------
const MDataTableImpl = defineComponent({
  name: 'MDataTable',
  props: {
    options: { type: Object as PropType<DataTableOptions<any>>, required: true },
  },
  /**
   * change: { page, pageSize, sort?, dir?, search, filters, total }; bulk: { action, rows, ids, allMatching } (rows and ids are null when allMatching);
   * action: { action }; rowClick: { row }. Each also gets the CustomEvent as a second argument.
   */
  emits: {
    change: (_d: { page: number; pageSize: number; sort?: string; dir?: 'asc' | 'desc'; search: string; filters: Record<string, unknown>; total: number }, _e: CustomEvent) => true,
    bulk: (_d: { action: string; ids: unknown[] | null; rows: any[] | null; allMatching: boolean }, _e: CustomEvent) => true,
    action: (_d: { action: string }, _e: CustomEvent) => true,
    rowClick: (_d: { row: any }, _e: CustomEvent) => true,
    ready: (_table: DataTableInstance) => true,
  },
  setup(props, { emit, expose }) {
    const w = useWidget<DataTableInstance>(
      emit,
      {
        'megh:datatable-change': 'change',
        'megh:datatable-bulk': 'bulk',
        'megh:datatable-action': 'action',
        'megh:datatable-row': 'rowClick',
      },
      () => loadWidget.dataTable().then((meghDataTable) => (el: HTMLElement) => {
        const o = raw(props.options);
        // fetch always calls the latest option
        return meghDataTable(el, o.fetch ? { ...o, fetch: (q) => props.options.fetch!(q) } : o);
      }),
      (el, inst) => { inst?.destroy(); el.textContent = ''; },
    );
    expose({ instance: () => w.get() });
    // new rows: keep paging/search; other option changes rebuild the table
    watch(() => props.options.rows, (rows) => { if (rows) w.get()?.setRows(raw(rows)); }, { deep: 1 });
    const key = computed(() => { const { rows: _r, ...rest } = props.options; return keyOf({ ...rest, fetch: !!rest.fetch }); });
    watch(key, () => w.rebuild());
    // returned (not only exposed) so the template ref type has instance()
    return { instance: () => w.get(), view: () => <div ref={w.host} /> };
  },
  render() { return this.view(); },
});

type DataTableChange = { page: number; pageSize: number; sort?: string; dir?: 'asc' | 'desc'; search: string; filters: Record<string, unknown>; total: number };
/** The data table's props and listeners for row type R. */
export interface MDataTableProps<R = any> {
  options: DataTableOptions<R>;
  onChange?: (detail: DataTableChange, e: CustomEvent) => any;
  /** With "select all matching" (allMatching), ids and rows are null: act on the current query instead. */
  onBulk?: (detail: { action: string; ids: unknown[] | null; rows: R[] | null; allMatching: boolean }, e: CustomEvent) => any;
  onAction?: (detail: { action: string }, e: CustomEvent) => any;
  onRowClick?: (detail: { row: R }, e: CustomEvent) => any;
  onReady?: (table: DataTableInstance) => any;
}
/**
 * The kit's data table (meghDataTable) in a host div. Generic over the row type: the rows in
 * @row-click and @bulk are typed from `options`. The template ref has instance().
 */
export const MDataTable = MDataTableImpl as unknown as (new <R = any>(props: MDataTableProps<R>) => Omit<InstanceType<typeof MDataTableImpl>, '$props'> & {
  $props: MDataTableProps<R>;
}) & Omit<typeof MDataTableImpl, never>;

// ---------- date picker ----------
/** The kit's picker on a native input, which keeps the ISO value (forms, min/max, required). */
export const MDatePicker = defineComponent({
  name: 'MDatePicker',
  props: {
    /** ISO value: '2026-12-18', '2026-12-18T09:30' or '09:30'. Use v-model. */
    modelValue: String,
    /** Range end (kind="range"). Use v-model:endValue. */
    endValue: String,
    defaultValue: String,
    ariaLabel: String,
    kind: String as PropType<PickerOptions['kind']>,
    inline: { type: Boolean, default: undefined },
    placeholder: String,
    clearable: { type: Boolean, default: undefined },
    weekStart: Number as PropType<0 | 1>,
    locale: String,
    hour12: { type: Boolean, default: undefined },
    disable: String as PropType<'weekends'>,
    presets: String as PropType<'past' | 'future'>,
    rangeUnit: String as PropType<'night'>,
    oneMonth: { type: Boolean, default: undefined },
    min: String,
    max: String,
    step: Number,
    required: { type: Boolean, default: undefined },
    name: String,
    endName: String,
    id: String,
    disabled: { type: Boolean, default: undefined },
  },
  /** change: (value, endValue?) after the user picks. */
  emits: { 'update:modelValue': (_value: string | undefined) => true, 'update:endValue': (_value: string | undefined) => true, change: (_value: string, _endValue?: string) => true },
  setup(props, { emit }) {
    const field = useField();
    const value = useVModel<string | undefined>(props, 'modelValue', emit, props.defaultValue);
    const endValue = useVModel<string | undefined>(props, 'endValue', emit);
    const opts = computed<PickerOptions>(() => {
      const { modelValue: _v, endValue: _e, defaultValue: _d, ariaLabel: _a, ...rest } = props;
      return { ...rest, id: rest.id ?? field?.value.id, required: rest.required ?? field?.value.required };
    });
    const key = computed(() => JSON.stringify(opts.value));
    const host = ref<HTMLElement | null>(null);
    let inputs: { input: HTMLInputElement; end: HTMLInputElement | null } | null = null;
    let picker: { destroy?(): void } | null = null;
    let gen = 0;
    let cleanup: (() => void) | null = null;
    const build = () => {
      const el = host.value;
      if (!el) return;
      const g = ++gen;
      const built = buildPickerInputs(el, opts.value);
      inputs = built;
      if (props.ariaLabel) built.input.setAttribute('aria-label', props.ariaLabel);
      built.input.value = value.value ?? '';
      if (built.end) built.end.value = endValue.value ?? '';
      const onChange = () => {
        value.value = built.input.value;
        if (built.end) endValue.value = built.end.value;
        emit('change', built.input.value, built.end?.value);
      };
      built.input.addEventListener('change', onChange);
      built.end?.addEventListener('change', onChange);
      loadWidget.picker().then((meghPicker) => { if (g === gen) picker = meghPicker(built.input); });
      cleanup = () => {
        gen++;
        built.input.removeEventListener('change', onChange);
        built.end?.removeEventListener('change', onChange);
        picker?.destroy?.();
        picker = null;
        el.textContent = '';
        inputs = null;
      };
    };
    const teardown = () => { cleanup?.(); cleanup = null; };
    onMounted(build);
    onBeforeUnmount(teardown);
    watch(key, () => { teardown(); build(); });
    watch(() => props.ariaLabel, (l) => { if (l) inputs?.input.setAttribute('aria-label', l); else inputs?.input.removeAttribute('aria-label'); });
    // controlled: push new values into the inputs and tell the widget
    watch(value, (v) => {
      const i = inputs;
      if (!i || v === undefined || i.input.value === v) return;
      i.input.value = v;
      i.input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    watch(endValue, (v) => {
      const i = inputs;
      if (!i?.end || v === undefined || i.end.value === v) return;
      i.end.value = v;
      i.end.dispatchEvent(new Event('input', { bubbles: true }));
    });
    return () => <span ref={host} class="m-date-picker" style={{ display: 'block' }} />;
  },
});

// ---------- calendar ----------
export const MCalendar = defineComponent({
  name: 'MCalendar',
  props: {
    config: Object as PropType<CalendarConfig>,
    events: Array as PropType<CalendarEvent[]>,
  },
  /**
   * eventClick: { event }; slotClick: { start: Date, end: Date, allDay, date }; action: { action, event };
   * change: { view, date, from, to }. Each also gets the CustomEvent as a second argument.
   */
  emits: {
    eventClick: (_d: { event: CalendarEvent }, _e: CustomEvent) => true,
    slotClick: (_d: { start: Date; end: Date; allDay: boolean; date: string }, _e: CustomEvent) => true,
    action: (_d: { action: string; event: CalendarEvent }, _e: CustomEvent) => true,
    change: (_d: { view: string; date: string; from: string; to: string }, _e: CustomEvent) => true,
    ready: (_calendar: CalendarInstance) => true,
  },
  setup(props, { emit, expose }) {
    const w = useWidget<CalendarInstance>(
      emit,
      {
        'megh:calendar-event': 'eventClick',
        'megh:calendar-slot': 'slotClick',
        'megh:calendar-action': 'action',
        'megh:calendar-change': 'change',
      },
      () => loadWidget.calendar().then((meghCalendar) => (el: HTMLElement) =>
        meghCalendar(el, { ...raw(props.config), events: raw(props.events ?? props.config?.events ?? []) })),
      (el, inst) => { inst?.destroy(); el.textContent = ''; },
    );
    expose({ instance: () => w.get() });
    watch(() => props.events ?? props.config?.events, (ev) => { if (ev) w.get()?.setEvents(raw(ev)); }, { deep: true });
    const key = computed(() => { const { events: _e, ...rest } = props.config ?? {}; return keyOf(rest); });
    watch(key, () => w.rebuild());
    // returned (not only exposed) so the template ref type has instance()
    return { instance: () => w.get(), view: () => <div ref={w.host} /> };
  },
  render() { return this.view(); },
});

// ---------- uploader ----------
export const MUploader = defineComponent({
  name: 'MUploader',
  props: {
    title: String,
    hint: String,
    /** Form field name when files go with the form (no url / upload). */
    name: String,
    compact: Boolean,
    /** Drop zone icon (default upload). */
    icon: String as PropType<IconName>,
    url: String,
    upload: Function as PropType<UploaderOptions['upload']>,
    accept: String,
    maxSize: [Number, String] as PropType<number | string>,
    maxFiles: Number,
    multiple: { type: Boolean, default: undefined },
    auto: { type: Boolean, default: undefined },
    field: String,
    headers: Object as PropType<Record<string, string>>,
    paste: { type: Boolean, default: undefined },
  },
  /**
   * fileAdded: { file }; uploaded: { file, result }; error: { file, error }; removed: { file };
   * done: { files }. Each also gets the CustomEvent as a second argument.
   */
  emits: {
    fileAdded: (_d: { file: File }, _e: CustomEvent) => true,
    uploaded: (_d: { file: File; result: unknown }, _e: CustomEvent) => true,
    error: (_d: { file: File; error: string }, _e: CustomEvent) => true,
    removed: (_d: { file: File }, _e: CustomEvent) => true,
    done: (_d: { files: unknown[] }, _e: CustomEvent) => true,
    ready: (_uploader: UploaderInstance) => true,
  },
  setup(props, { emit, expose }) {
    const options = (): UploaderOptions => {
      const { title: _t, hint: _h, name: _n, compact: _c, icon: _i, upload, headers, ...o } = props;
      // upload always calls the latest prop
      return { ...o, headers: raw(headers), upload: upload ? (f, ctx) => props.upload!(f, ctx) : undefined };
    };
    const w = useWidget<UploaderInstance>(
      emit,
      {
        'megh:file-added': 'fileAdded',
        'megh:file-uploaded': 'uploaded',
        'megh:file-error': 'error',
        'megh:file-removed': 'removed',
        'megh:upload-done': 'done',
      },
      () => loadWidget.files().then(({ uploader }) => (el: HTMLElement) => uploader(el, options())),
      (el, inst) => { inst?.destroy?.(); el.textContent = ''; delete (el as unknown as { _up?: unknown })._up; },
      (el) => {
        buildUploaderMarkup(el, { title: props.title, hint: props.hint, name: props.name, compact: props.compact });
        if (props.icon) el.querySelector('.m-dropzone use')?.setAttribute('href', `#i-${props.icon}`);
        if (props.compact) {
          // compact zone: <span><strong>title</strong> <span hint></span></span>, as in the kit
          const zone = el.querySelector('.m-dropzone')!, strong = zone.querySelector('strong')!, hintEl = zone.querySelector('[data-uploader-hint]')!;
          const wrap = document.createElement('span');
          strong.before(wrap);
          wrap.append(strong, ' ', hintEl);
        }
      },
    );
    expose({ instance: () => w.get() });
    const key = computed(() => keyOf({ ...props, upload: !!props.upload }));
    watch(key, () => w.rebuild());
    // returned (not only exposed) so the template ref type has instance()
    return { instance: () => w.get(), view: () => <div ref={w.host} class="m-uploader" /> };
  },
  render() { return this.view(); },
});

/** meghDownload(data, 'file.csv'): rows, a string or a Blob → a download. */
export async function download(data: unknown, filename: string, opts?: { type?: string; columns?: string[] }) {
  const { download: dl } = await loadWidget.files();
  dl(data, filename, opts);
}

// ---------- CSV import (meghImport) ----------
/** The kit's 4-step CSV importer (upload → match columns → review → import) in a host div. Instance: { reset, loadText, step }. */
export const MImporter = defineComponent({
  name: 'MImporter',
  props: {
    fields: { type: Array as PropType<ImporterOptions['fields']>, required: true },
    onImport: { type: Function as PropType<ImporterOptions['onImport']>, required: true },
    entity: String,
    maxRows: Number,
    templateName: String,
    templateRow: Object as PropType<Record<string, unknown>>,
    previewRows: Number,
  },
  /** done: all rows imported, { rows, result, skipped } (plus the CustomEvent). */
  emits: {
    done: (_d: { rows: Record<string, unknown>[]; result: unknown; skipped: number }, _e: CustomEvent) => true,
    ready: (_importer: ImporterInstance) => true,
  },
  setup(props, { emit, expose }) {
    const w = useWidget<ImporterInstance>(
      emit,
      { 'megh:import-done': 'done' },
      () => loadWidget.files().then(({ importer }) => (el: HTMLElement) => {
        // onImport always calls the latest prop
        const { onImport: _f, fields, templateRow, ...rest } = props;
        const o: ImporterOptions = { ...rest, fields: raw(fields), templateRow: raw(templateRow), onImport: (rows, ctx) => props.onImport(rows, ctx) };
        // the widget focuses its first control on start: inert while it builds, so mounting never steals focus
        el.inert = true;
        const api = importer(el, o);
        el.inert = false;
        return api;
      }),
      (el) => { el.textContent = ''; el.classList.remove('m-importer'); delete (el as unknown as { _imp?: unknown })._imp; },
    );
    expose({ instance: () => w.get() });
    const key = computed(() => { const { onImport: _f, ...rest } = props; return keyOf(rest); });
    watch(key, () => w.rebuild());
    // returned (not only exposed) so the template ref type has instance()
    return { instance: () => w.get(), view: () => <div ref={w.host} /> };
  },
  render() { return this.view(); },
});

/** meghCsv.parse: quotes, "" escapes, CRLF, BOM; , ; tab | detected. Loads the files widget. */
export async function parseCsv(text: string, opts?: { delimiter?: string }): Promise<CsvParseResult> {
  const { csv } = await loadWidget.files();
  return csv.parse(text, opts);
}
/** meghCsv.stringify: rows (objects or arrays) → CSV text. */
export async function stringifyCsv(rows: unknown[], columns?: string[] | null, delimiter?: string): Promise<string> {
  const { csv } = await loadWidget.files();
  return csv.stringify(rows, columns ?? undefined, delimiter);
}

// ---------- download list ----------
export const MDownloadList = defineComponent({
  name: 'MDownloadList',
  setup(_props, { slots }) {
    return () => <ul class="m-download-list">{slots.default?.()}</ul>;
  },
});

/** One prepared export: thumb, name + meta (or progress), Download button. */
export const MDownloadItem = defineComponent({
  name: 'MDownloadItem',
  props: {
    name: String,
    meta: String,
    icon: { type: String as PropType<IconName>, default: 'file' },
    /** Green spreadsheet thumb (.is-sheet). */
    sheet: Boolean,
    /** 0–100 while the file is being prepared; the button stays disabled. */
    progress: Number,
    label: { type: String, default: 'Download' },
  },
  emits: { download: () => true },
  setup(props, { slots, emit }) {
    return () => {
      const preparing = props.progress != null && props.progress < 100;
      const meta = slots.meta?.() ?? props.meta;
      return (
        <li>
          <span class={cx('m-file-thumb', props.sheet && 'is-sheet')}><MIcon name={props.icon} /></span>
          <span>
            <strong class="m-text-strong">{slots.name?.() ?? props.name}</strong>
            {meta != null && <span class="m-muted m-text-sm" style={{ display: 'block' }}>{meta}</span>}
            {preparing && <div class="m-progress"><span style={{ width: `${props.progress}%` }} /></div>}
          </span>
          <button type="button" class="m-btn m-btn-sm" disabled={preparing} onClick={() => emit('download')}>
            <MIcon name="download" /> {slots.label?.() ?? props.label}
          </button>
        </li>
      );
    };
  },
});

