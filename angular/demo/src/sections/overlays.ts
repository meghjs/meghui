import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type ChartConfig, M_UI, ToastService, type ToastOptions } from '@meghjs/meghui-angular';

// ---------- 20 modals ----------

@Component({
  selector: 'sec-modals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="modals">
    <h2><span class="kit-index">20</span> Modals <small>m-modal · a native &lt;dialog&gt; · [(open)] · page scroll locks</small></h2>
    <div class="m-grid m-grid-2">
      <m-card body>
        <p class="kit-label">Live: <code>[(open)]</code> opens the <code>&lt;dialog&gt;</code>; Esc, the × or the backdrop closes it</p>
        <div class="m-row">
          <button mButton variant="primary" (click)="invite.set(true)">Open modal</button>
          <button mButton (click)="confirm.set(true)">Small confirm</button>
          <button mButton (click)="long.set(true)"><m-icon name="file" /> Long modal</button>
        </div>
        <p class="kit-label">Sizes</p>
        <div class="m-row"><code>size="sm"</code> 380px <code>default</code> 460px <code>size="lg"</code> 720px <code>size="xl"</code> 960px <code>size="full"</code></div>
      </m-card>
      <m-card body>
        <p class="kit-label">Modal (inline preview)</p>
        <div class="m-modal-preview">
          <m-modal-panel title="Delete user?" closable>Humasha Iqra will lose access right away. This can't be undone.<ng-container mModalFooter><button mButton>Cancel</button><button mButton variant="danger">Delete user</button></ng-container></m-modal-panel>
        </div>
      </m-card>
    </div>

    <m-modal title="Invite a teammate" bodyClass="m-stack" [(open)]="invite">
      <p class="m-m-0">They get an email with a link to join this project.</p>
      <m-field label="Email" for="m-email"><input mInput id="m-email" type="email" placeholder="jane@example.com" /></m-field>
      <m-field label="Role" for="m-role"><select mSelect id="m-role"><option>Member</option><option>Editor</option><option>Admin</option></select></m-field>
      <div mModalFooter><button mButton (click)="invite.set(false)">Cancel</button><button mButton variant="primary" (click)="invite.set(false); toast.success('Invite sent')">Send invite</button></div>
    </m-modal>

    <m-modal title="Delete 3 files?" size="sm" [showClose]="false" [(open)]="confirm">
      They go to the bin for 30 days.
      <div mModalFooter><button mButton (click)="confirm.set(false)">Cancel</button><button mButton variant="danger" (click)="confirm.set(false); toast.danger('3 files deleted')">Delete</button></div>
    </m-modal>

    <m-modal title="Terms of service" size="lg" bodyClass="m-stack" [(open)]="long">
      <p class="m-m-0 m-text-sm">Scroll inside this box: the page behind it stays put, and the header and buttons stay in place.</p>
      @for (t of terms; track t[0]) {
        <h4 class="m-m-0" style="color:var(--text-strong)">{{ t[0] }}</h4><p class="m-m-0">{{ t[1] }} {{ t[1] }}</p>
      }
      <div mModalFooter><button mButton (click)="long.set(false)">Decline</button><button mButton variant="primary" (click)="long.set(false)">Accept</button></div>
    </m-modal>
  </section>`,
})
export class SecModals {
  protected readonly toast = inject(ToastService);
  protected readonly invite = signal(false);
  protected readonly confirm = signal(false);
  protected readonly long = signal(false);
  protected readonly terms = [
    ['1. Your account', 'You are responsible for the activity on your account and for keeping your password safe. Tell us at once if you think someone else has used it.'],
    ['2. Workspaces', 'A workspace belongs to the person who created it. Owners can invite teammates, change their roles and remove them at any time.'],
    ['3. Acceptable use', "Don't use the service to send spam, break the law, or try to get into accounts or systems that aren't yours."],
    ['4. Your data', 'Your projects, files and logs stay yours. We only process them to run the service, and you can export everything as CSV or JSON.'],
    ['5. Billing', 'Paid plans renew each month. Seats added part way through a month are charged for the days left in it.'],
    ['6. Cancelling', 'You can cancel any time from Settings → Billing. Your workspace stays readable for 30 days so you can export it.'],
    ['7. Uptime', 'We aim for 99.9% uptime each month. If we miss it, paid plans get a credit on the next invoice.'],
    ['8. Changes', "We'll email owners at least 14 days before these terms change. Using the service after that date means you accept the new terms."],
    ['9. Contact', 'Questions about these terms go to legal@example.com. We answer within two working days.'],
  ];
}

// ---------- 21 drawers ----------

@Component({
  selector: 'sec-drawers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="drawers">
    <h2><span class="kit-index">21</span> Drawers <small>m-drawer · right · left · top · bottom</small></h2>
    <m-card body>
      <p class="kit-label">Live: <code>side="right"</code> (default), <code>"left"</code>, <code>"bottom"</code>, <code>"top"</code>; <code>size="lg"</code> for 640px</p>
      <div class="m-row">
        <button mButton (click)="open.set('right')"><m-icon name="filter" /> Right: filters</button>
        <button mButton (click)="open.set('left')"><m-icon name="panel-left" /> Left: menu</button>
        <button mButton (click)="open.set('bottom')"><m-icon name="share" /> Bottom: share sheet</button>
        <button mButton (click)="open.set('top')"><m-icon name="search" /> Top: search</button>
      </div>
    </m-card>

    <m-drawer title="Filters" bodyClass="m-stack" [open]="open() === 'right'" (openChange)="sync($event)">
      <m-field label="Search" for="d-q"><m-input-icon icon="search"><input mInput id="d-q" placeholder="Name or email" /></m-input-icon></m-field>
      <m-field label="Status" group>
        <m-checkbox label="Active" [checked]="true" />
        <m-checkbox label="Pending" />
        <m-checkbox label="Banned" />
      </m-field>
      <m-field label="Role" for="d-role"><select mSelect id="d-role"><option>Any</option><option>Admin</option><option>Editor</option><option>Member</option></select></m-field>
      <div mModalFooter><button mButton variant="ghost" (click)="open.set(null)">Reset</button><button mButton variant="primary" (click)="open.set(null)">Apply filters</button></div>
    </m-drawer>

    <m-drawer title="Menu" side="left" [open]="open() === 'left'" (openChange)="sync($event)">
      <a mSidebarLink href="#drawers" icon="dashboard" active>Dashboard</a>
      <a mSidebarLink href="#drawers" icon="users">Users</a>
      <a mSidebarLink href="#drawers" icon="settings">Settings</a>
    </m-drawer>

    <m-drawer title="Share report" side="bottom" bodyClass="m-stack" [open]="open() === 'bottom'" (openChange)="sync($event)">
      <div mInputGroup><input mInput value="https://megh.app/r/8812" readonly aria-label="Link" /><button mButton (click)="toast.success('Link copied')"><m-icon name="copy" /> Copy</button></div>
      <div mModalFooter><button mButton variant="primary" (click)="open.set(null)">Done</button></div>
    </m-drawer>

    <m-drawer title="Search" side="top" [open]="open() === 'top'" (openChange)="sync($event)">
      <m-input-icon icon="search"><input mInput placeholder="Orders, users, settings…" aria-label="Search" /></m-input-icon>
    </m-drawer>
  </section>`,
})
export class SecDrawers {
  protected readonly toast = inject(ToastService);
  protected readonly open = signal<string | null>(null);
  protected sync(on: boolean): void { if (!on) this.open.set(null); }
}

// ---------- 22 toasts ----------

@Component({
  selector: 'sec-toasts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="toasts">
    <h2><span class="kit-index">22</span> Toasts <small>ToastService · six positions · m-toast</small></h2>
    <div class="m-grid m-grid-2">
      <m-card body>
        <p class="kit-label">Positions: <code>toast.show(msg, {{ '{' }} position {{ '}' }})</code></p>
        <div class="kit-toast-pad">
          @for (p of positions; track p[0]) {<button mButton size="sm" (click)="show(p[1], { position: $any(p[0]) })">{{ p[0] }}</button>}
        </div>
        <p class="m-text-sm m-muted m-mt-2 m-mb-0">Default is bottom-right. Set it once for the app with <code>&lt;m-toaster position="top-right" /&gt;</code> or <code>toast.defaultPosition = 'top-right'</code>.</p>
        <p class="kit-label">Types: <code>{{ '{' }} type {{ '}' }}</code> or <code>toast.success()</code></p>
        <div class="m-row">
          <button mButton variant="light" (click)="show('Saved', { type: 'success' })">Success</button>
          <button mButton (click)="show('Your trial ends in 3 days', { type: 'warning' })">Warning</button>
          <button mButton variant="danger-light" (click)="show('Connection lost', { type: 'danger' })">Danger</button>
          <button mButton variant="ghost" (click)="show('New version available')">Info</button>
        </div>
      </m-card>
      <m-card body>
        <p class="kit-label">Static toasts (server flash): <code>m-toast</code></p>
        <m-stack>
          <m-toast type="success">User invited</m-toast>
          <m-toast type="warning">Storage 90% full</m-toast>
          <m-toast type="danger">Connection lost</m-toast>
        </m-stack>
      </m-card>
    </div>
  </section>`,
})
export class SecToasts {
  private readonly toast = inject(ToastService);
  protected readonly positions = [['top-left', 'Top left'], ['top-center', 'Top center'], ['top-right', 'Top right'], ['bottom-left', 'Bottom left'], ['bottom-center', 'Bottom center'], ['bottom-right', 'Bottom right']];
  protected show(msg: string, opts?: ToastOptions): void { this.toast.show(msg, opts); }
}

// ---------- 23 dropdowns ----------

@Component({
  selector: 'sec-dropdowns',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="dropdowns">
    <h2><span class="kit-index">23</span> Dropdowns <small>m-dropdown · hover or click · align right · open up</small></h2>
    <div class="m-grid m-grid-2">
      <m-card body>
        <p class="kit-label">Click: Esc or an outside click closes it</p>
        <m-dropdown label="Bulk actions">
          <p mDropdownLabel>3 selected</p>
          <button mDropdownItem icon="refresh">Retry</button>
          <button mDropdownItem icon="download">Export</button>
          <m-dropdown-divider />
          <button mDropdownItem icon="trash" danger>Delete</button>
        </m-dropdown>
        <p class="kit-label">Hover or focus (<code>hover</code>, no click handling)</p>
        <m-dropdown label="Actions" hover>
          <a mDropdownItem href="#dropdowns" icon="edit">Edit</a>
          <a mDropdownItem href="#dropdowns" icon="copy">Duplicate</a>
          <a mDropdownItem href="#dropdowns" icon="key">Reset password</a>
          <m-dropdown-divider />
          <a mDropdownItem href="#dropdowns" icon="trash" danger>Delete</a>
        </m-dropdown>
      </m-card>
      <m-card body>
        <p class="kit-label">Aligned right: <code>align="right"</code>, with shortcuts</p>
        <div class="m-row m-row-end">
          <m-dropdown trigger="icon" icon="more" ariaLabel="More" align="right" [caret]="false">
            <button mDropdownItem icon="edit" shortcut="F2">Rename</button>
            <button mDropdownItem icon="copy" shortcut="Ctrl D">Duplicate</button>
            <button mDropdownItem icon="share">Share</button>
          </m-dropdown>
        </div>
        <p class="kit-label">Opens up: <code>up</code> (near the bottom of the screen)</p>
        <m-dropdown icon="user" label="Account" up>
          <a mDropdownItem href="#dropdowns" icon="user">Profile</a>
          <a mDropdownItem href="#dropdowns" icon="settings">Settings</a>
          <m-dropdown-divider />
          <a mDropdownItem href="#dropdowns" icon="log-out" danger>Sign out</a>
        </m-dropdown>
      </m-card>
    </div>
  </section>`,
})
export class SecDropdowns {}

// ---------- 24 overlays ----------

@Component({
  selector: 'sec-overlays',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="overlays">
    <h2><span class="kit-index">24</span> Popovers &amp; tooltips</h2>
    <div class="m-grid m-grid-2">
      <m-card body>
        <p class="kit-label">Popover</p>
        <div mPopover>
          <div class="m-row" style="margin-bottom:.5rem"><m-avatar initials="HI" status="online" /><div><strong class="m-text-strong">Humasha Iqra</strong><div class="m-muted m-text-sm">Admin · online</div></div></div>
          <p class="m-muted m-text-sm m-m-0">Last sign-in 2 minutes ago from Kuala Lumpur.</p>
        </div>
      </m-card>
      <m-card body>
        <p class="kit-label">Tooltips: <code>mTooltip</code></p>
        <div class="m-row"><button mButton size="sm" mTooltip="Above (default)">Hover me</button><button mButton size="sm" mTooltip="Below" tooltipPlacement="bottom">And me</button></div>
      </m-card>
    </div>
  </section>`,
})
export class SecOverlays {}

// ---------- 25 feedback ----------

@Component({
  selector: 'sec-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="feedback">
    <h2><span class="kit-index">25</span> Progress &amp; loading</h2>
    <div class="m-grid m-grid-2">
      <m-card body>
        <p class="kit-label">Progress bars</p>
        <m-stack>
          <div><div class="m-row m-row-between m-text-sm"><span>Uploading</span><span class="m-mono m-muted">64%</span></div><m-progress [value]="64" /></div>
          <div><div class="m-row m-row-between m-text-sm"><span>Healthy checks</span><span class="m-mono m-muted">92%</span></div><m-progress [value]="92" tone="green" /></div>
          <div><div class="m-row m-row-between m-text-sm"><span>Disk</span><span class="m-mono m-muted">88%</span></div><m-progress [value]="88" tone="red" /></div>
          <div><div class="m-row m-row-between m-text-sm"><span>Migrating</span><span class="m-mono m-muted">…</span></div><m-progress indeterminate /></div>
        </m-stack>
        <p class="kit-label">Rings · <code>[value]="72"</code></p>
        <div class="m-row" style="gap:1.25rem">
          <m-ring [value]="72" />
          <m-ring [value]="99" tone="green" />
          <m-ring [value]="18" tone="red" />
          <m-ring [value]="40" small>40</m-ring>
        </div>
        <p class="kit-label">Spinners</p>
        <div class="m-row" style="gap:1rem"><m-spinner /><m-spinner size="lg" /><span class="m-muted m-text-sm m-row"><m-spinner /> Loading orders…</span></div>
      </m-card>
      <m-card>
        <m-card-header title="Skeleton"><m-badge class="m-ml-auto">Loading</m-badge></m-card-header>
        <m-card-body>
          <div class="m-row m-row-nowrap" style="gap:.75rem;margin-bottom:1rem"><m-skeleton variant="circle" /><div class="m-w-full"><m-skeleton variant="text" width="40%" /><m-skeleton variant="text" width="25%" /></div></div>
          <m-skeleton variant="title" />
          <m-skeleton variant="text" />
          <m-skeleton variant="text" />
          <m-skeleton variant="text" width="70%" />
          <m-skeleton class="m-mt-2" style="height:120px;border-radius:var(--radius-card)" />
        </m-card-body>
      </m-card>
    </div>

    <div class="m-row m-mt-3" style="justify-content:space-between"><p class="kit-label m-m-0">More spinners · <code>variant</code> · <code>size</code> · <code>tone</code> · CSS only</p></div>
    <div class="anim-grid m-mt-1">
      @for (s of spinners; track s[0]) {
        <div class="anim-tile is-static"><span class="anim-demo"><m-spinner [variant]="$any(s[0])" size="lg" /></span><span class="anim-name">{{ s[1] }}</span><code>variant="{{ s[0] }}"</code></div>
      }
    </div>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Sizes · <code>size="sm"</code> · default · <code>"lg"</code> · <code>"xl"</code></p>
        <m-card body class="m-stack">
          <div class="m-row" style="gap:1.5rem"><m-spinner variant="comet" size="sm" /><m-spinner variant="comet" /><m-spinner variant="comet" size="lg" /><m-spinner variant="comet" size="xl" /><m-spinner variant="hud" size="xl" /><m-spinner variant="radar" size="xl" /></div>
          <p class="kit-label m-m-0">Colours · <code>tone="green"</code> · <code>"amber"</code> · <code>"red"</code> · <code>style="--spin-color:…"</code></p>
          <div class="m-row" style="gap:1.5rem"><m-spinner variant="dual" size="lg" tone="green" /><m-spinner variant="bars" size="lg" tone="amber" /><m-spinner variant="pulse" size="lg" tone="red" /><m-spinner variant="orbit" size="lg" style="--spin-color:#b39dff" /><m-spinner variant="grid" size="lg" style="--spin-color:#ff6b8a" /></div>
          <p class="kit-label m-m-0">Inline</p>
          <div class="m-row m-text-sm m-muted" style="gap:1.25rem"><span class="m-row" style="gap:.5rem"><m-spinner variant="arc" size="sm" /> Syncing 3 files…</span><span class="m-row" style="gap:.5rem"><m-spinner variant="dots" size="sm" /> Humasha is typing</span><span class="m-row" style="gap:.5rem"><m-spinner variant="bars" size="sm" tone="green" /> Live</span></div>
        </m-card>
      </div>
      <div>
        <p class="kit-label">In buttons · <code>tone="current"</code> takes the text colour · <code>aria-busy="true"</code></p>
        <m-card body class="m-stack">
          <div class="m-row" style="gap:.6rem;flex-wrap:wrap">
            <button mButton variant="primary" aria-busy="true"><m-spinner variant="arc" tone="current" /> Saving</button>
            <button mButton aria-busy="true"><m-spinner variant="dots" tone="current" /> Sending</button>
            <button mButton variant="danger" aria-busy="true"><m-spinner tone="white" style="--size:1em" /> Deleting</button>
            <button mButton variant="ghost" aria-busy="true"><m-spinner variant="bars" tone="current" /> Exporting</button>
          </div>
          <p class="kit-label m-m-0">Over a card · <code>m-loading-overlay</code></p>
          <m-card style="position:relative">
            <m-card-body><strong>Revenue this month</strong><div class="m-hero-figure" style="font-size:1.9rem">$48.2K</div><span class="m-muted m-text-sm">Up 12% on last month</span></m-card-body>
            <m-loading-overlay title="Refreshing" text="Fetching the latest numbers" [show]="busy()" />
          </m-card>
          <div class="m-row"><button mButton size="sm" [disabled]="busy()" (click)="refresh()"><m-icon name="refresh" /> Refresh</button><span class="m-text-sm m-muted">Shows the overlay for 2 seconds</span></div>
        </m-card>
      </div>
    </div>
  </section>`,
})
export class SecFeedback {
  protected readonly busy = signal(false);
  protected readonly spinners = [['ring', 'Ring'], ['dual', 'Dual arcs'], ['comet', 'Comet'], ['arc', 'Growing arc'], ['dots', 'Dots'], ['wave', 'Wave'], ['bars', 'Bars'], ['grid', 'Grid'], ['spokes', 'Spokes'], ['pulse', 'Ripple'], ['orbit', 'Orbit'], ['radar', 'Radar'], ['flip', 'Flip'], ['hud', 'HUD']];
  protected refresh(): void { this.busy.set(true); setTimeout(() => this.busy.set(false), 2000); }
}

// ---------- 26 data display ----------

@Component({
  selector: 'sec-data',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="data">
    <h2><span class="kit-index">26</span> Data display</h2>
    <div class="m-grid m-grid-3">
      <m-card>
        <m-card-header title="Order #1042"><m-badge variant="success" class="m-ml-auto">Paid</m-badge></m-card-header>
        <m-card-body>
          <dl class="m-kv">
            <dt>Customer</dt><dd>Humasha Iqra</dd>
            <dt>Total</dt><dd class="m-mono">RM 249.00</dd>
            <dt>Items</dt><dd>3 · <a href="#data">view</a></dd>
            <dt>Handled by</dt><dd class="m-mono m-text-sm">web-2:41 · worker-1</dd>
            <dt>Placed</dt><dd>8 Dec 2026, 12:04</dd>
          </dl>
        </m-card-body>
      </m-card>
      <m-card>
        <m-card-header title="Timeline" />
        <m-card-body>
          <ul mTimeline>
            <li mTimelineItem time="12:04:11" tone="success"><strong class="m-text-strong">OrderPlaced</strong> <span class="m-muted">on web-2</span></li>
            <li mTimelineItem time="12:04:11"><strong class="m-text-strong">ReserveStock</strong> <span class="m-muted">ran once</span></li>
            <li mTimelineItem time="12:04:12"><strong class="m-text-strong">ClearCatalogCache</strong> <span class="m-muted">on 2 replicas</span></li>
            <li mTimelineItem time="12:04:14" tone="danger"><strong class="m-text-strong">SendReceipt</strong> <span class="m-muted">failed, retrying</span></li>
            <li mTimelineItem time="pending" tone="muted"><span class="m-muted">BuildReport</span></li>
          </ul>
        </m-card-body>
      </m-card>
      <m-card>
        <m-card-header title="Notifications"><m-badge count variant="accent" class="m-ml-auto">2</m-badge></m-card-header>
        <ul mList>
          @for (n of notes; track n.text) {
            <li mListItem [unread]="n.unread"><a mListLink href="#data"><span class="m-stat-icon" [class]="n.tone" style="width:2rem;height:2rem;font-size:.95rem;border-radius:8px"><m-icon [name]="n.icon" /></span><span [innerHTML]="n.text"></span><span mListMeta>{{ n.meta }}</span></a></li>
          }
        </ul>
      </m-card>
    </div>
    <p class="kit-label" style="margin-top:1.2rem">Accordion · <code>m-accordion</code> on native <code>&lt;details&gt;</code></p>
    <m-card>
      <m-accordion summary="Where do listeners run?" icon="server" open>A shared listener runs on one replica per event. A broadcast listener runs on every replica.</m-accordion>
      <m-accordion summary="Can workers run in their own process?" icon="layers">Yes: <code>megh worker:run</code> boots the app without HTTP and starts its workers.</m-accordion>
      <m-accordion summary="Which transports are supported?" icon="globe">Memory, Redis and RabbitMQ.</m-accordion>
    </m-card>
  </section>`,
})
export class SecData {
  protected readonly notes = [
    { unread: true, tone: 'is-red', icon: 'alert', text: 'Job <strong>SyncStock</strong> failed 5 times', meta: '1m' },
    { unread: true, tone: '', icon: 'zap', text: 'Megh 0.8.1 is out', meta: '2h' },
    { unread: false, tone: 'is-green', icon: 'check', text: 'Backup finished', meta: '1d' },
  ];
}

// ---------- 27 charts ----------

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const days = (n: number) => Array.from({ length: n }, (_, i) => new Date(2026, 11, 8 - (n - 1 - i)).toLocaleDateString('en', { day: 'numeric', month: 'short' }));
const walk = (n: number, start: number, drift: number, noise: number) => { let v = start; return Array.from({ length: n }, () => Math.max(0, Math.round((v += drift + (rnd() - 0.5) * noise)))); };
function make(n: number) {
  seed = 7 + n;
  return {
    labels: days(n),
    procs: [
      { name: 'web-1', values: walk(n, 1800, 22, 420), slot: 1 },
      { name: 'web-2', values: walk(n, 1500, 30, 380), slot: 2 },
      { name: 'worker', values: walk(n, 700, 12, 260), slot: 3 },
    ],
    latency: walk(n, 46, -0.4, 10),
    queues: [
      { name: 'email', values: walk(n, 220, 2, 90), slot: 1 },
      { name: 'reports', values: walk(n, 60, 1, 40), slot: 2 },
      { name: 'default', values: walk(n, 120, 0, 60), slot: 3 },
    ],
    failed: walk(n, 4, 0.2, 4),
  };
}
function heat(): ChartConfig {
  seed = 3;
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return { type: 'heatmap', format: 'compact', series: [{ name: 'requests' }], heatmap: { rows: week, columns: hours,
    values: week.map((_, w) => hours.map((_, h) => Math.round((w > 4 ? 0.45 : 1) * (200 + 1800 * Math.max(0, Math.sin(((h - 6) / 16) * Math.PI))) * (0.8 + rnd() * 0.4)))) } } as ChartConfig;
}

@Component({
  selector: 'sec-charts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="charts">
    <h2><span class="kit-index">27</span> Charts <small>m-chart · sample data</small></h2>

    <m-chart-legend class="m-mb-2" label="Series colours, in order" [items]="palette" />
    <div mFilterRow>
      <m-segmented label="Date range" [options]="[{ value: '7', label: '7d' }, { value: '14', label: '14d' }, { value: '30', label: '30d' }]" [value]="range()" (valueChange)="setRange($event)" />
      <select mSelect class="m-input-sm" aria-label="Processes" [value]="proc()" (change)="proc.set($any($event.target).value)"><option value="all">All processes</option><option value="web">Web only</option></select>
      <span class="m-muted m-text-sm m-ml-auto">Filters scope every chart below</span>
    </div>

    <div class="m-grid m-grid-4 m-mb-2">
      <m-card body>
        <div class="m-stat-label" style="margin:0 0 .4rem">Orders today</div>
        <div class="m-hero-figure">1,284</div>
        <div class="m-hero-figure-label"><m-delta value="12%" trend="good" /> vs last Tuesday</div>
      </m-card>
      <m-card body><div class="m-stat-label" style="margin:0">Events handled</div><div class="m-stat-value m-mt-1">48.2K</div><m-chart class="m-m-0" [class.is-loading]="loading()" [config]="spark1()" /></m-card>
      <m-card body><div class="m-stat-label" style="margin:0">p95 latency</div><div class="m-stat-value m-mt-1">38 ms</div><m-chart class="m-m-0" [class.is-loading]="loading()" [config]="spark2()" /></m-card>
      <m-card body><div class="m-stat-label" style="margin:0">Failed jobs</div><div class="m-stat-value m-mt-1">7 <m-delta value="3" trend="bad" dir="up" style="font-family:var(--font)" /></div><m-chart class="m-m-0" [class.is-loading]="loading()" [config]="spark3()" /></m-card>
    </div>

    <div class="m-grid m-grid-2">
      <m-card body><m-chart title="Events handled, by process" subtitle="Per day · line, crosshair tooltip, arrow keys" [class.is-loading]="loading()" [config]="line()" /></m-card>
      <m-card body><m-chart title="p95 latency" subtitle="Milliseconds · one series, so no legend" [class.is-loading]="loading()" [config]="area()" /></m-card>
      <m-card body><m-chart title="Jobs per day, by queue" subtitle="Stacked columns · 2px gaps · total in the tooltip" [class.is-loading]="loading()" [config]="stacked()" /></m-card>
      <m-card body><m-chart title="Deploys per weekday" subtitle="Grouped columns · the peak is labelled" [config]="column" /></m-card>
      <m-card body><m-chart title="Slowest routes" subtitle="p95, ranked · value at the tip" [config]="bar" /></m-card>
      <m-card body class="m-stack">
        <m-chart title="Messages by transport" subtitle="One whole in parts · tall segmented bar" [config]="segments" />
        <m-chart title="Thin segments" subtitle="Semantic slots: success, warning, danger" [config]="thin" />
      </m-card>
      <m-card body class="m-span-2"><m-chart title="Requests by weekday and hour" subtitle="Sequential scale: one hue, darker or lighter with the count" [config]="heatmap" /></m-card>
    </div>

    <p class="kit-label" style="margin-top:1.2rem">Without JS · <code>m-hbars</code> and <code>m-segments</code></p>
    <m-card body>
      <m-hbars [items]="[{ label: 'reserve-stock', value: 412 }, { label: 'send-receipt', value: 251 }, { label: 'clear-catalog-cache', value: 98 }, { label: 'Other', value: 37, muted: true }]" />
    </m-card>
  </section>`,
})
export class SecCharts {
  protected readonly palette = ['Electric blue', 'Magenta', 'Amber', 'Cyan', 'Orange', 'Teal', 'Violet', 'Lime'].map((label, i) => ({ label, slot: i + 1, meta: String(i + 1) }));
  protected readonly range = signal<string | undefined>('14');
  protected readonly proc = signal('all');
  protected readonly loading = signal(false);
  private readonly n = signal(14);
  private readonly d = computed(() => make(this.n()));
  private readonly procs = computed(() => (this.proc() === 'web' ? this.d().procs.filter((p) => p.name !== 'worker') : this.d().procs));
  protected readonly line = computed<ChartConfig>(() => ({ type: 'line', labels: this.d().labels, series: this.procs(), format: 'compact' }) as ChartConfig);
  protected readonly area = computed<ChartConfig>(() => ({ type: 'area', labels: this.d().labels, series: [{ name: 'p95', values: this.d().latency }], format: 'ms' }) as ChartConfig);
  protected readonly stacked = computed<ChartConfig>(() => ({ type: 'stacked', labels: this.d().labels, series: this.d().queues }) as ChartConfig);
  protected readonly spark1 = computed<ChartConfig>(() => ({ type: 'sparkline', series: [{ name: 'Events', values: this.d().procs[0].values }] }) as ChartConfig);
  protected readonly spark2 = computed<ChartConfig>(() => ({ type: 'sparkline', series: [{ name: 'p95', values: this.d().latency }], format: 'ms' }) as ChartConfig);
  protected readonly spark3 = computed<ChartConfig>(() => ({ type: 'sparkline', series: [{ name: 'Failed jobs', values: this.d().failed }] }) as ChartConfig);
  protected readonly column = { type: 'column', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], series: [{ name: 'Production', values: [4, 6, 5, 9, 2] }, { name: 'Staging', values: [11, 14, 9, 16, 6] }] } as ChartConfig;
  protected readonly bar = { type: 'bar', format: 'ms', labels: ['GET /orders', 'POST /orders', 'GET /catalog', 'GET /reports/daily', 'POST /login', 'GET /health'], series: [{ name: 'p95', values: [84, 212, 41, 1460, 120, 3] }] } as ChartConfig;
  protected readonly segments = { type: 'segments', format: 'compact', labels: ['Redis', 'RabbitMQ', 'Memory'], series: [{ name: 'Messages', values: [413000, 152000, 21000] }] } as ChartConfig;
  protected readonly thin = { type: 'segments', thin: true, labels: ['Done', 'Retrying', 'Failed'], slots: ['success', 'warning', 'danger'], series: [{ name: 'Jobs', values: [912, 41, 7] }] } as ChartConfig;
  protected readonly heatmap = heat();
  protected setRange(v: string | undefined): void {
    this.range.set(v);
    this.loading.set(true);
    // refetch keeps the frame, then re-renders
    setTimeout(() => { this.n.set(Number(v)); this.loading.set(false); }, 250);
  }
}
