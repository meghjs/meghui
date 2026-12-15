import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  MAlert, MAnimate, MAppFooter, MAvatar, MBadge, MBoard, MBreadcrumb, MBulkBar, MButton, MCard, MCardBody, MCardEyebrow,
  MCardFooter, MCardHeader, MCheckCard, MCheckList, MCheckbox, MChecklist, MChip, MCodeBlock, MCommandPalette, MCountUp,
  MDirtyForm, MDivider, MEmpty, MErrorPage, MField, MFieldRow, MFormSection, MIcon, MInput, MInputAddon, MInputGroup,
  MKv, MLayoutAside, MList, MListItem, MNavItem, MNavLabel, MNavVertical, MOtp, MPageHeader, MPagination,
  MPasswordInput, MPlan, MPricing, MProgress, MRecordHeader, MReqList, MSearchSelect, MSegmented, MStatIcon, MSteps,
  MStrength, MSwitch, MTabPanel, MTable, MTableFoot, MTabs, MTimeline, MToolbar, MUptime, replay, useReplay, useTheme,
  useToast, type BoardCard, type BoardColumn, type CommandItem, type IconName, type PasswordRuleItem, type TableColumn,
  type UptimeDay,
} from '@meghjs/meghui-react';
import { Label, Section } from '../kit';

// ======================================================================
// 28 · Page patterns
// ======================================================================
const REGISTER_RULES: PasswordRuleItem[] = [
  { rule: 'length:8', label: '8+ characters' },
  { rule: 'upper', label: 'An uppercase letter' },
  { rule: 'number', label: 'A number' },
  { rule: 'symbol', label: 'A symbol' },
];
const RESET_RULES: PasswordRuleItem[] = [
  { rule: 'length:8', label: 'At least 8 characters' },
  { rule: 'symbol', label: 'A symbol, like ! or #' },
  { rule: 'match', label: 'Both passwords match' },
];

interface Job extends Record<string, unknown> { id: string; queue: string; state: [string, 'success' | 'brand' | 'warning' | 'danger', boolean?]; attempts: number; took: string }
const JOBS: Job[] = [
  { id: 'SendReceipt#8812', queue: 'email', state: ['done', 'success'], attempts: 1, took: '212 ms' },
  { id: 'BuildReport#311', queue: 'reports', state: ['running', 'brand', true], attempts: 1, took: '—' },
  { id: 'SendReceipt#8813', queue: 'email', state: ['retrying', 'warning'], attempts: 2, took: '1.4 s' },
  { id: 'SyncCatalog#77', queue: 'default', state: ['failed', 'danger'], attempts: 5, took: '30 s' },
  { id: 'ResizeImage#4410', queue: 'thumbnails', state: ['done', 'success'], attempts: 1, took: '88 ms' },
];
const JOB_COLUMNS: TableColumn<Job>[] = [
  { key: 'id', label: 'Job', className: 'm-mono', sortable: true },
  { key: 'queue', label: 'Queue' },
  { key: 'state', label: 'State', render: (j) => <MBadge variant={j.state[1]} dot={j.state[2]}>{j.state[0]}</MBadge> },
  { key: 'attempts', label: 'Attempts', align: 'right' },
  { key: 'took', label: 'Took', align: 'right' },
  {
    key: 'more', label: <span className="m-sr-only">Actions</span>, align: 'end',
    render: (j) => <MButton variant="ghost" iconOnly size="sm" icon="more" aria-label={`More for ${j.id}`} />,
  },
];

const BOARD_COLUMNS: BoardColumn[] = [
  { id: 'waiting', title: 'Waiting', icon: 'clock' },
  { id: 'active', title: 'Active', lead: <span className="m-dot m-text-accent" />, countVariant: 'brand' },
  { id: 'retrying', title: 'Retrying', icon: 'refresh', countVariant: 'warning' },
  { id: 'failed', title: 'Failed', icon: 'x-circle', countVariant: 'danger' },
];
interface JobCard extends BoardCard { meta: string; extra?: ReactNode; tone?: string }
const BOARD_CARDS: JobCard[] = [
  { id: 'SyncCatalog#78', column: 'waiting', meta: 'default', extra: <div className="m-row"><MIcon name="clock" /> in 2 min</div> },
  { id: 'BuildReport#312', column: 'waiting', meta: 'reports', extra: <div className="m-row"><MIcon name="clock" /> queued 40 s</div> },
  { id: 'SendReceipt#8814', column: 'waiting', meta: 'email' },
  { id: 'ResizeImage#4411', column: 'active', meta: 'thumbnails · worker-3', tone: 'is-active', extra: <MProgress value={64} className="m-mt-1" /> },
  { id: 'BuildReport#311', column: 'active', meta: 'reports · worker-1', tone: 'is-active', extra: <MProgress indeterminate className="m-mt-1" /> },
  { id: 'SendReceipt#8813', column: 'retrying', meta: 'email', extra: <div className="m-row"><MBadge variant="warning">attempt 2 of 5</MBadge></div> },
  {
    id: 'SyncCatalog#77', column: 'failed', meta: 'default', tone: 'is-danger',
    extra: <div className="m-row"><span className="m-text-danger m-mono">ETIMEDOUT</span><span className="m-spacer" /><MButton size="sm">Retry</MButton></div>,
  },
];

const days = (bad: Record<number, UptimeDay>): UptimeDay[] => Array.from({ length: 60 }, (_, i) => bad[60 - i] ?? 'ok');
const UPTIME: Array<{ name: string; pct: string; tone: string; label: string; days: UptimeDay[] }> = [
  { name: 'API', pct: '99.98%', tone: 'm-text-success', label: 'API uptime, last 60 days: 2 degraded days', days: days({ 48: 'degraded', 19: 'degraded' }) },
  {
    name: 'Workers', pct: '99.71%', tone: 'm-text-warning', label: 'Workers uptime, last 60 days: 1 outage, 2 degraded days',
    days: days({ 33: { state: 'down', title: '33 days ago: outage, 42 min' }, 32: 'degraded', 7: 'degraded' }),
  },
  { name: 'Dashboard', pct: '100%', tone: 'm-text-success', label: 'Dashboard uptime, last 60 days: no incidents', days: days({}) },
];

export function PatternsSection() {
  const toast = useToast();
  const { cycle } = useTheme();
  const [selected, setSelected] = useState<Array<string | number>>([]);
  const [page, setPage] = useState(1);
  const [recTab, setRecTab] = useState('overview');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [newPass, setNewPass] = useState('Megh2026');
  const [confirm, setConfirm] = useState('Megh2026');
  const [code, setCode] = useState('');
  const [otpBad, setOtpBad] = useState(false);
  const otpWrap = useRef<HTMLDivElement>(null);
  const checkOtp = (c: string) => {
    if (c.length < 6) return;
    if (c === '123456') { setOtpBad(false); toast.success('Code verified'); }
    else { setOtpBad(true); replay(otpWrap.current?.querySelector<HTMLElement>('.m-otp'), 'm-anim-shake'); }
  };
  const commands: CommandItem[] = [
    { group: 'Pages', label: 'Dashboard', icon: 'dashboard', keywords: 'home overview', meta: 'G D' },
    { group: 'Pages', label: 'Jobs', icon: 'layers', keywords: 'queue', meta: 'G J' },
    { group: 'Pages', label: 'Workers', icon: 'server', keywords: 'process', meta: 'G W' },
    { group: 'Actions', label: 'Dispatch a job', icon: 'zap', keywords: 'dispatch new', onRun: () => toast('Dispatching a job…') },
    { group: 'Actions', label: 'Retry failed jobs', icon: 'refresh', keywords: 'retry failed', onRun: () => toast.success('Retrying 3 failed jobs') },
    { group: 'Actions', label: 'Switch theme', icon: 'sun-moon', keywords: 'dark light mode', onRun: cycle },
    { group: 'Help', label: 'Open the docs', icon: 'help', keywords: 'docs guide' },
  ];

  return (
    <Section id="patterns" index={28} title="Page patterns" small="register · reset · list · detail · settings · wizard · ⌘K · board · pricing · verify · onboarding · status · 404">
      <Label>Page header · <code>.m-page-header</code></Label>
      <MCard body>
        <MPageHeader
          style={{ marginBottom: 0 }}
          before={<MBreadcrumb items={[{ label: 'Dashboard', href: '#' }, { label: 'Users' }]} />}
          title="Users"
          subtitle="1,284 people, 6 roles."
          actions={<><MButton icon="download">Export</MButton><MButton variant="primary" icon="plus">New user</MButton></>}
        />
      </MCard>
      <div className="m-grid m-grid-2 m-mt-2">
        <div>
          <Label>Sign-in · <code>.m-auth</code></Label>
          <div className="m-modal-preview" style={{ padding: '1.5rem 1rem' }}>
            <div className="m-auth" style={{ padding: 0 }}>
              <MCard>
                <MCardBody className="m-stack">
                  <img src="./megh-logo.svg" alt="Megh" className="m-auth-logo" style={{ marginBottom: 0 }} />
                  <h2 className="m-text-center m-m-0">Welcome back</h2>
                  <p className="m-muted m-text-center m-m-0">Sign in to your workspace</p>
                  <MField label="Email" htmlFor="a-email"><MInput id="a-email" type="email" placeholder="you@example.com" /></MField>
                  <div className="m-field">
                    <div className="m-row m-row-between"><label className="m-label" htmlFor="a-pass">Password</label><a href="#" className="m-text-sm">Forgot?</a></div>
                    <MInput id="a-pass" type="password" defaultValue="password" />
                  </div>
                  <MCheckbox defaultChecked label="Keep me signed in" />
                  <MButton variant="primary" block>Sign in</MButton>
                  <MDivider style={{ margin: '.25rem 0' }}>or</MDivider>
                  <MButton block icon="key">Use a passkey</MButton>
                </MCardBody>
              </MCard>
            </div>
          </div>
        </div>
        <div>
          <Label>Settings · <code>.m-card</code> + <code>.m-switch</code></Label>
          <MCard>
            <MCardHeader icon="settings" title="Notifications" />
            <MList>
              {[['Failed jobs', 'When a job uses its last attempt', true], ['Deploys', 'Every production deploy', true], ['Weekly report', 'Mondays at 09:00', false]].map(([t, d, on]) => (
                <MListItem key={String(t)}>
                  <div><strong className="m-text-strong">{t}</strong><div className="m-muted m-text-sm">{d}</div></div>
                  <MSwitch className="m-ml-auto" defaultChecked={on as boolean} label={<span className="m-sr-only">{t}</span>} />
                </MListItem>
              ))}
            </MList>
            <MCardFooter><span className="m-spacer" /><MButton variant="primary" size="sm" onClick={() => toast.success('Settings saved')}>Save</MButton></MCardFooter>
          </MCard>
          <Label>Footer · <code>.m-app-footer</code></Label>
          <MCard style={{ overflow: 'hidden' }}>
            <MAppFooter style={{ borderTop: 0 }}><span>© 2026 Megh</span><span className="m-spacer" /><a href="#">Docs</a><a href="#">Status</a><span>v0.8.0</span></MAppFooter>
          </MCard>
        </div>
      </div>

      {/* auth: register + password reset */}
      <Label className="m-mt-3">Register · <code>.m-input-action</code> + <code>data-reveal</code> · <code>.m-strength</code> · <code>.m-req-list</code></Label>
      <div className="m-modal-preview" style={{ padding: '2rem 1rem' }}>
        <div className="m-auth" style={{ padding: 0 }}>
          <MCard style={{ maxWidth: 440 }}>
            <form className="m-card-body m-stack" onSubmit={(e) => { e.preventDefault(); toast.success('Account created'); }}>
              <img src="./megh-logo.svg" alt="Megh" className="m-auth-logo" style={{ marginBottom: 0 }} />
              <div className="m-text-center"><h2 className="m-m-0">Create your account</h2><p className="m-muted m-m-0">Free for side projects. No card needed.</p></div>
              <div className="m-auth-alt"><MButton icon="key">Passkey</MButton><MButton icon="globe">Company SSO</MButton></div>
              <MDivider style={{ margin: 0 }}>or with email</MDivider>
              <MFieldRow>
                <MField label="First name" htmlFor="r-first"><MInput id="r-first" autoComplete="given-name" placeholder="Humasha" required /></MField>
                <MField label="Last name" htmlFor="r-last"><MInput id="r-last" autoComplete="family-name" placeholder="Iqra" /></MField>
              </MFieldRow>
              <MField label="Work email" htmlFor="r-email"><MInput id="r-email" icon="mail" type="email" autoComplete="email" placeholder="you@company.com" required /></MField>
              <MField label="Password" htmlFor="r-pass">
                <MPasswordInput id="r-pass" autoComplete="new-password" placeholder="At least 8 characters" required minLength={8} strength rules={REGISTER_RULES} />
              </MField>
              <MCheckbox required label={<span>I agree to the <a href="#">terms</a> and <a href="#">privacy policy</a></span>} />
              <MButton type="submit" variant="primary" block>Create account</MButton>
              <p className="m-auth-foot m-m-0">Already have an account? <a href="#">Sign in</a></p>
            </form>
          </MCard>
        </div>
      </div>

      <Label className="m-mt-3">Password reset · three screens</Label>
      <div className="m-grid m-grid-3">
        <MCard>
          <form className="m-card-body m-stack" onSubmit={(e) => e.preventDefault()}>
            <MStatIcon icon="key" className="m-auth-icon" />
            <div className="m-text-center"><MCardEyebrow>Step 1</MCardEyebrow><h3 className="m-m-0">Forgot your password?</h3><p className="m-muted m-text-sm m-m-0">Enter your email and we'll send a reset link.</p></div>
            <MField label="Email" htmlFor="fp-email"><MInput id="fp-email" icon="mail" type="email" autoComplete="email" defaultValue="humasha@shop.dev" /></MField>
            <MButton type="submit" variant="primary" block>Send reset link</MButton>
            <a href="#" className="m-auth-foot"><MIcon name="chevron-left" /> Back to sign in</a>
          </form>
        </MCard>
        <MCard>
          <MCardBody className="m-stack m-text-center">
            <MStatIcon icon="mail" tone="green" className="m-auth-icon" />
            <div><MCardEyebrow>Step 2</MCardEyebrow><h3 className="m-m-0">Check your inbox</h3><p className="m-muted m-text-sm m-m-0">We sent a link to <strong className="m-text-strong">humasha@shop.dev</strong>. It works for 30 minutes.</p></div>
            <MAlert variant="info" className="m-text-sm" style={{ textAlign: 'left' }}>Not there? Check spam, or make sure you used your work email.</MAlert>
            <MButton href="#" variant="primary" block>Open email app</MButton>
            <p className="m-auth-foot m-m-0">Didn't get it? <a href="#">Send again</a> in 0:42</p>
          </MCardBody>
        </MCard>
        <MCard>
          <form className="m-card-body m-stack" onSubmit={(e) => { e.preventDefault(); toast.success('Password updated'); }}>
            <MStatIcon icon="lock" className="m-auth-icon" />
            <div className="m-text-center"><MCardEyebrow>Step 3</MCardEyebrow><h3 className="m-m-0">Set a new password</h3><p className="m-muted m-text-sm m-m-0">You'll be signed out on other devices.</p></div>
            <MField label="New password" htmlFor="np-pass">
              <MPasswordInput id="np-pass" autoComplete="new-password" value={newPass} onChange={setNewPass} />
              <MStrength value={newPass} />
            </MField>
            <MField label="Confirm" htmlFor="np-confirm">
              <MPasswordInput id="np-confirm" autoComplete="new-password" value={confirm} onChange={setConfirm} />
            </MField>
            <MReqList stacked value={newPass} matchValue={confirm} rules={RESET_RULES} />
            <MButton type="submit" variant="primary" block>Update password</MButton>
          </form>
        </MCard>
      </div>

      {/* list page */}
      <Label className="m-mt-3">List page · <code>.m-toolbar</code> · <code>.m-bulk-bar</code> · <code>table[data-bulk]</code> · <code>.m-table-foot</code></Label>
      <MCard>
        <MToolbar>
          <MInput icon="search" size="sm" type="search" placeholder="Search jobs…" aria-label="Search jobs" />
          <MSearchSelect multiple size="sm" placeholder="All queues" aria-label="Queues" options={['email', 'reports', 'default', 'thumbnails'].map((q) => ({ value: q, label: q }))} />
          <MSegmented aria-label="State" options={['All', 'Failed', 'Retrying']} />
          <span className="m-spacer" />
          <MButton size="sm" icon="refresh">Refresh</MButton>
          <MButton variant="primary" size="sm" icon="plus">Dispatch job</MButton>
        </MToolbar>
        <MBulkBar count={selected.length} onClear={() => setSelected([])}>
          <MButton size="sm" icon="refresh" onClick={() => toast.success('Queued for retry')}>Retry</MButton>
          <MButton size="sm" variant="danger-light" icon="trash">Delete</MButton>
        </MBulkBar>
        <MTable
          columns={JOB_COLUMNS}
          rows={JOBS}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
          defaultSort={{ key: 'id', dir: 'desc' }}
          sortRows={false}
        />
        <MTableFoot>
          <span>Showing <strong className="m-text-strong">1–5</strong> of 2,140</span><span>·</span><span>Tick a row to see the bulk bar</span>
          <MPagination page={page} pages={428} siblings={2} onChange={setPage} />
        </MTableFoot>
      </MCard>

      {/* record detail */}
      <Label className="m-mt-3">Record detail · <code>.m-record-head</code> · <code>.m-tabs</code> · <code>.m-layout-aside</code></Label>
      <MCard body className="m-stack-lg">
        <MBreadcrumb items={[{ label: 'Workers', href: '#' }, { label: 'worker-3' }]} />
        <MRecordHeader
          media={<MStatIcon icon="server" style={{ width: '3.25rem', height: '3.25rem', fontSize: '1.4rem' }} />}
          title="worker-3"
          badges={<><MBadge variant="success" dot>Running</MBadge><MBadge>v0.9.0</MBadge></>}
          meta={[['globe', 'ap-southeast-5'], ['clock', 'up 6d 4h'], ['layers', 'email, reports']]}
          actions={<><MButton size="sm" icon="terminal">Logs</MButton><MButton size="sm" variant="danger-light">Drain</MButton><MButton size="sm" variant="primary" icon="refresh">Restart</MButton></>}
        />
        <MTabs idPrefix="rec" value={recTab} onChange={setRecTab} items={[{ value: 'overview', label: 'Overview' }, { value: 'jobs', label: <>Jobs <MBadge count>12</MBadge></> }, { value: 'config', label: 'Config' }]} />
        <MLayoutAside>
            <div>
              <MTabPanel value="overview" idPrefix="rec" hidden={recTab !== 'overview'}>
                <div className="m-grid m-grid-3">
                  <MCard body><div className="m-stat-label">Jobs / min</div><div className="m-stat-value">184</div></MCard>
                  <MCard body><div className="m-stat-label">p95</div><div className="m-stat-value">212<span className="m-muted m-text-sm"> ms</span></div></MCard>
                  <MCard body><div className="m-stat-label">Failed today</div><div className="m-stat-value m-text-danger">3</div></MCard>
                </div>
                <Label className="m-mt-3">Recent activity</Label>
                <MTimeline items={[
                  { time: '12:04', content: <>Picked up <code>SendReceipt#8812</code></> },
                  { time: '11:58', content: 'Scaled concurrency 4 → 8' },
                  { time: 'Dec 2', content: 'Deployed v0.9.0' },
                ]} />
              </MTabPanel>
              <MTabPanel value="jobs" idPrefix="rec" hidden={recTab !== 'jobs'}><MEmpty><p className="m-muted">The worker's jobs table goes here.</p></MEmpty></MTabPanel>
              <MTabPanel value="config" idPrefix="rec" hidden={recTab !== 'config'}><pre className="m-code-block"><code>megh worker:run --queues email,reports --concurrency 8</code></pre></MTabPanel>
            </div>
            <MCard as="aside" body className="is-sticky">
              <Label>Details</Label>
              <MKv items={[
                ['ID', <span className="m-mono">wkr_3f9a</span>],
                ['Host', 'ip-10-0-3-14'],
                ['Node', '22.11'],
                ['Memory', <><MProgress value={62} style={{ marginTop: '.35rem' }} /><span className="m-muted m-text-xs">310 / 512 MB</span></>],
                ['Owner', <MChip><MAvatar size="sm" initials="HI" /> Humasha</MChip>],
              ]} />
            </MCard>
        </MLayoutAside>
      </MCard>

      {/* settings layout */}
      <Label className="m-mt-3">Settings · <code>.m-layout-aside.is-left</code> · <code>.m-nav-vertical</code> · <code>.m-form-section</code> · <code>.m-save-bar</code></Label>
      <MLayoutAside left>
        <MNavVertical className="m-card m-card-body" aria-label="Settings">
          <MNavLabel>Workspace</MNavLabel>
          <MNavItem href="#" icon="settings" active>General</MNavItem>
          <MNavItem href="#" icon="users">Members</MNavItem>
          <MNavItem href="#" icon="credit-card">Billing</MNavItem>
          <MNavItem href="#" icon="key">API keys</MNavItem>
          <MNavLabel>Account</MNavLabel>
          <MNavItem href="#" icon="bell">Notifications</MNavItem>
          <MNavItem href="#" icon="shield">Security</MNavItem>
          <MNavItem href="#" icon="log-out" danger>Sign out</MNavItem>
        </MNavVertical>
        <MDirtyForm className="m-card" onSubmit={(e) => { e.preventDefault(); toast.success('Settings saved'); }}>
          <MFormSection title="Workspace" description="Shown in the header and in emails.">
            <MField label="Name" htmlFor="ws-name"><MInput id="ws-name" defaultValue="Shop Events" /></MField>
            <MField label="URL" htmlFor="ws-url"><MInputGroup><MInputAddon>megh.app/</MInputAddon><MInput id="ws-url" defaultValue="shop-events" /></MInputGroup></MField>
          </MFormSection>
          <MFormSection title="Defaults" description="New queues start with these.">
            <MField label="Region" htmlFor="ws-region">
              <MSearchSelect id="ws-region" defaultValue="ap-southeast-5" options={['ap-southeast-5', 'eu-central-1', 'us-east-1'].map((r) => ({ value: r, label: r }))} />
            </MField>
            <MSwitch defaultChecked label="Retry failed jobs 3 times" />
          </MFormSection>
          <MFormSection danger title="Danger zone" description="Deleting removes every queue and job." bodyClassName="">
            <MButton variant="danger-light" icon="trash">Delete workspace</MButton>
          </MFormSection>
        </MDirtyForm>
      </MLayoutAside>
      <p className="m-help m-mt-1">Edit any field: the save bar appears and sticks to the bottom of the screen while you scroll.</p>

      <div className="m-grid m-grid-2 m-mt-3">
        <div>
          <Label>Wizard · <code>.m-steps</code> in a card</Label>
          <MCard>
            <MCardBody className="m-stack">
              <MSteps steps={['Project', 'Transport', 'Workers', 'Review']} current={1} />
              <div>
                <h3 className="m-m-0">Pick a transport</h3>
                <p className="m-muted m-text-sm m-m-0">Where events travel between processes.</p>
              </div>
              <MCheckList>
                <MCheckCard name="wz-t" defaultChecked title="Redis" description="Streams, fast, one service to run" />
                <MCheckCard name="wz-t" title="RabbitMQ" description="Routing, dead-letter queues" />
              </MCheckList>
            </MCardBody>
            <MCardFooter>
              <MButton variant="ghost" size="sm" icon="chevron-left">Back</MButton><span className="m-spacer" />
              <span className="m-muted m-text-xs m-mono">Step 2 of 4</span>
              <MButton variant="primary" size="sm" iconAfter="arrow-right">Continue</MButton>
            </MCardFooter>
          </MCard>
        </div>
        <div>
          <Label>Command palette · <code>dialog.m-command[data-command]</code></Label>
          <MCard body className="m-stack">
            <p className="m-m-0">Jump anywhere from the keyboard. Press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac) on this page, or:</p>
            <MButton size="lg" icon="search" style={{ justifyContent: 'flex-start' }} onClick={() => setCmdOpen(true)}>
              Search or run a command… <span className="m-spacer" /><kbd>Ctrl K</kbd>
            </MButton>
            <p className="m-muted m-text-sm m-m-0">Type to filter, arrows to move, Enter to run, Esc to close. Items match their text and <code>data-keywords</code>.</p>
          </MCard>
        </div>
      </div>
      <MCommandPalette
        id="demo-command"
        hotkey="k"
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        items={commands}
        placeholder="Search pages, jobs, commands…"
        emptyText="Nothing matches. Try “jobs” or “theme”."
      />

      {/* kanban */}
      <Label className="m-mt-3">Board · <code>.m-board[data-board]</code> · <code>.m-board-col</code> · <code>.m-board-card</code> · drag the cards</Label>
      <MBoard<JobCard>
        columns={BOARD_COLUMNS}
        defaultCards={BOARD_CARDS}
        list={false}
        cardClassName={(c) => c.tone}
        renderCard={(c) => <><strong>{c.id}</strong><span className="m-muted m-text-sm">{c.meta}</span>{c.extra}</>}
      />

      {/* pricing */}
      <Label className="m-mt-3">Pricing · <code>.m-pricing</code> · <code>.m-plan</code> (<code>.is-featured</code>)</Label>
      <MPricing>
        <MPlan name="Starter" price="$0" unit="/ month" description="For side projects." features={['1 worker', '10K jobs a day', 'Community support', '-Alerts', '-SSO']} action={<MButton block>Start free</MButton>} />
        <MPlan featured ribbon="Most popular" name="Team" price="$29" unit="/ month" description="For apps in production." features={['5 workers', '1M jobs a day', 'Retries & alerts', 'Email support', '-SSO']} action={<MButton variant="primary" block>Start 14-day trial</MButton>} />
        <MPlan name="Enterprise" price="Custom" description="For many teams." features={['Unlimited workers', 'Dedicated region', 'SSO & audit log', '99.95% SLA', 'A named engineer']} action={<MButton block>Talk to us</MButton>} />
      </MPricing>

      <div className="m-grid m-grid-2 m-mt-3">
        <div>
          <Label>Verify code · <code>.m-otp[data-otp]</code></Label>
          <div className="m-modal-preview" style={{ padding: '1.5rem 1rem' }}>
            <MCard style={{ width: '100%', maxWidth: 380 }}>
              <form className="m-card-body m-stack m-text-center" id="demo-otp-form" onSubmit={(e) => { e.preventDefault(); if (code.length < 6) { setOtpBad(true); replay(otpWrap.current?.querySelector<HTMLElement>('.m-otp'), 'm-anim-shake'); } else checkOtp(code); }}>
                <MStatIcon icon="shield" style={{ margin: '0 auto' }} />
                <h3 className="m-m-0">Check your email</h3>
                <p className="m-muted m-text-sm m-m-0">We sent a 6-digit code to <strong className="m-text-strong">h••••@shop.dev</strong>. Try <code>123456</code>, or paste it.</p>
                <div ref={otpWrap} style={{ display: 'contents' }}>
                  <MOtp id="demo-otp" name="code" separatorAfter={3} value={code} invalid={otpBad} onChange={(c) => { setCode(c); setOtpBad(false); }} onComplete={checkOtp} />
                </div>
                <MButton type="submit" variant="primary" block>Verify</MButton>
                <p className="m-text-sm m-m-0 m-muted">No code? <a href="#">Send again</a> in 0:42</p>
              </form>
            </MCard>
          </div>
        </div>
        <div>
          <Label>Onboarding · <code>.m-checklist</code></Label>
          <MCard>
            <MCardHeader title="Get started"><span className="m-spacer" /><span className="m-muted m-text-xs m-mono">2 of 4</span></MCardHeader>
            <MProgress value={50} style={{ borderRadius: 0 }} />
            <MChecklist items={[
              { title: 'Create a workspace', description: 'Shop Events, ap-southeast-5', done: true },
              { title: 'Connect a transport', description: 'Redis at redis://cache:6379', done: true },
              {
                title: 'Start a worker', description: <>Run <code>megh worker:run</code> next to your app.</>, active: true,
                action: <MButton variant="primary" size="sm" onClick={() => { void navigator.clipboard?.writeText('megh worker:run').catch(() => {}); }}>Copy command</MButton>,
              },
              { title: 'Invite your team', description: 'Members see jobs, failures and alerts.' },
            ]} />
          </MCard>
        </div>
      </div>

      <Label className="m-mt-3">Status page · <code>.m-uptime</code></Label>
      <MCard>
        <MCardHeader><MBadge variant="success" dot>All systems operational</MBadge><span className="m-spacer" /><span className="m-muted m-text-xs m-mono">updated 1 min ago</span></MCardHeader>
        <MList>
          {UPTIME.map((u) => (
            <MListItem key={u.name} style={{ display: 'block' }}>
              <div className="m-row"><strong className="m-text-strong">{u.name}</strong><span className="m-spacer" /><span className={`m-mono m-text-sm ${u.tone}`}>{u.pct}</span></div>
              <MUptime className="m-mt-1" label={u.label} days={u.days} />
            </MListItem>
          ))}
        </MList>
      </MCard>

      <Label className="m-mt-3">Error page · <code>.m-error-page</code> · <code>.m-error-code</code></Label>
      <MCard>
        <MErrorPage
          code="404"
          title="This page drifted off"
          description="The link may be old, or the page moved. Check the address, or head back to the dashboard."
          actions={<><MButton href="#" icon="chevron-left">Go back</MButton><MButton href="#" variant="primary" icon="dashboard">Dashboard</MButton></>}
          detail="GET /workers/wkr_0000 · request id 7f3a-91c2"
        />
      </MCard>
    </Section>
  );
}

// ======================================================================
// 29 · Code
// ======================================================================
const CODE_CONTROLLER = `import { Controller, Get, Param } from '@meghjs/core';
import { OrderService } from '../services/order.service';

@Controller('/orders')
export class OrderController {
  constructor(private readonly orders: OrderService) {}

  @Get('/:id')
  async show(@Param('id') id: string) {
    const order = await this.orders.find(id); // 404 when missing
    return view('orders/show', { order, total: order.total * 1.06 });
  }
}`;
const CODE_VIEW = `<div class="m-card">
  <div class="m-card-header">
    <h3>Order #{{ order.id }}</h3>
    <span class="m-badge m-badge-success">paid</span>
  </div>
  <!-- line items -->
  <table class="m-table" data-datatable data-page-size="10">…</table>
</div>`;
const CODE_CSS = `.order-total {
  font-family: var(--mono);
  font-size: 1.25rem;
  color: var(--accent);
  text-shadow: 0 0 12px rgba(58, 179, 244, .45);
}
@media (max-width: 640px) {
  .order-total { font-size: 1rem; }
}`;
const CODE_JSON = `{
  "name": "shop-events",
  "private": true,
  "scripts": { "dev": "megh dev", "worker": "megh worker:run" },
  "dependencies": { "@meghjs/core": "^0.8.0" },
  "megh": { "queues": ["email", "reports"], "retries": 5, "inertia": false }
}`;
const CODE_CONSOLE = `$ npx megh make:controller Order --resource
created  app/controllers/order.controller.ts
created  app/views/orders/index.megh
$ npm test
✓ 42 passed (1.8 s)
$ npx megh worker:run EmailWorker --queue=email
EmailWorker ready on queue "email"`;
const CODE_DIFF = `@@ -12,7 +12,9 @@ export class OrderController {
   @Get('/:id')
   async show(@Param('id') id: string) {
-    const order = await this.orders.find(id);
+    const order = await this.orders.findOrFail(id);
+    await this.audit.log('order.viewed', { id });
     return view('orders/show', { order });
   }`;
const CODE_LISTENER = `import { Listener, Inject } from '@meghjs/core';
import { StockChanged } from '../events/stock-changed';
import { CatalogCache } from '../cache/catalog';
import { Mailer } from '../mail/mailer';

/**
 * Runs on every replica (broadcast), so each one
 * drops its in-memory catalog after a stock change.
 */
@Listener(StockChanged, { broadcast: true })
export class ClearCatalogCache {
  constructor(
    @Inject(CatalogCache) private readonly cache: CatalogCache,
    @Inject(Mailer) private readonly mailer: Mailer,
  ) {}

  async handle(event: StockChanged) {
    this.cache.forget(event.sku);
    if (event.quantity === 0) {
      await this.mailer.send('ops@example.com', 'Out of stock', {
        sku: event.sku,
        at: new Date().toISOString(),
      });
    }
  }
}`;

const CODE_DOCS: Array<[string, ReactNode]> = [
  ['pre.m-code[data-lang]', <>Highlights plain text: <code>ts</code> <code>js</code> <code>html</code> <code>css</code> <code>json</code> <code>sh</code> <code>diff</code> <code>console</code>. Escape <code>&lt;</code> as <code>&amp;lt;</code> inside <code>pre</code>, or render with <code>meghHighlight(text, lang)</code></>],
  ['data-lines · data-highlight="2,4-6"', 'Line numbers (not copied) and marked lines'],
  ['data-collapse="10"', 'Folds code longer than 10 lines behind "Show all N lines"'],
  ['.m-code-head', <>Bar above the code: <code>.m-code-dots</code>, <code>.m-code-file</code> or <code>.m-code-tabs</code>, <code>.m-code-lang</code>, the copy button</>],
  ['data-lang="diff" data-base="ts"', <><code>+</code> / <code>-</code> lines in green and red, the rest highlighted as <code>data-base</code></>],
  ['data-lang="console"', <><code>$ </code> lines are commands with a prompt you can't select; copy takes only the commands; output with "error" or "✓" is coloured</>],
  ['.m-code-block.is-themed', 'Light in light mode (docs pages); without it code stays dark in both themes'],
  ['.m-tok-c .m-tok-k .m-tok-s .m-tok-t .m-tok-a .m-tok-f', 'Hand-written highlighting still works: comment, keyword, string, type, attribute/number, function'],
];

export function CodeSection() {
  return (
    <Section id="code" index={29} title="Code" small="highlighting · line numbers · files · terminal · diff · dark in both themes">
      <div className="m-grid m-grid-2">
        <div>
          <Label>File · <code>data-lang="ts" data-lines data-highlight="10-11"</code></Label>
          <MCodeBlock dots filename="app/controllers/order.controller.ts" lang="ts" lines highlight="10-11" code={CODE_CONTROLLER} />
        </div>
        <div>
          <Label>Tabs · <code>[data-code-file]</code> → <code>pre[data-code-panel]</code></Label>
          <MCodeBlock files={[
            { name: 'show.megh', lang: 'html', code: CODE_VIEW },
            { name: 'order.css', lang: 'css', code: CODE_CSS },
            { name: 'package.json', lang: 'json', code: CODE_JSON },
          ]} />
        </div>
        <div>
          <Label>Terminal · <code>data-lang="console"</code> · copy takes the commands</Label>
          <MCodeBlock dots filename="Terminal" fileIcon={false} label="zsh" lang="console" code={CODE_CONSOLE} />
        </div>
        <div>
          <Label>Diff · <code>data-lang="diff" data-base="ts"</code></Label>
          <MCodeBlock
            filename="order.controller.ts"
            lang="diff"
            base="ts"
            label={false}
            headExtra={<><MBadge variant="success" style={{ marginLeft: 'auto' }}>+2</MBadge><MBadge variant="danger">−1</MBadge></>}
            code={CODE_DIFF}
          />
        </div>
        <div>
          <Label>Long code folds · <code>data-collapse="10"</code></Label>
          <MCodeBlock filename="app/listeners/clear-catalog-cache.ts" lang="ts" lines collapse={10} code={CODE_LISTENER} />
        </div>
        <div>
          <Label>Follows the theme · <code>.m-code-block.is-themed</code></Label>
          <MCodeBlock themed lang="json" code={CODE_JSON} />
          <Label className="m-mt-3">Inline · <code>&lt;code&gt;</code> · <code>&lt;kbd&gt;</code></Label>
          <MCard body>
            <p className="m-m-0">Run <code>npx megh dev</code>, then press <kbd>Ctrl</kbd> + <kbd>K</kbd> to open the command palette. Config lives in <code>megh.config.ts</code>.</p>
          </MCard>
        </div>
      </div>

      <MCard className="m-mt-3">
        <div className="m-table-wrap"><table className="m-table m-table-compact">
          <thead><tr><th>Markup</th><th>What it does</th></tr></thead>
          <tbody>
            {CODE_DOCS.map(([m, w]) => <tr key={m}><td className="m-mono">{m}</td><td>{w}</td></tr>)}
          </tbody>
        </table></div>
      </MCard>
    </Section>
  );
}

// ======================================================================
// 30 · Animations
// ======================================================================
const ENTRANCES: Array<[string, string]> = [
  ['fade', 'Fade'], ['up', 'Up'], ['down', 'Down'], ['left', 'From right'], ['right', 'From left'], ['scale', 'Scale'],
  ['pop', 'Pop · spring'], ['blur', 'Blur in'], ['reveal', 'Reveal · wipe'], ['flip', 'Flip'], ['glitch', 'Glitch'],
];
function Tile({ name, code, children, onPlay, demoRef }: { name: ReactNode; code: string; children: ReactNode; onPlay?: () => void; demoRef?: (el: HTMLSpanElement | null) => void }) {
  const inner = <><span className="anim-demo" ref={demoRef}>{children}</span><span className="anim-name">{name}</span><code>{code}</code></>;
  return onPlay
    ? <button type="button" className="anim-tile" onClick={onPlay}>{inner}</button>
    : <div className="anim-tile is-static">{inner}</div>;
}
const Chip = ({ icon, className, style }: { icon: IconName; className?: string; style?: CSSProperties }) => (
  <span className={['anim-chip', className].filter(Boolean).join(' ')} style={style}><MIcon name={icon} /></span>
);

export function AnimationsSection() {
  const [speed, setSpeed] = useState('normal');
  const demos = useRef<Array<HTMLSpanElement | null>>([]);
  const grid = useRef<HTMLDivElement>(null);
  const extra = useRef<Record<string, HTMLSpanElement | null>>({});
  const [staggerRef, replayStagger] = useReplay<HTMLUListElement>('m-anim-stagger');
  const [reveal, setReveal] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const ease = useRef<HTMLDivElement>(null);
  const [easeRun, setEaseRun] = useState(false);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const play = (demo: HTMLSpanElement | null | undefined, cls: string, delay = 0) => {
    const target = demo?.querySelector<HTMLElement>('.anim-chip, .m-anim-typing');
    if (!target) return;
    target.classList.remove('m-anim-fast', 'm-anim-slow');
    if (speedRef.current !== 'normal') target.classList.add(`m-anim-${speedRef.current}`);
    target.style.setProperty('--anim-delay', `${delay}ms`);
    replay(target, cls);
  };
  const playAll = () => ENTRANCES.forEach(([k], i) => play(demos.current[i], `m-anim-${k}`, i * 60));
  // play the entrances once when the section first shows
  useEffect(() => {
    const el = grid.current;
    if (!el || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); playAll(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Section id="animations" index={30} title="Animations" small="tokens · entrances · loops · hover · stagger · scroll reveal · count-up">
      <div className="m-row m-mb-1" style={{ justifyContent: 'space-between' }}>
        <Label className="m-m-0">Entrances · play once · click a tile to replay</Label>
        <div className="m-row">
          <span className="m-text-sm m-muted m-hide-mobile">Speed</span>
          <MSegmented aria-label="Speed" value={speed} onChange={setSpeed} options={[{ value: 'fast', label: 'Fast' }, { value: 'normal', label: 'Normal' }, { value: 'slow', label: 'Slow' }]} />
          <MButton size="sm" variant="primary" icon="refresh" onClick={playAll}>Play all</MButton>
        </div>
      </div>
      <div className="anim-grid" ref={grid}>
        {ENTRANCES.map(([k, name], i) => (
          <Tile key={k} name={name} code={`.m-anim-${k}`} demoRef={(el) => { demos.current[i] = el; }} onPlay={() => play(demos.current[i], `m-anim-${k}`)}>
            <Chip icon="zap" />
          </Tile>
        ))}
      </div>

      <Label className="m-mt-3">Loops &amp; attention</Label>
      <div className="anim-grid">
        <Tile name="Glow pulse" code=".m-anim-glow"><Chip icon="zap" className="m-anim-glow" /></Tile>
        <Tile name="Float" code=".m-anim-float"><Chip icon="package" className="m-anim-float" /></Tile>
        <Tile name="Ping" code=".m-anim-ping"><Chip icon="bell" className="m-anim-ping" style={{ borderRadius: '50%' }} /></Tile>
        <Tile name="Heartbeat" code=".m-anim-heartbeat"><Chip icon="heart" className="m-anim-heartbeat" style={{ color: 'var(--danger)' }} /></Tile>
        <Tile name="Bounce" code=".m-anim-bounce"><Chip icon="download" className="m-anim-bounce" /></Tile>
        <Tile name="Spin" code=".m-anim-spin"><span className="anim-chip"><MIcon name="refresh" className="m-anim-spin" /></span></Tile>
        <Tile name="Shake · wrong password" code=".m-anim-shake" demoRef={(el) => { extra.current.shake = el; }} onPlay={() => play(extra.current.shake, 'm-anim-shake')}>
          <Chip icon="lock" style={{ color: 'var(--danger)' }} />
        </Tile>
        <Tile name="Neon flicker" code=".m-anim-flicker"><strong className="m-anim-flicker" style={{ fontFamily: 'var(--mono)', color: 'var(--accent)', letterSpacing: '.2em' }}>ONLINE</strong></Tile>
        <Tile name="Gradient text" code=".m-anim-gradient"><strong className="m-anim-gradient" style={{ fontSize: '1.4rem' }}>Megh</strong></Tile>
        <Tile name="Scan line" code=".m-anim-scan"><span className="anim-box m-anim-scan"><MIcon name="shield" /> scanning</span></Tile>
        <Tile name="Running border" code=".m-anim-border"><span className="anim-box m-anim-border">live</span></Tile>
        <Tile name={<>Typing · <code>--chars</code></>} code=".m-anim-typing" demoRef={(el) => { extra.current.typing = el; }} onPlay={() => play(extra.current.typing, 'm-anim-typing')}>
          <span className="m-anim-typing" style={{ '--chars': 14 } as CSSProperties}>npx megh dev_</span>
        </Tile>
      </div>

      <div className="m-grid m-grid-2 m-mt-3">
        <div>
          <Label>Hover · move the pointer over the cards</Label>
          <div className="anim-hover-grid">
            {['lift', 'glow', 'scale', 'tilt', 'shine'].map((h) => (
              <MCard key={h} body className={`m-hover-${h}`}><strong>{h[0].toUpperCase() + h.slice(1)}</strong><code>.m-hover-{h}</code></MCard>
            ))}
            <MButton variant="primary" className="m-hover-shine">Shine on a button</MButton>
          </div>
        </div>
        <div>
          <div className="m-row" style={{ justifyContent: 'space-between' }}>
            <Label>Stagger · <code>.m-anim-stagger</code></Label>
            <MButton variant="ghost" size="sm" icon="refresh" onClick={() => replayStagger()}>Replay</MButton>
          </div>
          <MList ref={staggerRef} className="m-card m-anim-stagger">
            <MListItem meta="now"><MAvatar size="sm" initials="HI" /><span><strong>Humasha Iqra</strong> deployed <code>v0.9.0</code></span></MListItem>
            <MListItem meta="2m"><MAvatar size="sm" tone="dark" initials="JS" /><span><strong>Jon Sato</strong> opened a pull request</span></MListItem>
            <MListItem meta="5m"><MAvatar size="sm" tone="red" initials="MK" /><span><strong>Mira Khan</strong> retried 4 jobs</span></MListItem>
            <MListItem meta="9m"><MAvatar size="sm" initials="LP" /><span><strong>Lena Park</strong> invited 2 users</span></MListItem>
            <MListItem meta="12m"><MAvatar size="sm" tone="dark" initials="TR" /><span><strong>Tom Reyes</strong> changed billing</span></MListItem>
          </MList>
        </div>
      </div>

      <div className="m-row m-mt-3" style={{ justifyContent: 'space-between' }}>
        <Label className="m-m-0">On scroll · <code>[data-animate]</code> · <code>[data-count-to]</code> · scroll inside the box</Label>
        <MButton variant="ghost" size="sm" icon="refresh" onClick={() => { if (box.current) box.current.scrollTop = 0; setReveal((n) => n + 1); }}>Replay</MButton>
      </div>
      <div className="m-card m-scroll-area m-mt-1" style={{ height: 340 }} id="anim-scroll" ref={box}>
        <MCardBody className="m-stack">
          <p className="m-muted m-text-sm m-m-0">↓ Scroll: each block animates the first time it comes into view.</p>
          <div style={{ height: 200, display: 'grid', placeItems: 'center' }} className="m-muted m-text-sm">…</div>
          <div className="m-grid m-grid-4">
            <MAnimate className="m-card m-card-body" replayKey={reveal}><span className="m-muted m-text-sm">Orders</span><MCountUp as="strong" className="m-hero-figure" to={1284} replayKey={reveal} /></MAnimate>
            <MAnimate className="m-card m-card-body" delay={100} replayKey={reveal}><span className="m-muted m-text-sm">Revenue</span><MCountUp as="strong" className="m-hero-figure" to={48.2} decimals={1} prefix="$" suffix="K" replayKey={reveal} /></MAnimate>
            <MAnimate className="m-card m-card-body" delay={200} replayKey={reveal}><span className="m-muted m-text-sm">Uptime</span><MCountUp as="strong" className="m-hero-figure" to={99.98} decimals={2} suffix="%" replayKey={reveal} /></MAnimate>
            <MAnimate className="m-card m-card-body" delay={300} replayKey={reveal}><span className="m-muted m-text-sm">p95</span><MCountUp as="strong" className="m-hero-figure" to={38} suffix=" ms" replayKey={reveal} /></MAnimate>
          </div>
          <div className="m-grid m-grid-3">
            <MAnimate kind="left" className="m-card m-card-body" replayKey={reveal}><strong>data-animate="left"</strong><span className="m-muted m-text-sm">Slides in from the right</span></MAnimate>
            <MAnimate kind="scale" delay={120} className="m-card m-card-body" replayKey={reveal}><strong>data-animate="scale"</strong><span className="m-muted m-text-sm">Grows in</span></MAnimate>
            <MAnimate kind="right" delay={240} className="m-card m-card-body" replayKey={reveal}><strong>data-animate="right"</strong><span className="m-muted m-text-sm">Slides in from the left</span></MAnimate>
          </div>
          <MAnimate kind="blur" className="m-card m-card-body" replayKey={reveal}><strong>data-animate="blur"</strong><span className="m-muted m-text-sm">Comes into focus, good for a hero or a big number</span></MAnimate>
        </MCardBody>
      </div>

      <div className="m-grid m-grid-2 m-mt-3">
        <div>
          <div className="m-row" style={{ justifyContent: 'space-between' }}>
            <Label>Timing tokens · same distance, different easing</Label>
            <MButton
              variant="ghost" size="sm" icon="refresh"
              onClick={() => {
                const el = ease.current;
                el?.style.setProperty('--track-w', `${el.querySelector<HTMLElement>('.ease-track')?.clientWidth ?? 300}px`);
                setEaseRun((r) => !r);
              }}
            >Run</MButton>
          </div>
          <MCard body ref={ease} id="anim-ease" className={['m-stack', easeRun && 'is-run'].filter(Boolean).join(' ')}>
            {['--ease-out', '--ease-in-out', '--ease-spring', 'linear'].map((e) => (
              <div key={e} className="ease-row"><code>{e}</code><span className="ease-track"><i style={{ '--e': e === 'linear' ? 'linear' : `var(${e})` } as CSSProperties} /></span></div>
            ))}
          </MCard>
        </div>
        <div>
          <Label>Classes</Label>
          <MCard>
            <div className="m-table-wrap"><table className="m-table m-table-compact">
              <tbody>
                <tr><td className="m-mono">--dur-fast · --dur · --dur-slow</td><td>.15s · .35s · .7s</td></tr>
                <tr><td className="m-mono">.m-anim-fast · .m-anim-slow</td><td>Speed of any <code>.anim-*</code></td></tr>
                <tr><td className="m-mono">.m-anim-delay-1 … 5</td><td>Wait 100 to 500 ms</td></tr>
                <tr><td className="m-mono">.m-anim-infinite</td><td>Repeat an entrance or shake forever</td></tr>
                <tr><td className="m-mono">meghAnimate(el, 'anim-pop')</td><td>Replay a class, e.g. shake a form on a wrong password</td></tr>
                <tr><td className="m-mono">[data-animate] · [data-count-to]</td><td>Run once when scrolled into view</td></tr>
                <tr><td className="m-mono">prefers-reduced-motion</td><td>All of it stops; content shows at once</td></tr>
              </tbody>
            </table></div>
          </MCard>
        </div>
      </div>
    </Section>
  );
}
