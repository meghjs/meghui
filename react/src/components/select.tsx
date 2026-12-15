import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx, fold } from '../core/core.js';
import { useControllable } from './layout.js';
import { useField } from './forms.js';

// The inline icons meghSelect() draws (not the sprite, so the widget works without it).
const I_SEARCH = 'M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z';
const I_X = 'M18 6 6 18M6 6l12 12';
const I_CHECK = 'M20 6 9 17l-5-5';
const Svg = ({ d, size, className }: { d: string; size: number; className?: string }) => (
  <svg className={cx('m-icon', className)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export interface SearchSelectOption {
  value: string;
  label: string;
  /** Grey text on the right; searched too. */
  hint?: string;
  /** Extra words to match. */
  keywords?: string;
  disabled?: boolean;
  /** Group heading (an <optgroup>). Options of a group should be next to each other. */
  group?: string;
  /** The whole group is disabled. */
  groupDisabled?: boolean;
}
interface CommonProps {
  options: SearchSelectOption[];
  /** Search box in the menu (default true). */
  searchable?: boolean;
  /** A × that clears the selection. */
  clearable?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Text when nothing matches (default "No matches"). */
  emptyText?: string;
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  size?: 'sm';
  className?: string;
  'aria-label'?: string;
  onOpenChange?: (open: boolean) => void;
}
export interface MSearchSelectSingleProps extends CommonProps {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
export interface MSearchSelectMultipleProps extends CommonProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Most options that can be picked. */
  max?: number;
  /** Chips shown in the field before "+N more" (default 3). */
  chips?: number;
}
export type MSearchSelectProps = MSearchSelectSingleProps | MSearchSelectMultipleProps;

let openSelect: { close: (refocus: boolean) => void; id: string } | null = null;

/**
 * The kit's searchable select (select[data-select]) in React: same .m-ms markup,
 * keyboard (arrows, Page, Home/End, Enter, Space, Esc, Tab, type-ahead, Backspace
 * removes the last chip), combobox / listbox ARIA, and a hidden native <select>
 * that holds the value so it posts with forms and `required` works.
 */
export function MSearchSelect(props: MSearchSelectProps) {
  const {
    options, searchable = true, clearable, placeholder, searchPlaceholder = 'Search…', emptyText = 'No matches',
    name, id, required, disabled, invalid, size, className, onOpenChange,
  } = props;
  const multi = props.multiple === true;
  const max = multi ? props.max ?? Infinity : Infinity;
  const chipCount = multi ? props.chips ?? 3 : 3;
  const field = useField();
  const uid = `ms${useId().replace(/:/g, '')}`;
  const selectId = id ?? field?.id;
  const labelId = field && selectId === field.id ? `${field.id}-label` : undefined;

  const toList = (v: string | string[] | undefined): string[] => (v == null ? [] : Array.isArray(v) ? v : v === '' ? [] : [v]);
  const [raw, setRaw] = useControllable<string | string[]>(
    props.value,
    multi ? (props.defaultValue ?? []) : (props.defaultValue ?? ''),
    props.onChange as ((v: string | string[]) => void) | undefined,
  );
  const selected = toList(raw);
  const userChange = useRef(false);
  const setSelected = (vals: string[]) => {
    userChange.current = true;
    setRaw(multi ? vals : vals[0] ?? '');
  };

  const [open, setOpenState] = useState(false);
  const [up, setUp] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string | null>(null);
  const [danger, setDanger] = useState(false);
  const scrollActive = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const native = useRef<HTMLSelectElement>(null);
  const lis = useRef(new Map<string, HTMLLIElement>());

  const q = fold(query);
  const isOff = (o: SearchSelectOption) => !!o.disabled || !!o.groupDisabled;
  const full = multi && selected.length >= max;
  const rows = useMemo(() => options.map((o, i) => {
    const label = o.label;
    const at = q ? fold(label).indexOf(q) : -1;
    const keys = fold(`${o.hint || ''} ${o.keywords || ''}`);
    const isOn = selected.includes(o.value);
    return { o, i, at, isOn, off: isOff(o) || (full && !isOn), hidden: !!q && at < 0 && !keys.includes(q) };
  }), [options, q, selected.join('\u0000'), full]); // eslint-disable-line react-hooks/exhaustive-deps
  const visible = rows.filter((r) => !r.hidden && !r.off);
  const optId = (i: number) => `${uid}-o${i}`;
  const activeRow = rows.find((r) => r.o.value === active);

  const setOpen = (v: boolean) => { setOpenState(v); onOpenChange?.(v); };
  const focusEl = () => search.current || list.current;
  const doOpen = (initialQuery = '') => {
    if (disabled || open) return;
    openSelect?.close(false);
    const r = trigger.current!.getBoundingClientRect();
    setUp(innerHeight - r.bottom < 340 && r.top > innerHeight - r.bottom);
    setQuery(initialQuery);
    setOpen(true);
    const iq = fold(initialQuery);
    const firstOn = initialQuery ? null : rows.find((x) => x.isOn && !x.off);
    const firstVisible = rows.find((x) => !x.off && (!iq || fold(x.o.label).includes(iq) || fold(`${x.o.hint || ''} ${x.o.keywords || ''}`).includes(iq)));
    scrollActive.current = true;
    setActive((firstOn ?? firstVisible)?.o.value ?? null);
  };
  const close = (refocus: boolean) => {
    setOpen(false);
    setQuery('');
    setActive(null);
    if (refocus) trigger.current?.focus();
  };
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const me = { close: (r: boolean) => closeRef.current(r), id: uid };
    openSelect = me;
    focusEl()?.focus({ preventScroll: true });
    const onDoc = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) closeRef.current(false); };
    document.addEventListener('click', onDoc);
    return () => { document.removeEventListener('click', onDoc); if (openSelect === me) openSelect = null; };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the active option in view, like setActive(it, scroll)
  useLayoutEffect(() => {
    if (!scrollActive.current || !active) return;
    scrollActive.current = false;
    const li = lis.current.get(active), ul = list.current;
    if (!li || !ul) return;
    const top = li.offsetTop, h = li.offsetHeight;
    if (top < ul.scrollTop) ul.scrollTop = top - 4;
    else if (top + h > ul.scrollTop + ul.clientHeight) ul.scrollTop = top + h - ul.clientHeight + 4;
  }, [active, open]);

  // a user change fires input + change on the native select, so forms (dirty tracking, onChange) see it
  useEffect(() => {
    if (!userChange.current) return;
    userChange.current = false;
    const s = native.current;
    if (!s) return;
    s.dispatchEvent(new Event('input', { bubbles: true }));
    s.dispatchEvent(new Event('change', { bubbles: true }));
    if (s.validity.valid) setDanger(false);
  }, [selected.join('\u0000')]); // eslint-disable-line react-hooks/exhaustive-deps

  // the field's label focuses the trigger, not the hidden select
  useEffect(() => {
    if (!selectId) return;
    const label = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(selectId)}"]`);
    if (!label) return;
    const fn = (e: MouseEvent) => { e.preventDefault(); trigger.current?.focus(); };
    label.addEventListener('click', fn);
    return () => label.removeEventListener('click', fn);
  }, [selectId]);
  // form reset puts the default back
  useEffect(() => {
    const form = native.current?.form;
    if (!form || props.value !== undefined) return;
    const fn = () => setTimeout(() => setRaw(multi ? ((props as MSearchSelectMultipleProps).defaultValue ?? []) : ((props as MSearchSelectSingleProps).defaultValue ?? '')));
    form.addEventListener('reset', fn);
    return () => form.removeEventListener('reset', fn);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (d: number) => {
    if (!visible.length) return;
    const i = visible.findIndex((r) => r.o.value === active);
    const next = visible[i < 0 ? (d > 0 ? 0 : visible.length - 1) : Math.min(visible.length - 1, Math.max(0, i + d))];
    scrollActive.current = true;
    setActive(next.o.value);
  };
  const choose = (value: string | null | undefined) => {
    const r = rows.find((x) => x.o.value === value);
    if (!r || r.off) return;
    if (multi) setSelected(r.isOn ? selected.filter((v) => v !== r.o.value) : [...selected, r.o.value]);
    else { setSelected([r.o.value]); close(true); }
  };
  const onTriggerKey = (e: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); doOpen(); }
    else if (e.key === 'Backspace' && multi) {
      const removable = options.filter((o) => selected.includes(o.value) && !isOff(o));
      const last = removable[removable.length - 1];
      if (last) setSelected(selected.filter((v) => v !== last.value));
    } else if (searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      doOpen(e.key);
    }
  };
  const onMenuKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest('.m-ms-foot') && e.key !== 'Escape' && e.key !== 'Tab') return;
    const inSearch = t === search.current;
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move(1); break;
      case 'ArrowUp': e.preventDefault(); move(-1); break;
      case 'PageDown': e.preventDefault(); move(8); break;
      case 'PageUp': e.preventDefault(); move(-8); break;
      case 'Home': if (!inSearch) { e.preventDefault(); scrollActive.current = true; setActive(visible[0]?.o.value ?? null); } break;
      case 'End': if (!inSearch) { e.preventDefault(); scrollActive.current = true; setActive(visible[visible.length - 1]?.o.value ?? null); } break;
      case 'Enter': e.preventDefault(); choose(active); break;
      case ' ': if (!inSearch) { e.preventDefault(); choose(active); } break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); close(true); break;
      case 'Tab': close(false); break;
    }
  };
  const clearAll = () => {
    setSelected(options.filter((o) => isOff(o) && selected.includes(o.value)).map((o) => o.value));
    trigger.current?.focus();
  };

  // ---- value area ----
  const on = options.filter((o) => selected.includes(o.value));
  let valueEl: ReactNode;
  if (!on.length) valueEl = <span className="m-ms-placeholder">{placeholder ?? 'Select…'}</span>;
  else if (!multi) valueEl = <span>{on[0].label}</span>;
  else valueEl = (
    <>
      {on.slice(0, chipCount).map((o) => (
        <span key={o.value} className="m-chip">
          {o.label}
          <span
            className="m-chip-remove"
            data-ms-remove={o.value}
            title={`Remove ${o.label}`}
            onClick={(e) => { e.stopPropagation(); if (!isOff(o)) setSelected(selected.filter((v) => v !== o.value)); }}
          >
            <Svg d={I_X} size={11} />
          </span>
        </span>
      ))}
      {on.length > chipCount && <span className="m-ms-more">{`+${on.length - chipCount} more`}</span>}
    </>
  );

  // ---- list with group headings, in option order ----
  const listItems: ReactNode[] = [];
  let lastGroup: string | undefined;
  rows.forEach((r) => {
    if (r.o.group && r.o.group !== lastGroup) {
      const g = r.o.group;
      const any = rows.some((x) => x.o.group === g && !x.hidden);
      listItems.push(<li key={`g-${g}`} className="m-ms-group" role="presentation" hidden={!any}>{g}</li>);
    }
    lastGroup = r.o.group;
    const { o, at } = r;
    listItems.push(
      <li
        key={o.value}
        ref={(el) => { if (el) lis.current.set(o.value, el); else lis.current.delete(o.value); }}
        id={optId(r.i)}
        className={cx('m-ms-option', r.isOn && 'is-selected', r.off && 'is-disabled', open && active === o.value && 'is-active')}
        role="option"
        aria-selected={r.isOn}
        aria-disabled={r.off || undefined}
        hidden={r.hidden}
      >
        {multi && <span className="m-ms-box" />}
        <span className="m-ms-text">
          {at >= 0 ? <>{o.label.slice(0, at)}<mark>{o.label.slice(at, at + q.length)}</mark>{o.label.slice(at + q.length)}</> : o.label}
        </span>
        {o.hint && <span className="m-ms-hint">{o.hint}</span>}
        {!multi && <Svg d={I_CHECK} size={14} className="m-ms-tick" />}
      </li>,
    );
  });

  // ---- native select (same groups) ----
  const nativeOptions: ReactNode[] = [];
  const groups = new Map<string | undefined, SearchSelectOption[]>();
  const order: Array<string | undefined> = [];
  for (const o of options) {
    const k = o.group;
    if (!groups.has(k) || k === undefined) { if (!groups.has(k)) order.push(k); }
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(o);
  }
  for (const k of order) {
    const opts = groups.get(k)!.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>);
    nativeOptions.push(k === undefined ? <Fragment key="__">{opts}</Fragment> : <optgroup key={k} label={k} disabled={groups.get(k)!.some((o) => o.groupDisabled) || undefined}>{opts}</optgroup>);
  }

  const menuOptions = options.filter((o) => !isOff(o));
  const nothing = rows.every((r) => r.hidden);
  return (
    <div
      ref={root}
      className={cx('m-ms', multi ? 'is-multiple' : 'is-single', size === 'sm' && 'm-ms-sm', open && 'is-open', open && up && 'is-up', on.length > 0 && 'has-value', disabled && 'is-disabled', (danger || invalid) && 'is-danger', className)}
      onBlur={(e) => { if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) close(false); }}
    >
      <select
        ref={native}
        className={cx('m-select', size === 'sm' && 'm-input-sm', 'm-ms-native')}
        id={selectId}
        name={name}
        multiple={multi}
        required={required ?? field?.required}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        value={multi ? selected : selected[0] ?? ''}
        onChange={() => { /* the value lives in React state */ }}
        onInvalid={() => setDanger(true)}
      >
        {!multi && <option value="">{placeholder ?? 'Select…'}</option>}
        {nativeOptions}
      </select>
      <div
        ref={trigger}
        className="m-ms-trigger"
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : props['aria-label']}
        aria-disabled={!!disabled}
        aria-required={required || undefined}
        onClick={() => (open ? close(true) : doOpen())}
        onKeyDown={onTriggerKey}
      >
        <span className="m-ms-value">{valueEl}</span>
      </div>
      {clearable && (
        <button type="button" className="m-ms-clear" aria-label="Clear selection" hidden={!on.length || disabled} onClick={clearAll}>
          <Svg d={I_X} size={13} />
        </button>
      )}
      <div className="m-ms-menu" onKeyDown={onMenuKey}>
        {searchable && (
          <div className="m-ms-search">
            <Svg d={I_SEARCH} size={14} />
            <input
              ref={search}
              type="text"
              placeholder={searchPlaceholder}
              role="combobox"
              aria-label="Search options"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={`${uid}-list`}
              aria-activedescendant={open && activeRow ? optId(activeRow.i) : undefined}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                const v = e.target.value;
                setQuery(v);
                const fq = fold(v.trim());
                const first = rows.find((x) => !x.off && (!fq || fold(x.o.label).includes(fq) || fold(`${x.o.hint || ''} ${x.o.keywords || ''}`).includes(fq)));
                scrollActive.current = true;
                setActive(first?.o.value ?? null);
              }}
            />
          </div>
        )}
        <ul
          ref={list}
          className="m-ms-list"
          id={`${uid}-list`}
          tabIndex={-1}
          role="listbox"
          aria-multiselectable={multi || undefined}
          aria-labelledby={labelId}
          aria-activedescendant={!searchable && open && activeRow ? optId(activeRow.i) : undefined}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            const li = (e.target as Element).closest<HTMLLIElement>('.m-ms-option');
            if (li) choose(rows.find((r) => optId(r.i) === li.id)?.o.value);
          }}
          onMouseMove={(e) => {
            const li = (e.target as Element).closest<HTMLLIElement>('.m-ms-option:not(.is-disabled)');
            const r = li ? rows.find((x) => optId(x.i) === li.id) : undefined;
            if (r && r.o.value !== active) setActive(r.o.value);
          }}
        >
          {listItems}
        </ul>
        <div className="m-ms-empty" hidden={!nothing}>{emptyText}</div>
        {multi && (
          <div className="m-ms-foot">
            <span className="m-ms-count" aria-live="polite">{max < Infinity ? `${selected.length} of ${max} selected` : `${selected.length} selected`}</span>
            <button
              type="button"
              className="m-btn m-btn-ghost m-btn-sm"
              onClick={() => {
                const next = [...selected];
                for (const r of rows) {
                  if (next.length >= max) break;
                  if (!r.hidden && !r.isOn && !isOff(r.o)) next.push(r.o.value);
                }
                setSelected(next);
              }}
            >
              Select all
            </button>
            <button type="button" className="m-btn m-btn-ghost m-btn-sm" onClick={() => setSelected(selected.filter((v) => !menuOptions.some((o) => o.value === v)))}>
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
