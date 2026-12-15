/*
 * Megh UI kit: framework-neutral core shared by @meghjs/meghui-react and
 * @meghjs/meghui-angular. GENERATED into each package's src/core by
 * ../sync-frameworks.mjs: edit shared/core.ts, then run the sync.
 *
 * Everything here is SSR-safe: nothing touches window or document at import.
 */

// ---------- theme ----------
export type Theme = 'system' | 'light' | 'dark';
export const THEME_KEY = 'megh-ui-future-theme';
export const THEME_NAMES: Record<Theme, string> = { system: 'System', light: 'Light', dark: 'Dark' };
const THEME_ORDER: Theme[] = ['system', 'light', 'dark'];

export function getTheme(): Theme {
  if (typeof document === 'undefined') return 'system';
  const t = document.documentElement.getAttribute('data-theme');
  return t === 'light' || t === 'dark' ? t : 'system';
}

/** Applies a theme to <html>, saves it, and fires `megh:theme` on document. */
export function setTheme(theme: Theme): Theme {
  if (typeof document === 'undefined') return theme;
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  else { root.removeAttribute('data-theme'); theme = 'system'; }
  try { theme === 'system' ? localStorage.removeItem(THEME_KEY) : localStorage.setItem(THEME_KEY, theme); } catch { /* private mode */ }
  document.dispatchEvent(new CustomEvent('megh:theme', { detail: { theme } }));
  return theme;
}

/** System → Light → Dark → System. */
export function cycleTheme(): Theme {
  return setTheme(THEME_ORDER[(THEME_ORDER.indexOf(getTheme()) + 1) % THEME_ORDER.length]);
}

/** Restores the saved theme. Put the pre-paint script in index.html too, so there's no flash. */
export function restoreTheme(): Theme {
  if (typeof localStorage === 'undefined') return 'system';
  let saved: string | null = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* private mode */ }
  return setTheme(saved === 'light' || saved === 'dark' ? saved : 'system');
}

/** Calls fn whenever the theme changes (from any toggle). Returns an unsubscribe. */
export function onThemeChange(fn: (theme: Theme) => void): () => void {
  if (typeof document === 'undefined') return () => {};
  const h = (e: Event) => fn((e as CustomEvent<{ theme: Theme }>).detail.theme);
  document.addEventListener('megh:theme', h);
  return () => document.removeEventListener('megh:theme', h);
}

// ---------- scroll lock ----------
const locks = new Set<string>();
/** Locks page scroll while any key holds it; keeps the scrollbar's width as padding. */
export function scrollLock(key: string, on: boolean): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (on) {
    if (!locks.size) {
      root.style.setProperty('--scroll-lock-gap', Math.max(0, window.innerWidth - root.clientWidth) + 'px');
      root.classList.add('is-scroll-locked');
    }
    locks.add(key);
  } else {
    locks.delete(key);
    if (!locks.size) {
      root.classList.remove('is-scroll-locked');
      root.style.removeProperty('--scroll-lock-gap');
    }
  }
}

let uid = 0;
/** A unique id for aria wiring when the caller gives none. */
export const nextId = (prefix = 'm') => `${prefix}-${++uid}`;

/** Joins class names, skipping falsy ones: cx('m-btn', primary && 'm-btn-primary'). */
export function cx(...parts: Array<string | false | null | undefined | 0>): string {
  return parts.filter(Boolean).join(' ');
}

// ---------- toasts ----------
export type ToastType = 'info' | 'success' | 'warning' | 'danger';
export type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
export const TOAST_POSITIONS: ToastPosition[] = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];
export interface ToastOptions { type?: ToastType; timeout?: number; position?: ToastPosition; }
export interface ToastItem { id: number; message: string; type: ToastType; position: ToastPosition; }
export const TOAST_ICONS: Record<ToastType, string> = { info: 'i-info', success: 'i-check-circle', warning: 'i-alert', danger: 'i-alert' };

/**
 * A tiny toast store both frameworks render from. show() returns the id;
 * dismiss(id) removes it early.
 */
export class ToastStore {
  private items: ToastItem[] = [];
  private listeners = new Set<(items: ToastItem[]) => void>();
  private seq = 0;
  constructor(public defaultPosition: ToastPosition = 'bottom-right', public defaultTimeout = 4000) {}
  subscribe(fn: (items: ToastItem[]) => void): () => void { this.listeners.add(fn); fn(this.items); return () => this.listeners.delete(fn); }
  get list(): ToastItem[] { return this.items; }
  show(message: string, opts: ToastOptions = {}): number {
    const id = ++this.seq;
    const position = opts.position && TOAST_POSITIONS.includes(opts.position) ? opts.position : this.defaultPosition;
    this.set([...this.items, { id, message, type: opts.type ?? 'info', position }]);
    const timeout = opts.timeout ?? this.defaultTimeout;
    if (timeout && typeof setTimeout !== 'undefined') setTimeout(() => this.dismiss(id), timeout);
    return id;
  }
  dismiss(id: number): void { this.set(this.items.filter((t) => t.id !== id)); }
  clear(): void { this.set([]); }
  /** Items grouped per position; top stacks put the newest first. */
  stacks(items = this.items): Array<{ position: ToastPosition; items: ToastItem[] }> {
    return TOAST_POSITIONS
      .map((position) => {
        const list = items.filter((t) => t.position === position);
        return { position, items: position.startsWith('top') ? [...list].reverse() : list };
      })
      .filter((s) => s.items.length);
  }
  private set(items: ToastItem[]) { this.items = items; this.listeners.forEach((fn) => fn(items)); }
}

// ---------- widgets (the kit's optional JS, loaded on demand) ----------
export interface ChartSeries { name: string; values: number[]; slot?: number | 'other' | 'success' | 'warning' | 'danger'; }
export interface ChartConfig {
  type: 'line' | 'area' | 'column' | 'stacked' | 'bar' | 'segments' | 'heatmap' | 'sparkline';
  labels?: string[];
  series: ChartSeries[];
  format?: 'number' | 'compact' | 'percent' | 'ms' | ((v: number) => string);
  height?: number;
  labels_end?: boolean;
  table?: boolean;
  glass?: boolean;
  heatmap?: { rows: string[]; columns: string[]; values: number[][] };
  [key: string]: unknown;
}
export interface ChartInstance { update(config: ChartConfig): void; destroy(): void; }

export interface DataTableColumn<R = any> {
  key: string; label?: string; type?: 'text' | 'number' | 'date'; align?: 'right';
  sortable?: boolean; hideable?: boolean; hidden?: boolean; width?: string | number;
  skeleton?: 'pill' | 'avatar'; render?: (row: R) => string | Node; text?: (row: R) => string; className?: string;
}
export interface DataTableOptions<R = any> {
  columns: DataTableColumn<R>[];
  rows?: R[];
  fetch?: (q: { page: number; pageSize: number; sort?: string; dir?: 'asc' | 'desc'; search: string; filters: Record<string, string>; signal: AbortSignal }) => Promise<{ rows: R[]; total: number }>;
  rowId?: string | ((row: R) => string | number);
  pageSize?: number; pageSizes?: number[];
  sort?: { key: string; dir: 'asc' | 'desc' };
  search?: boolean | string;
  filters?: Array<{ key: string; label: string; options: Array<string | { value: string; label: string }> }>;
  selectable?: boolean; bulkActions?: Array<{ id: string; label: string; danger?: boolean }>;
  actions?: Array<{ id: string; label: string; primary?: boolean }>;
  columnsMenu?: boolean; density?: boolean; exportCsv?: boolean | string;
  dense?: boolean; height?: number; storageKey?: string;
  empty?: { title: string; text?: string };
  [key: string]: unknown;
}
export interface DataTableInstance { reload(): void; setRows(rows: unknown[]): void; setSearch(q: string): void; setFilter(key: string, value: string): void; goto(page: number): void; getSelection(): unknown[]; destroy(): void; }

export interface CalendarEvent { id?: string | number; title: string; start: string; end?: string; allDay?: boolean; slot?: number | 'success' | 'warning' | 'danger'; calendar?: string; location?: string; people?: string[]; notes?: string; }
export interface CalendarConfig {
  view?: 'month' | 'week' | 'day' | 'agenda'; views?: Array<'month' | 'week' | 'day' | 'agenda'>;
  date?: string | Date; events?: CalendarEvent[]; calendars?: Array<{ id: string; name: string; slot?: number }>;
  weekStart?: 0 | 1; locale?: string; hour12?: boolean; dayStart?: number; height?: number;
  maxPerDay?: number; agendaDays?: number; slotMinutes?: number; actions?: Array<{ id: string; label: string; primary?: boolean }>;
  [key: string]: unknown;
}
export interface CalendarInstance { setView(v: string): void; goto(d: string | Date): void; next(): void; prev(): void; today(): void; setEvents(e: CalendarEvent[]): void; addEvent(e: CalendarEvent): void; removeEvent(id: string | number): void; filter(fn: ((e: CalendarEvent) => boolean) | null): void; destroy(): void; }

export interface PickerOptions {
  kind?: 'date' | 'datetime' | 'time' | 'range';
  inline?: boolean; placeholder?: string; clearable?: boolean; weekStart?: 0 | 1; locale?: string;
  hour12?: boolean; disable?: 'weekends'; presets?: 'past' | 'future'; rangeUnit?: 'night'; oneMonth?: boolean;
  min?: string; max?: string; step?: number; required?: boolean; name?: string; endName?: string; id?: string; disabled?: boolean;
}

export interface UploaderOptions {
  url?: string;
  upload?: (file: File, ctx: { onProgress: (pct: number) => void; signal: AbortSignal }) => Promise<unknown>;
  accept?: string; maxSize?: number | string; maxFiles?: number; multiple?: boolean; auto?: boolean;
  field?: string; headers?: Record<string, string>; paste?: boolean;
}
export interface UploaderInstance { files: unknown[]; add(list: FileList | File[]): void; start(): void; clear(): void; destroy?(): void; }

/** meghImport field: one column the CSV import wizard maps. */
export interface ImportField { key: string; label: string; required?: boolean; type?: 'text' | 'email' | 'number' | 'date' | 'enum'; options?: string[]; aliases?: string[] }
export interface ImporterOptions {
  fields: ImportField[];
  onImport: (rows: Record<string, unknown>[], ctx: { onProgress: (pct: number) => void; signal: AbortSignal }) => Promise<{ created: number; updated?: number }>;
  entity?: string; maxRows?: number; templateName?: string; templateRow?: Record<string, unknown>; previewRows?: number;
}
export interface ImporterInstance { el: HTMLElement; reset(): void; loadText(text: string, name?: string): void; readonly step: number }
/** meghCsv.parse result. */
export interface CsvParseResult { headers: string[]; rows: string[][]; delimiter: string }
export interface CsvApi {
  parse(text: string, opts?: { delimiter?: string; header?: boolean }): CsvParseResult;
  stringify(rows: unknown[], columns?: string[] | null, delimiter?: string): string;
}

type KitWindow = Window & {
  meghImport?: (el: HTMLElement, o: ImporterOptions) => ImporterInstance;
  meghCsv?: CsvApi;
  meghChart?: (el: HTMLElement, c: ChartConfig) => ChartInstance;
  meghDataTable?: (el: HTMLElement, o: DataTableOptions) => DataTableInstance;
  meghCalendar?: (el: HTMLElement, c: CalendarConfig) => CalendarInstance;
  meghPicker?: (input: HTMLInputElement) => { open?(): void; close?(): void; destroy?(): void } | null;
  meghUploader?: (el: HTMLElement, o: UploaderOptions) => UploaderInstance;
  meghDownload?: (data: unknown, filename: string, opts?: { type?: string; columns?: string[] }) => void;
};
const kitWindow = () => window as KitWindow;

/** Loads the kit's widget scripts once, on the client only. */
export const loadWidget = {
  chart: async () => { await import('../vendor/charts.js'); return kitWindow().meghChart!; },
  dataTable: async () => { await import('../vendor/datatable.js'); return kitWindow().meghDataTable!; },
  calendar: async () => { await import('../vendor/calendar.js'); return kitWindow().meghCalendar!; },
  picker: async () => { await import('../vendor/pickers.js'); return kitWindow().meghPicker!; },
  files: async () => { await import('../vendor/files.js'); const w = kitWindow(); return { uploader: w.meghUploader!, download: w.meghDownload!, importer: w.meghImport!, csv: w.meghCsv! }; },
};

/**
 * Builds the native input(s) a picker enhances, inside host. The widget
 * owns these nodes, so no framework ever reconciles them. Returns the start
 * input and the end input for a range.
 */
export function buildPickerInputs(host: HTMLElement, o: PickerOptions): { input: HTMLInputElement; end: HTMLInputElement | null } {
  host.textContent = '';
  const input = document.createElement('input');
  input.className = 'm-input';
  input.type = o.kind === 'datetime' ? 'datetime-local' : o.kind === 'time' ? 'time' : 'date';
  const set = (k: string, v: unknown) => { if (v != null && v !== false) input.setAttribute(k, v === true ? '' : String(v)); };
  set('data-picker', o.kind === 'range' ? 'range' : true);
  set('data-inline', o.inline); set('data-placeholder', o.placeholder); set('data-clearable', o.clearable);
  set('data-week-start', o.weekStart); set('data-locale', o.locale); set('data-hour12', o.hour12);
  set('data-disable', o.disable); set('data-presets', o.presets); set('data-range-unit', o.rangeUnit); set('data-one-month', o.oneMonth);
  set('min', o.min); set('max', o.max); set('step', o.step); set('required', o.required); set('name', o.name); set('disabled', o.disabled);
  input.id = o.id || nextId('m-picker');
  host.appendChild(input);
  let end: HTMLInputElement | null = null;
  if (o.kind === 'range') {
    end = document.createElement('input');
    end.type = 'date'; end.className = 'm-input'; end.id = input.id + "-end";
    if (o.endName) end.name = o.endName;
    input.setAttribute('data-range-end', end.id);
    host.appendChild(end);
  }
  return { input, end };
}

/** The markup the uploader widget expects, built imperatively inside host. */
export function buildUploaderMarkup(host: HTMLElement, o: { title?: string; hint?: string; name?: string; compact?: boolean }): void {
  host.innerHTML = '';
  const zone = document.createElement('label');
  zone.className = 'm-dropzone' + (o.compact ? ' is-compact' : '');
  zone.innerHTML = '<svg class="m-icon"><use href="#i-upload"/></svg><strong></strong><span class="m-text-sm" data-uploader-hint></span><input type="file">';
  zone.querySelector('strong')!.textContent = o.title ?? 'Drop files here or click to browse';
  zone.querySelector('[data-uploader-hint]')!.textContent = o.hint ?? '';
  if (o.name) zone.querySelector('input')!.name = o.name;
  host.appendChild(zone);
}

// =====================================================================
// Ported from megh-ui-future.js: pure logic the framework components share,
// so React and Angular behave exactly like the plain-HTML kit.
// =====================================================================

/** Lower-case and strip accents, for search (select, command palette). */
export const fold = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** The select / palette match rule: every query char run in label + keywords. */
export const matchesQuery = (query: string, label: string, keywords = '') => {
  const q = fold(query.trim());
  return !q || fold(`${label} ${keywords}`).includes(q);
};

// ---------- password ----------
export const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;
/** 0 (empty) … 4 (strong); same scoring as input[data-strength]. */
export function passwordStrength(v: string): 0 | 1 | 2 | 3 | 4 {
  if (!v) return 0;
  if (v.length < 8) return 1;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(v)).length;
  return Math.max(1, Math.min(4, kinds - 1 + (v.length >= 12 ? 1 : 0))) as 1 | 2 | 3 | 4;
}
/** Rules of .m-req-list li[data-rule]: 'length:8' 'upper' 'lower' 'number' 'symbol' 'match'. */
export type PasswordRule = 'upper' | 'lower' | 'number' | 'symbol' | 'match' | `length:${number}` | 'length';
export function checkPasswordRule(rule: PasswordRule, value: string, other = ''): boolean {
  const [name, arg] = rule.split(':');
  switch (name) {
    case 'length': return value.length >= Number(arg || 8);
    case 'upper': return /[A-Z]/.test(value);
    case 'lower': return /[a-z]/.test(value);
    case 'number': return /\d/.test(value);
    case 'symbol': return /[^A-Za-z0-9]/.test(value);
    case 'match': return !!value && value === other;
    default: return false;
  }
}

// ---------- stepper ----------
/** [data-stepper]: value + dir·step, clamped to min/max (undefined = open). */
export function stepValue(value: number, dir: number, step = 1, min?: number, max?: number): number {
  const v = (Number.isFinite(value) ? value : 0) + dir * (step || 1);
  const r = Math.round(v * 1e9) / 1e9; // 0.1 + 0.2
  return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, r));
}

// ---------- motion ----------
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export interface CountUpOptions { decimals?: number; prefix?: string; suffix?: string; duration?: number }
export const formatCount = (v: number, o: CountUpOptions = {}) =>
  (o.prefix ?? '') + v.toLocaleString(undefined, { minimumFractionDigits: o.decimals ?? 0, maximumFractionDigits: o.decimals ?? 0 }) + (o.suffix ?? '');
/** Animates 0 → to (ease-out cubic) calling write(text); returns a cancel function. */
export function countUp(to: number, write: (text: string) => void, o: CountUpOptions = {}): () => void {
  if (reducedMotion()) { write(formatCount(to, o)); return () => {}; }
  const dur = o.duration ?? 1200, t0 = performance.now();
  let raf = 0;
  const tick = (t: number) => {
    const k = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
    write(formatCount(to * e, o));
    if (k < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const land = setTimeout(() => write(formatCount(to, o)), dur + 80); // land exactly, even in a background tab
  return () => { cancelAnimationFrame(raf); clearTimeout(land); };
}
/** Calls fn once when el scrolls into view (the [data-animate] observer settings). */
export function onceVisible(el: Element, fn: () => void): () => void {
  if (typeof IntersectionObserver !== 'function') { fn(); return () => {}; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  io.observe(el);
  return () => io.disconnect();
}
/** meghAnimate(el, cls): restart an animation class. */
export function replayClass(el: HTMLElement, cls: string) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
/** Mark <html> so [data-animate] elements start hidden (as megh-ui-future.js does). */
export function enableMotionClass() {
  if (typeof document !== 'undefined') document.documentElement.classList.add('m-megh-motion');
}

// ---------- code highlighting ----------
const KW = 'abstract|as|async|await|break|case|catch|class|const|continue|declare|default|delete|do|else|enum|export|extends|false|finally|for|from|function|get|if|implements|import|in|instanceof|interface|keyof|let|new|null|of|private|protected|public|readonly|return|satisfies|set|static|super|switch|this|throw|true|try|type|typeof|undefined|var|void|while|yield';
type Rule = [string, RegExp];
const JS: Rule[] = [
  ['m-tok-c', /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
  ['m-tok-s', /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/y],
  ['m-tok-f', /@[A-Za-z_]\w*/y],
  ['m-tok-k', new RegExp(`\\b(?:${KW})\\b`, 'y')],
  ['m-tok-a', /\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b/y],
  ['m-tok-t', /\b[A-Z][A-Za-z0-9_]*\b/y],
  ['m-tok-f', /\b[a-z_$][\w$]*(?=\s*\()/y],
];
const SH: Rule[] = [
  ['m-tok-c', /(?:^|(?<=\s))#[^\n]*/y],
  ['m-tok-s', /'[^']*'|"(?:\\.|[^"\\])*"/y],
  ['m-tok-k', /\$\{?\w+\}?/y],
  ['m-tok-a', /(?<=\s)--?[\w-]+(?:=\S+)?/y],
  ['m-tok-t', /(?:^|(?<=[|&;]\s*))[\w./-]+/my],
];
const CODE_RULES: Record<string, Rule[]> = {
  js: JS, ts: JS, javascript: JS, typescript: JS, tsx: JS, jsx: JS,
  html: [
    ['m-tok-c', /<!--[\s\S]*?-->/y],
    ['tag', /<\/?[A-Za-z][\w:-]*(?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/y],
  ],
  css: [
    ['m-tok-c', /\/\*[\s\S]*?\*\//y],
    ['m-tok-s', /'[^'\n]*'|"[^"\n]*"/y],
    ['m-tok-k', /@[\w-]+/y],
    ['m-tok-t', /[\w-]+(?=\s*:(?!:))/y],
    ['m-tok-a', /#[0-9a-fA-F]{3,8}\b|-?\b\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?\b/y],
    ['m-tok-f', /\b[\w-]+(?=\()/y],
  ],
  json: [
    ['m-tok-t', /"(?:\\.|[^"\\])*"(?=\s*:)/y],
    ['m-tok-s', /"(?:\\.|[^"\\])*"/y],
    ['m-tok-a', /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b(?:true|false|null)\b/y],
  ],
  sh: SH, bash: SH, shell: SH,
};
export const escapeHtml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** text → [[className, text], …]; unknown runs have className ''. */
export function tokenize(text: string, lang: string): Array<[string, string]> {
  const rules = CODE_RULES[lang];
  if (!rules) return [['', text]];
  const out: Array<[string, string]> = [];
  let i = 0, plain = '';
  while (i < text.length) {
    let hit: [string, string] | null = null;
    for (const [cls, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(text);
      if (m && m[0]) { hit = [cls, m[0]]; break; }
    }
    if (!hit) { plain += text[i++]; continue; }
    if (plain) { out.push(['', plain]); plain = ''; }
    if (hit[0] === 'tag') {
      const m = /^(<\/?)([\w:-]+)([\s\S]*?)(\/?>)$/.exec(hit[1])!;
      out.push(['m-tok-t', m[1] + m[2]]);
      const attrRe = /(\s+)([^\s=>/]+)(?:(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+))?/g;
      let a: RegExpExecArray | null;
      while ((a = attrRe.exec(m[3]))) {
        out.push(['', a[1]], ['m-tok-a', a[2]]);
        if (a[3]) out.push(['', a[3]], ['m-tok-s', a[4]]);
      }
      out.push(['m-tok-t', m[4]]);
    } else out.push(hit);
    i += hit[1].length;
  }
  if (plain) out.push(['', plain]);
  return out;
}
const tokHtml = (toks: Array<[string, string]>) => toks.map(([c, t]) => (c ? `<span class="${c}">${escapeHtml(t)}</span>` : escapeHtml(t))).join('');
/** meghHighlight(text, lang): escaped HTML with token spans. */
export const highlight = (text: string, lang: string) => tokHtml(tokenize(text, lang));
/** "2,4-6" → Set {2,4,5,6} */
export function lineRange(spec?: string): Set<number> {
  const set = new Set<number>();
  for (const part of String(spec || '').split(',')) {
    const [a, b] = part.split('-').map(Number);
    if (!a) continue;
    for (let n = a; n <= (b || a); n++) set.add(n);
  }
  return set;
}
export interface CodeLine { cls: string; html: string; marked: boolean }
/**
 * Exactly what enhanceCode() puts in <code>: one entry per line with its
 * class (is-cmd / is-out / is-add / is-del / is-hunk) and highlighted HTML.
 * Render each as <span class="m-line {cls} [is-marked]">{html || ' '}</span>.
 */
export function codeLines(text: string, lang = '', opts: { highlight?: string; base?: string } = {}): CodeLine[] {
  const raw = text.replace(/^\n/, '').replace(/\s+$/, '');
  const l = lang.toLowerCase();
  const marked = lineRange(opts.highlight);
  const isDiff = l === 'diff', isConsole = l === 'console' || l === 'terminal';
  let rows: Array<{ cls: string; html: string }>;
  if (isDiff || isConsole) {
    const inner = opts.base || (isConsole ? 'sh' : '');
    rows = raw.split('\n').map((line) => {
      if (isConsole) {
        if (/^\$ /.test(line)) return { cls: 'is-cmd', html: highlight(line.slice(2), 'sh') };
        const tone = /\b(error|failed|fail|✗|ERR!?)\b/i.test(line) ? 'm-tok-err' : /\b(done|ok|success|passed|ready|✓)\b/i.test(line) ? 'm-tok-ok' : '';
        return { cls: 'is-out', html: tone ? `<span class="${tone}">${escapeHtml(line)}</span>` : escapeHtml(line) };
      }
      const mark = line[0];
      const body = highlight(line.slice(1), inner);
      if (/^@@/.test(line)) return { cls: 'is-hunk', html: escapeHtml(line) };
      if (mark === '+') return { cls: 'is-add', html: `<span class="m-tok-d">+</span>${body}` };
      if (mark === '-') return { cls: 'is-del', html: `<span class="m-tok-d">-</span>${body}` };
      return { cls: '', html: escapeHtml(mark || '') + body };
    });
  } else {
    const lines = [''];
    for (const [cls, t] of tokenize(raw, l)) {
      t.split('\n').forEach((piece, k) => {
        if (k) lines.push('');
        if (piece) lines[lines.length - 1] += cls ? `<span class="${cls}">${escapeHtml(piece)}</span>` : escapeHtml(piece);
      });
    }
    rows = lines.map((html) => ({ cls: '', html }));
  }
  return rows.map((r, i) => ({ ...r, marked: marked.has(i + 1) }));
}
/** Text the copy button copies: console blocks copy only the "$ " commands. */
export function copyText(text: string, lang = ''): string {
  const raw = text.replace(/^\n/, '').replace(/\s+$/, '');
  if (lang === 'console' || lang === 'terminal') return raw.split('\n').filter((l) => /^\$ /.test(l)).map((l) => l.slice(2)).join('\n');
  return raw;
}
export async function copyToClipboard(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch { return false; }
  }
}
