import {
  ChangeDetectionStrategy, Component, Directive, TemplateRef, ViewEncapsulation,
  booleanAttribute, computed, contentChild, contentChildren, effect, inject, input, model, numberAttribute, output, signal, untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { cx } from './core/core';
import { MIcon } from './icon';

export interface TableColumn {
  key: string;
  label: string;
  /** 'right' (or 'num') aligns right with tabular numbers (.m-num). */
  align?: 'right' | 'num' | 'end';
  mono?: boolean;
  sortable?: boolean;
  /** Placeholder shape while loading: a pill (badges) or an avatar. */
  skeleton?: 'pill' | 'avatar';
  /** Visually hidden header text (an actions column). */
  srOnly?: boolean;
  /** Extra classes on th and td. */
  class?: string;
}

export type RowState = 'busy' | 'ok' | 'error' | null | undefined;
export interface TableSort { key: string; dir: 'asc' | 'desc'; }

/** <ng-template mCell="status" let-row>…</ng-template> inside <m-table>: a custom cell. */
@Directive({ selector: 'ng-template[mCell]' })
export class MCell {
  readonly key = input.required<string>({ alias: 'mCell' });
  readonly template = inject<TemplateRef<{ $implicit: any; row: any }>>(TemplateRef);
}

/** <ng-template mTableState>…</ng-template>: the empty / no results / failed cell (td.m-table-state). */
@Directive({ selector: 'ng-template[mTableState]' })
export class MTableState {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

const SKELETON_WIDTHS = [62, 78, 45, 70, 38, 56, 82, 50];

/**
 * <m-table [columns]="cols" [rows]="jobs" striped compact selectable [(selected)]="ids"
 *   [(sort)]="sort" [loading]="'skeleton' | 'refresh' | false" [rowState]="stateOf">
 *   <ng-template mCell="status" let-row><m-badge variant="success">{{ row.status }}</m-badge></ng-template>
 *   <ng-template mTableState>No jobs yet</ng-template>
 * </m-table>
 * The markup of meghTable: skeleton rows matching the columns, the refresh beam
 * and status, per-row busy / ok / error flashes, header checkbox with the
 * indeterminate state, sortable headers with aria-sort.
 */
@Component({
  selector: 'm-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-table{display:block}'],
  imports: [NgTemplateOutlet, MIcon],
  template: `<div class="m-table-wrap" [class.is-refreshing]="loading() === 'refresh'" [attr.aria-busy]="loading() ? 'true' : (touched() ? 'false' : null)">
    <table [class]="cls()">
      @if (caption()) { <caption class="m-sr-only">{{ caption() }}</caption> }
      @if (header()) {
        <thead><tr>
          @if (selectable()) {
            <th class="m-col-check"><input type="checkbox" [attr.aria-label]="selectAllLabel()" [checked]="allOn()" [indeterminate]="someOn()" (change)="toggleAll($event)" /></th>
          }
          @for (c of columns(); track c.key) {
            <th [class]="thCls(c)" [attr.aria-sort]="c.sortable ? ariaSort(c) : null" [attr.data-skeleton]="c.skeleton ?? null"
              [attr.tabindex]="c.sortable ? 0 : null" (click)="c.sortable && toggleSort(c)" (keydown.enter)="c.sortable && toggleSort(c)">
              @if (c.srOnly) { <span class="m-sr-only">{{ c.label }}</span> } @else { {{ c.label }} }
            </th>
          }
        </tr></thead>
      }
      @if (loading() === 'skeleton') {
        <tbody class="is-skeleton">
          @for (r of skeleton(); track $index) {
            <tr class="is-skeleton" aria-hidden="true" [style.opacity]="r.opacity">
              @for (cell of r.cells; track $index) {
                <td [class]="cell.cls">@if (cell.avatar) {<span class="m-skeleton is-avatar"></span>}<span class="m-skeleton" [class.is-pill]="cell.pill" [style.--w]="cell.w + '%'"></span></td>
              }
            </tr>
          }
        </tbody>
      } @else {
        <tbody>
          @if (showState()) {
            <tr><td class="m-table-state" [attr.colspan]="colCount()">
              @if (stateTpl(); as s) { <ng-container [ngTemplateOutlet]="s.template" /> }
              @else if (error()) {
                <span class="m-stat-icon is-red"><m-icon name="alert" /></span>
                <strong>{{ errorTitle() }}</strong>
                {{ error() }}
                <div class="m-row"><button type="button" class="m-btn m-btn-primary m-btn-sm" (click)="retry.emit()"><m-icon name="refresh" /> {{ retryLabel() }}</button></div>
              } @else {
                @if (emptyIcon()) {<span class="m-stat-icon"><m-icon [name]="emptyIcon()!" /></span>}
                @if (emptyTitle()) {<strong>{{ emptyTitle() }}</strong>}
                {{ emptyText() }}
              }
            </td></tr>
          } @else {
            @for (row of sorted(); track key(row, $index); let i = $index) {
              <tr [class]="rowCls(row, i)" [attr.aria-busy]="stateOf(row) === 'busy' ? 'true' : null" [style.animation-delay]="rowDelay()?.(row) ?? null">
                @if (selectable()) {
                  <td class="m-col-check"><input type="checkbox" [attr.aria-label]="rowLabel(row)" [checked]="isOn(row, i)" (change)="toggleRow(row, i, $event)" /></td>
                }
                @for (c of columns(); track c.key) {
                  <td [class]="tdCls(c)">
                    @if (cells().get(c.key); as tpl) { <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: row, row }" /> }
                    @else { {{ row[c.key] }} }
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      }
    </table>
    @if (loading() === 'refresh') { <div class="m-table-status" role="status"><span class="m-spinner"></span><span>{{ refreshLabel() }}</span></div> }
  </div>`,
})
export class MTable<R extends Record<string, any> = Record<string, any>> {
  readonly columns = input<TableColumn[]>([]);
  readonly rows = input<R[]>([]);
  readonly striped = input(false, { transform: booleanAttribute });
  readonly compact = input(false, { transform: booleanAttribute });
  readonly header = input(true, { transform: booleanAttribute });
  readonly caption = input<string>();
  readonly emptyText = input('No rows');
  readonly emptyTitle = input<string>();
  readonly emptyIcon = input<string>();
  /** A load error: shows the failed state with a retry button. */
  readonly error = input<string | null | undefined>();
  readonly errorTitle = input("Couldn't load");
  readonly retryLabel = input('Try again');
  readonly retry = output<void>();
  readonly rowKey = input<string>('id');
  /** Shows the state cell even with rows (an error); default: when rows is empty. */
  readonly state = input<boolean | undefined>(undefined);
  // selection
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly selected = model<unknown[]>([]);
  readonly selectAllLabel = input('Select all');
  /** Names each row checkbox: "Select {row[labelKey]}". */
  readonly labelKey = input<string>();
  // sorting
  readonly sort = model<TableSort | null>(null);
  /** Sort the rows here (default), or leave it to the server. */
  readonly sortLocal = input(true, { transform: booleanAttribute });
  // loading
  readonly loading = input<'skeleton' | 'refresh' | false | null | undefined>(false);
  readonly skeletonRows = input(5, { transform: numberAttribute });
  readonly refreshLabel = input('Updating…');
  /** busy: dimmed with aria-busy; going from busy to ok / error flashes the row green or red. */
  readonly rowState = input<(row: R) => RowState>();
  /** Extra classes per row, e.g. 'is-new'. */
  readonly rowClass = input<(row: R) => string | null | undefined>();
  readonly rowDelay = input<(row: R) => string | null | undefined>();
  readonly sortChangeEvt = output<TableSort | null>({ alias: 'sorted' });

  private readonly cellDefs = contentChildren(MCell);
  protected readonly stateTpl = contentChild(MTableState);
  protected readonly cells = computed(() => new Map(this.cellDefs().map((d) => [d.key(), d.template])));
  protected readonly cls = computed(() => cx('m-table', this.compact() && 'm-table-compact', this.striped() && 'm-table-striped'));
  protected readonly colCount = computed(() => this.columns().length + (this.selectable() ? 1 : 0));
  protected readonly showState = computed(() => this.state() ?? (!!this.error() || this.rows().length === 0));
  protected readonly touched = signal(false);
  private readonly flashes = signal(new Map<unknown, 'ok' | 'error'>());
  private readonly lastStates = new Map<unknown, RowState>();

  constructor() {
    effect(() => { if (this.loading()) untracked(() => this.touched.set(true)); });
    // busy → ok / error: flash for 1.7s, like meghTable.row(tr, false, result)
    effect(() => {
      const fn = this.rowState();
      const rows = this.rows();
      if (!fn) return;
      rows.forEach((row, i) => {
        const k = this.key(row, i);
        const now = fn(row);
        const before = this.lastStates.get(k);
        this.lastStates.set(k, now);
        if (before === 'busy' && (now === 'ok' || now === 'error')) {
          untracked(() => {
            const m = new Map(this.flashes());
            m.delete(k);
            this.flashes.set(m);
            queueMicrotask(() => { const n = new Map(this.flashes()); n.set(k, now); this.flashes.set(n); });
            setTimeout(() => { const n = new Map(this.flashes()); n.delete(k); this.flashes.set(n); }, 1700);
          });
        }
      });
    });
  }

  protected key(row: R, i: number): unknown { return row?.[this.rowKey()] ?? i; }
  protected stateOf(row: R): RowState { return this.rowState()?.(row); }

  protected readonly sorted = computed(() => {
    const s = this.sort();
    const rows = this.rows();
    if (!s || !this.sortLocal()) return rows;
    const dir = s.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = a[s.key], y = b[s.key];
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), undefined, { numeric: true })) * dir;
    });
  });

  protected readonly skeleton = computed(() => {
    const heads: Array<{ cls: string; skeleton?: string }> = [
      ...(this.selectable() ? [{ cls: 'm-col-check' }] : []),
      ...this.columns().map((c) => ({ cls: this.alignCls(c), skeleton: c.skeleton })),
    ];
    const cols = heads.length || 4;
    return Array.from({ length: this.skeletonRows() }, (_, r) => ({
      opacity: String(Math.max(0.3, 1 - r * 0.13)),
      cells: Array.from({ length: cols }, (_, c) => {
        const th = heads[c];
        const pill = th?.skeleton === 'pill', avatar = th?.skeleton === 'avatar';
        return { cls: th?.cls ?? '', pill, avatar, w: pill ? 56 : avatar ? 55 : SKELETON_WIDTHS[(r * 3 + c) % SKELETON_WIDTHS.length] };
      }),
    }));
  });

  private alignCls(c: TableColumn): string {
    return cx(c.align === 'right' || c.align === 'num' ? 'm-num' : c.align === 'end' ? 'm-text-right' : '');
  }
  protected thCls(c: TableColumn): string {
    const s = this.sort();
    return cx(this.alignCls(c), c.sortable && 'm-sortable', c.sortable && s?.key === c.key && (s.dir === 'asc' ? 'is-asc' : 'is-desc'), c.class);
  }
  protected tdCls(c: TableColumn): string { return cx(this.alignCls(c), c.mono && 'm-mono', c.class); }
  protected ariaSort(c: TableColumn): string {
    const s = this.sort();
    return s?.key === c.key ? (s.dir === 'asc' ? 'ascending' : 'descending') : 'none';
  }
  protected toggleSort(c: TableColumn): void {
    const s = this.sort();
    const next: TableSort = s?.key === c.key && s.dir === 'asc' ? { key: c.key, dir: 'desc' } : { key: c.key, dir: 'asc' };
    this.sort.set(next);
    this.sortChangeEvt.emit(next);
  }

  protected rowCls(row: R, i: number): string {
    const st = this.stateOf(row);
    const flash = this.flashes().get(this.key(row, i));
    return cx(this.isOn(row, i) && 'is-selected', st === 'busy' && 'is-loading', flash && 'is-flash', flash === 'error' && 'is-danger', this.rowClass()?.(row));
  }
  protected rowLabel(row: R): string { const k = this.labelKey(); return k ? `Select ${row[k]}` : 'Select'; }

  protected isOn(row: R, i: number): boolean { return this.selected().includes(this.key(row, i)); }
  protected readonly allOn = computed(() => this.rows().length > 0 && this.rows().every((r, i) => this.selected().includes(this.key(r, i))));
  protected readonly someOn = computed(() => !this.allOn() && this.rows().some((r, i) => this.selected().includes(this.key(r, i))));
  protected toggleAll(e: Event): void {
    const on = (e.target as HTMLInputElement).checked;
    this.selected.set(on ? this.rows().map((r, i) => this.key(r, i)) : []);
  }
  protected toggleRow(row: R, i: number, e: Event): void {
    const k = this.key(row, i);
    const on = (e.target as HTMLInputElement).checked;
    this.selected.set(on ? [...this.selected(), k] : this.selected().filter((x) => x !== k));
  }
}

/**
 * <m-bulk-bar [count]="selected.length" (clear)="selected = []">actions</m-bulk-bar>
 * The bar above a table: hidden while nothing is selected.
 */
@Component({
  selector: 'm-bulk-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-bulk-bar{display:contents}'],
  template: `<div class="m-bulk-bar" [hidden]="!count()" role="region" [attr.aria-label]="label()">
    <strong>{{ count() }}</strong> selected
    <span class="m-spacer"></span>
    <ng-content />
    <button type="button" class="m-btn m-btn-ghost m-btn-sm" (click)="clear.emit()">{{ clearLabel() }}</button>
  </div>`,
})
export class MBulkBar {
  readonly count = input(0, { transform: numberAttribute });
  readonly label = input('Bulk actions');
  readonly clearLabel = input('Clear');
  readonly clear = output<void>();
}

/** <m-cell-user initials="HI" name="Humasha Iqra" email="humasha@example.com" />: avatar + two lines in a cell. */
@Component({
  selector: 'm-cell-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-cell-user{display:flex}'],
  host: { class: 'm-cell-user' },
  template: `<span class="m-avatar m-avatar-sm" [class]="tone() ? 'm-avatar-' + tone() : ''">{{ initials() }}</span><div><strong>{{ name() }}</strong>@if (email()) {<div class="m-muted" style="font-size:12px">{{ email() }}</div>}</div>`,
})
export class MCellUser {
  readonly initials = input('');
  readonly name = input('');
  readonly email = input<string>();
  readonly tone = input<'dark' | 'red' | 'muted' | undefined>();
}

/** <div mTableMore>: the "load more" row under a table. <div mTableFoot>: count + pagination. */
@Directive({ selector: '[mTableMore]', host: { class: 'm-table-more' } })
export class MTableMore {}

@Directive({ selector: '[mTableFoot]', host: { class: 'm-table-foot' } })
export class MTableFoot {}

/** <m-kv [items]="[['Queue', 'email'], ['Workers', 4]]" />. */
@Component({
  selector: 'm-kv',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-kv{display:contents}'],
  template: `<dl class="m-kv">@for (it of items(); track $index) { <dt>{{ it[0] }}</dt><dd>{{ it[1] }}</dd> }</dl>`,
})
export class MKv {
  readonly items = input<Array<[string, string | number]>>([]);
}

export const M_DATA = [MTable, MCell, MTableState, MBulkBar, MCellUser, MTableMore, MTableFoot, MKv] as const;
