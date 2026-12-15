import {
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  ref,
  watch,
  type ExtractPublicPropTypes,
  type PropType,
  type VNodeChild,
} from 'vue';
import { cx } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useVModel } from './util.js';
import { MAvatar } from './basics.js';

// ---------- table ----------
export interface TableColumn<R = any> {
  key: string;
  label: VNodeChild;
  /** right → .m-num, end → .m-text-right (an actions column), center → .m-text-center. */
  align?: 'right' | 'end' | 'center';
  /** Cell content; default row[key]. A `#cell-<key>="{ row }"` slot wins over it. */
  render?: (row: R) => VNodeChild;
  /** Classes for the column's th and td (e.g. m-mono). */
  className?: string;
  /** Class for the td only. */
  cellClassName?: string;
  /** A sortable column; the click cycles ascending / descending. */
  sortable?: boolean;
  /** How the column looks in the loading skeleton. */
  skeleton?: 'pill' | 'avatar';
}
export type SortState = { key: string; dir: 'asc' | 'desc' } | null;
export type TableLoading = false | 'skeleton' | 'refresh';
export type RowState = 'loading' | 'ok' | 'error' | 'new';
type Key = string | number;

const SKELETON_WIDTHS = [62, 78, 45, 70, 38, 56, 82, 50];
const alignCls = (a?: string) => (a === 'right' ? 'm-num' : a === 'end' ? 'm-text-right' : a === 'center' ? 'm-text-center' : undefined);
const cmp = (a: unknown, b: unknown) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true, sensitivity: 'base' });
};
/** True when the parent passed a listener for `name` (e.g. onUpdate:sort). */
const hasListener = (name: string) => {
  const raw = getCurrentInstance()?.vnode.props ?? {};
  return name in raw;
};

/** A row's flash after a save: added once when its state turns ok / error, removed after 1.7s (meghTable.row). */
const MTableRow = defineComponent({
  name: 'MTableRow',
  props: { state: String as PropType<RowState> },
  setup(props, { slots }) {
    const flash = ref<'ok' | 'error' | null>(null);
    let raf = 0, timer: ReturnType<typeof setTimeout> | undefined;
    const clear = () => { if (raf) cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; };
    watch(() => props.state, (state, was) => {
      if (state !== 'ok' && state !== 'error') { if (state === 'loading') { clear(); flash.value = null; } return; }
      if (was === state) return;
      clear();
      flash.value = null;
      raf = requestAnimationFrame(() => { raf = 0; flash.value = state; });
      timer = setTimeout(() => { flash.value = null; }, 1700);
    });
    onBeforeUnmount(clear);
    return () => {
      const state = props.state, f = flash.value;
      return (
        <tr
          class={cx(state === 'loading' && 'is-loading', state === 'new' && 'is-new', f && 'is-flash', f === 'error' && 'is-danger') || undefined}
          aria-busy={state === 'loading' ? 'true' : state === 'ok' || state === 'error' ? 'false' : undefined}
        >
          {slots.default?.()}
        </tr>
      );
    };
  },
});

const tableProps = {
  columns: { type: Array as PropType<TableColumn[]>, required: true as const },
  rows: { type: Array as PropType<any[]>, required: true as const },
  rowKey: Function as PropType<(row: any, index: number) => Key>,
  striped: Boolean,
  compact: Boolean,
  /** Shown in one full-width td.m-table-state when rows is empty (see MTableState). Or the `#empty` slot. */
  empty: String,
  caption: String,
  /** A checkbox column (th.m-col-check): select all with indeterminate, tr.is-selected. v-model:selected. */
  selectable: Boolean,
  selected: { type: Array as PropType<Key[]>, default: undefined },
  defaultSelected: { type: Array as PropType<Key[]>, default: () => [] },
  /** Current sort (v-model:sort), or let the table keep it. */
  sort: { type: Object as PropType<SortState>, default: undefined },
  defaultSort: { type: Object as PropType<SortState>, default: null },
  /** Sorts rows itself by row[key] (default true unless the parent listens to update:sort). */
  sortRows: { type: Boolean, default: undefined },
  /** skeleton: placeholder rows instead of the body (first load). refresh: rows dimmed, beam and a status pill. */
  loading: { type: [String, Boolean] as PropType<TableLoading>, default: false },
  /** Rows in the skeleton (default 5). */
  skeletonRows: { type: Number, default: 5 },
  /** The refresh pill's text (default "Updating…"). */
  refreshLabel: { type: String, default: 'Updating…' },
  /** Per-row state by key: loading (spinner, aria-busy), ok / error (a green or red flash), new (slides in). */
  rowState: Object as PropType<Record<Key, RowState | undefined>>,
  /** Extra classes per row. */
  rowClassName: Function as PropType<(row: any) => string | undefined>,
  /** Extra attributes per row (style, data-*). */
  rowProps: Function as PropType<(row: any) => Record<string, any> | undefined>,
  /** aria-label of a row checkbox (default "Select"). */
  selectLabel: Function as PropType<(row: any) => string>,
  /** aria-label of the header checkbox (default "Select all"). */
  selectAllLabel: { type: String, default: 'Select all' },
  tableClassName: String,
  tableProps: Object as PropType<Record<string, any>>,
  /** false renders the bare table.m-table, without .m-table-wrap (a reference table in a card). */
  wrap: { type: Boolean, default: true },
};
export type MTableProps<R = any> = Omit<ExtractPublicPropTypes<typeof tableProps>, 'columns' | 'rows' | 'rowKey' | 'rowClassName' | 'rowProps' | 'selectLabel'> & {
  columns: TableColumn<R>[];
  rows: R[];
  rowKey?: (row: R, index: number) => Key;
  rowClassName?: (row: R) => string | undefined;
  rowProps?: (row: R) => Record<string, any> | undefined;
  selectLabel?: (row: R) => string;
};

/**
 * table.m-table in .m-table-wrap with the meghTable states: skeleton first load,
 * refresh with a status pill, row loading / flash / new, selection (bulk) and sorting.
 * Slots: `cell-<key>` ({ row }), `empty`, `caption`, `after` (content after the table inside .m-table-wrap).
 */
export const MTable = defineComponent({
  name: 'MTable',
  props: tableProps,
  emits: { 'update:selected': (_keys: Key[]) => true, 'update:sort': (_sort: SortState) => true, rowClick: (_row: any) => true },
  setup(props, { emit, slots }) {
    const sel = useVModel<Key[]>(props, 'selected', emit, props.defaultSelected);
    const sorting = useVModel<SortState>(props, 'sort', emit, props.defaultSort);
    const listensSort = () => hasListener('onUpdate:sort');
    const listensRowClick = () => hasListener('onRowClick');
    const val = (r: any, k: string) => (r as Record<string, unknown>)[k];
    const keyOf = (r: any, i: number): Key => (props.rowKey ? props.rowKey(r, i) : ((val(r, 'id') as Key | undefined) ?? i));
    const setSel = (keys: Key[]) => { sel.value = keys; };
    const setSorting = (s: SortState) => { sorting.value = s; };

    return () => {
      const { columns, rows, selectable, loading } = props;
      const s = sorting.value;
      const current = sel.value ?? [];
      const doSort = props.sortRows ?? !listensSort();
      const view = doSort && s ? [...rows].sort((a, b) => cmp(val(a, s.key), val(b, s.key)) * (s.dir === 'asc' ? 1 : -1)) : rows;
      const keys = rows.map(keyOf);
      const onCount = keys.filter((k) => current.includes(k)).length;
      const cols = (selectable ? 1 : 0) + columns.length;
      const refreshing = loading === 'refresh';
      const clickable = listensRowClick();

      const head = (
        <tr>
          {selectable && (
            <th class="m-col-check">
              <input
                type="checkbox"
                aria-label={props.selectAllLabel}
                checked={onCount > 0 && onCount === keys.length}
                indeterminate={onCount > 0 && onCount < keys.length}
                onChange={(e: Event) => setSel((e.target as HTMLInputElement).checked ? keys : [])}
              />
            </th>
          )}
          {columns.map((c) => {
            const dir = s?.key === c.key ? s.dir : null;
            const toggle = () => setSorting({ key: c.key, dir: dir === 'asc' ? 'desc' : 'asc' });
            return (
              <th
                key={c.key}
                class={cx(alignCls(c.align), c.className, c.sortable && 'm-sortable', dir && `is-${dir}`) || undefined}
                data-skeleton={c.skeleton}
                aria-sort={c.sortable ? (dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none') : undefined}
                tabindex={c.sortable ? 0 : undefined}
                onClick={c.sortable ? toggle : undefined}
                onKeydown={c.sortable ? (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } } : undefined}
              >
                {c.label}
              </th>
            );
          })}
        </tr>
      );

      let body;
      if (loading === 'skeleton') {
        const heads: Array<{ cls?: string; skeleton?: string }> = [
          ...(selectable ? [{ cls: 'm-col-check' }] : []),
          ...columns.map((c) => ({ cls: alignCls(c.align), skeleton: c.skeleton })),
        ];
        body = (
          <tbody class="is-skeleton">
            {Array.from({ length: props.skeletonRows }, (_, r) => (
              <tr key={r} class="is-skeleton" aria-hidden="true" style={{ opacity: String(Math.max(0.3, 1 - r * 0.13)) }}>
                {heads.map((hd, c) => {
                  const pill = hd.skeleton === 'pill', avatar = hd.skeleton === 'avatar';
                  const w = pill ? 56 : avatar ? 55 : SKELETON_WIDTHS[(r * 3 + c) % SKELETON_WIDTHS.length];
                  return (
                    <td key={c} class={hd.cls}>
                      {avatar && <span class="m-skeleton is-avatar" />}
                      <span class={cx('m-skeleton', pill && 'is-pill')} style={{ '--w': `${w}%` }} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        );
      } else {
        const hasEmpty = !!slots.empty || props.empty != null;
        body = (
          <tbody>
            {view.length === 0 && hasEmpty ? (
              <tr><td class="m-table-state" colspan={cols}>{slots.empty?.() ?? props.empty}</td></tr>
            ) : view.map((r, i) => {
              const idx = rows.indexOf(r);
              const k = keyOf(r, idx >= 0 ? idx : i);
              const on = current.includes(k);
              const extra = props.rowProps?.(r) ?? {};
              return h(
                MTableRow,
                {
                  ...extra,
                  key: k,
                  state: props.rowState?.[k],
                  class: cx(selectable && on && 'is-selected', props.rowClassName?.(r), extra.class) || undefined,
                  onClick: clickable ? () => emit('rowClick', r) : extra.onClick,
                  style: clickable ? [extra.style, { cursor: 'pointer' }] : extra.style,
                },
                () => [
                  selectable && (
                    <td class="m-col-check">
                      <input
                        type="checkbox"
                        aria-label={props.selectLabel ? props.selectLabel(r) : 'Select'}
                        checked={on}
                        onChange={(e: Event) => setSel((e.target as HTMLInputElement).checked ? [...current, k] : current.filter((x) => x !== k))}
                        onClick={(e: Event) => e.stopPropagation()}
                      />
                    </td>
                  ),
                  ...columns.map((c) => {
                    const slot = slots[`cell-${c.key}`];
                    return (
                      <td key={c.key} class={cx(alignCls(c.align), c.className, c.cellClassName) || undefined}>
                        {slot ? slot({ row: r }) : c.render ? c.render(r) : String(val(r, c.key) ?? '')}
                      </td>
                    );
                  }),
                ],
              );
            })}
          </tbody>
        );
      }
      const caption = slots.caption?.() ?? props.caption;
      const table = (
        <table class={cx('m-table', props.striped && 'm-table-striped', props.compact && 'm-table-compact', props.tableClassName)} {...props.tableProps}>
          {caption != null && <caption class="m-sr-only">{caption}</caption>}
          <thead>{head}</thead>
          {body}
        </table>
      );
      if (!props.wrap) return table;
      return (
        <div class={cx('m-table-wrap', refreshing && 'is-refreshing')} aria-busy={loading ? 'true' : undefined}>
          {table}
          {refreshing && <MTableStatus label={props.refreshLabel} />}
          {slots.after?.()}
        </div>
      );
    };
  },
});

/** div.m-table-status: the floating "Updating…" pill of a refreshing table. */
export const MTableStatus = defineComponent({
  name: 'MTableStatus',
  props: { label: { type: String, default: 'Updating…' } },
  setup(props, { slots }) {
    return () => <div class="m-table-status" role="status"><span class="m-spinner" /><span>{slots.label?.() ?? props.label}</span></div>;
  },
});

const tableStateProps = {
  icon: { type: String as PropType<IconName>, default: 'search' },
  /** A red icon (failed to load). */
  danger: Boolean,
  title: String,
  /** Buttons in a row under the text (or the `#actions` slot). */
  actions: String,
};
export type MTableStateProps = ExtractPublicPropTypes<typeof tableStateProps>;
/** The content of td.m-table-state: icon, title, text, actions. Put it in MTable's `#empty` slot. */
export const MTableState = defineComponent({
  name: 'MTableState',
  inheritAttrs: false,
  props: tableStateProps,
  setup(props, { slots }) {
    return () => {
      const actions = slots.actions?.() ?? props.actions;
      return [
        <span class={cx('m-stat-icon', props.danger && 'is-red')}><MIcon name={props.icon} /></span>,
        <strong>{slots.title?.() ?? props.title}</strong>,
        slots.default?.(),
        actions != null && <div class="m-row">{actions}</div>,
      ];
    };
  },
});

const tableMoreProps = {
  /** "Showing 4 of 2,140" (or the `#count` slot). */
  count: [String, Number],
  loading: Boolean,
  label: { type: String, default: 'Load more' },
  /** Hide the button (all loaded). */
  done: Boolean,
};
export type MTableMoreProps = ExtractPublicPropTypes<typeof tableMoreProps>;
/** div.m-table-more: "Load more" under a table. Emits `more`. */
export const MTableMore = defineComponent({
  name: 'MTableMore',
  props: tableMoreProps,
  emits: { more: () => true },
  setup(props, { emit, slots }) {
    return () => {
      const count = slots.count?.() ?? props.count;
      return (
        <div class="m-table-more">
          {count != null && <span>{count}</span>}
          {slots.default?.()}
          {!props.done && (
            <button type="button" class={cx('m-btn m-btn-sm', props.loading && 'is-loading')} disabled={props.loading} aria-busy={props.loading ? 'true' : undefined} onClick={() => emit('more')}>
              {slots.label?.() ?? props.label}
            </button>
          )}
        </div>
      );
    };
  },
});

const bulkBarProps = {
  /** Selected rows; the bar hides at 0. */
  count: { type: Number, required: true as const },
  /** Text after the count (default "selected"). */
  noun: { type: String, default: 'selected' },
};
export type MBulkBarProps = ExtractPublicPropTypes<typeof bulkBarProps>;
/** div.m-bulk-bar: shown while rows are selected, with their count, your actions and Clear. Emits `clear`. */
export const MBulkBar = defineComponent({
  name: 'MBulkBar',
  props: bulkBarProps,
  emits: { clear: () => true },
  setup(props, { emit, slots }) {
    return () => (
      <div class="m-bulk-bar" hidden={!props.count} role="region" aria-label="Bulk actions">
        <strong data-bulk-count="">{props.count}</strong> {slots.noun?.() ?? props.noun}
        <span class="m-spacer" />
        {slots.default?.()}
        <button type="button" class="m-btn m-btn-ghost m-btn-sm" data-bulk-clear="" onClick={() => emit('clear')}>Clear</button>
      </div>
    );
  },
});

const cellUserProps = {
  /** Initials for the avatar, or your own avatar node in the `#avatar` slot. */
  avatar: String,
  avatarTone: String as PropType<'dark' | 'red' | 'muted'>,
  name: String,
  meta: String,
};
export type MCellUserProps = ExtractPublicPropTypes<typeof cellUserProps>;
/** div.m-cell-user: avatar + name + email in a table cell. */
export const MCellUser = defineComponent({
  name: 'MCellUser',
  props: cellUserProps,
  setup(props, { slots }) {
    return () => {
      const meta = slots.meta?.() ?? props.meta;
      return (
        <div class="m-cell-user">
          {slots.avatar ? slots.avatar() : props.avatar != null ? h(MAvatar, { size: 'sm', tone: props.avatarTone, initials: props.avatar }) : null}
          <div><strong>{slots.name?.() ?? props.name}</strong>{meta != null && <div class="m-muted" style={{ fontSize: '12px' }}>{meta}</div>}</div>
        </div>
      );
    };
  },
});
