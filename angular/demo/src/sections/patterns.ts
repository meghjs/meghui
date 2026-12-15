import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  type BoardCard, type BoardColumn, type BoardMove, type CommandItem, M_UI, type PasswordRuleItem, ThemeService, ToastService, copyToClipboard,
} from '@meghjs/meghui-angular';

// ---------- 11 kanban ----------

interface Tag { text: string; slot: string }
interface KCard extends BoardCard { tags?: Tag[]; meta?: 'comments' | 'avatar' | 'clip' | 'none'; count?: number; avatar?: [string, string?]; flag?: string; progress?: number; note?: [string, string, string]; blocked?: boolean }

@Component({
  selector: 'sec-kanban',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="kanban">
    <h2><span class="kit-index">11</span> Kanban <small>m-board · drag &amp; drop · keyboard · WIP limits</small></h2>
    <div mToolbar>
      <div class="m-row"><span mAvatarStack><m-avatar size="sm" initials="HI" /><m-avatar size="sm" tone="dark" initials="JS" /><m-avatar size="sm" tone="red" initials="MK" /></span><span class="m-text-sm m-muted">Sprint 14 · ends Friday</span></div>
      <span mSpacer></span>
      <span class="m-text-sm m-muted m-mono" aria-hidden="true">{{ log() }}</span>
    </div>
    <div class="m-mt-2">
      <m-board addable [columns]="columns" [(cards)]="cards" (move)="moved($event)" (add)="add($event)">
        <ng-template mBoardCard let-c>
          @if (c.tags) {<div class="m-board-tags">@for (t of c.tags; track t.text) {<span class="m-board-tag" [class]="'m-s-' + t.slot">{{ t.text }}</span>}</div>}
          <strong>{{ c.title }}</strong>
          @if (c.progress) {<div class="m-progress m-mt-1"><span [style.width.%]="c.progress"></span></div>}
          <div class="m-row">
            @if (c.locked) {<m-icon name="lock" /> <span>waiting on hosting</span>}
            @else {
              <span class="m-mono">{{ c.id }}</span>
              @if (c.flag) {<span class="m-text-danger"><m-icon name="flag" /> {{ c.flag }}</span>}
              @if (c.note) {<span [class]="c.note[0]"><m-icon [name]="c.note[1]" /> {{ c.note[2] }}</span>}
              @if (c.count || c.avatar) {<span mSpacer></span>}
              @if (c.count) {<m-icon [name]="c.meta === 'clip' ? 'paperclip' : 'message'" /> {{ c.count }}}
              @if (c.avatar) {<m-avatar size="sm" [initials]="c.avatar[0]" [tone]="$any(c.avatar[1])" />}
            }
          </div>
        </ng-template>
      </m-board>
    </div>
  </section>`,
})
export class SecKanban {
  private readonly toast = inject(ToastService);
  protected readonly log = signal('drag a card, or focus one and press Space');
  protected readonly columns: BoardColumn[] = [
    { id: 'backlog', title: 'Backlog', icon: 'inbox' },
    { id: 'todo', title: 'To do', icon: 'square' },
    { id: 'doing', title: 'In progress', dot: 'm-text-accent', limit: 3 },
    { id: 'review', title: 'Review', icon: 'eye', limit: 2 },
    { id: 'done', title: 'Done', icon: 'check-circle', countVariant: 'success' },
  ];
  protected readonly cards = signal<KCard[]>([
    { id: 'T-151', column: 'backlog', title: 'Guide: Inertia with Svelte', tags: [{ text: 'docs', slot: '7' }], count: 2 },
    { id: 'T-149', column: 'backlog', title: 'megh make:listener --broadcast', tags: [{ text: 'cli', slot: '6' }], avatar: ['JS', 'dark'] },
    { id: 'T-147', column: 'backlog', title: 'Cache compiled views between requests', tags: [{ text: 'core', slot: '1' }, { text: 'perf', slot: '5' }] },
    { id: 'T-142', column: 'todo', title: 'Transport layer: retry with backoff', tags: [{ text: 'core', slot: '1' }], flag: 'High', avatar: ['HI'] },
    { id: 'T-145', column: 'todo', title: 'Calendar: drag to reschedule', tags: [{ text: 'ui-kit', slot: '2' }], count: 1, meta: 'clip' },
    { id: 'T-140', column: 'todo', title: 'Upgrade to Node 24 LTS', tags: [{ text: 'blocked', slot: 'other' }], locked: true },
    { id: 'T-138', column: 'doing', title: 'Broadcast listeners over Redis', tags: [{ text: 'core', slot: '1' }], progress: 70, count: 6, avatar: ['MK', 'red'] },
    { id: 'T-141', column: 'doing', title: 'worker:run --queue flag', tags: [{ text: 'cli', slot: '6' }], avatar: ['HI'] },
    { id: 'T-139', column: 'review', title: 'Table loading states', tags: [{ text: 'ui-kit', slot: '2' }], note: ['m-text-danger', 'x-circle', 'checks failing'], avatar: ['JS', 'dark'], blocked: true },
    { id: 'T-136', column: 'review', title: 'Release channels page', tags: [{ text: 'docs', slot: '7' }], note: ['m-text-success', 'check-circle', '2 approvals'] },
    { id: 'T-133', column: 'done', title: 'Queue workers start at boot', done: true },
  ]);
  private n = 160;
  protected moved(e: BoardMove): void {
    this.log.set(`move ${e.id}: ${e.from} → ${e.to} #${e.index}`);
    const setDone = (on: boolean) => this.cards.update((l) => l.map((c) => (c.id === e.id ? { ...c, done: on } : c)));
    setDone(e.to === 'done');
    if (e.to === 'done' && (e.card as KCard).blocked) {
      setTimeout(() => { e.revert(); setDone(false); this.toast.danger(`${e.id} can't close: checks are failing`); }, 700);
    } else if (e.from !== e.to) this.toast.success(`${e.id} moved to ${e.to}`, { timeout: 1800 });
  }
  protected add(column: string): void {
    const id = 'T-' + ++this.n;
    this.cards.update((l) => [...l, { id, column, title: 'New task', class: 'is-dropped' }]);
  }
}

// ---------- 28 patterns ----------

@Component({
  selector: 'sec-patterns',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI, FormsModule],
  template: `<section class="kit-section" id="patterns">
    <h2><span class="kit-index">28</span> Page patterns <small>register · reset · list · detail · settings · wizard · ⌘K · board · pricing · verify · onboarding · status · 404</small></h2>
    <p class="kit-label">Page header · <code>m-page-header</code></p>
    <m-card body>
      <m-page-header title="Users" subtitle="1,284 people, 6 roles." style="margin-bottom:0">
        <m-breadcrumb mPageCrumb [items]="[{ label: 'Dashboard', href: '#patterns' }, { label: 'Users' }]" />
        <div class="m-row"><button mButton><m-icon name="download" /> Export</button><button mButton variant="primary"><m-icon name="plus" /> New user</button></div>
      </m-page-header>
    </m-card>
    <div class="m-grid m-grid-2 m-mt-2">
      <div>
        <p class="kit-label">Sign-in · <code>mAuth</code></p>
        <div class="m-modal-preview" style="padding:1.5rem 1rem">
          <div class="m-auth" style="padding:0">
            <m-card>
              <m-card-body class="m-stack">
                <img src="megh-logo.svg" alt="Megh" class="m-auth-logo" style="margin-bottom:0">
                <h2 class="m-text-center m-m-0">Welcome back</h2>
                <p class="m-muted m-text-center m-m-0">Sign in to your workspace</p>
                <m-field label="Email" for="a-email"><input mInput id="a-email" type="email" placeholder="you@example.com" /></m-field>
                <div class="m-field"><div class="m-row m-row-between"><label class="m-label" for="a-pass">Password</label><a href="#patterns" class="m-text-sm">Forgot?</a></div><m-password-input id="a-pass" value="password" /></div>
                <m-checkbox label="Keep me signed in" [checked]="true" />
                <button mButton variant="primary" block>Sign in</button>
                <m-divider style="margin:.25rem 0">or</m-divider>
                <button mButton block><m-icon name="key" /> Use a passkey</button>
              </m-card-body>
            </m-card>
          </div>
        </div>
      </div>
      <div>
        <p class="kit-label">Settings · <code>m-card</code> + <code>m-switch</code></p>
        <m-card>
          <m-card-header><m-icon name="settings" svgClass="m-text-accent" /><h3>Notifications</h3></m-card-header>
          <ul mList>
            @for (s of notify; track s[0]) {
              <li><div><strong class="m-text-strong">{{ s[0] }}</strong><div class="m-muted m-text-sm">{{ s[1] }}</div></div><label class="m-switch m-ml-auto"><input type="checkbox" [checked]="s[2]"><span class="m-track"></span><span class="m-sr-only">{{ s[0] }}</span></label></li>
            }
          </ul>
          <m-card-footer><span mSpacer></span><button mButton variant="primary" size="sm" (click)="toast.success('Settings saved')">Save</button></m-card-footer>
        </m-card>
        <p class="kit-label">Footer · <code>mAppFooter</code></p>
        <m-card style="overflow:hidden"><footer mAppFooter style="border-top:0"><span>© 2026 Megh</span><span mSpacer></span><a href="#patterns">Docs</a><a href="#patterns">Status</a><span>v0.8.0</span></footer></m-card>
      </div>
    </div>

    <p class="kit-label m-mt-3">Register · <code>m-password-input strength [rules]</code> · <code>m-strength</code> · <code>m-req-list</code></p>
    <div class="m-modal-preview" style="padding:2rem 1rem">
      <div class="m-auth" style="padding:0">
        <m-card style="max-width:440px">
          <form class="m-card-body m-stack" (submit)="$event.preventDefault(); toast.success('Account created')">
            <img src="megh-logo.svg" alt="Megh" class="m-auth-logo" style="margin-bottom:0">
            <div class="m-text-center"><h2 class="m-m-0">Create your account</h2><p class="m-muted m-m-0">Free for side projects. No card needed.</p></div>
            <div class="m-auth-alt"><button type="button" mButton><m-icon name="key" /> Passkey</button><button type="button" mButton><m-icon name="globe" /> Company SSO</button></div>
            <m-divider style="margin:0">or with email</m-divider>
            <div mFieldRow>
              <m-field label="First name" for="r-first"><input mInput id="r-first" autocomplete="given-name" placeholder="Humasha" required /></m-field>
              <m-field label="Last name" for="r-last"><input mInput id="r-last" autocomplete="family-name" placeholder="Iqra" /></m-field>
            </div>
            <m-field label="Work email" for="r-email"><m-input-icon icon="mail"><input mInput id="r-email" type="email" autocomplete="email" placeholder="you@company.com" required /></m-input-icon></m-field>
            <m-field label="Password" for="r-pass">
              <m-password-input id="r-pass" autocomplete="new-password" placeholder="At least 8 characters" required [minlength]="8" strength [rules]="registerRules" />
            </m-field>
            <label class="m-check"><input type="checkbox" required> <span>I agree to the <a href="#patterns">terms</a> and <a href="#patterns">privacy policy</a></span></label>
            <button mButton variant="primary" block>Create account</button>
            <p class="m-auth-foot m-m-0">Already have an account? <a href="#patterns">Sign in</a></p>
          </form>
        </m-card>
      </div>
    </div>

    <p class="kit-label m-mt-3">Password reset · three screens</p>
    <div class="m-grid m-grid-3">
      <m-card>
        <form class="m-card-body m-stack" (submit)="$event.preventDefault()">
          <span class="m-stat-icon m-auth-icon"><m-icon name="key" /></span>
          <div class="m-text-center"><span mCardEyebrow>Step 1</span><h3 class="m-m-0">Forgot your password?</h3><p class="m-muted m-text-sm m-m-0">Enter your email and we'll send a reset link.</p></div>
          <m-field label="Email" for="fp-email"><m-input-icon icon="mail"><input mInput id="fp-email" type="email" autocomplete="email" value="humasha@shop.dev" /></m-input-icon></m-field>
          <button mButton variant="primary" block>Send reset link</button>
          <a href="#patterns" class="m-auth-foot"><m-icon name="chevron-left" /> Back to sign in</a>
        </form>
      </m-card>
      <m-card>
        <m-card-body class="m-stack m-text-center">
          <span class="m-stat-icon is-green m-auth-icon"><m-icon name="mail" /></span>
          <div><span mCardEyebrow>Step 2</span><h3 class="m-m-0">Check your inbox</h3><p class="m-muted m-text-sm m-m-0">We sent a link to <strong class="m-text-strong">humasha&#64;shop.dev</strong>. It works for 30 minutes.</p></div>
          <m-alert variant="info" class="m-text-sm" style="text-align:left">Not there? Check spam, or make sure you used your work email.</m-alert>
          <a href="#patterns" mButton variant="primary" block>Open email app</a>
          <p class="m-auth-foot m-m-0">Didn't get it? <a href="#patterns">Send again</a> in 0:42</p>
        </m-card-body>
      </m-card>
      <m-card>
        <form class="m-card-body m-stack" (submit)="$event.preventDefault(); toast.success('Password updated')">
          <span class="m-stat-icon m-auth-icon"><m-icon name="lock" /></span>
          <div class="m-text-center"><span mCardEyebrow>Step 3</span><h3 class="m-m-0">Set a new password</h3><p class="m-muted m-text-sm m-m-0">You'll be signed out on other devices.</p></div>
          <m-field label="New password" for="np-pass"><m-password-input id="np-pass" autocomplete="new-password" strength [(value)]="newPass" /></m-field>
          <m-field label="Confirm" for="np-confirm"><m-password-input id="np-confirm" autocomplete="new-password" [(value)]="confirmPass" /></m-field>
          <m-req-list stacked [rules]="resetRules" [value]="newPass()" [matchValue]="confirmPass()" />
          <button mButton variant="primary" block>Update password</button>
        </form>
      </m-card>
    </div>

    <p class="kit-label m-mt-3">List page · <code>mToolbar</code> · <code>m-bulk-bar</code> · <code>m-table selectable</code> · <code>mTableFoot</code></p>
    <m-card>
      <div mToolbar>
        <m-input-icon icon="search"><input mInput size="sm" type="search" placeholder="Search jobs…" aria-label="Search jobs" /></m-input-icon>
        <m-search-select size="sm" multiple placeholder="All queues" ariaLabel="Queues" [options]="queueOpts" />
        <m-segmented label="State" [options]="['All', 'Failed', 'Retrying']" [(value)]="stateFilter" />
        <span mSpacer></span>
        <button mButton size="sm"><m-icon name="refresh" /> Refresh</button>
        <button mButton variant="primary" size="sm"><m-icon name="plus" /> Dispatch job</button>
      </div>
      <m-bulk-bar [count]="bulk().length" (clear)="bulk.set([])">
        <button mButton size="sm" (click)="toast.success('Queued for retry')"><m-icon name="refresh" /> Retry</button>
        <button mButton size="sm" variant="danger-light"><m-icon name="trash" /> Delete</button>
      </m-bulk-bar>
      <m-table selectable labelKey="job" selectAllLabel="Select all jobs" [columns]="listCols" [rows]="listRows" [(selected)]="bulk" [sort]="{ key: 'job', dir: 'desc' }" [sortLocal]="false">
        <ng-template mCell="state" let-r><m-badge [variant]="r.tone">@if (r.state === 'running') {<span mDot></span> }{{ r.state }}</m-badge></ng-template>
        <ng-template mCell="actions" let-r><button mButton variant="ghost" icon size="sm" [attr.aria-label]="'More for ' + r.job"><m-icon name="more" /></button></ng-template>
      </m-table>
      <div mTableFoot><span>Showing <strong class="m-text-strong">1–5</strong> of 2,140</span><span>·</span><span>Tick a row to see the bulk bar</span>
        <m-pagination [pages]="428" />
      </div>
    </m-card>

    <p class="kit-label m-mt-3">Record detail · <code>m-record-header</code> · <code>m-tabs</code> · <code>mLayoutAside</code></p>
    <m-card body class="m-stack-lg">
      <m-breadcrumb [items]="[{ label: 'Workers', href: '#patterns' }, { label: 'worker-3' }]" />
      <m-record-header title="worker-3" icon="server" [meta]="[{ icon: 'globe', text: 'ap-southeast-5' }, { icon: 'clock', text: 'up 6d 4h' }, { icon: 'layers', text: 'email, reports' }]">
        <m-badge mRecordBadge variant="success"><span mDot></span> Running</m-badge><m-badge mRecordBadge>v0.9.0</m-badge>
        <button mButton size="sm"><m-icon name="terminal" /> Logs</button><button mButton size="sm" variant="danger-light">Drain</button><button mButton variant="primary" size="sm"><m-icon name="refresh" /> Restart</button>
      </m-record-header>
      <m-tabs [items]="[{ value: 'overview', label: 'Overview' }, { value: 'jobs', label: 'Jobs', badge: 12 }, { value: 'config', label: 'Config' }]" [(value)]="recTab" />
      <div mLayoutAside>
        <div>
          @if (recTab() === 'overview' || !recTab()) {
            <div class="m-grid m-grid-3">
              <m-card body><div class="m-stat-label">Jobs / min</div><div class="m-stat-value">184</div></m-card>
              <m-card body><div class="m-stat-label">p95</div><div class="m-stat-value">212<span class="m-muted m-text-sm"> ms</span></div></m-card>
              <m-card body><div class="m-stat-label">Failed today</div><div class="m-stat-value m-text-danger">3</div></m-card>
            </div>
            <p class="kit-label m-mt-3">Recent activity</p>
            <ol mTimeline>
              <li mTimelineItem time="12:04"> Picked up <code>SendReceipt#8812</code></li>
              <li mTimelineItem time="11:58"> Scaled concurrency 4 → 8</li>
              <li mTimelineItem time="Dec 2"> Deployed v0.9.0</li>
            </ol>
          } @else if (recTab() === 'jobs') {
            <m-empty><p class="m-muted">The worker's jobs table goes here.</p></m-empty>
          } @else {
            <pre class="m-code-block"><code>megh worker:run --queues email,reports --concurrency 8</code></pre>
          }
        </div>
        <aside class="m-card m-card-body is-sticky">
          <p class="kit-label">Details</p>
          <dl class="m-kv">
            <dt>ID</dt><dd class="m-mono">wkr_3f9a</dd>
            <dt>Host</dt><dd>ip-10-0-3-14</dd>
            <dt>Node</dt><dd>22.11</dd>
            <dt>Memory</dt><dd><m-progress [value]="62" style="margin-top:.35rem" /><span class="m-muted m-text-xs">310 / 512 MB</span></dd>
            <dt>Owner</dt><dd><m-chip><m-avatar size="sm" initials="HI" /> Humasha</m-chip></dd>
          </dl>
        </aside>
      </div>
    </m-card>

    <p class="kit-label m-mt-3">Settings · <code>mLayoutAside left</code> · <code>nav[mNavVertical]</code> · <code>m-form-section</code> · <code>m-save-bar</code></p>
    <div mLayoutAside left>
      <nav mNavVertical class="m-card m-card-body" aria-label="Settings">
        <span mMenuLabel>Workspace</span>
        <a mNavLink href="#patterns" icon="settings" active>General</a>
        <a mNavLink href="#patterns" icon="users">Members</a>
        <a mNavLink href="#patterns" icon="credit-card">Billing</a>
        <a mNavLink href="#patterns" icon="key">API keys</a>
        <span mMenuLabel>Account</span>
        <a mNavLink href="#patterns" icon="bell">Notifications</a>
        <a mNavLink href="#patterns" icon="shield">Security</a>
        <a mNavLink href="#patterns" icon="log-out" danger>Sign out</a>
      </nav>
      <form class="m-card" mDirty (submit)="$event.preventDefault(); toast.success('Settings saved')">
        <m-form-section title="Workspace" description="Shown in the header and in emails." stack>
          <m-field label="Name" for="ws-name"><input mInput id="ws-name" value="Shop Events" /></m-field>
          <m-field label="URL" for="ws-url"><div mInputGroup><span mInputAddon>megh.app/</span><input mInput id="ws-url" value="shop-events" /></div></m-field>
        </m-form-section>
        <m-form-section title="Defaults" description="New queues start with these." stack>
          <m-field label="Region" for="ws-region"><m-search-select id="ws-region" [options]="wsRegions" value="ap-southeast-5" /></m-field>
          <m-switch label="Retry failed jobs 3 times" [checked]="true" />
        </m-form-section>
        <m-form-section title="Danger zone" description="Deleting removes every queue and job." danger>
          <div><button type="button" mButton variant="danger-light"><m-icon name="trash" /> Delete workspace</button></div>
        </m-form-section>
        <m-save-bar>
          <button type="reset" mButton variant="ghost" size="sm">Discard</button>
          <button mButton variant="primary" size="sm">Save changes</button>
        </m-save-bar>
      </form>
    </div>
    <p class="m-help m-mt-1">Edit any field: the save bar appears and sticks to the bottom of the screen while you scroll.</p>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Wizard · <code>m-steps</code> in a card</p>
        <m-card>
          <m-card-body class="m-stack">
            <m-steps [steps]="['Project', 'Transport', 'Workers', 'Review']" [current]="step()" />
            <div>
              <h3 class="m-m-0">Pick a transport</h3>
              <p class="m-muted m-text-sm m-m-0">Where events travel between processes.</p>
            </div>
            <div mCheckList>
              <m-check-card name="wz-t" value="redis" title="Redis" description="Streams, fast, one service to run" [(ngModel)]="transport" />
              <m-check-card name="wz-t" value="rabbitmq" title="RabbitMQ" description="Routing, dead-letter queues" [(ngModel)]="transport" />
            </div>
          </m-card-body>
          <m-card-footer><button mButton variant="ghost" size="sm" [disabled]="step() === 0" (click)="step.set(step() - 1)"><m-icon name="chevron-left" /> Back</button><span mSpacer></span><span class="m-muted m-text-xs m-mono">Step {{ step() + 1 }} of 4</span><button mButton variant="primary" size="sm" [disabled]="step() === 3" (click)="step.set(step() + 1)">Continue <m-icon name="arrow-right" /></button></m-card-footer>
        </m-card>
      </div>
      <div>
        <p class="kit-label">Command palette · <code>m-command-palette</code></p>
        <m-card><div class="m-card-body m-stack">
          <p class="m-m-0">Jump anywhere from the keyboard. Press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac) on this page, or:</p>
          <button mButton size="lg" style="justify-content:flex-start" (click)="cmd.set(true)"><m-icon name="search" /> Search or run a command… <span mSpacer></span><kbd>Ctrl K</kbd></button>
          <p class="m-muted m-text-sm m-m-0">Type to filter, arrows to move, Enter to run, Esc to close. Items match their text and <code>keywords</code>.</p>
        </div></m-card>
      </div>
    </div>
    <m-command-palette hotkey="k" placeholder="Search pages, jobs, commands…" emptyText="Nothing matches. Try “jobs” or “theme”." [items]="commands" [(open)]="cmd" />

    <p class="kit-label m-mt-3">Board · <code>m-board</code> · drag the cards</p>
    <m-board [columns]="jobCols" [(cards)]="jobCards">
      <ng-template mBoardCard let-c>
        <strong>{{ c.title }}</strong><span class="m-muted m-text-sm">{{ c.sub }}</span>
        @if (c.wait) {<div class="m-row"><m-icon name="clock" /> {{ c.wait }}</div>}
        @if (c.progress != null) {<m-progress class="m-mt-1" [value]="c.progress" [indeterminate]="c.progress < 0" />}
        @if (c.attempt) {<div class="m-row"><m-badge variant="warning">{{ c.attempt }}</m-badge></div>}
        @if (c.error) {<div class="m-row"><span class="m-text-danger m-mono">{{ c.error }}</span><span mSpacer></span><button mButton size="sm">Retry</button></div>}
      </ng-template>
    </m-board>

    <p class="kit-label m-mt-3">Pricing · <code>.m-pricing</code> · <code>.m-plan</code> (<code>.is-featured</code>)</p>
    <div class="m-pricing">
      @for (p of plans; track p.name) {
        <div class="m-card m-plan" [class.is-featured]="p.featured">
          @if (p.featured) {<m-badge solid class="m-plan-ribbon">Most popular</m-badge>}
          <h3>{{ p.name }}</h3><div class="m-plan-price">{{ p.price }} @if (p.per) {<small>/ month</small>}</div><p class="m-muted m-text-sm m-m-0">{{ p.blurb }}</p>
          <ul class="m-plan-features">@for (f of p.features; track f) {<li [class.is-off]="f.startsWith('-')">{{ f.replace('-', '') }}</li>}</ul>
          <button mButton block [variant]="p.featured ? 'primary' : undefined">{{ p.cta }}</button>
        </div>
      }
    </div>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Verify code · <code>m-otp</code></p>
        <div class="m-modal-preview" style="padding:1.5rem 1rem">
          <m-card style="width:100%;max-width:380px">
            <form class="m-card-body m-stack m-text-center" (submit)="$event.preventDefault(); verify(otp())">
              <span class="m-stat-icon" style="margin:0 auto"><m-icon name="shield" /></span>
              <h3 class="m-m-0">Check your email</h3>
              <p class="m-muted m-text-sm m-m-0">We sent a 6-digit code to <strong class="m-text-strong">h••••&#64;shop.dev</strong>. Try <code>123456</code>, or paste it.</p>
              <m-otp name="code" [separator]="3" [invalid]="otpBad()" [(value)]="otp" (complete)="verify($event)" />
              <button mButton variant="primary" block>Verify</button>
              <p class="m-text-sm m-m-0 m-muted">No code? <a href="#patterns">Send again</a> in 0:42</p>
            </form>
          </m-card>
        </div>
      </div>
      <div>
        <p class="kit-label">Onboarding · <code>ol[mChecklist]</code></p>
        <m-card>
          <m-card-header><h3>Get started</h3><span mSpacer></span><span class="m-muted m-text-xs m-mono">2 of 4</span></m-card-header>
          <m-progress [value]="50" style="border-radius:0" />
          <ol mChecklist>
            <li mChecklistItem state="done" title="Create a workspace" text="Shop Events, ap-southeast-5"></li>
            <li mChecklistItem state="done" title="Connect a transport" text="Redis at redis://cache:6379"></li>
            <li mChecklistItem state="active" title="Start a worker"><span mChecklistText>Run <code>megh worker:run</code> next to your app.</span><button mButton variant="primary" size="sm" (click)="copy('megh worker:run')">Copy command</button></li>
            <li mChecklistItem title="Invite your team" text="Members see jobs, failures and alerts."></li>
          </ol>
        </m-card>
      </div>
    </div>

    <p class="kit-label m-mt-3">Status page · <code>m-uptime</code></p>
    <m-card>
      <m-card-header><m-badge variant="success"><span mDot></span> All systems operational</m-badge><span mSpacer></span><span class="m-muted m-text-xs m-mono">updated 1 min ago</span></m-card-header>
      <ul mList>
        @for (s of status; track s.name) {
          <li style="display:block"><div class="m-row"><strong class="m-text-strong">{{ s.name }}</strong><span mSpacer></span><span class="m-mono m-text-sm" [class]="s.tone">{{ s.pct }}</span></div><m-uptime [class]="'m-mt-1'" [days]="s.days" [titles]="s.titles" [ariaLabel]="s.label" [scale]="['60 days ago', 'today']" /></li>
        }
      </ul>
    </m-card>

    <p class="kit-label m-mt-3">Error page · <code>m-error-page</code></p>
    <m-card>
      <m-error-page code="404" title="This page drifted off" text="The link may be old, or the page moved. Check the address, or head back to the dashboard." detail="GET /workers/wkr_0000 · request id 7f3a-91c2">
        <a href="#patterns" mButton><m-icon name="chevron-left" /> Go back</a><a href="#patterns" mButton variant="primary"><m-icon name="dashboard" /> Dashboard</a>
      </m-error-page>
    </m-card>
  </section>`,
})
export class SecPatterns {
  protected readonly toast = inject(ToastService);
  private readonly theme = inject(ThemeService);
  protected readonly notify: Array<[string, string, boolean]> = [['Failed jobs', 'When a job uses its last attempt', true], ['Deploys', 'Every production deploy', true], ['Weekly report', 'Mondays at 09:00', false]];
  protected readonly registerRules: PasswordRuleItem[] = [{ rule: 'length:8', text: '8+ characters' }, { rule: 'upper', text: 'An uppercase letter' }, { rule: 'number', text: 'A number' }, { rule: 'symbol', text: 'A symbol' }];
  protected readonly resetRules: PasswordRuleItem[] = [{ rule: 'length:8', text: 'At least 8 characters' }, { rule: 'symbol', text: 'A symbol, like ! or #' }, { rule: 'match', text: 'Both passwords match' }];
  protected readonly newPass = signal('Megh2026');
  protected readonly confirmPass = signal('Megh2026');
  protected readonly queueOpts = ['email', 'reports', 'default', 'thumbnails'].map((q) => ({ value: q, label: q }));
  protected readonly stateFilter = signal<string | undefined>('All');
  protected readonly bulk = signal<unknown[]>([]);
  protected readonly listCols = [
    { key: 'job', label: 'Job', mono: true, sortable: true }, { key: 'queue', label: 'Queue' }, { key: 'state', label: 'State' },
    { key: 'attempts', label: 'Attempts', align: 'num' as const }, { key: 'took', label: 'Took', align: 'num' as const }, { key: 'actions', label: 'Actions', srOnly: true, align: 'end' as const },
  ];
  protected readonly listRows = [
    ['SendReceipt#8812', 'email', 'done', 'success', 1, '212 ms'], ['BuildReport#311', 'reports', 'running', 'brand', 1, '—'], ['SendReceipt#8813', 'email', 'retrying', 'warning', 2, '1.4 s'],
    ['SyncCatalog#77', 'default', 'failed', 'danger', 5, '30 s'], ['ResizeImage#4410', 'thumbnails', 'done', 'success', 1, '88 ms'],
  ].map(([job, queue, state, tone, attempts, took]) => ({ id: job, job, queue, state, tone, attempts, took }));
  protected readonly recTab = signal<string | undefined>('overview');
  protected readonly wsRegions = ['ap-southeast-5', 'eu-central-1', 'us-east-1'].map((v) => ({ value: v, label: v }));
  protected readonly step = signal(1);
  protected transport: unknown = 'redis';
  protected readonly cmd = signal(false);
  protected readonly commands: CommandItem[] = [
    { group: 'Pages', label: 'Dashboard', icon: 'dashboard', keywords: 'home overview', meta: 'G D' },
    { group: 'Pages', label: 'Jobs', icon: 'layers', keywords: 'queue', meta: 'G J' },
    { group: 'Pages', label: 'Workers', icon: 'server', keywords: 'process', meta: 'G W' },
    { group: 'Actions', label: 'Dispatch a job', icon: 'zap', keywords: 'dispatch new', action: () => this.toast.show('Dispatching a job…') },
    { group: 'Actions', label: 'Retry failed jobs', icon: 'refresh', keywords: 'retry failed', action: () => this.toast.success('Retrying 3 failed jobs') },
    { group: 'Actions', label: 'Switch theme', icon: 'sun-moon', keywords: 'dark light mode', action: () => this.theme.cycle() },
    { group: 'Help', label: 'Open the docs', icon: 'help', keywords: 'docs guide' },
  ];
  protected readonly jobCols: BoardColumn[] = [
    { id: 'waiting', title: 'Waiting', icon: 'clock' },
    { id: 'active', title: 'Active', dot: 'm-text-accent', countVariant: 'brand' },
    { id: 'retrying', title: 'Retrying', icon: 'refresh', countVariant: 'warning' },
    { id: 'failed', title: 'Failed', icon: 'x-circle', countVariant: 'danger' },
  ];
  protected readonly jobCards = signal<BoardCard[]>([
    { id: 'j1', column: 'waiting', title: 'SyncCatalog#78', sub: 'default', wait: 'in 2 min' },
    { id: 'j2', column: 'waiting', title: 'BuildReport#312', sub: 'reports', wait: 'queued 40 s' },
    { id: 'j3', column: 'waiting', title: 'SendReceipt#8814', sub: 'email' },
    { id: 'j4', column: 'active', title: 'ResizeImage#4411', sub: 'thumbnails · worker-3', progress: 64, class: 'is-active' },
    { id: 'j5', column: 'active', title: 'BuildReport#311', sub: 'reports · worker-1', progress: -1, class: 'is-active' },
    { id: 'j6', column: 'retrying', title: 'SendReceipt#8813', sub: 'email', attempt: 'attempt 2 of 5' },
    { id: 'j7', column: 'failed', title: 'SyncCatalog#77', sub: 'default', error: 'ETIMEDOUT', class: 'is-danger' },
  ]);
  protected readonly plans = [
    { name: 'Starter', price: '$0', per: true, blurb: 'For side projects.', features: ['1 worker', '10K jobs a day', 'Community support', '-Alerts', '-SSO'], cta: 'Start free' },
    { name: 'Team', price: '$29', per: true, featured: true, blurb: 'For apps in production.', features: ['5 workers', '1M jobs a day', 'Retries & alerts', 'Email support', '-SSO'], cta: 'Start 14-day trial' },
    { name: 'Enterprise', price: 'Custom', blurb: 'For many teams.', features: ['Unlimited workers', 'Dedicated region', 'SSO & audit log', '99.95% SLA', 'A named engineer'], cta: 'Talk to us' },
  ];
  protected readonly otp = signal('');
  protected readonly otpBad = signal(false);
  protected verify(code: string): void {
    const ok = code === '123456';
    this.otpBad.set(!ok);
    if (ok) this.toast.success('Verified');
    else if (code.length === 6) this.toast.danger('That code is not right');
  }
  protected async copy(text: string): Promise<void> { if (await copyToClipboard(text)) this.toast.success('Copied'); }
  protected readonly status = [
    this.strip('API', '99.98%', 'm-text-success', { 48: ['degraded'], 19: ['degraded'] }, 'API uptime, last 60 days: 2 degraded days'),
    this.strip('Workers', '99.71%', 'm-text-warning', { 33: ['down', 'outage, 42 min'], 32: ['degraded'], 7: ['degraded'] }, 'Workers uptime, last 60 days: 1 outage, 2 degraded days'),
    this.strip('Dashboard', '100%', 'm-text-success', {}, 'Dashboard uptime, last 60 days: no incidents'),
  ];
  private strip(name: string, pct: string, tone: string, incidents: Record<number, [string, string?]>, label: string) {
    const days: Array<'ok' | 'degraded' | 'down'> = [];
    const titles: string[] = [];
    for (let ago = 60; ago >= 1; ago--) {
      const inc = incidents[ago];
      days.push((inc?.[0] as 'degraded' | 'down') ?? 'ok');
      titles.push(`${ago} days ago: ${inc ? (inc[1] ?? inc[0]) : 'no incidents'}`);
    }
    return { name, pct, tone, days, titles, label };
  }
}
