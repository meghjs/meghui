import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type TableHTMLAttributes,
} from 'react';
import { cx } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useControllable } from './layout.js';
import { MAvatar } from './basics.js';

// ---------- table ----------
export interface TableColumn<R> {
  key: string;
  label: ReactNode;
  /** right → .m-num, end → .m-text-right (an actions column), center → .m-text-center. */
  align?: 'right' | 'end' | 'center';
  /** Cell content; default row[key]. */
  render?: (row: R) => ReactNode;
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

export interface MTableProps<R> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: TableColumn<R>[];
  rows: R[];
  rowKey?: (row: R, index: number) => string | number;
  striped?: boolean;
  compact?: boolean;
  /** Shown in one full-width td.m-table-state when rows is empty (see MTableState). */
  empty?: ReactNode;
  onRowClick?: (row: R) => void;
  caption?: ReactNode;
  /** A checkbox column (th.m-col-check): select all with indeterminate, tr.is-selected. */
  selectable?: boolean;
  selected?: Array<string | number>;
  defaultSelected?: Array<string | number>;
  onSelectedChange?: (keys: Array<string | number>) => void;
  /** Current sort (controlled), or let the table keep it. */
  sort?: SortState;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** Sorts rows itself by row[key] (default true when no onSortChange is given). */
  sortRows?: boolean;
  /** skeleton: placeholder rows instead of the body (first load). refresh: rows dimmed, beam and a status pill. */
  loading?: TableLoading;
  /** Rows in the skeleton (default 5). */
  skeletonRows?: number;
  /** The refresh pill's text (default "Updating…"). */
  refreshLabel?: string;
  /** Per-row state by key: loading (spinner, aria-busy), ok / error (a green or red flash), new (slides in). */
  rowState?: Record<string | number, RowState | undefined>;
  /** Extra classes per row. */
  rowClassName?: (row: R) => string | undefined;
  /** Extra attributes per row (style, data-*). */
  rowProps?: (row: R) => HTMLAttributes<HTMLTableRowElement> | undefined;
  /** aria-label of a row checkbox (default "Select"). */
  selectLabel?: (row: R) => string;
  /** aria-label of the header checkbox (default "Select all"). */
  selectAllLabel?: string;
  tableClassName?: string;
  tableProps?: TableHTMLAttributes<HTMLTableElement>;
  /** Content after the table inside .m-table-wrap. */
  after?: ReactNode;
  /** false renders the bare table.m-table, without .m-table-wrap (a reference table in a card). */
  wrap?: boolean;
}
const SKELETON_WIDTHS = [62, 78, 45, 70, 38, 56, 82, 50];
const alignCls = (a?: string) => (a === 'right' ? 'm-num' : a === 'end' ? 'm-text-right' : a === 'center' ? 'm-text-center' : undefined);
const cmp = (a: unknown, b: unknown) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true, sensitivity: 'base' });
};

/** A row's flash after a save: added once when its state turns ok / error, removed after 1.7s (meghTable.row). */
function useFlash(state: RowState | undefined) {
  const [flash, setFlash] = useState<'ok' | 'error' | null>(null);
  const prev = useRef(state);
  useEffect(() => {
    const was = prev.current;
    prev.current = state;
    if (state !== 'ok' && state !== 'error') { if (state === 'loading') setFlash(null); return; }
    if (was === state) return;
    setFlash(null);
    const r = requestAnimationFrame(() => setFlash(state));
    const t = setTimeout(() => setFlash(null), 1700);
    return () => { cancelAnimationFrame(r); clearTimeout(t); };
  }, [state]);
  return flash;
}
function Row({ state, className, children, ...rest }: HTMLAttributes<HTMLTableRowElement> & { state?: RowState }) {
  const flash = useFlash(state);
  return (
    <tr
      className={cx(className, state === 'loading' && 'is-loading', state === 'new' && 'is-new', flash && 'is-flash', flash === 'error' && 'is-danger') || undefined}
      aria-busy={state === 'loading' ? true : state === 'ok' || state === 'error' ? false : undefined}
      {...rest}
    >
      {children}
    </tr>
  );
}
function SelectAll({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate: boolean; onChange: (on: boolean) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate; }, [indeterminate]);
  return <input ref={ref} type="checkbox" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />;
}

/**
 * table.m-table in .m-table-wrap with the meghTable states: skeleton first load,
 * refresh with a status pill, row loading / flash / new, selection (bulk) and sorting.
 */
export function MTable<R extends object>({
  columns, rows, rowKey, striped, compact, empty, onRowClick, caption,
  selectable, selected, defaultSelected = [], onSelectedChange,
  sort, defaultSort = null, onSortChange, sortRows,
  loading = false, skeletonRows = 5, refreshLabel = 'Updating…', rowState, rowClassName, rowProps, selectLabel, selectAllLabel = 'Select all',
  tableClassName, tableProps, after, wrap = true, className, ...rest
}: MTableProps<R>) {
  const val = (r: R, k: string) => (r as Record<string, unknown>)[k];
  const keyOf = (r: R, i: number) => (rowKey ? rowKey(r, i) : ((val(r, 'id') as string | number | undefined) ?? i));
  const [sel, setSel] = useControllable(selected, defaultSelected, onSelectedChange);
  const [sorting, setSorting] = useControllable<SortState>(sort, defaultSort, onSortChange);
  const doSort = sortRows ?? !onSortChange;
  let view = rows;
  if (doSort && sorting) {
    const s = sorting;
    view = [...rows].sort((a, b) => cmp(val(a, s.key), val(b, s.key)) * (s.dir === 'asc' ? 1 : -1));
  }
  const keys = rows.map(keyOf);
  const onCount = keys.filter((k) => sel.includes(k)).length;
  const cols = (selectable ? 1 : 0) + columns.length;
  const refreshing = loading === 'refresh';

  const head = (
    <tr>
      {selectable && (
        <th className="m-col-check">
          <SelectAll checked={onCount > 0 && onCount === keys.length} indeterminate={onCount > 0 && onCount < keys.length} onChange={(on) => setSel(on ? keys : [])} label={selectAllLabel} />
        </th>
      )}
      {columns.map((c) => {
        const dir = sorting?.key === c.key ? sorting.dir : null;
        return (
          <th
            key={c.key}
            className={cx(alignCls(c.align), c.className, c.sortable && 'm-sortable', dir && `is-${dir}`) || undefined}
            data-skeleton={c.skeleton}
            aria-sort={c.sortable ? (dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none') : undefined}
            tabIndex={c.sortable ? 0 : undefined}
            onClick={c.sortable ? () => setSorting({ key: c.key, dir: dir === 'asc' ? 'desc' : 'asc' }) : undefined}
            onKeyDown={c.sortable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSorting({ key: c.key, dir: dir === 'asc' ? 'desc' : 'asc' }); } } : undefined}
          >
            {c.label}
          </th>
        );
      })}
    </tr>
  );
  const heads: Array<{ cls?: string; skeleton?: string }> = [
    ...(selectable ? [{ cls: 'm-col-check' }] : []),
    ...columns.map((c) => ({ cls: alignCls(c.align), skeleton: c.skeleton })),
  ];
  let body: ReactNode;
  if (loading === 'skeleton') {
    body = (
      <tbody className="is-skeleton">
        {Array.from({ length: skeletonRows }, (_, r) => (
          <tr key={r} className="is-skeleton" aria-hidden="true" style={{ opacity: String(Math.max(0.3, 1 - r * 0.13)) }}>
            {heads.map((h, c) => {
              const pill = h.skeleton === 'pill', avatar = h.skeleton === 'avatar';
              const w = pill ? 56 : avatar ? 55 : SKELETON_WIDTHS[(r * 3 + c) % SKELETON_WIDTHS.length];
              return (
                <td key={c} className={h.cls}>
                  {avatar && <span className="m-skeleton is-avatar" />}
                  <span className={cx('m-skeleton', pill && 'is-pill')} style={{ '--w': `${w}%` } as CSSProperties} />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    );
  } else {
    body = (
      <tbody>
        {view.length === 0 && empty != null ? (
          <tr><td className="m-table-state" colSpan={cols}>{empty}</td></tr>
        ) : view.map((r, i) => {
          const k = keyOf(r, rows.indexOf(r) >= 0 ? rows.indexOf(r) : i);
          const on = sel.includes(k);
          const extra = rowProps?.(r);
          return (
            <Row
              {...extra}
              key={k}
              state={rowState?.[k]}
              className={cx(selectable && on && 'is-selected', rowClassName?.(r), extra?.className)}
              onClick={onRowClick ? () => onRowClick(r) : extra?.onClick}
              style={onRowClick ? { ...extra?.style, cursor: 'pointer' } : extra?.style}
            >
              {selectable && (
                <td className="m-col-check">
                  <input type="checkbox" aria-label={selectLabel ? selectLabel(r) : 'Select'} checked={on} onChange={(e) => setSel(e.target.checked ? [...sel, k] : sel.filter((x) => x !== k))} onClick={(e) => e.stopPropagation()} />
                </td>
              )}
              {columns.map((c) => (
                <td key={c.key} className={cx(alignCls(c.align), c.className, c.cellClassName) || undefined}>
                  {c.render ? c.render(r) : String(val(r, c.key) ?? '')}
                </td>
              ))}
            </Row>
          );
        })}
      </tbody>
    );
  }
  const table = (
    <table className={cx('m-table', striped && 'm-table-striped', compact && 'm-table-compact', tableClassName, !wrap && className)} {...tableProps}>
      {caption != null && <caption className="m-sr-only">{caption}</caption>}
      <thead>{head}</thead>
      {body}
    </table>
  );
  if (!wrap) return table;
  return (
    <div className={cx('m-table-wrap', refreshing && 'is-refreshing', className)} aria-busy={loading ? true : undefined} {...rest}>
      {table}
      {refreshing && <MTableStatus label={refreshLabel} />}
      {after}
    </div>
  );
}

/** div.m-table-status: the floating "Updating…" pill of a refreshing table. */
export function MTableStatus({ label = 'Updating…' }: { label?: ReactNode }) {
  return <div className="m-table-status" role="status"><span className="m-spinner" /><span>{label}</span></div>;
}

export interface MTableStateProps {
  icon?: IconName;
  /** A red icon (failed to load). */
  danger?: boolean;
  title: ReactNode;
  children?: ReactNode;
  /** Buttons in a row under the text. */
  actions?: ReactNode;
}
/** The content of td.m-table-state: icon, title, text, actions. Pass it as MTable's empty. */
export function MTableState({ icon = 'search', danger, title, children, actions }: MTableStateProps) {
  return (
    <>
      <span className={cx('m-stat-icon', danger && 'is-red')}><MIcon name={icon} /></span>
      <strong>{title}</strong>
      {children}
      {actions != null && <div className="m-row">{actions}</div>}
    </>
  );
}

export interface MTableMoreProps extends HTMLAttributes<HTMLDivElement> {
  /** "Showing 4 of 2,140". */
  count?: ReactNode;
  loading?: boolean;
  onMore?: () => void;
  label?: ReactNode;
  /** Hide the button (all loaded). */
  done?: boolean;
}
/** div.m-table-more: "Load more" under a table. */
export function MTableMore({ count, loading, onMore, label = 'Load more', done, className, children, ...rest }: MTableMoreProps) {
  return (
    <div className={cx('m-table-more', className)} {...rest}>
      {count != null && <span>{count}</span>}
      {children}
      {!done && <button type="button" className={cx('m-btn m-btn-sm', loading && 'is-loading')} disabled={loading} aria-busy={loading || undefined} onClick={onMore}>{label}</button>}
    </div>
  );
}

export interface MBulkBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Selected rows; the bar hides at 0. */
  count: number;
  onClear?: () => void;
  /** Text after the count (default "selected"). */
  noun?: ReactNode;
}
/** div.m-bulk-bar: shown while rows are selected, with their count, your actions and Clear. */
export function MBulkBar({ count, onClear, noun = 'selected', className, children, ...rest }: MBulkBarProps) {
  return (
    <div className={cx('m-bulk-bar', className)} hidden={!count} role="region" aria-label="Bulk actions" {...rest}>
      <strong data-bulk-count="">{count}</strong> {noun}
      <span className="m-spacer" />
      {children}
      <button type="button" className="m-btn m-btn-ghost m-btn-sm" data-bulk-clear="" onClick={onClear}>Clear</button>
    </div>
  );
}

export interface MCellUserProps extends HTMLAttributes<HTMLDivElement> {
  /** Initials for the avatar, or your own avatar node. */
  avatar: ReactNode;
  avatarTone?: 'dark' | 'red' | 'muted';
  name: ReactNode;
  meta?: ReactNode;
}
/** div.m-cell-user: avatar + name + email in a table cell. */
export function MCellUser({ avatar, avatarTone, name, meta, className, ...rest }: MCellUserProps) {
  return (
    <div className={cx('m-cell-user', className)} {...rest}>
      {typeof avatar === 'string' ? <MAvatar size="sm" tone={avatarTone} initials={avatar} /> : avatar}
      <div><strong>{name}</strong>{meta != null && <div className="m-muted" style={{ fontSize: 12 }}>{meta}</div>}</div>
    </div>
  );
}

