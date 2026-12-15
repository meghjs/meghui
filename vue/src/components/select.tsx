import { computed, defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch, type PropType, type VNodeChild } from 'vue';
import { cx, fold } from '../core/core.js';
import { useField, useId, useVModel } from './util.js';

// The inline icons meghSelect() draws (not the sprite, so the widget works without it).
const I_SEARCH = 'M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z';
const I_X = 'M18 6 6 18M6 6l12 12';
const I_CHECK = 'M20 6 9 17l-5-5';
const svg = (d: string, size: number, cls?: string) => (
  <svg class={cx('m-icon', cls)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
}
export interface MSearchSelectSingleProps extends CommonProps {
  multiple?: false;
  /** v-model. */
  modelValue?: string;
}
export interface MSearchSelectMultipleProps extends CommonProps {
  multiple: true;
  /** v-model. */
  modelValue?: string[];
  /** Most options that can be picked. */
  max?: number;
  /** Chips shown in the field before "+N more" (default 3). */
  chips?: number;
}
export type MSearchSelectProps = MSearchSelectSingleProps | MSearchSelectMultipleProps;

let openSelect: { close: (refocus: boolean) => void; id: string } | null = null;

/**
 * The kit's searchable select (select[data-select]) in Vue: same .m-ms markup,
 * keyboard (arrows, Page, Home/End, Enter, Space, Esc, Tab, type-ahead, Backspace
 * removes the last chip), combobox / listbox ARIA, and a hidden native <select>
 * that holds the value so it posts with forms and `required` works.
 * v-model is a string, or a string[] with `multiple`. Emits `change` (user picks) and `openChange`.
 * `aria-label` (attr) labels the trigger when there is no MField label.
 */
export const MSearchSelect = defineComponent({
  name: 'MSearchSelect',
  inheritAttrs: false,
  props: {
    options: { type: Array as PropType<SearchSelectOption[]>, default: () => [] },
    multiple: Boolean,
    modelValue: [String, Array] as PropType<string | string[]>,
    /** Search box in the menu (default true). */
    searchable: { type: Boolean, default: true },
    /** A × that clears the selection. */
    clearable: Boolean,
    placeholder: String,
    searchPlaceholder: { type: String, default: 'Search…' },
    /** Text when nothing matches (default "No matches"). */
    emptyText: { type: String, default: 'No matches' },
    name: String,
    id: String,
    required: { type: Boolean, default: undefined },
    disabled: Boolean,
    invalid: Boolean,
    size: String as PropType<'sm'>,
    /** Most options that can be picked (multiple). */
    max: Number,
    /** Chips shown in the field before "+N more" (multiple, default 3). */
    chips: { type: Number, default: 3 },
  },
  emits: {
    'update:modelValue': (_v: string | string[]) => true,
    change: (_v: string | string[]) => true,
    openChange: (_open: boolean) => true,
  },
  setup(props, { attrs, emit }) {
    const field = useField();
    const uid = useId('ms');
    const selectId = computed(() => props.id ?? field?.value.id);
    const labelId = computed(() => (field && selectId.value === field.value.id ? `${field.value.id}-label` : undefined));
    const multi = computed(() => props.multiple);
    const max = computed(() => (multi.value ? props.max ?? Infinity : Infinity));

    const toList = (v: string | string[] | undefined): string[] => (v == null ? [] : Array.isArray(v) ? v : v === '' ? [] : [v]);
    const raw = useVModel<string | string[]>(props, 'modelValue', emit, props.multiple ? [] : '');
    const initial = props.modelValue !== undefined ? toList(props.modelValue) : [];
    const selected = computed(() => toList(raw.value));
    let userChange = false;
    const setSelected = (vals: string[]) => {
      userChange = true;
      const v = multi.value ? vals : vals[0] ?? '';
      raw.value = v;
      emit('change', v);
    };

    const open = ref(false);
    const up = ref(false);
    const query = ref('');
    const active = ref<string | null>(null);
    const danger = ref(false);
    let scrollActive = false;
    const root = ref<HTMLDivElement | null>(null);
    const trigger = ref<HTMLDivElement | null>(null);
    const search = ref<HTMLInputElement | null>(null);
    const list = ref<HTMLUListElement | null>(null);
    const native = ref<HTMLSelectElement | null>(null);
    const lis = new Map<string, HTMLLIElement>();

    const q = computed(() => fold(query.value));
    const isOff = (o: SearchSelectOption) => !!o.disabled || !!o.groupDisabled;
    const full = computed(() => multi.value && selected.value.length >= max.value);
    const rows = computed(() => props.options.map((o, i) => {
      const at = q.value ? fold(o.label).indexOf(q.value) : -1;
      const keys = fold(`${o.hint || ''} ${o.keywords || ''}`);
      const isOn = selected.value.includes(o.value);
      return { o, i, at, isOn, off: isOff(o) || (full.value && !isOn), hidden: !!q.value && at < 0 && !keys.includes(q.value) };
    }));
    const visible = computed(() => rows.value.filter((r) => !r.hidden && !r.off));
    const optId = (i: number) => `${uid}-o${i}`;
    const activeRow = computed(() => rows.value.find((r) => r.o.value === active.value));
    const matches = (x: { o: SearchSelectOption }, fq: string) => !fq || fold(x.o.label).includes(fq) || fold(`${x.o.hint || ''} ${x.o.keywords || ''}`).includes(fq);

    const setOpen = (v: boolean) => { open.value = v; emit('openChange', v); };
    const doOpen = (initialQuery = '') => {
      if (props.disabled || open.value) return;
      openSelect?.close(false);
      const r = trigger.value!.getBoundingClientRect();
      up.value = innerHeight - r.bottom < 340 && r.top > innerHeight - r.bottom;
      query.value = initialQuery;
      setOpen(true);
      const iq = fold(initialQuery);
      const firstOn = initialQuery ? null : rows.value.find((x) => x.isOn && !x.off);
      const firstVisible = rows.value.find((x) => !x.off && matches(x, iq));
      scrollActive = true;
      active.value = (firstOn ?? firstVisible)?.o.value ?? null;
    };
    const close = (refocus: boolean) => {
      setOpen(false);
      query.value = '';
      active.value = null;
      if (refocus) trigger.value?.focus();
    };

    // while open: the one open select, focus in the menu, outside click closes
    let stopOpen: (() => void) | null = null;
    watch(open, (v) => {
      stopOpen?.();
      stopOpen = null;
      if (!v) return;
      const me = { close, id: uid };
      openSelect = me;
      (search.value || list.value)?.focus({ preventScroll: true });
      const onDoc = (e: MouseEvent) => { if (!root.value?.contains(e.target as Node)) close(false); };
      document.addEventListener('click', onDoc);
      stopOpen = () => { document.removeEventListener('click', onDoc); if (openSelect === me) openSelect = null; };
    }, { flush: 'post' });

    // keep the active option in view, like setActive(it, scroll)
    watch([active, open], () => {
      if (!scrollActive || !active.value) return;
      scrollActive = false;
      const li = lis.get(active.value), ul = list.value;
      if (!li || !ul) return;
      const top = li.offsetTop, h = li.offsetHeight;
      if (top < ul.scrollTop) ul.scrollTop = top - 4;
      else if (top + h > ul.scrollTop + ul.clientHeight) ul.scrollTop = top + h - ul.clientHeight + 4;
    }, { flush: 'post' });

    // a user change fires input + change on the native select, so forms (dirty tracking, listeners) see it
    watch(() => selected.value.join('\u0000'), () => {
      if (!userChange) return;
      userChange = false;
      const s = native.value;
      if (!s) return;
      s.dispatchEvent(new Event('input', { bubbles: true }));
      s.dispatchEvent(new Event('change', { bubbles: true }));
      if (s.validity.valid) danger.value = false;
    }, { flush: 'post' });

    // the field's label focuses the trigger, not the hidden select
    let unLabel: (() => void) | null = null;
    const bindLabel = () => {
      unLabel?.();
      unLabel = null;
      const sid = selectId.value;
      if (!sid) return;
      const label = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(sid)}"]`);
      if (!label) return;
      const fn = (e: MouseEvent) => { e.preventDefault(); trigger.value?.focus(); };
      label.addEventListener('click', fn);
      unLabel = () => label.removeEventListener('click', fn);
    };
    // form reset puts the first value back (when nothing binds v-model)
    let unReset: (() => void) | null = null;
    onMounted(() => {
      nextTick(bindLabel);
      watch(selectId, () => nextTick(bindLabel));
      const form = native.value?.form;
      if (form) {
        const fn = () => setTimeout(() => { if (props.modelValue === undefined) raw.value = multi.value ? [...initial] : initial[0] ?? ''; });
        form.addEventListener('reset', fn);
        unReset = () => form.removeEventListener('reset', fn);
      }
    });
    onBeforeUnmount(() => { stopOpen?.(); unLabel?.(); unReset?.(); });

    const move = (d: number) => {
      const vis = visible.value;
      if (!vis.length) return;
      const i = vis.findIndex((r) => r.o.value === active.value);
      const next = vis[i < 0 ? (d > 0 ? 0 : vis.length - 1) : Math.min(vis.length - 1, Math.max(0, i + d))];
      scrollActive = true;
      active.value = next.o.value;
    };
    const choose = (value: string | null | undefined) => {
      const r = rows.value.find((x) => x.o.value === value);
      if (!r || r.off) return;
      if (multi.value) setSelected(r.isOn ? selected.value.filter((v) => v !== r.o.value) : [...selected.value, r.o.value]);
      else { setSelected([r.o.value]); close(true); }
    };
    const onTriggerKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); doOpen(); }
      else if (e.key === 'Backspace' && multi.value) {
        const removable = props.options.filter((o) => selected.value.includes(o.value) && !isOff(o));
        const last = removable[removable.length - 1];
        if (last) setSelected(selected.value.filter((v) => v !== last.value));
      } else if (props.searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        doOpen(e.key);
      }
    };
    const onMenuKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('.m-ms-foot') && e.key !== 'Escape' && e.key !== 'Tab') return;
      const inSearch = t === search.value;
      const vis = visible.value;
      switch (e.key) {
        case 'ArrowDown': e.preventDefault(); move(1); break;
        case 'ArrowUp': e.preventDefault(); move(-1); break;
        case 'PageDown': e.preventDefault(); move(8); break;
        case 'PageUp': e.preventDefault(); move(-8); break;
        case 'Home': if (!inSearch) { e.preventDefault(); scrollActive = true; active.value = vis[0]?.o.value ?? null; } break;
        case 'End': if (!inSearch) { e.preventDefault(); scrollActive = true; active.value = vis[vis.length - 1]?.o.value ?? null; } break;
        case 'Enter': e.preventDefault(); choose(active.value); break;
        case ' ': if (!inSearch) { e.preventDefault(); choose(active.value); } break;
        case 'Escape': e.preventDefault(); e.stopPropagation(); close(true); break;
        case 'Tab': close(false); break;
      }
    };
    const clearAll = () => {
      setSelected(props.options.filter((o) => isOff(o) && selected.value.includes(o.value)).map((o) => o.value));
      trigger.value?.focus();
    };

    return () => {
      const { class: cls, style, 'aria-label': ariaLabel, ...rest } = attrs;
      const sel = selected.value;
      const m = multi.value;
      const qq = q.value;
      const placeholder = props.placeholder ?? 'Select…';

      // ---- value area ----
      const on = props.options.filter((o) => sel.includes(o.value));
      let valueEl: VNodeChild;
      if (!on.length) valueEl = <span class="m-ms-placeholder">{placeholder}</span>;
      else if (!m) valueEl = <span>{on[0].label}</span>;
      else valueEl = [
        ...on.slice(0, props.chips).map((o) => (
          <span key={o.value} class="m-chip">
            {o.label}
            <span
              class="m-chip-remove"
              data-ms-remove={o.value}
              title={`Remove ${o.label}`}
              onClick={(e: MouseEvent) => { e.stopPropagation(); if (!isOff(o)) setSelected(sel.filter((v) => v !== o.value)); }}
            >
              {svg(I_X, 11)}
            </span>
          </span>
        )),
        on.length > props.chips && <span class="m-ms-more">{`+${on.length - props.chips} more`}</span>,
      ];

      // ---- list with group headings, in option order ----
      const listItems: VNodeChild[] = [];
      let lastGroup: string | undefined;
      rows.value.forEach((r) => {
        if (r.o.group && r.o.group !== lastGroup) {
          const g = r.o.group;
          const any = rows.value.some((x) => x.o.group === g && !x.hidden);
          listItems.push(<li key={`g-${g}`} class="m-ms-group" role="presentation" hidden={!any}>{g}</li>);
        }
        lastGroup = r.o.group;
        const { o, at } = r;
        listItems.push(
          <li
            key={o.value}
            ref={(el) => { if (el) lis.set(o.value, el as HTMLLIElement); else lis.delete(o.value); }}
            id={optId(r.i)}
            class={cx('m-ms-option', r.isOn && 'is-selected', r.off && 'is-disabled', open.value && active.value === o.value && 'is-active')}
            role="option"
            aria-selected={r.isOn}
            aria-disabled={r.off || undefined}
            hidden={r.hidden}
          >
            {m && <span class="m-ms-box" />}
            <span class="m-ms-text">
              {at >= 0 ? [o.label.slice(0, at), <mark>{o.label.slice(at, at + qq.length)}</mark>, o.label.slice(at + qq.length)] : o.label}
            </span>
            {o.hint && <span class="m-ms-hint">{o.hint}</span>}
            {!m && svg(I_CHECK, 14, 'm-ms-tick')}
          </li>,
        );
      });

      // ---- native select (same groups); options carry `selected` so SSR and the DOM agree ----
      const groups = new Map<string | undefined, SearchSelectOption[]>();
      const order: Array<string | undefined> = [];
      for (const o of props.options) {
        if (!groups.has(o.group)) { order.push(o.group); groups.set(o.group, []); }
        groups.get(o.group)!.push(o);
      }
      const nativeOptions = order.map((k) => {
        const opts = groups.get(k)!.map((o) => <option key={o.value} value={o.value} disabled={o.disabled} selected={sel.includes(o.value)}>{o.label}</option>);
        return k === undefined ? opts : <optgroup key={k} label={k} disabled={groups.get(k)!.some((o) => o.groupDisabled) || undefined}>{opts}</optgroup>;
      });

      const menuOptions = props.options.filter((o) => !isOff(o));
      const nothing = rows.value.every((r) => r.hidden);
      const act = activeRow.value;
      return (
        <div
          {...rest}
          ref={root}
          {...(style !== undefined ? { style: style as any } : {})}
          class={[cx('m-ms', m ? 'is-multiple' : 'is-single', props.size === 'sm' && 'm-ms-sm', open.value && 'is-open', open.value && up.value && 'is-up', on.length > 0 && 'has-value', props.disabled && 'is-disabled', (danger.value || props.invalid) && 'is-danger'), cls]}
          onFocusout={(e: FocusEvent) => { if (open.value && e.relatedTarget && !root.value?.contains(e.relatedTarget as Node)) close(false); }}
        >
          <select
            ref={native}
            class={cx('m-select', props.size === 'sm' && 'm-input-sm', 'm-ms-native')}
            id={selectId.value}
            name={props.name}
            multiple={m}
            required={props.required ?? field?.value.required}
            disabled={props.disabled}
            tabindex={-1}
            aria-hidden="true"
            onInvalid={() => { danger.value = true; }}
          >
            {!m && <option value="" selected={!sel.length}>{placeholder}</option>}
            {nativeOptions}
          </select>
          <div
            ref={trigger}
            class="m-ms-trigger"
            role="combobox"
            tabindex={props.disabled ? -1 : 0}
            aria-haspopup="listbox"
            aria-expanded={open.value}
            aria-controls={`${uid}-list`}
            aria-labelledby={labelId.value}
            aria-label={labelId.value ? undefined : (ariaLabel as string | undefined)}
            aria-disabled={!!props.disabled}
            aria-required={props.required || undefined}
            onClick={() => (open.value ? close(true) : doOpen())}
            onKeydown={onTriggerKey}
          >
            <span class="m-ms-value">{valueEl}</span>
          </div>
          {props.clearable && (
            <button type="button" class="m-ms-clear" aria-label="Clear selection" hidden={!on.length || props.disabled} onClick={clearAll}>
              {svg(I_X, 13)}
            </button>
          )}
          <div class="m-ms-menu" onKeydown={onMenuKey}>
            {props.searchable && (
              <div class="m-ms-search">
                {svg(I_SEARCH, 14)}
                <input
                  ref={search}
                  type="text"
                  placeholder={props.searchPlaceholder}
                  role="combobox"
                  aria-label="Search options"
                  aria-expanded="true"
                  aria-autocomplete="list"
                  aria-controls={`${uid}-list`}
                  aria-activedescendant={open.value && act ? optId(act.i) : undefined}
                  autocomplete="off"
                  spellcheck={false}
                  value={query.value}
                  onInput={(e: Event) => {
                    const v = (e.target as HTMLInputElement).value;
                    query.value = v;
                    const fq = fold(v.trim());
                    const first = rows.value.find((x) => !x.off && matches(x, fq));
                    scrollActive = true;
                    active.value = first?.o.value ?? null;
                  }}
                />
              </div>
            )}
            <ul
              ref={list}
              class="m-ms-list"
              id={`${uid}-list`}
              tabindex={-1}
              role="listbox"
              aria-multiselectable={m || undefined}
              aria-labelledby={labelId.value}
              aria-activedescendant={!props.searchable && open.value && act ? optId(act.i) : undefined}
              onMousedown={(e: MouseEvent) => e.preventDefault()}
              onClick={(e: MouseEvent) => {
                const li = (e.target as Element).closest<HTMLLIElement>('.m-ms-option');
                if (li) choose(rows.value.find((r) => optId(r.i) === li.id)?.o.value);
              }}
              onMousemove={(e: MouseEvent) => {
                const li = (e.target as Element).closest<HTMLLIElement>('.m-ms-option:not(.is-disabled)');
                const r = li ? rows.value.find((x) => optId(x.i) === li.id) : undefined;
                if (r && r.o.value !== active.value) active.value = r.o.value;
              }}
            >
              {listItems}
            </ul>
            <div class="m-ms-empty" hidden={!nothing}>{props.emptyText}</div>
            {m && (
              <div class="m-ms-foot">
                <span class="m-ms-count" aria-live="polite">{max.value < Infinity ? `${sel.length} of ${max.value} selected` : `${sel.length} selected`}</span>
                <button
                  type="button"
                  class="m-btn m-btn-ghost m-btn-sm"
                  onClick={() => {
                    const next = [...sel];
                    for (const r of rows.value) {
                      if (next.length >= max.value) break;
                      if (!r.hidden && !r.isOn && !isOff(r.o)) next.push(r.o.value);
                    }
                    setSelected(next);
                  }}
                >
                  Select all
                </button>
                <button type="button" class="m-btn m-btn-ghost m-btn-sm" onClick={() => setSelected(sel.filter((v) => !menuOptions.some((o) => o.value === v)))}>
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>
      );
    };
  },
});
