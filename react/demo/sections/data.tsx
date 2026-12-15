import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  MAccordion, MAvatar, MAvatarStack, MBadge, MBoard, MButton, MCard, MCardBody, MCardFooter, MCardHeader, MCellUser,
  MChart, MChartLegend, MDataTable, MDelta, MFilterRow, MHBars, MIcon, MInput, MKv, MList, MListItem, MPagination,
  MProgress, MSegmented, MSelect, MStatIcon, MSwitch, MTable, MTableMore, MTableState, MTimeline, MToolbar, useToast,
  type BoardCard, type BoardColumn, type ChartConfig, type ChartSeries, type DataTableOptions, type RowState, type TableColumn,
  type TableLoading,
} from '@meghjs/meghui-react';
import { Label, Section } from '../kit';

// ---------- shared ----------
type Ref = { m: string; d: ReactNode };
const refCols = (a: string, b: string): TableColumn<Ref>[] => [
  { key: 'm', label: a, className: 'm-mono' },
  { key: 'd', label: b, render: (r) => r.d },
];
function RefTable({ head, rows }: { head: [string, string]; rows: Ref[] }) {
  return (
    <MCard className="m-mt-3">
      <MTable compact columns={refCols(head[0], head[1])} rows={rows} rowKey={(r) => r.m} />
    </MCard>
  );
}

// ---------- 11 Kanban ----------
interface Task extends BoardCard { tags?: Array<[string, string]>; title: string; meta: ReactNode; blocked?: boolean; fresh?: boolean }
const av = (i: string, tone?: 'dark' | 'red') => <MAvatar size="sm" tone={tone} initials={i} />;
const KB_COLUMNS: BoardColumn[] = [
  { id: 'backlog', title: 'Backlog', icon: 'inbox' },
  { id: 'todo', title: 'To do', icon: 'square' },
  { id: 'doing', title: 'In progress', lead: <span className="m-dot m-text-accent" />, limit: 3 },
  { id: 'review', title: 'Review', icon: 'eye', limit: 2 },
  { id: 'done', title: 'Done', icon: 'check-circle', countVariant: 'success' },
];
const KB_CARDS: Task[] = [
  { id: 'T-151', column: 'backlog', tags: [['docs', 'm-s-7']], title: 'Guide: Inertia with Svelte', meta: <><span className="m-mono">T-151</span><span className="m-spacer" /><MIcon name="message" /> 2</> },
  { id: 'T-149', column: 'backlog', tags: [['cli', 'm-s-6']], title: 'megh make:listener --broadcast', meta: <><span className="m-mono">T-149</span><span className="m-spacer" />{av('JS', 'dark')}</> },
  { id: 'T-147', column: 'backlog', tags: [['core', 'm-s-1'], ['perf', 'm-s-5']], title: 'Cache compiled views between requests', meta: <span className="m-mono">T-147</span> },
  { id: 'T-142', column: 'todo', tags: [['core', 'm-s-1']], title: 'Transport layer: retry with backoff', meta: <><span className="m-mono">T-142</span><span className="m-text-danger"><MIcon name="flag" /> High</span><span className="m-spacer" />{av('HI')}</> },
  { id: 'T-145', column: 'todo', tags: [['ui-kit', 'm-s-2']], title: 'Calendar: drag to reschedule', meta: <><span className="m-mono">T-145</span><span className="m-spacer" /><MIcon name="paperclip" /> 1</> },
  { id: 'T-140', column: 'todo', locked: true, tags: [['blocked', 'm-s-other']], title: 'Upgrade to Node 24 LTS', meta: <><MIcon name="lock" /> <span>waiting on hosting</span></> },
  { id: 'T-138', column: 'doing', tags: [['core', 'm-s-1']], title: 'Broadcast listeners over Redis', meta: <><span className="m-mono">T-138</span><span className="m-spacer" /><MIcon name="message" /> 6 {av('MK', 'red')}</> },
  { id: 'T-141', column: 'doing', tags: [['cli', 'm-s-6']], title: 'worker:run --queue flag', meta: <><span className="m-mono">T-141</span><span className="m-spacer" />{av('HI')}</> },
  { id: 'T-139', column: 'review', blocked: true, tags: [['ui-kit', 'm-s-2']], title: 'Table loading states', meta: <><span className="m-mono">T-139</span><span className="m-text-danger"><MIcon name="x-circle" /> checks failing</span><span className="m-spacer" />{av('JS', 'dark')}</> },
  { id: 'T-136', column: 'review', tags: [['docs', 'm-s-7']], title: 'Release channels page', meta: <><span className="m-mono">T-136</span><span className="m-text-success"><MIcon name="check-circle" /> 2 approvals</span></> },
  { id: 'T-133', column: 'done', title: 'Queue workers start at boot', meta: <span className="m-mono">T-133</span> },
];

export function KanbanSection() {
  const toast = useToast();
  const [cards, setCards] = useState(KB_CARDS);
  const [log, setLog] = useState('drag a card, or focus one and press Space');
  const next = useRef(160);
  return (
    <Section id="kanban" index={11} title="Kanban" small=".m-board[data-board] · drag & drop · keyboard · WIP limits">
      <MToolbar>
        <div className="m-row">
          <MAvatarStack>{av('HI')}{av('JS', 'dark')}{av('MK', 'red')}</MAvatarStack>
          <span className="m-text-sm m-muted">Sprint 14 · ends Friday</span>
        </div>
        <span className="m-spacer" />
        <span className="m-text-sm m-muted m-mono" aria-hidden="true">{log}</span>
      </MToolbar>
      <MBoard<Task>
        className="m-mt-2"
        id="demo-board"
        columns={KB_COLUMNS}
        cards={cards}
        onCardsChange={setCards}
        cardClassName={(c) => [c.column === 'done' && 'is-done', c.fresh && 'is-dropped'].filter(Boolean).join(' ') || undefined}
        renderCard={(c) => (
          <>
            {c.tags && <div className="m-board-tags">{c.tags.map(([t, s]) => <span key={t} className={`m-board-tag ${s}`}>{t}</span>)}</div>}
            <strong>{c.title}</strong>
            {c.id === 'T-138' && <MProgress value={70} className="m-mt-1" />}
            <div className="m-row">{c.meta}</div>
          </>
        )}
        onMove={({ id, card, from, to, index }) => {
          setLog(`megh:board-move ${id}: ${from} → ${to} #${index}`);
          if (to === 'done' && card.blocked) {
            return new Promise<boolean>((resolve) => setTimeout(() => { resolve(false); toast.danger(`${id} can't close: checks are failing`); }, 700));
          }
          if (from !== to) toast.success(`${id} moved to ${to}`, { timeout: 1800 });
        }}
        onAdd={(col) => {
          const id = `T-${++next.current}`;
          setCards((cs) => [...cs.map((c) => (c.fresh ? { ...c, fresh: false } : c)), { id, column: col, title: 'New task', meta: <span className="m-mono">{id}</span>, fresh: true }]);
          setTimeout(() => document.querySelector<HTMLElement>(`#demo-board [data-id="${id}"]`)?.focus(), 0);
        }}
      />
      <RefTable
        head={['Markup / JS', 'What it does']}
        rows={[
          { m: '.m-board[data-board] > .m-board-col > .m-board-card', d: 'Drag cards within and between columns. Mouse drags after 6px; touch after a short press, so the board still scrolls' },
          { m: '.m-board-col[data-column="todo"]', d: <>The column id the move event reports; <code>.m-board-list</code> optionally wraps the cards so a footer (<code>.m-board-add</code>) stays put</> },
          { m: 'data-limit="3" · [data-count]', d: 'Work-in-progress limit: the badge shows "2 / 3", turns amber when full, and a full column refuses drops' },
          { m: '.m-board-card[data-locked] · [data-drag-handle]', d: "A card that can't move; a handle so only that part starts a drag" },
          { m: 'megh:board-move', d: <><code>{'{ card, id, from, to, fromIndex, index, revert }'}</code> on the board. <code>preventDefault()</code> refuses the move; call <code>revert()</code> later if the server says no</> },
          { m: 'Space · arrows · Space · Escape', d: 'Keyboard: lift, move (up/down, left/right to the next column with room, Home/End), drop, cancel. Each step is read out to screen readers' },
          { m: 'meghBoard.refresh(board)', d: 'Recount after you add or remove cards yourself (new cards are picked up on their own)' },
        ]}
      />
    </Section>
  );
}

// ---------- 13 Tables ----------
interface User { id: string; name: string; email: string; ini: string; tone?: 'dark' | 'red'; role: string; roleBrand: boolean; status: 'Active' | 'Pending'; logins: number }
const USERS: User[] = [
  { id: 'hi', name: 'Humasha Iqra', email: 'humasha@example.com', ini: 'HI', role: 'Admin', roleBrand: true, status: 'Active', logins: 412 },
  { id: 'js', name: 'Jin Sato', email: 'jin@example.com', ini: 'JS', tone: 'dark', role: 'Editor', roleBrand: true, status: 'Active', logins: 96 },
  { id: 'mk', name: 'Marco Klein', email: 'marco@example.com', ini: 'MK', tone: 'red', role: 'Member', roleBrand: false, status: 'Pending', logins: 3 },
];
const USER_COLS: TableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true, render: (u) => <MCellUser avatar={u.ini} avatarTone={u.tone} name={u.name} meta={u.email} /> },
  { key: 'role', label: 'Role', sortable: true, render: (u) => <MBadge variant={u.roleBrand ? 'brand' : undefined}>{u.role}</MBadge> },
  { key: 'status', label: 'Status', render: (u) => <MBadge variant={u.status === 'Active' ? 'success' : 'warning'} dot>{u.status}</MBadge> },
  { key: 'logins', label: 'Logins', align: 'right', sortable: true },
  { key: 'edit', label: '', align: 'right', render: () => <MButton variant="ghost" size="sm" iconOnly icon="edit" aria-label="Edit" /> },
];
const tone = (s: string) => ({ done: 'success', running: 'brand', retrying: 'warning', failed: 'danger' } as const)[s as 'done'];
interface Job { id: string; job: string; queue: string; state: string; attempts?: number; took: string; ini?: string; tone?: 'dark' | 'red' }
const JOBS_COMPACT: Job[] = [
  { id: 'a', job: 'SendReceipt#8812', queue: 'email', state: 'done', attempts: 1, took: '212 ms' },
  { id: 'b', job: 'BuildReport#311', queue: 'reports', state: 'running', attempts: 1, took: '—' },
  { id: 'c', job: 'SendReceipt#8813', queue: 'email', state: 'retrying', attempts: 2, took: '1.4 s' },
  { id: 'd', job: 'SyncStock#90', queue: 'default', state: 'failed', attempts: 5, took: '30.0 s' },
];
const stateBadge = (s: string) => <MBadge variant={tone(s)} dot={s === 'running'}>{s}</MBadge>;
const COMPACT_COLS: TableColumn<Job>[] = [
  { key: 'job', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State', render: (j) => stateBadge(j.state) },
  { key: 'attempts', label: 'Attempts', align: 'right' },
  { key: 'took', label: 'Took', align: 'right' },
];

const OWNERS: Array<[string, 'dark' | 'red' | undefined]> = [['HI', undefined], ['JS', 'dark'], ['MK', 'red'], ['LP', undefined]];
const TL_JOBS: Array<[string, string, string, string]> = [
  ['SendReceipt#8812', 'email', 'done', '212 ms'], ['BuildReport#311', 'reports', 'running', '—'], ['SendReceipt#8813', 'email', 'retrying', '1.4 s'],
  ['SyncCatalog#77', 'default', 'failed', '30 s'], ['ResizeImage#4410', 'thumbnails', 'done', '88 ms'], ['IndexProduct#902', 'search-index', 'done', '41 ms'],
  ['SendDigest#55', 'email', 'done', '1.1 s'],
];
const tlRow = (n: number, i = n): Job & { delay?: number } => {
  const [job, queue, state, took] = TL_JOBS[i % TL_JOBS.length];
  const [ini, t] = OWNERS[n % OWNERS.length];
  return { id: `r${n}`, job, queue, state, took, ini, tone: t };
};
const TL_COLS: TableColumn<Job>[] = [
  { key: 'owner', label: 'Owner', skeleton: 'avatar', render: (j) => <MAvatar size="sm" tone={j.tone} initials={j.ini} /> },
  { key: 'job', label: 'Job', className: 'm-mono' },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State', skeleton: 'pill', render: (j) => <MBadge variant={tone(j.state)}>{j.state}</MBadge> },
  { key: 'took', label: 'Took', align: 'right' },
  { key: 'act', label: <span className="m-sr-only">Actions</span>, align: 'end', render: () => <MButton variant="ghost" size="sm">Retry</MButton> },
];

function LoadingDemo() {
  const toast = useToast();
  const [rows, setRows] = useState<Array<Job & { delay?: number }>>(() => [0, 1, 2, 3].map((n) => tlRow(n)));
  const [shown, setShown] = useState(4);
  const [loading, setLoading] = useState<TableLoading>(false);
  const [label, setLabel] = useState('Updating…');
  const [rowState, setRowState] = useState<Record<string, RowState | undefined>>({});
  const [empty, setEmpty] = useState<'empty' | 'error'>('empty');
  const [more, setMore] = useState(false);
  const timers = useRef<number[]>([]);
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
  const reset = () => {
    timers.current.forEach(clearTimeout); timers.current = [];
    setLoading(false); setRowState({}); setEmpty('empty'); setRows([0, 1, 2, 3].map((n) => tlRow(n))); setShown(4);
  };
  const saveRow = (k: number, ok: boolean) => {
    const r = rows[k];
    if (!r) return;
    setRowState((s) => ({ ...s, [r.id]: 'loading' }));
    later(1300, () => {
      setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, state: ok ? 'done' : 'failed' } : x)));
      setRowState((s) => ({ ...s, [r.id]: ok ? 'ok' : 'error' }));
      if (!ok) toast.danger(`${r.job} failed again`);
    });
  };
  const act: Record<string, () => void> = {
    skeleton: () => { setLoading('skeleton'); later(1800, reset); },
    refresh: () => { setLabel('Updating 4 jobs…'); setLoading('refresh'); later(1600, () => setLoading(false)); },
    'row-ok': () => saveRow(1, true),
    'row-error': () => saveRow(2, false),
    new: () => { const r = tlRow(shown, shown + 3); setShown(shown + 1); setRows((rs) => [r, ...rs]); setRowState((s) => ({ ...s, [r.id]: 'new' })); },
    empty: () => { setEmpty('empty'); setRows([]); },
    error: () => { setLabel('Loading…'); setLoading('refresh'); later(1200, () => { setLoading(false); setEmpty('error'); setRows([]); }); },
  };
  const emptyEl = empty === 'empty'
    ? <MTableState icon="inbox" title="No jobs yet" actions={<MButton variant="primary" size="sm" onClick={reset}>Dispatch one</MButton>}>Dispatched jobs show up here.</MTableState>
    : <MTableState icon="alert" danger title="Couldn't load jobs" actions={<MButton variant="primary" size="sm" onClick={act.skeleton}>Try again</MButton>}>The queue service didn't answer in time.</MTableState>;
  return (
    <MCard>
      <MToolbar>
        <div className="m-row">
          <MButton size="sm" icon="layers" onClick={act.skeleton}>First load</MButton>
          <MButton size="sm" icon="refresh" onClick={act.refresh}>Refresh</MButton>
          <MButton size="sm" onClick={act['row-ok']}>Save a row</MButton>
          <MButton size="sm" onClick={act['row-error']}>Fail a row</MButton>
          <MButton size="sm" icon="plus" onClick={act.new}>New row</MButton>
          <MButton size="sm" onClick={act.empty}>Empty</MButton>
          <MButton size="sm" onClick={act.error}>Error</MButton>
        </div>
        <span className="m-spacer" />
        <MButton variant="ghost" size="sm" onClick={reset}>Reset</MButton>
      </MToolbar>
      <MTable
        id="tl-wrap"
        selectable
        selectLabel={(j) => `Select ${j.job}`}
        columns={TL_COLS}
        rows={rows}
        loading={loading}
        refreshLabel={label}
        rowState={rowState}
        rowProps={(j) => (j.delay ? { style: { animationDelay: `${j.delay}ms` } } : undefined)}
        empty={emptyEl}
      />
      <MTableMore
        count={`Showing ${shown} of 2,140`}
        loading={more}
        onMore={() => {
          setMore(true);
          later(1100, () => {
            setMore(false);
            const add = [0, 1, 2].map((i) => ({ ...tlRow(shown + i), delay: i * 80 }));
            setShown(shown + 3);
            setRows((rs) => [...rs, ...add]);
            setRowState((s) => ({ ...s, ...Object.fromEntries(add.map((r) => [r.id, 'new' as const])) }));
          });
        }}
      />
    </MCard>
  );
}

type Worker = { id: string; queue: string; state: ReactNode; jobs: string };
const SMALL_JOB_COLS: TableColumn<Record<string, unknown>>[] = [
  { key: 'job', label: 'Job' }, { key: 'queue', label: 'Queue' }, { key: 'state', label: 'State' }, { key: 'took', label: 'Took', align: 'right' },
];

export function TablesSection() {
  const [page, setPage] = useState(1);
  return (
    <Section id="tables" index={13} title="Tables">
      <MCard>
        <MCardHeader
          title="Users"
          actions={<>
            <div className="m-input-icon m-hide-mobile" style={{ width: 220 }}><MIcon name="search" /><MInput placeholder="Filter" style={{ paddingTop: '.35rem', paddingBottom: '.35rem' }} /></div>
            <MButton variant="primary" size="sm" icon="plus">New</MButton>
          </>}
        />
        <MTable columns={USER_COLS} rows={USERS} defaultSort={{ key: 'name', dir: 'asc' }} />
        <MCardFooter>
          <span className="m-muted" style={{ fontSize: 12 }}>Showing 1–3 of 1,284</span><span className="m-spacer" />
          <MPagination page={page} pages={428} siblings={2} onChange={setPage} />
        </MCardFooter>
      </MCard>

      <Label style={{ marginTop: '1.2rem' }}>Compact, striped, selectable · <code>.m-table-compact .m-table-striped</code></Label>
      <MCard>
        <MTable compact striped selectable defaultSelected={['a']} columns={COMPACT_COLS} rows={JOBS_COMPACT} />
      </MCard>

      <Label className="m-mt-3">Loading states · try them · <code>meghTable</code></Label>
      <LoadingDemo />

      <div className="m-grid m-grid-2 m-mt-3">
        <div>
          <Label>First load · <code>table[data-skeleton]</code></Label>
          <MCard>
            <MTable
              loading="skeleton"
              skeletonRows={4}
              rows={[]}
              columns={[{ key: 'u', label: 'User', skeleton: 'avatar' }, { key: 'e', label: 'Email' }, { key: 'r', label: 'Role', skeleton: 'pill' }, { key: 'l', label: 'Logins', align: 'right' }]}
            />
          </MCard>
        </div>
        <div>
          <Label>Refreshing · <code>.m-table-wrap.is-refreshing</code></Label>
          <MCard>
            <MTable<Worker>
              loading="refresh"
              rowState={{ 'worker-3': 'loading' }}
              rows={[
                { id: 'worker-1', queue: 'email', state: <MBadge variant="success">idle</MBadge>, jobs: '1,204' },
                { id: 'worker-2', queue: 'reports', state: <MBadge variant="brand" dot>busy</MBadge>, jobs: '318' },
                { id: 'worker-3', queue: 'default', state: <><span className="m-spinner" /> <span className="m-text-sm">restarting</span></>, jobs: '92' },
                { id: 'worker-4', queue: 'thumbnails', state: <MBadge>stopped</MBadge>, jobs: '0' },
              ]}
              columns={[
                { key: 'id', label: 'Worker', className: 'm-mono' },
                { key: 'queue', label: 'Queue' },
                { key: 'state', label: 'State', skeleton: 'pill', render: (w) => w.state },
                { key: 'jobs', label: 'Jobs', align: 'right' },
              ]}
            />
          </MCard>
        </div>
        <div>
          <Label>No results · <code>td.m-table-state</code></Label>
          <MCard>
            <MTable
              rows={[]}
              columns={SMALL_JOB_COLS}
              empty={
                <MTableState icon="search" title="No jobs match “reports” + failed" actions={<><MButton size="sm">Clear filters</MButton><MButton variant="primary" size="sm" icon="plus">Dispatch job</MButton></>}>
                  Nothing failed on that queue in the last 7 days.
                </MTableState>
              }
            />
          </MCard>
        </div>
        <div>
          <Label>Failed to load · <code>td.m-table-state</code> + <code>.m-stat-icon.is-red</code></Label>
          <MCard>
            <MTable
              rows={[]}
              columns={SMALL_JOB_COLS}
              empty={
                <MTableState icon="alert" danger title="Couldn't load jobs" actions={<MButton variant="primary" size="sm" icon="refresh">Try again</MButton>}>
                  The queue service didn't answer in time. Your data is safe.
                  <div className="m-mt-1"><code>GET /api/jobs · 504 · request 7f3a-91c2</code></div>
                </MTableState>
              }
            />
          </MCard>
        </div>
      </div>

      <RefTable
        head={['Markup / JS', 'When']}
        rows={[
          { m: 'table[data-skeleton="5"]', d: <>First load: placeholder rows while the tbody is empty. <code>th[data-skeleton="pill"|"avatar"]</code> shapes a column; <code>.m-num</code> columns align right</> },
          { m: 'meghTable.skeleton(table, 5)', d: 'Same, from code, e.g. before a fetch' },
          { m: "meghTable.refresh(table, true, 'Updating…')", d: <>Reload with rows on screen: dimmed, beam, status pill, <code>aria-busy</code></> },
          { m: 'meghTable.row(tr, true)', d: <>One row is saving; <code>row(tr, false, 'ok' | 'error')</code> ends it with a green or red flash</> },
          { m: 'tr.is-new', d: 'A row that just arrived slides in and glows' },
          { m: 'td.m-table-state[colspan]', d: 'Empty, no matches, or failed to load, with actions' },
          { m: '.m-table-more + .m-btn.is-loading', d: 'Load more under the table' },
          { m: 'meghTable.done(table)', d: <>Clears skeleton or refresh and sets <code>aria-busy="false"</code></> },
        ]}
      />
    </Section>
  );
}

// ---------- 14 Data tables ----------
const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
function makeData() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const first = ['Jon', 'Mira', 'Lena', 'Tom', 'Aiko', 'Ravi', 'Sofia', 'Omar', 'Ines', 'Kai', 'Noor', 'Yusuf', 'Elif', 'Marco', 'Priya', 'Chen', 'Zara', 'Leo', 'Hana'];
  const last = ['Iqra', 'Sato', 'Khan', 'Park', 'Reyes', 'Tanaka', 'Menon', 'Rossi', 'Haddad', 'Costa', 'Weber', 'Aziz', 'Demir', 'Lim', 'Novak', 'Silva', 'Wong', 'Ali', 'Berg', 'Kim'];
  const tones = ['', 'm-avatar-dark', 'm-avatar-red'];
  const p2 = (n: number) => String(n).padStart(2, '0');
  const users = Array.from({ length: 140 }, (_, i) => {
    const f = i === 0 ? 'Humasha' : pick(first), l = i === 0 ? 'Iqra' : pick(last);
    const d = new Date(2026, 11, 8 - Math.floor(rnd() * 400));
    return {
      id: 'u' + (i + 1), name: `${f} ${l}`, email: `${f}.${l}${i ? i : ''}@example.com`.toLowerCase(),
      role: i === 0 ? 'Admin' : pick(['Admin', 'Editor', 'Editor', 'Viewer', 'Viewer', 'Viewer']),
      status: pick(['active', 'active', 'active', 'invited', 'suspended']), plan: pick(['Starter', 'Team', 'Team', 'Enterprise']),
      joined: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, mrr: Math.round(rnd() * 900) * (rnd() > 0.2 ? 1 : 0), tone: pick(tones),
    };
  });
  const queues = ['email', 'reports', 'default', 'thumbnails', 'search-index'];
  const states = ['done', 'done', 'done', 'running', 'retrying', 'failed'];
  const kinds: Record<string, string> = { email: 'SendReceipt', reports: 'BuildReport', default: 'SyncCatalog', thumbnails: 'ResizeImage', 'search-index': 'IndexProduct' };
  const now = Date.now();
  const jobs = Array.from({ length: 2140 }, (_, i) => {
    const q = pick(queues), st = pick(states);
    return { id: 9000 + i, job: `${kinds[q]}#${9000 + i}`, queue: q, state: st, attempts: st === 'retrying' ? 2 + Math.floor(rnd() * 3) : st === 'failed' ? 5 : 1, took: st === 'running' ? null : Math.round(20 + rnd() * rnd() * 4000), at: new Date(now - i * 41000 - rnd() * 30000).toISOString() };
  });
  return { users, jobs };
}
type DUser = ReturnType<typeof makeData>['users'][number];
type DJob = ReturnType<typeof makeData>['jobs'][number];
const fDate = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const fTime = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const statusTone: Record<string, string> = { active: 'success', invited: 'brand', suspended: 'danger' };
const jobTone: Record<string, string> = { done: 'success', running: 'brand', retrying: 'warning', failed: 'danger' };
const REGIONS = [
  ['Singapore', 'AWS', 'healthy', 18, 12], ['Kuala Lumpur', 'GCP', 'healthy', 6, 8], ['Frankfurt', 'Hetzner', 'degraded', 164, 6],
  ['Virginia', 'AWS', 'healthy', 221, 20], ['Tokyo', 'GCP', 'healthy', 71, 10], ['São Paulo', 'AWS', 'down', 0, 4],
  ['Sydney', 'Azure', 'healthy', 96, 5], ['Mumbai', 'Azure', 'healthy', 58, 7],
].map(([region, provider, status, latency, nodes]) => ({ id: region as string, region, provider, status, latency, nodes }));
const regionTone: Record<string, string> = { healthy: 'success', degraded: 'warning', down: 'danger' };

export function DataTablesSection() {
  const toast = useToast();
  const data = useMemo(makeData, []);
  const [users, setUsers] = useState(data.users);
  const [log, setLog] = useState('');
  const failNext = useRef(false);
  const [fail, setFail] = useState(false);
  failNext.current = fail;
  const usersOpts = useMemo<DataTableOptions<DUser>>(() => ({
    rows: users, pageSize: 8, pageSizes: [8, 25, 50, 100], selectable: true, storageKey: 'kit-dt-users', exportCsv: 'users',
    search: 'Search name, email, plan…', sort: { key: 'joined', dir: 'desc' },
    filters: [{ key: 'role', label: 'Roles', options: ['Admin', 'Editor', 'Viewer'] }, { key: 'status', label: 'Statuses', options: [{ value: 'active', label: 'Active' }, { value: 'invited', label: 'Invited' }, { value: 'suspended', label: 'Suspended' }] }],
    actions: [{ id: 'invite', label: '+ Invite user', primary: true }],
    bulkActions: [{ id: 'email', label: 'Email' }, { id: 'suspend', label: 'Suspend' }, { id: 'delete', label: 'Delete', danger: true }],
    columns: [
      { key: 'name', label: 'User', hideable: false, skeleton: 'avatar', text: (r) => `${r.name} ${r.email}`,
        render: (r) => `<div class="m-cell-user"><span class="m-avatar m-avatar-sm ${r.tone}">${esc(r.name.split(' ').map((w) => w[0]).join(''))}</span><div><strong>${esc(r.name)}</strong><div class="m-muted m-text-sm">${esc(r.email)}</div></div></div>` },
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status', skeleton: 'pill', render: (r) => `<span class="m-badge m-badge-${statusTone[r.status]}">${r.status}</span>` },
      { key: 'plan', label: 'Plan' },
      { key: 'joined', label: 'Joined', type: 'date', render: (r) => fDate.format(new Date(r.joined + 'T00:00')) },
      { key: 'mrr', label: 'MRR', type: 'number', text: (r) => String(r.mrr), render: (r) => (r.mrr ? '$' + r.mrr.toLocaleString() : '<span class="m-muted">—</span>') },
      { key: 'actions', label: '', sortable: false, hideable: false, export: false, align: 'right', srLabel: 'Actions', render: (r) => `<button class="m-btn m-btn-ghost m-btn-sm" data-edit="${r.id}">Edit</button>` } as DataTableOptions<DUser>['columns'][number],
    ],
  }), [users]);
  const jobsOpts = useMemo<DataTableOptions<DJob>>(() => ({
    pageSize: 25, height: 420, exportCsv: 'jobs', sort: { key: 'at', dir: 'desc' }, search: 'Search job or id…',
    filters: [{ key: 'queue', label: 'Queues', options: ['email', 'reports', 'default', 'thumbnails', 'search-index'] }, { key: 'state', label: 'States', options: ['done', 'running', 'retrying', 'failed'] }],
    empty: { title: 'No jobs yet', text: 'Dispatched jobs show up here.' },
    columns: [
      { key: 'job', label: 'Job', className: 'm-mono' },
      { key: 'queue', label: 'Queue' },
      { key: 'state', label: 'State', skeleton: 'pill', render: (r) => `<span class="m-badge m-badge-${jobTone[r.state]}">${r.state === 'running' ? '<span class="m-dot"></span> ' : ''}${r.state}</span>` },
      { key: 'attempts', label: 'Attempts', type: 'number' },
      { key: 'took', label: 'Took', type: 'number', render: (r) => (r.took == null ? '<span class="m-muted">—</span>' : r.took < 1000 ? r.took + ' ms' : (r.took / 1000).toFixed(1) + ' s') },
      { key: 'at', label: 'Finished', type: 'date', render: (r) => fTime.format(new Date(r.at)) },
    ],
    fetch: ({ page, pageSize, sort, dir, search, filters, signal }) => new Promise((resolve, reject) => {
      setLog(`GET /api/jobs?page=${page}&size=${pageSize}${sort ? `&sort=${sort}:${dir}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}${filters.queue ? '&queue=' + filters.queue : ''}${filters.state ? '&state=' + filters.state : ''}`);
      const t = setTimeout(() => {
        if (failNext.current) { setFail(false); return reject(new Error('GET /api/jobs answered 503 Service Unavailable.')); }
        let list = data.jobs.filter((j) => (!filters.queue || j.queue === filters.queue) && (!filters.state || j.state === filters.state) && (!search || (j.job + ' ' + j.id).toLowerCase().includes(search.toLowerCase())));
        if (sort) {
          const m = dir === 'asc' ? 1 : -1, k = sort as keyof DJob;
          list = [...list].sort((a, b) => ((a[k] ?? -1) > (b[k] ?? -1) ? 1 : (a[k] ?? -1) < (b[k] ?? -1) ? -1 : 0) * m);
        }
        resolve({ rows: list.slice((page - 1) * pageSize, page * pageSize), total: list.length });
      }, 400 + Math.random() * 300);
      signal?.addEventListener('abort', () => { clearTimeout(t); reject(new DOMException('aborted', 'AbortError')); });
    }),
  }), [data]);
  const regionOpts = useMemo<DataTableOptions<(typeof REGIONS)[number]>>(() => ({
    rows: REGIONS, pageSize: 5, exportCsv: 'regions',
    columns: [
      { key: 'region', label: 'Region' },
      { key: 'provider', label: 'Provider' },
      { key: 'status', label: 'Status', skeleton: 'pill', render: (r) => `<span class="m-badge m-badge-${regionTone[r.status as string]}">${r.status}</span>` },
      { key: 'latency', label: 'Latency', type: 'number', render: (r) => (r.latency ? `${r.latency} ms` : '—') },
      { key: 'nodes', label: 'Nodes', type: 'number' },
    ],
  }), []);
  return (
    <Section id="datatables" index={14} title="Data tables" small="megh-ui-datatable.js · search · filters · sort · pages · bulk · CSV">
      <Label>Data in the browser · <code>meghDataTable(el, {'{ columns, rows }'})</code></Label>
      <MDataTable
        className="m-card"
        id="dt-users"
        options={usersOpts}
        onBulk={({ action, ids }) => {
          if (!ids) return; // "all matching": the demo has no server query to act on
          if (action === 'delete') { const gone = new Set(ids); setUsers((u) => u.filter((x) => !gone.has(x.id))); toast.success(`Deleted ${ids.length} users`); }
          else toast(`${action}: ${ids.length} users`);
        }}
        onAction={() => toast('Invite dialog goes here')}
        onRowClick={({ row }) => toast(`Open ${(row as DUser).name}`)}
        onClick={(e) => { const b = (e.target as Element).closest<HTMLElement>('[data-edit]'); if (b) toast(`Edit ${users.find((u) => u.id === b.dataset.edit)?.name}`); }}
      />

      <div className="m-row m-mt-3" style={{ gap: '1rem' }}>
        <MSwitch checked={fail} onChange={(e) => setFail(e.target.checked)} label="Fail the next request" />
        <span className="m-text-sm m-muted m-mono" aria-hidden="true">{log}</span>
      </div>
      <Label className="m-mt-1">From the server · <code>fetch({'{ page, sort, search, filters }'})</code> · sticky header</Label>
      <MDataTable className="m-card" id="dt-jobs" options={jobsOpts} />

      <Label className="m-mt-3">Plain HTML · <code>table[data-datatable]</code></Label>
      <MDataTable className="m-card" options={regionOpts} aria-label="Regions" />

      <RefTable
        head={['Option / event', 'What it does']}
        rows={[
          { m: 'columns: [{ key, label, type, render, text }]', d: <><code>type</code> <code>number</code> / <code>date</code> sorts and right-aligns; <code>render(row)</code> returns HTML or a node; <code>text(row)</code> is what search, sort and CSV use</> },
          { m: 'rows · fetch', d: <>All rows in the browser, or <code>async fetch({'{ page, pageSize, sort, dir, search, filters, signal }'}) → {'{ rows, total }'}</code>; first load shows skeleton rows, later loads the refresh beam</> },
          { m: 'filters · search · actions', d: <>Selects in the toolbar, a search box (debounced for <code>fetch</code>), your own buttons (<code>megh:datatable-action</code>)</> },
          { m: 'selectable · bulkActions', d: <>Checkbox column, bulk bar, "Select all N" across pages; <code>megh:datatable-bulk {'{ action, ids, rows, allMatching }'}</code></> },
          { m: 'columnsMenu · density · exportCsv', d: 'Show and hide columns, compact rows, download the filtered rows as CSV' },
          { m: 'height · storageKey', d: 'Scrolling body with a sticky header; remember columns, density and page size' },
          { m: 'megh:datatable-row · -change', d: 'A click on a row (not its controls); every new page, sort, search or filter with the total' },
          { m: 'table[data-datatable]', d: <>Enhance plain HTML: <code>th[data-type]</code>, <code>td[data-value]</code> for sorting, <code>data-page-size</code>, <code>data-selectable</code></> },
          { m: '≤ 640px', d: 'Rows turn into cards with the column name beside each value' },
        ]}
      />
    </Section>
  );
}

// ---------- 26 Data display ----------
const notifIcon: CSSProperties = { width: '2rem', height: '2rem', fontSize: '.95rem', borderRadius: 8 };
export function DataSection() {
  return (
    <Section id="data" index={26} title="Data display">
      <div className="m-grid m-grid-3">
        <MCard>
          <MCardHeader title="Order #1042"><MBadge variant="success" className="m-ml-auto">Paid</MBadge></MCardHeader>
          <MCardBody>
            <MKv items={[
              ['Customer', 'Humasha Iqra'],
              ['Total', <span className="m-mono">RM 249.00</span>],
              ['Items', <>3 · <a href="#">view</a></>],
              ['Handled by', <span className="m-mono m-text-sm">web-2:41 · worker-1</span>],
              ['Placed', '8 Dec 2026, 12:04'],
            ]} />
          </MCardBody>
        </MCard>
        <MCard>
          <MCardHeader title="Timeline" />
          <MCardBody>
            <MTimeline as="ul" items={[
              { className: 'is-success', time: '12:04:11', content: <><strong className="m-text-strong">OrderPlaced</strong> <span className="m-muted">on web-2</span></> },
              { time: '12:04:11', content: <><strong className="m-text-strong">ReserveStock</strong> <span className="m-muted">ran once</span></> },
              { time: '12:04:12', content: <><strong className="m-text-strong">ClearCatalogCache</strong> <span className="m-muted">on 2 replicas</span></> },
              { className: 'is-danger', time: '12:04:14', content: <><strong className="m-text-strong">SendReceipt</strong> <span className="m-muted">failed, retrying</span></> },
              { className: 'is-muted', time: 'pending', content: <span className="m-muted">BuildReport</span> },
            ]} />
          </MCardBody>
        </MCard>
        <MCard>
          <MCardHeader title="Notifications"><MBadge count variant="accent" className="m-ml-auto">2</MBadge></MCardHeader>
          <MList>
            <MListItem unread href="#" meta="1m"><MStatIcon icon="alert" tone="red" style={notifIcon} /><span>Job <strong>SyncStock</strong> failed 5 times</span></MListItem>
            <MListItem unread href="#" meta="2h"><MStatIcon icon="zap" style={notifIcon} /><span>Megh 0.8.1 is out</span></MListItem>
            <MListItem href="#" meta="1d"><MStatIcon icon="check" tone="green" style={notifIcon} /><span>Backup finished</span></MListItem>
          </MList>
        </MCard>
      </div>
      <Label style={{ marginTop: '1.2rem' }}>Accordion · native <code>&lt;details&gt;</code></Label>
      <MCard>
        <MAccordion defaultOpen icon="server" summary="Where do listeners run?">A shared listener runs on one replica per event. A broadcast listener runs on every replica.</MAccordion>
        <MAccordion icon="layers" summary="Can workers run in their own process?">Yes: <code>megh worker:run</code> boots the app without HTTP and starts its workers.</MAccordion>
        <MAccordion icon="globe" summary="Which transports are supported?">Memory, Redis and RabbitMQ.</MAccordion>
      </MCard>
    </Section>
  );
}

// ---------- 27 Charts ----------
function chartData(n: number) {
  let seed = 7 + n;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const labels = Array.from({ length: n }, (_, i) => new Date(2026, 11, 8 - (n - 1 - i)).toLocaleDateString('en', { day: 'numeric', month: 'short' }));
  const walk = (start: number, drift: number, noise: number) => { let v = start; return Array.from({ length: n }, () => Math.max(0, Math.round((v += drift + (rnd() - 0.5) * noise)))); };
  const procs: ChartSeries[] = [
    { name: 'web-1', values: walk(1800, 22, 420), slot: 1 },
    { name: 'web-2', values: walk(1500, 30, 380), slot: 2 },
    { name: 'worker', values: walk(700, 12, 260), slot: 3 },
  ];
  const latency = walk(46, -0.4, 10);
  const queues: ChartSeries[] = [
    { name: 'email', values: walk(220, 2, 90), slot: 1 },
    { name: 'reports', values: walk(60, 1, 40), slot: 2 },
    { name: 'default', values: walk(120, 0, 60), slot: 3 },
  ];
  const failed = walk(4, 0.2, 4); // drawn after the others, like the HTML demo's render()
  return { labels, procs, latency, queues, failed };
}
const COLUMN: ChartConfig = { type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }] };
const BAR: ChartConfig = { type: 'bar', format: 'ms', labels: ['GET /orders', 'POST /orders', 'GET /catalog', 'GET /reports/daily', 'POST /login', 'GET /health'], series: [{ name: 'p95', values: [84, 212, 41, 1460, 120, 3] }] };
const SEGMENTS: ChartConfig = { type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'], series: [{ name: 'Messages', values: [413000, 152000, 21000] }] };
const DECLARED: ChartConfig = { type: 'segments', thin: true, labels: ['Done', 'Retrying', 'Failed'], slots: ['success', 'warning', 'danger'], series: [{ name: 'Jobs', values: [912, 41, 7] }] };
const HEATMAP: ChartConfig = (() => {
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return { type: 'heatmap', format: 'compact', series: [{ name: 'requests', values: [] }], heatmap: { rows: week, columns: hours,
    values: week.map((_, w) => hours.map((_, h) => Math.round((w > 4 ? 0.45 : 1) * (200 + 1800 * Math.max(0, Math.sin(((h - 6) / 16) * Math.PI))) * (0.8 + rnd() * 0.4)))) } };
})();
const PALETTE = ['Electric blue', 'Magenta', 'Amber', 'Cyan', 'Orange', 'Teal', 'Violet', 'Lime'];

export function ChartsSection() {
  const [range, setRange] = useState('14');
  const [shownRange, setShownRange] = useState('14');
  const [proc, setProc] = useState('all');
  const loading = range !== shownRange;
  const d = useMemo(() => chartData(+shownRange), [shownRange]);
  // colour follows the entity: "worker" keeps slot 3 when the filter drops it
  const procs = proc === 'web' ? d.procs.filter((p) => p.name !== 'worker') : d.procs;
  const cfg = useMemo(() => ({
    line: { type: 'line', labels: d.labels, series: procs, format: 'compact' } as ChartConfig,
    area: { type: 'area', labels: d.labels, series: [{ name: 'p95', values: d.latency }], format: 'ms' } as ChartConfig,
    stacked: { type: 'stacked', labels: d.labels, series: d.queues } as ChartConfig,
    s1: { type: 'sparkline', series: [{ name: 'Events', values: d.procs[0].values }] } as ChartConfig,
    s2: { type: 'sparkline', series: [{ name: 'p95', values: d.latency }], format: 'ms' } as ChartConfig,
    s3: { type: 'sparkline', series: [{ name: 'Failed jobs', values: d.failed }] } as ChartConfig,
  }), [d, proc]); // eslint-disable-line react-hooks/exhaustive-deps
  const ld = loading ? 'is-loading' : undefined;
  return (
    <Section id="charts" index={27} title="Charts" small="megh-ui-charts.js · sample data">
      <MChartLegend
        className="m-mb-2"
        aria-label="Series colours, in order"
        items={PALETTE.map((name, i) => ({ label: <><span className="m-mono m-text-xs">{i + 1}</span> {name}</> }))}
      />
      <MFilterRow>
        <MSegmented
          aria-label="Date range"
          options={[{ value: '7', label: '7d' }, { value: '14', label: '14d' }, { value: '30', label: '30d' }]}
          value={range}
          onChange={(v) => { setRange(v); setTimeout(() => setShownRange(v), 250); }} // refetch keeps the frame, then re-renders
        />
        <MSelect size="sm" aria-label="Processes" value={proc} onChange={(e) => setProc(e.target.value)} options={[{ value: 'all', label: 'All processes' }, { value: 'web', label: 'Web only' }]} />
        <span className="m-muted m-text-sm m-ml-auto">Filters scope every chart below</span>
      </MFilterRow>

      <div className="m-grid m-grid-4 m-mb-2">
        <MCard body>
          <div className="m-stat-label" style={{ margin: '0 0 .4rem' }}>Orders today</div>
          <div className="m-hero-figure">1,284</div>
          <div className="m-hero-figure-label"><MDelta tone="good">12%</MDelta> vs last Tuesday</div>
        </MCard>
        <MCard body><div className="m-stat-label" style={{ margin: 0 }}>Events handled</div><div className="m-stat-value m-mt-1">48.2K</div><MChart className={['m-m-0', ld].filter(Boolean).join(' ')} config={cfg.s1} /></MCard>
        <MCard body><div className="m-stat-label" style={{ margin: 0 }}>p95 latency</div><div className="m-stat-value m-mt-1">38 ms</div><MChart className={['m-m-0', ld].filter(Boolean).join(' ')} config={cfg.s2} /></MCard>
        <MCard body><div className="m-stat-label" style={{ margin: 0 }}>Failed jobs</div><div className="m-stat-value m-mt-1">7 <MDelta tone="bad" style={{ fontFamily: 'var(--font)' }}>3</MDelta></div><MChart className={['m-m-0', ld].filter(Boolean).join(' ')} config={cfg.s3} /></MCard>
      </div>

      <div className="m-grid m-grid-2">
        <MCard body><MChart className={ld} config={cfg.line} title="Events handled, by process" subtitle="Per day · line, crosshair tooltip, arrow keys" /></MCard>
        <MCard body><MChart className={ld} config={cfg.area} title="p95 latency" subtitle="Milliseconds · one series, so no legend" /></MCard>
        <MCard body><MChart className={ld} config={cfg.stacked} title="Jobs per day, by queue" subtitle="Stacked columns · 2px gaps · total in the tooltip" /></MCard>
        <MCard body><MChart config={COLUMN} title="Deploys per weekday" subtitle="Grouped columns · the peak is labelled" /></MCard>
        <MCard body><MChart config={BAR} title="Slowest routes" subtitle="p95, ranked · value at the tip" /></MCard>
        <MCard body className="m-stack">
          <MChart config={SEGMENTS} title="Messages by transport" subtitle="One whole in parts · tall segmented bar" />
          <MChart config={DECLARED} title="Declared in HTML" subtitle={<>Config as JSON inside <code>data-chart</code>, no script needed</>} />
        </MCard>
        <MCard body className="m-span-2"><MChart config={HEATMAP} title="Requests by weekday and hour" subtitle="Sequential scale: one hue, darker or lighter with the count" /></MCard>
      </div>

      <Label style={{ marginTop: '1.2rem' }}>Without JS · <code>.m-hbars</code> and <code>.m-segments</code> in plain HTML</Label>
      <MCard body>
        <MHBars items={[
          { label: 'reserve-stock', value: '412', pct: 100 },
          { label: 'send-receipt', value: '251', pct: 61 },
          { label: 'clear-catalog-cache', value: '98', pct: 24 },
          { label: 'Other', value: '37', pct: 9, muted: true },
        ]} />
      </MCard>
    </Section>
  );
}
