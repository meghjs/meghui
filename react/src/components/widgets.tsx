import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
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
import { useField } from './forms.js';

/**
 * The widgets build their DOM imperatively inside a host element React never
 * renders children into, so React and the widget never fight over nodes.
 */

/** Adds DOM listeners for `megh:*` events and keeps handlers fresh without re-binding. */
function useWidgetEvents(host: React.RefObject<HTMLElement | null>, map: Record<string, ((detail: any, e: CustomEvent) => void) | undefined>) {
  const latest = useRef(map);
  latest.current = map;
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const names = Object.keys(latest.current);
    const fns = names.map((n) => {
      const fn = (e: Event) => latest.current[n]?.((e as CustomEvent).detail, e as CustomEvent);
      el.addEventListener(n, fn);
      return fn;
    });
    return () => names.forEach((n, i) => el.removeEventListener(n, fns[i]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// ---------- chart ----------
export interface MChartProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  config: ChartConfig;
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Right side of the chart head (badges, a segmented control). */
  actions?: ReactNode;
}
export const MChart = forwardRef<ChartInstance | null, MChartProps>(function MChart({ config, title, subtitle, actions, className, ...rest }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<ChartInstance | null>(null);
  const cfg = useRef(config);
  cfg.current = config;
  // The widget loads asynchronously: keep it in state so the ref updates once it exists.
  const [ready, setReady] = useState<ChartInstance | null>(null);
  useImperativeHandle(ref, () => ready!, [ready]);
  useEffect(() => {
    let dead = false;
    loadWidget.chart().then((meghChart) => {
      if (dead || !host.current) return;
      inst.current = meghChart(host.current, cfg.current);
      setReady(inst.current);
    });
    return () => { dead = true; inst.current?.destroy(); inst.current = null; setReady(null); if (host.current) host.current.textContent = ''; };
  }, []);
  useEffect(() => { inst.current?.update(config); }, [config]);
  return (
    <figure className={cx('m-chart', className)} {...rest}>
      {(title != null || subtitle != null || actions != null) && (
        <figcaption className="m-chart-head">
          {actions != null ? (
            <div>
              {title != null && <h3 className="m-chart-title">{title}</h3>}
              {subtitle != null && <p className="m-chart-subtitle">{subtitle}</p>}
            </div>
          ) : (
            <>
              {title != null && <h3 className="m-chart-title">{title}</h3>}
              {subtitle != null && <p className="m-chart-subtitle">{subtitle}</p>}
            </>
          )}
          {actions != null && <div className="m-chart-actions">{actions}</div>}
        </figcaption>
      )}
      {/* the widget draws legend, plot and table into this element */}
      <div ref={host} />
    </figure>
  );
});

// ---------- data table ----------
export interface MDataTableProps<R = any> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: DataTableOptions<R>;
  onChange?: (state: { page: number; pageSize: number; sort?: string; dir?: string; search: string; filters: Record<string, string>; total: number }) => void;
  /** With "select all matching" (allMatching), ids and rows are null: act on the current query instead. */
  onBulk?: (detail: { action: string; rows: R[] | null; ids: unknown[] | null; allMatching: boolean }) => void;
  onAction?: (detail: { action: string }) => void;
  onRowClick?: (detail: { row: R }) => void;
}
export const MDataTable = forwardRef<DataTableInstance | null, MDataTableProps>(function MDataTable({ options, onChange, onBulk, onAction, onRowClick, className, ...rest }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<DataTableInstance | null>(null);
  const opts = useRef(options);
  opts.current = options;
  // The widget loads asynchronously: keep it in state so the ref updates once it exists.
  const [ready, setReady] = useState<DataTableInstance | null>(null);
  useImperativeHandle(ref, () => ready!, [ready]);
  useWidgetEvents(host, {
    'megh:datatable-change': onChange,
    'megh:datatable-bulk': onBulk,
    'megh:datatable-action': onAction,
    'megh:datatable-row': onRowClick,
  });
  useEffect(() => {
    let dead = false;
    loadWidget.dataTable().then((meghDataTable) => {
      if (dead || !host.current) return;
      inst.current = meghDataTable(host.current, opts.current);
      setReady(inst.current);
    });
    return () => { dead = true; inst.current?.destroy(); inst.current = null; setReady(null); if (host.current) host.current.textContent = ''; };
  }, []);
  // new rows: keep paging/search; other option changes rebuild the table
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (options.rows && inst.current) inst.current.setRows(options.rows);
  }, [options.rows]);
  return <div ref={host} className={className} {...rest} />;
});

// ---------- date picker ----------
export interface MDatePickerProps extends PickerOptions {
  /** ISO value: '2026-12-18', '2026-12-18T09:30' or '09:30'. */
  value?: string;
  /** Range end (kind="range"). */
  endValue?: string;
  defaultValue?: string;
  onChange?: (value: string, endValue?: string) => void;
  className?: string;
  'aria-label'?: string;
}
/** The kit's picker on a native input, which keeps the ISO value (forms, min/max, required). */
export function MDatePicker({ value, endValue, defaultValue, onChange, className, 'aria-label': ariaLabel, ...rest }: MDatePickerProps) {
  const field = useField();
  const opts: PickerOptions = { ...rest, id: rest.id ?? field?.id, required: rest.required ?? field?.required };
  const host = useRef<HTMLSpanElement>(null);
  const inputs = useRef<{ input: HTMLInputElement; end: HTMLInputElement | null } | null>(null);
  const change = useRef(onChange);
  change.current = onChange;
  const key = JSON.stringify(opts);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dead = false;
    const built = buildPickerInputs(el, opts);
    inputs.current = built;
    if (ariaLabel) built.input.setAttribute('aria-label', ariaLabel);
    built.input.value = value ?? defaultValue ?? '';
    if (built.end) built.end.value = endValue ?? '';
    const emit = () => change.current?.(built.input.value, built.end?.value);
    built.input.addEventListener('change', emit);
    built.end?.addEventListener('change', emit);
    loadWidget.picker().then((meghPicker) => { if (!dead) meghPicker(built.input); });
    return () => { dead = true; built.input.removeEventListener('change', emit); built.end?.removeEventListener('change', emit); el.textContent = ''; inputs.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  // controlled: push new values into the inputs and tell the widget
  useEffect(() => {
    const i = inputs.current;
    if (!i || value === undefined || i.input.value === value) return;
    i.input.value = value;
    i.input.dispatchEvent(new Event('input', { bubbles: true }));
  }, [value]);
  useEffect(() => {
    const i = inputs.current;
    if (!i?.end || endValue === undefined || i.end.value === endValue) return;
    i.end.value = endValue;
    i.end.dispatchEvent(new Event('input', { bubbles: true }));
  }, [endValue]);
  return <span ref={host} className={cx('m-date-picker', className)} style={{ display: 'block' }} />;
}

// ---------- calendar ----------
export interface MCalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  config?: CalendarConfig;
  events?: CalendarEvent[];
  onEventClick?: (detail: { event: CalendarEvent }, e: CustomEvent) => void;
  onSlotClick?: (detail: { start: Date; end: Date; allDay: boolean; date: string }) => void;
  onAction?: (detail: { action: string; event: CalendarEvent }) => void;
  onChange?: (detail: { view: string; date: string; from: string; to: string }) => void;
}
export const MCalendar = forwardRef<CalendarInstance | null, MCalendarProps>(function MCalendar({ config, events, onEventClick, onSlotClick, onAction, onChange, className, ...rest }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<CalendarInstance | null>(null);
  const [ready, setReady] = useState<CalendarInstance | null>(null);
  const init = useRef({ config, events });
  useImperativeHandle(ref, () => ready!, [ready]);
  useWidgetEvents(host, {
    'megh:calendar-event': onEventClick,
    'megh:calendar-slot': onSlotClick,
    'megh:calendar-action': onAction,
    'megh:calendar-change': onChange,
  });
  useEffect(() => {
    let dead = false;
    loadWidget.calendar().then((meghCalendar) => {
      if (dead || !host.current) return;
      inst.current = meghCalendar(host.current, { ...init.current.config, events: init.current.events ?? init.current.config?.events ?? [] });
      setReady(inst.current);
    });
    return () => { dead = true; inst.current?.destroy(); inst.current = null; if (host.current) host.current.textContent = ''; };
  }, []);
  useEffect(() => { if (events) inst.current?.setEvents(events); }, [events]);
  return <div ref={host} className={className} {...rest} />;
});

// ---------- uploader ----------
export interface MUploaderProps extends UploaderOptions {
  title?: string;
  hint?: string;
  /** Form field name when files go with the form (no url / upload). */
  name?: string;
  compact?: boolean;
  /** Drop zone icon (default upload). */
  icon?: IconName;
  className?: string;
  onFileAdded?: (detail: { file: unknown }) => void;
  onUploaded?: (detail: { file: unknown; result: unknown }) => void;
  onError?: (detail: { file: unknown; error: unknown }) => void;
  onRemoved?: (detail: { file: unknown }) => void;
  onDone?: (detail: { files: unknown[] }) => void;
}
export const MUploader = forwardRef<UploaderInstance | null, MUploaderProps>(function MUploader(
  { title, hint, name, compact, icon, className, onFileAdded, onUploaded, onError, onRemoved, onDone, ...opts },
  ref,
) {
  const host = useRef<HTMLDivElement>(null);
  const [inst, setInst] = useState<UploaderInstance | null>(null);
  const init = useRef({ title, hint, name, compact, icon, opts });
  useImperativeHandle(ref, () => inst!, [inst]);
  useWidgetEvents(host, {
    'megh:file-added': onFileAdded,
    'megh:file-uploaded': onUploaded,
    'megh:file-error': onError,
    'megh:file-removed': onRemoved,
    'megh:upload-done': onDone,
  });
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dead = false;
    const { opts: o, icon: ic, ...markup } = init.current;
    buildUploaderMarkup(el, markup);
    if (ic) el.querySelector('.m-dropzone use')?.setAttribute('href', `#i-${ic}`);
    if (markup.compact) {
      // compact zone: <span><strong>title</strong> <span hint></span></span>, as in the kit
      const zone = el.querySelector('.m-dropzone')!, strong = zone.querySelector('strong')!, hintEl = zone.querySelector('[data-uploader-hint]')!;
      const wrap = document.createElement('span');
      strong.before(wrap);
      wrap.append(strong, ' ', hintEl);
    }
    loadWidget.files().then(({ uploader }) => { if (!dead) setInst(uploader(el, o)); });
    return () => { dead = true; el.textContent = ''; delete (el as unknown as { _up?: unknown })._up; };
  }, []);
  return <div ref={host} className={cx('m-uploader', className)} />;
});

/** meghDownload(data, 'file.csv'): rows, a string or a Blob → a download. */
export async function download(data: unknown, filename: string, opts?: { type?: string; columns?: string[] }) {
  const { download: dl } = await loadWidget.files();
  dl(data, filename, opts);
}

// ---------- CSV import (meghImport) ----------
export interface MImporterProps extends ImporterOptions {
  className?: string;
  /** All rows imported: the rows, what onImport resolved with, and the rows skipped as invalid. */
  onDone?: (detail: { rows: Record<string, unknown>[]; result: unknown; skipped: number }) => void;
}
/** The kit's 4-step CSV importer (upload → match columns → review → import) in a host div. Ref: { reset, loadText, step }. */
export const MImporter = forwardRef<ImporterInstance | null, MImporterProps>(function MImporter({ className, onDone, ...opts }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const [inst, setInst] = useState<ImporterInstance | null>(null);
  const init = useRef(opts);
  const latest = useRef(opts);
  latest.current = opts;
  useImperativeHandle(ref, () => inst!, [inst]);
  useWidgetEvents(host, { 'megh:import-done': onDone });
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dead = false;
    // onImport always calls the latest prop
    const o: ImporterOptions = { ...init.current, onImport: (rows, ctx) => latest.current.onImport(rows, ctx) };
    loadWidget.files().then(({ importer }) => {
      if (dead) return;
      // the widget focuses its first control on start: inert while it builds, so mounting never steals focus
      el.inert = true;
      const api = importer(el, o);
      el.inert = false;
      setInst(api);
    });
    return () => { dead = true; el.textContent = ''; el.classList.remove('m-importer'); delete (el as unknown as { _imp?: unknown })._imp; };
  }, []);
  return <div ref={host} className={className} />;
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
export function MDownloadList({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cx('m-download-list', className)} {...rest} />;
}
export interface MDownloadItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  name: ReactNode;
  meta?: ReactNode;
  icon?: IconName;
  /** Green spreadsheet thumb (.is-sheet). */
  sheet?: boolean;
  /** 0–100 while the file is being prepared; the button stays disabled. */
  progress?: number;
  onDownload?: () => void;
  label?: ReactNode;
}
/** One prepared export: thumb, name + meta (or progress), Download button. */
export function MDownloadItem({ name, meta, icon = 'file', sheet, progress, onDownload, label = 'Download', className, ...rest }: MDownloadItemProps) {
  const preparing = progress != null && progress < 100;
  return (
    <li className={className} {...rest}>
      <span className={cx('m-file-thumb', sheet && 'is-sheet')}><MIcon name={icon} /></span>
      <span>
        <strong className="m-text-strong">{name}</strong>
        {meta != null && <span className="m-muted m-text-sm" style={{ display: 'block' }}>{meta}</span>}
        {preparing && <div className="m-progress"><span style={{ width: `${progress}%` }} /></div>}
      </span>
      <button type="button" className="m-btn m-btn-sm" disabled={preparing} onClick={onDownload}><MIcon name="download" /> {label}</button>
    </li>
  );
}
