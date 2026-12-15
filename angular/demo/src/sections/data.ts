import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import {
  type DataTableOptions, type ImporterOptions, M_UI, MDataTable, MImporter, MUploader, type RowState, type TableColumn, ToastService,
  meghDownload, parseCsv,
} from '@meghjs/meghui-angular';

// ---------- 12 badges ----------

@Component({
  selector: 'sec-badges',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="badges">
    <h2><span class="kit-index">12</span> Badges &amp; alerts</h2>
    <m-card body>
      <p class="kit-label">Badges</p>
      <div class="m-row">
        <m-badge>Default</m-badge>
        <m-badge variant="brand">Admin</m-badge>
        <m-badge solid>v0.8.0</m-badge>
        <m-badge variant="success"><span mDot></span> Active</m-badge>
        <m-badge variant="warning"><span mDot></span> Pending</m-badge>
        <m-badge variant="accent">New</m-badge>
        <m-badge count variant="accent">9</m-badge>
        <m-badge count solid>24</m-badge>
      </div>
      <p class="kit-label">Alerts</p>
      <m-stack>
        <m-alert variant="info" title="Heads up">Megh 0.8.0 is out. Run <code>megh upgrade</code> to update.</m-alert>
        <m-alert variant="success">User saved.</m-alert>
        <m-alert variant="warning">Your session expires in 5 minutes.</m-alert>
        <m-alert variant="danger" title="Couldn't save">The email is already taken.</m-alert>
        <m-alert variant="info" icon="bell" dismissible>Dismissible: the × removes it (<code>dismissible</code>).</m-alert>
      </m-stack>
      <p class="kit-label">Banner</p>
      <m-banner icon="eye" rounded><span>You're viewing the app as <strong>Humasha Iqra</strong>.</span> <a href="#badges">Stop</a></m-banner>
      <p class="kit-label">More badges</p>
      <div class="m-row">
        <m-badge variant="danger"><span mDot></span> Failed</m-badge>
        <m-badge variant="brand" class="m-mono">GET</m-badge>
        <m-badge variant="success" class="m-mono">200</m-badge>
        <m-badge variant="warning" class="m-mono">429</m-badge>
        <m-badge variant="danger" class="m-mono">500</m-badge>
      </div>
    </m-card>
  </section>`,
})
export class SecBadges {}

// ---------- 13 tables ----------

interface Job { id: number; owner: [string, 'dark' | 'red' | undefined]; job: string; queue: string; tone: string; state: string; took: string; isNew?: boolean; delay?: string }
const OWNERS: Array<[string, 'dark' | 'red' | undefined]> = [['HI', undefined], ['JS', 'dark'], ['MK', 'red'], ['LP', undefined]];
const JOBS: Array<[string, string, string, string, string]> = [['SendReceipt#8812', 'email', 'success', 'done', '212 ms'], ['BuildReport#311', 'reports', 'brand', 'running', '—'], ['SendReceipt#8813', 'email', 'warning', 'retrying', '1.4 s'], ['SyncCatalog#77', 'default', 'danger', 'failed', '30 s'],
  ['ResizeImage#4410', 'thumbnails', 'success', 'done', '88 ms'], ['IndexProduct#902', 'search-index', 'success', 'done', '41 ms'], ['SendDigest#55', 'email', 'success', 'done', '1.1 s']];

@Component({
  selector: 'sec-tables',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="tables">
    <h2><span class="kit-index">13</span> Tables</h2>
    <m-card>
      <m-card-header title="Users">
        <div mCardActions>
          <m-input-icon icon="search" class="m-hide-mobile" style="width:220px"><input mInput placeholder="Filter" style="padding-top:.35rem;padding-bottom:.35rem" /></m-input-icon>
          <button mButton variant="primary" size="sm"><m-icon name="plus" /> New</button>
        </div>
      </m-card-header>
      <m-table [columns]="userCols" [rows]="users" [(sort)]="userSort">
        <ng-template mCell="name" let-r><m-cell-user [initials]="r.initials" [tone]="r.tone" [name]="r.name" [email]="r.email" /></ng-template>
        <ng-template mCell="role" let-r><m-badge [variant]="r.role === 'Member' ? undefined : 'brand'">{{ r.role }}</m-badge></ng-template>
        <ng-template mCell="status" let-r><m-badge [variant]="r.status === 'Active' ? 'success' : 'warning'"><span mDot></span> {{ r.status }}</m-badge></ng-template>
        <ng-template mCell="actions" let-r><button mButton variant="ghost" size="sm" icon [attr.aria-label]="'Edit ' + r.name"><m-icon name="edit" /></button></ng-template>
      </m-table>
      <m-card-footer>
        <span class="m-muted" style="font-size:12px">Showing 1–3 of 1,284</span><span mSpacer></span>
        <m-pagination [pages]="428" [(page)]="page" />
      </m-card-footer>
    </m-card>

    <p class="kit-label" style="margin-top:1.2rem">Compact, striped, selectable · <code>m-table compact striped selectable</code></p>
    <m-card>
      <m-table compact striped selectable labelKey="job" [columns]="jobCols" [rows]="jobRows" [(selected)]="picked">
        <ng-template mCell="state" let-r><m-badge [variant]="r.tone">@if (r.state === 'running') {<span mDot></span> }{{ r.state }}</m-badge></ng-template>
      </m-table>
    </m-card>

    <p class="kit-label m-mt-3">Loading states · try them · <code>m-table [loading] [rowState]</code></p>
    <m-card>
      <div mToolbar>
        <div class="m-row">
          <button mButton size="sm" (click)="skeleton()"><m-icon name="layers" /> First load</button>
          <button mButton size="sm" (click)="refresh()"><m-icon name="refresh" /> Refresh</button>
          <button mButton size="sm" (click)="saveRow(1, true)">Save a row</button>
          <button mButton size="sm" (click)="saveRow(2, false)">Fail a row</button>
          <button mButton size="sm" (click)="addRow()"><m-icon name="plus" /> New row</button>
          <button mButton size="sm" (click)="setState('empty')">Empty</button>
          <button mButton size="sm" (click)="fail()">Error</button>
        </div>
        <span mSpacer></span>
        <button mButton variant="ghost" size="sm" (click)="reset()">Reset</button>
      </div>
      <m-table selectable labelKey="job" [columns]="loadCols" [rows]="rows()" [loading]="loading()" [refreshLabel]="refreshLabel()" [state]="tState() ? true : undefined"
        [rowState]="rowStateFn" [rowClass]="rowClassFn" [rowDelay]="rowDelayFn">
        <ng-template mCell="owner" let-r><m-avatar size="sm" [initials]="r.owner[0]" [tone]="r.owner[1]" /></ng-template>
        <ng-template mCell="state" let-r><m-badge [variant]="r.tone">{{ r.state }}</m-badge></ng-template>
        <ng-template mCell="actions"><button mButton variant="ghost" size="sm">Retry</button></ng-template>
        <ng-template mTableState>
          @if (tState() === 'empty') {
            <span class="m-stat-icon"><m-icon name="inbox" /></span><strong>No jobs yet</strong>Dispatched jobs show up here.<div class="m-row"><button mButton variant="primary" size="sm" (click)="reset()">Dispatch one</button></div>
          } @else {
            <span class="m-stat-icon is-red"><m-icon name="alert" /></span><strong>Couldn't load jobs</strong>The queue service didn't answer in time.<div class="m-row"><button mButton variant="primary" size="sm" (click)="skeleton()">Try again</button></div>
          }
        </ng-template>
      </m-table>
      <div mTableMore><span>Showing {{ shown() }} of 2,140</span><button mButton size="sm" [loading]="more()" (click)="loadMore()">Load more</button></div>
    </m-card>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">First load · <code>loading="skeleton"</code></p>
        <m-card><m-table loading="skeleton" [skeletonRows]="4" [columns]="skelCols" /></m-card>
      </div>
      <div>
        <p class="kit-label">Refreshing · <code>loading="refresh"</code></p>
        <m-card>
          <m-table loading="refresh" [columns]="workerCols" [rows]="workers" [rowState]="workerState">
            <ng-template mCell="state" let-r>@if (r.state === 'restarting') {<m-spinner /> <span class="m-text-sm">restarting</span>} @else {<m-badge [variant]="r.tone">@if (r.state === 'busy') {<span mDot></span> }{{ r.state }}</m-badge>}</ng-template>
          </m-table>
        </m-card>
      </div>
      <div>
        <p class="kit-label">No results · <code>ng-template mTableState</code></p>
        <m-card>
          <m-table [columns]="stateCols" [rows]="[]">
            <ng-template mTableState>
              <span class="m-stat-icon"><m-icon name="search" /></span>
              <strong>No jobs match “reports” + failed</strong>
              Nothing failed on that queue in the last 7 days.
              <div class="m-row"><button mButton size="sm">Clear filters</button><button mButton variant="primary" size="sm"><m-icon name="plus" /> Dispatch job</button></div>
            </ng-template>
          </m-table>
        </m-card>
      </div>
      <div>
        <p class="kit-label">Failed to load · <code>error</code> + <code>(retry)</code></p>
        <m-card>
          <m-table [columns]="stateCols" [rows]="[]">
            <ng-template mTableState>
              <span class="m-stat-icon is-red"><m-icon name="alert" /></span>
              <strong>Couldn't load jobs</strong>
              The queue service didn't answer in time. Your data is safe.
              <div class="m-mt-1"><code>GET /api/jobs · 504 · request 7f3a-91c2</code></div>
              <div class="m-row"><button mButton variant="primary" size="sm"><m-icon name="refresh" /> Try again</button></div>
            </ng-template>
          </m-table>
        </m-card>
      </div>
    </div>
  </section>`,
})
export class SecTables {
  private readonly toast = inject(ToastService);
  protected readonly page = signal(1);
  protected readonly userSort = signal<{ key: string; dir: 'asc' | 'desc' } | null>({ key: 'name', dir: 'asc' });
  protected readonly userCols: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true }, { key: 'role', label: 'Role', sortable: true }, { key: 'status', label: 'Status' },
    { key: 'logins', label: 'Logins', align: 'num', sortable: true }, { key: 'actions', label: 'Actions', srOnly: true, align: 'end' },
  ];
  protected readonly users = [
    { id: 1, initials: 'HI', name: 'Humasha Iqra', email: 'humasha@example.com', role: 'Admin', status: 'Active', logins: 412 },
    { id: 2, initials: 'JS', tone: 'dark', name: 'Jin Sato', email: 'jin@example.com', role: 'Editor', status: 'Active', logins: 128 },
    { id: 3, initials: 'MK', tone: 'red', name: 'Marco Klein', email: 'marco@example.com', role: 'Member', status: 'Pending', logins: 3 },
  ];
  protected readonly jobCols: TableColumn[] = [
    { key: 'job', label: 'Job', mono: true }, { key: 'queue', label: 'Queue' }, { key: 'state', label: 'State' },
    { key: 'attempts', label: 'Attempts', align: 'num' }, { key: 'took', label: 'Took', align: 'num' },
  ];
  protected readonly jobRows = [
    { id: 1, job: 'SendReceipt#8812', queue: 'email', tone: 'success', state: 'done', attempts: 1, took: '212 ms' },
    { id: 2, job: 'BuildReport#311', queue: 'reports', tone: 'brand', state: 'running', attempts: 1, took: '—' },
    { id: 3, job: 'SendReceipt#8813', queue: 'email', tone: 'warning', state: 'retrying', attempts: 2, took: '1.4 s' },
    { id: 4, job: 'SyncStock#90', queue: 'default', tone: 'danger', state: 'failed', attempts: 5, took: '30.0 s' },
  ];
  protected readonly picked = signal<unknown[]>([1]);

  // loading playground
  protected readonly loadCols: TableColumn[] = [
    { key: 'owner', label: 'Owner', skeleton: 'avatar' }, { key: 'job', label: 'Job', mono: true }, { key: 'queue', label: 'Queue' },
    { key: 'state', label: 'State', skeleton: 'pill' }, { key: 'took', label: 'Took', align: 'num' }, { key: 'actions', label: 'Actions', srOnly: true, align: 'end' },
  ];
  private n = 0;
  private make(i: number): Job {
    const [job, queue, tone, state, took] = JOBS[i % JOBS.length];
    return { id: ++this.n, owner: OWNERS[this.shownCount % OWNERS.length], job, queue, tone, state, took };
  }
  private shownCount = 0;
  protected readonly rows = signal<Job[]>([]);
  protected readonly shown = signal(0);
  protected readonly loading = signal<'skeleton' | 'refresh' | false>(false);
  protected readonly refreshLabel = signal('Updating…');
  protected readonly tState = signal<'empty' | 'error' | null>(null);
  protected readonly more = signal(false);
  private readonly states = signal(new Map<number, RowState>());
  protected readonly rowStateFn = (r: Job): RowState => this.states().get(r.id);
  protected readonly rowClassFn = (r: Job): string | null => (r.isNew ? 'is-new' : null);
  protected readonly rowDelayFn = (r: Job): string | null => r.delay ?? null;

  constructor() { this.reset(); }

  private next(): Job { const j = this.make(this.shownCount); this.shownCount++; return j; }
  protected reset(): void {
    this.loading.set(false);
    this.tState.set(null);
    this.states.set(new Map());
    this.shownCount = 0;
    this.rows.set([0, 1, 2, 3].map(() => this.next()));
    this.shown.set(this.shownCount);
  }
  protected skeleton(): void { this.tState.set(null); this.loading.set('skeleton'); setTimeout(() => this.reset(), 1800); }
  protected refresh(): void { this.refreshLabel.set('Updating 4 jobs…'); this.loading.set('refresh'); setTimeout(() => this.loading.set(false), 1600); }
  private setRow(id: number, s: RowState): void { const m = new Map(this.states()); m.set(id, s); this.states.set(m); }
  protected saveRow(i: number, ok: boolean): void {
    const row = this.rows()[i];
    if (!row) return;
    this.setRow(row.id, 'busy');
    setTimeout(() => {
      this.rows.update((list) => list.map((r) => (r.id === row.id ? { ...r, tone: ok ? 'success' : 'danger', state: ok ? 'done' : 'failed' } : r)));
      this.setRow(row.id, ok ? 'ok' : 'error');
      if (!ok) this.toast.danger(`${row.job} failed again`);
    }, 1300);
  }
  protected addRow(): void {
    const j = this.make(this.shownCount + 3);
    this.shownCount++;
    this.rows.update((list) => [{ ...j, isNew: true }, ...list]);
    this.shown.set(this.shownCount);
  }
  protected setState(s: 'empty' | 'error'): void { this.tState.set(s); }
  protected fail(): void {
    this.refreshLabel.set('Loading…');
    this.loading.set('refresh');
    setTimeout(() => { this.loading.set(false); this.tState.set('error'); }, 1200);
  }
  protected loadMore(): void {
    this.more.set(true);
    setTimeout(() => {
      this.more.set(false);
      const add = [0, 1, 2].map((i) => ({ ...this.next(), isNew: true, delay: i * 80 + 'ms' }));
      this.rows.update((list) => [...list, ...add]);
      this.shown.set(this.shownCount);
    }, 1100);
  }

  protected readonly skelCols: TableColumn[] = [{ key: 'user', label: 'User', skeleton: 'avatar' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role', skeleton: 'pill' }, { key: 'logins', label: 'Logins', align: 'num' }];
  protected readonly workerCols: TableColumn[] = [{ key: 'worker', label: 'Worker', mono: true }, { key: 'queue', label: 'Queue' }, { key: 'state', label: 'State', skeleton: 'pill' }, { key: 'jobs', label: 'Jobs', align: 'num' }];
  protected readonly workers = [
    { id: 1, worker: 'worker-1', queue: 'email', state: 'idle', tone: 'success', jobs: '1,204' },
    { id: 2, worker: 'worker-2', queue: 'reports', state: 'busy', tone: 'brand', jobs: '318' },
    { id: 3, worker: 'worker-3', queue: 'default', state: 'restarting', tone: undefined, jobs: '92' },
    { id: 4, worker: 'worker-4', queue: 'thumbnails', state: 'stopped', tone: undefined, jobs: '0' },
  ];
  protected readonly workerState = (r: { state: string }): RowState => (r.state === 'restarting' ? 'busy' : null);
  protected readonly stateCols: TableColumn[] = [{ key: 'job', label: 'Job' }, { key: 'queue', label: 'Queue' }, { key: 'state', label: 'State' }, { key: 'took', label: 'Took', align: 'num' }];
}

// ---------- 14 data tables ----------

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)];
const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

interface User { id: string; name: string; email: string; role: string; status: string; plan: string; joined: string; mrr: number; tone: string }
interface JobRow { id: number; job: string; queue: string; state: string; attempts: number; took: number | null; at: string }

function makeUsers(): User[] {
  seed = 7;
  const first = ['Jon', 'Mira', 'Lena', 'Tom', 'Aiko', 'Ravi', 'Sofia', 'Omar', 'Ines', 'Kai', 'Noor', 'Yusuf', 'Elif', 'Marco', 'Priya', 'Chen', 'Zara', 'Leo', 'Hana'];
  const last = ['Iqra', 'Sato', 'Khan', 'Park', 'Reyes', 'Tanaka', 'Menon', 'Rossi', 'Haddad', 'Costa', 'Weber', 'Aziz', 'Demir', 'Lim', 'Novak', 'Silva', 'Wong', 'Ali', 'Berg', 'Kim'];
  const tones = ['', 'm-avatar-dark', 'm-avatar-red'];
  return Array.from({ length: 140 }, (_, i) => {
    const f = i === 0 ? 'Humasha' : pick(first), l = i === 0 ? 'Iqra' : pick(last);
    const d = new Date(2026, 11, 8 - Math.floor(rnd() * 400));
    return {
      id: 'u' + (i + 1), name: `${f} ${l}`, email: `${f}.${l}${i ? i : ''}@example.com`.toLowerCase(), role: i === 0 ? 'Admin' : pick(['Admin', 'Editor', 'Editor', 'Viewer', 'Viewer', 'Viewer']),
      status: pick(['active', 'active', 'active', 'invited', 'suspended']), plan: pick(['Starter', 'Team', 'Team', 'Enterprise']), joined: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      mrr: Math.round(rnd() * 900) * (rnd() > 0.2 ? 1 : 0), tone: pick(tones),
    };
  });
}
const STATES: Array<[string, string]> = [['done', 'success'], ['done', 'success'], ['done', 'success'], ['running', 'brand'], ['retrying', 'warning'], ['failed', 'danger']];
const KINDS: Record<string, string> = { email: 'SendReceipt', reports: 'BuildReport', default: 'SyncCatalog', thumbnails: 'ResizeImage', 'search-index': 'IndexProduct' };
const QUEUES = Object.keys(KINDS);
function makeJobs(): JobRow[] {
  return Array.from({ length: 2140 }, (_, i) => {
    const q = pick(QUEUES), [st] = pick(STATES);
    return { id: 9000 + i, job: `${KINDS[q]}#${9000 + i}`, queue: q, state: st, attempts: st === 'retrying' ? 2 + Math.floor(rnd() * 3) : st === 'failed' ? 5 : 1, took: st === 'running' ? null : Math.round(20 + rnd() * rnd() * 4000), at: new Date(Date.now() - i * 41000 - rnd() * 30000).toISOString() };
  });
}

@Component({
  selector: 'sec-datatables',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="datatables">
    <h2><span class="kit-index">14</span> Data tables <small>m-data-table · search · filters · sort · pages · bulk · CSV</small></h2>

    <p class="kit-label">Data in the browser · <code>&lt;m-data-table [options]="{{ '{' }} columns, rows {{ '}' }}"&gt;</code></p>
    <m-data-table #usersDt class="m-card" [options]="usersOpts" (bulk)="bulk($event)" (action)="toast.show('Invite dialog goes here')" (rowClick)="toast.show('Open ' + $any($event.row).name)" (click)="edit($event)" />

    <div class="m-row m-mt-3" style="gap:1rem">
      <m-switch label="Fail the next request" [(checked)]="failNext" />
      <span class="m-text-sm m-muted m-mono" aria-hidden="true">{{ log() }}</span>
    </div>
    <p class="kit-label m-mt-1">From the server · <code>fetch({{ '{' }} page, sort, search, filters {{ '}' }})</code> · sticky header</p>
    <m-data-table class="m-card" [options]="jobsOpts" />

    <p class="kit-label m-mt-3">Small static table · <code>pageSize: 5</code> · <code>exportCsv</code></p>
    <m-data-table class="m-card" [options]="regionsOpts" />
  </section>`,
})
export class SecDatatables {
  protected readonly toast = inject(ToastService);
  private readonly usersDt = viewChild.required<MDataTable>('usersDt');
  protected readonly failNext = signal(false);
  protected readonly log = signal('');
  private users = makeUsers();
  private readonly jobs = makeJobs();
  private readonly fDate = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  private readonly fTime = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  protected readonly usersOpts: DataTableOptions<User> = {
    rows: this.users, pageSize: 8, pageSizes: [8, 25, 50, 100], selectable: true, storageKey: 'kit-dt-users', exportCsv: 'users',
    search: 'Search name, email, plan…', sort: { key: 'joined', dir: 'desc' },
    filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }, { key: 'status', label: 'Statuses', options: [{ value: 'active', label: 'Active' }, { value: 'invited', label: 'Invited' }, { value: 'suspended', label: 'Suspended' }] }],
    actions: [{ id: 'invite', label: '+ Invite user', primary: true }],
    bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend' }, { id: 'delete', label: 'Delete', danger: true }],
    columns: [
      { key: 'name', label: 'User', hideable: false, skeleton: 'avatar', text: (r) => `${r.name} ${r.email}`,
        render: (r) => `<div class="m-cell-user"><span class="m-avatar m-avatar-sm ${r.tone}">${esc(r.name.split(' ').map((w) => w[0]).join(''))}</span><div><strong>${esc(r.name)}</strong><div class="m-muted m-text-sm">${esc(r.email)}</div></div></div>` },
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status', skeleton: 'pill', render: (r) => `<span class="m-badge m-badge-${({ active: 'success', invited: 'brand', suspended: 'danger' } as Record<string, string>)[r.status]}">${r.status}</span>` },
      { key: 'plan', label: 'Plan' },
      { key: 'joined', label: 'Joined', type: 'date', render: (r) => { const [y, m, dd] = r.joined.split('-').map(Number); return this.fDate.format(new Date(y, m - 1, dd)); } },
      { key: 'mrr', label: 'MRR', type: 'number', text: (r) => String(r.mrr), render: (r) => (r.mrr ? '$' + r.mrr.toLocaleString() : '<span class="m-muted">—</span>') },
      { key: 'actions', label: '', sortable: false, hideable: false, export: false, align: 'right', srLabel: 'Actions', render: (r: User) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` } as never,
    ],
  };
  protected readonly jobsOpts: DataTableOptions<JobRow> = {
    pageSize: 25, height: 420, exportCsv: 'jobs', sort: { key: 'at', dir: 'desc' }, search: 'Search job or id…',
    filters: [{ key: 'queue', label: 'Queues', options: QUEUES }, { key: 'state', label: 'States', options: ['done', 'running', 'retrying', 'failed'] }],
    empty: { title: 'No jobs yet', text: 'Dispatched jobs show up here.' },
    columns: [
      { key: 'job', label: 'Job', className: 'm-mono' },
      { key: 'queue', label: 'Queue' },
      { key: 'state', label: 'State', skeleton: 'pill', render: (r) => `<span class="m-badge m-badge-${Object.fromEntries(STATES)[r.state]}">${r.state === 'running' ? '<span class="m-dot"></span> ' : ''}${r.state}</span>` },
      { key: 'attempts', label: 'Attempts', type: 'number' },
      { key: 'took', label: 'Took', type: 'number', render: (r) => (r.took == null ? '<span class="m-muted">—</span>' : r.took < 1000 ? r.took + ' ms' : (r.took / 1000).toFixed(1) + ' s') },
      { key: 'at', label: 'Finished', type: 'date', render: (r) => this.fTime.format(new Date(r.at)) },
    ],
    fetch: ({ page, pageSize, sort, dir, search, filters, signal }) => new Promise((resolve, reject) => {
      this.log.set(`GET /api/jobs?page=${page}&size=${pageSize}${sort ? `&sort=${sort}:${dir}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}${filters['queue'] ? '&queue=' + filters['queue'] : ''}${filters['state'] ? '&state=' + filters['state'] : ''}`);
      const t = setTimeout(() => {
        if (this.failNext()) { this.failNext.set(false); reject(new Error('GET /api/jobs answered 503 Service Unavailable.')); return; }
        let list = this.jobs.filter((j) => (!filters['queue'] || j.queue === filters['queue']) && (!filters['state'] || j.state === filters['state']) && (!search || (j.job + ' ' + j.id).toLowerCase().includes(search.toLowerCase())));
        if (sort) {
          const m = dir === 'asc' ? 1 : -1;
          const k = sort as keyof JobRow;
          list = [...list].sort((a, b) => ((a[k] ?? -1) > (b[k] ?? -1) ? 1 : (a[k] ?? -1) < (b[k] ?? -1) ? -1 : 0) * m);
        }
        resolve({ rows: list.slice((page - 1) * pageSize, page * pageSize), total: list.length });
      }, 400 + Math.random() * 300);
      signal?.addEventListener('abort', () => { clearTimeout(t); reject(new DOMException('aborted', 'AbortError')); });
    }),
  };
  protected readonly regionsOpts: DataTableOptions = {
    pageSize: 5, exportCsv: 'regions',
    rows: [
      ['Singapore', 'AWS', 'healthy', 18, 12], ['Kuala Lumpur', 'GCP', 'healthy', 6, 8], ['Frankfurt', 'Hetzner', 'degraded', 164, 6], ['Virginia', 'AWS', 'healthy', 221, 20],
      ['Tokyo', 'GCP', 'healthy', 71, 10], ['São Paulo', 'AWS', 'down', 0, 4], ['Sydney', 'Azure', 'healthy', 96, 5], ['Mumbai', 'Azure', 'healthy', 58, 7],
    ].map(([region, provider, status, latency, nodes]) => ({ region, provider, status, latency, nodes })),
    columns: [
      { key: 'region', label: 'Region' }, { key: 'provider', label: 'Provider' },
      { key: 'status', label: 'Status', skeleton: 'pill', render: (r) => `<span class="m-badge m-badge-${({ healthy: 'success', degraded: 'warning', down: 'danger' } as Record<string, string>)[r.status]}">${r.status}</span>` },
      { key: 'latency', label: 'Latency', type: 'number', render: (r) => (r.latency ? r.latency + ' ms' : '—') },
      { key: 'nodes', label: 'Nodes', type: 'number' },
    ],
  };
  protected bulk(e: { action: string; ids: unknown[] | null }): void {
    const ids = e.ids ?? [];
    if (e.action === 'delete') {
      const gone = new Set(ids);
      this.users = this.users.filter((u) => !gone.has(u.id));
      this.usersDt().instance()?.setRows(this.users);
      this.toast.success(`Deleted ${ids.length} users`);
    } else this.toast.show(`${e.action}: ${ids.length} users`);
  }
  protected edit(e: MouseEvent): void {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-edit]');
    if (b) this.toast.show(`Edit ${this.users.find((u) => u.id === b.dataset['edit'])?.name}`);
  }
}

// ---------- 15 files ----------

const SAMPLE = ['Full name,E-mail,Department,Role,Start date,Seats,Notes',
  'Humasha Iqra,humasha@example.com,Platform,Admin,2026-03-14,3,lead',
  'Jon Sato,jon@example.com,Mobile,editor,2026-04-02,1,',
  '"Khan, Mira",mira@example,Data,Viewer,2026-05-20,2,"says ""hi"""',
  'Lena Park,lena@example.com,Design,Owner,2026-06-01,1,',
  ',tom@example.com,Billing,Viewer,2026-06-11,two,',
  'Ava Chen,ava@example.com,Platform,Editor,2026-07-30,4,',
  'Noor Ali,noor@example.com,Support,viewer,not yet,1,',
  'Sam Okafor,sam@example.com,Mobile,Editor,2026-08-08,2,',
  'Priya Das,priya@example.com,Data,Admin,2026-09-15,5,',
  'Leo Rossi,leo@example.com,Design,Viewer,2026-10-01,1,',
  'Maya Cohen,maya@example.com,Platform,Editor,2026-10-20,2,'].join('\n');
const CSV_START = 'name;city;note\n"Iqra, Humasha";Dhaka;"says ""hi"""\nJon Sato;Osaka;\nMira Khan;Lahore;"two\nlines"';

interface Export { id: number; name: string; meta: string; kind?: 'sheet'; icon: string; dl: string; progress: number | null }

@Component({
  selector: 'sec-files',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="files">
    <h2><span class="kit-index">15</span> Upload &amp; download <small>m-uploader · m-importer · drag &amp; drop · progress · CSV import · exports</small></h2>

    <div class="m-grid m-grid-2">
      <div>
        <div class="m-row" style="justify-content:space-between"><p class="kit-label m-m-0">Uploader · <code>m-uploader</code> · progress, retry, cancel</p><m-switch class="m-text-sm" label="Fail some" [(checked)]="failSome" /></div>
        <m-card body class="m-mt-1">
          <m-uploader #up title="Drop files here, paste, or browse" name="files" [options]="upOpts" (done)="upLog.set($event.files.length + ' uploaded')" (uploadError)="upLog.set($any($event.file).name + ': ' + $event.error)" />
          <div class="m-row m-mt-2"><button mButton size="sm" (click)="samples()"><m-icon name="plus" /> Add sample files</button><span mSpacer></span><span class="m-text-sm m-muted">{{ upLog() }}</span></div>
        </m-card>
      </div>
      <div>
        <p class="kit-label">In a form · no <code>url</code>: files go with the submit</p>
        <form class="m-card m-card-body m-stack" (submit)="$event.preventDefault(); send($event)">
          <m-field label="Subject" for="up-subject"><input mInput id="up-subject" value="Invoice 1043 is wrong" /></m-field>
          <m-field label="Attachments" group>
            <m-uploader compact icon="paperclip" title="Attach files" name="attachments" [options]="{ maxFiles: 3, maxSize: '2MB', multiple: true }" />
          </m-field>
          <div class="m-row"><span mSpacer></span><button mButton variant="primary">Send</button></div>
          <p class="m-text-sm m-muted m-m-0">{{ formOut() }}</p>
        </form>
      </div>
    </div>

    <div class="m-row m-mt-3" style="justify-content:space-between"><p class="kit-label m-m-0">CSV import · <code>m-importer [options]="{{ '{' }} fields, onImport {{ '}' }}"</code> · upload → match columns → review → import</p><button mButton size="sm" (click)="sample()"><m-icon name="file" /> Use a sample file</button></div>
    <m-importer class="m-mt-1" [options]="impOpts" (done)="toast.success('Imported ' + $event.rows.length + ' users')" />

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Downloads page · prepared exports</p>
        <m-card>
          <m-card-header style="display:flex;align-items:center;justify-content:space-between"><h3 class="card-title">Exports</h3><button mButton size="sm" variant="primary" (click)="newExport()"><m-icon name="plus" /> New export</button></m-card-header>
          <ul mFileList>
            @for (x of exports(); track x.id) {
              <li mFileItem [name]="x.name" [meta]="x.meta" [kind]="x.kind" [icon]="x.icon" [progress]="x.progress"><button mButton size="sm" [disabled]="x.progress != null" (click)="download(x.dl)"><m-icon name="download" /> Download</button></li>
            }
          </ul>
        </m-card>
      </div>
      <div>
        <p class="kit-label">CSV parser · <code>parseCsv</code> · edit the text</p>
        <m-card body class="m-stack">
          <textarea class="m-input" style="font-family:var(--mono);font-size:12.5px" rows="5" spellcheck="false" aria-label="CSV text" [value]="csv()" (input)="draw($any($event.target).value)"></textarea>
          <p class="m-text-sm m-muted m-m-0">{{ csvInfo() }}</p>
          <div class="m-table-wrap" style="max-height:160px;overflow:auto">
            <table class="m-table m-table-compact">
              <thead><tr>@for (h of parsed().headers; track $index) {<th>{{ h }}</th>}</tr></thead>
              <tbody>@for (r of parsed().rows; track $index) {<tr>@for (h of parsed().headers; track $index; let i = $index) {<td style="white-space:pre-line">{{ r[i] ?? '' }}</td>}</tr>}</tbody>
            </table>
          </div>
        </m-card>
      </div>
    </div>
  </section>`,
})
export class SecFiles {
  protected readonly toast = inject(ToastService);
  private readonly up = viewChild.required<MUploader>('up');
  private readonly imp = viewChild.required(MImporter);
  protected readonly failSome = signal(false);
  protected readonly upLog = signal('No uploads yet');
  protected readonly formOut = signal('');
  private n = 0;
  protected readonly upOpts = {
    accept: 'image/*,.pdf,.csv,.zip', maxSize: '5MB', maxFiles: 6, multiple: true,
    upload: (_file: File, { onProgress, signal }: { onProgress: (p: number) => void; signal: AbortSignal }) => new Promise((resolve, reject) => {
      const fail = this.failSome() && this.n++ % 2 === 1;
      let p = 0;
      const t = setInterval(() => {
        p += 0.04 + Math.random() * 0.08;
        if (fail && p > 0.6) { clearInterval(t); reject(new Error('Server said 500 · try again')); return; }
        if (p >= 1) { clearInterval(t); resolve({ id: Math.random().toString(36).slice(2, 8) }); return; }
        onProgress(p);
      }, 90);
      signal?.addEventListener('abort', () => { clearInterval(t); reject(new DOMException('Cancelled', 'AbortError')); });
    }),
  };
  protected samples(): void {
    const fake = (name: string, type: string, size: number) => new File([new Uint8Array(size)], name, { type });
    this.up().instance()?.add([
      fake('team-offsite.jpg', 'image/jpeg', 1_840_000), fake('invoice-1043.pdf', 'application/pdf', 220_000),
      fake('users-export.csv', 'text/csv', 48_000), fake('release-0.9.0.zip', 'application/zip', 3_900_000),
      fake('screen-recording.mov', 'video/quicktime', 9_400_000), fake('raw-photos.zip', 'application/zip', 12_000_000),
    ]);
  }
  protected send(e: Event): void {
    const input = (e.target as HTMLFormElement).querySelector<HTMLInputElement>('input[name="attachments"]');
    const files = [...(input?.files ?? [])];
    this.formOut.set(files.length ? `The form would send: ${files.map((f) => f.name).join(', ')}` : 'No attachments: drop or browse some first.');
  }
  protected readonly impOpts: ImporterOptions = {
    entity: 'users', templateName: 'users-template',
    templateRow: { name: 'Humasha Iqra', email: 'humasha@example.com', role: 'Admin', team: 'Platform', joined: '2026-03-14', seats: 3 },
    fields: [
      { key: 'name', label: 'Name', required: true, aliases: ['full name', 'user'] },
      { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail', 'mail'] },
      { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
      { key: 'team', label: 'Team', aliases: ['department', 'group'] },
      { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date', 'created'] },
      { key: 'seats', label: 'Seats', type: 'number' },
    ],
    onImport: (rows, { onProgress, signal }) => new Promise((resolve, reject) => {
      let done = 0;
      const t = setInterval(() => {
        done = Math.min(rows.length, done + Math.ceil(rows.length / 18));
        onProgress(done / rows.length);
        if (done >= rows.length) { clearInterval(t); resolve({ created: rows.length - 2, updated: 2 }); }
      }, 80);
      signal?.addEventListener('abort', () => { clearInterval(t); reject(new DOMException('Cancelled', 'AbortError')); });
    }),
  };
  protected sample(): void { const i = this.imp().instance(); i?.reset(); i?.loadText(SAMPLE, 'team-members.csv'); }

  private readonly people = [['Humasha Iqra', 'humasha@example.com', 'Admin'], ['Jon Sato', 'jon@example.com', 'Editor'], ['Mira Khan', 'mira@example.com', 'Viewer']].map(([name, email, role]) => ({ name, email, role }));
  private xid = 3;
  protected readonly exports = signal<Export[]>([
    { id: 1, name: 'users.csv', meta: '140 rows · CSV · today 09:12', kind: 'sheet', icon: 'file', dl: 'csv', progress: null },
    { id: 2, name: 'users.json', meta: '140 records · JSON · today 09:12', icon: 'code', dl: 'json', progress: null },
    { id: 3, name: 'users.tsv', meta: 'For spreadsheets · TSV', kind: 'sheet', icon: 'file', dl: 'tsv', progress: null },
  ]);
  protected download(kind: string): void {
    if (kind === 'report') void meghDownload('Report generated ' + new Date().toISOString() + '\n', 'usage-report.txt');
    else void meghDownload(this.people, 'users.' + kind);
  }
  protected newExport(): void {
    const id = ++this.xid;
    const set = (patch: Partial<Export>) => this.exports.update((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    this.exports.update((l) => [{ id, name: 'usage-report.txt', meta: 'Preparing… 0%', icon: 'file', dl: 'report', progress: 0 }, ...l]);
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + 9);
      if (p >= 100) { clearInterval(t); set({ meta: 'Ready · TXT · just now', progress: null }); }
      else set({ meta: `Preparing… ${p}%`, progress: p });
    }, 120);
  }

  protected readonly csv = signal(CSV_START);
  protected readonly parsed = signal<{ headers: string[]; rows: string[][]; delimiter: string }>({ headers: [], rows: [], delimiter: ',' });
  protected readonly csvInfo = computed(() => { const p = this.parsed(); return `${p.rows.length} rows · separator ${p.delimiter === '\t' ? 'tab' : `"${p.delimiter}"`} detected`; });
  constructor() { if (typeof window !== 'undefined') this.draw(CSV_START); }
  protected draw(text: string): void { this.csv.set(text); void parseCsv(text).then((r) => this.parsed.set(r)); }
}
