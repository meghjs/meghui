import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ICON_NAMES, M_UI, ToastService, copyToClipboard } from '@meghjs/meghui-angular';

// ---------- 01 colours ----------

@Component({
  selector: 'sec-colors',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="kit-section" id="colors">
    <h2><span class="kit-index">01</span> Colours <small>from the Megh logo</small></h2>
    <div class="m-grid m-grid-4">
      @for (s of brand; track s[0]) {
        <div class="m-card swatch"><div class="swatch-chip" [attr.style]="s[2]"></div><div class="meta"><strong>{{ s[0] }}</strong><code>{{ s[1] }}</code></div></div>
      }
    </div>
    <p class="kit-label" style="margin-top:1.2rem">Semantic colours · switch the theme to see both values</p>
    <div class="m-grid m-grid-4">
      @for (s of semantic; track s[0]) {
        <div class="m-card swatch"><div class="swatch-chip" [attr.style]="s[2]"></div><div class="meta"><strong>{{ s[0] }}</strong><code>{{ s[1] }}</code></div></div>
      }
    </div>
  </section>`,
})
export class SecColors {
  protected readonly brand = [
    ['Cloud gradient', '--megh-gradient', 'background:var(--megh-gradient)'],
    ['Megh Blue 700', '#016AD3 · primary', 'background:#016ad3'],
    ['Megh Blue 500', '#0183EF · focus, active', 'background:#0183ef'],
    ['Megh Blue 300', '#3AB3F4 · dark links', 'background:#3ab3f4'],
    ['Megh Red', '#E40205 · hot accent', 'background:#e40205'],
    ['Header', '--header · follows the theme', 'background:var(--header)'],
    ['Page', '--bg · per theme', 'background:var(--bg);border-bottom:1px solid var(--border)'],
    ['Surface', '--surface · per theme', 'background:var(--surface-solid);border-bottom:1px solid var(--border)'],
  ];
  protected readonly semantic = [
    ['Accent', '--accent · active, icons', 'background:var(--accent)'],
    ['Success', '--success', 'background:var(--success)'],
    ['Warning', '--warning', 'background:var(--warning)'],
    ['Danger', '--danger', 'background:var(--danger)'],
  ];
}

// ---------- 02 typography ----------

@Component({
  selector: 'sec-type',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="type">
    <h2><span class="kit-index">02</span> Typography <small>Space Grotesk + JetBrains Mono</small></h2>
    <m-card body>
      <div class="type-row"><span class="m-muted">H1 · 28 / 400</span><h1>Hello, Tareq</h1></div>
      <div class="type-row"><span class="m-muted">H2 · 22 / 700</span><h2>Sign-ups, last 14 days</h2></div>
      <div class="type-row"><span class="m-muted">H3 · 18 / 700</span><h3>Users by role</h3></div>
      <div class="type-row"><span class="m-muted">Body · 14</span><p>Megh is a batteries-included Node.js framework. <a href="#type">This is a link</a>, and it turns red on hover.</p></div>
      <div class="type-row"><span class="m-muted">Muted · 13</span><p class="m-muted">Here's what's happening with your users.</p></div>
      <div class="type-row"><span class="m-muted">Code</span><p>Run <m-code>megh new my-app</m-code> or press <kbd>Ctrl</kbd> + <kbd>K</kbd></p></div>
    </m-card>
  </section>`,
})
export class SecType {}

// ---------- 03 icons ----------

/** Other words people search for (the HTML kit's gallery list). */
const ALIAS: Record<string, string> = { trash: 'delete remove bin', x: 'close cancel times', 'x-circle': 'error fail close', 'check-circle': 'success done ok', alert: 'warning danger triangle', edit: 'pencil write rename', plus: 'add new create', minus: 'remove subtract', more: 'dots menu ellipsis options', menu: 'hamburger nav', search: 'find magnify', settings: 'gear cog preferences', sliders: 'filters adjust controls', user: 'person account profile', users: 'people team group', mail: 'email envelope', message: 'chat comment', bell: 'notification alert', 'log-out': 'sign out exit', lock: 'password secure private', key: 'password api token', shield: 'security protect', 'eye-off': 'hide password', eye: 'show view visible', clock: 'time history', calendar: 'date schedule', 'map-pin': 'location place', globe: 'world web language', zap: 'fast lightning power', server: 'database host', package: 'box npm module', terminal: 'console shell cli', code: 'source html', file: 'document page', folder: 'directory', download: 'save export', upload: 'import', refresh: 'reload retry sync', copy: 'duplicate clipboard', heart: 'like favourite love', bag: 'cart shop buy', 'credit-card': 'payment billing', help: 'question support', info: 'about information', 'chevron-down': 'arrow caret', 'chevron-left': 'arrow back previous', 'chevron-right': 'arrow next forward', 'chevrons-left': 'collapse', 'arrow-right': 'next forward go', 'panel-left': 'sidebar', layers: 'stack', activity: 'pulse chart health', inbox: 'tray queue', table: 'grid data', dashboard: 'home overview', 'sun-moon': 'theme auto', moon: 'dark theme', sun: 'light theme', kanban: 'board columns', grip: 'drag handle', flag: 'priority report', paperclip: 'attachment', image: 'photo picture', maximize: 'fullscreen expand', ticket: 'event pass', bed: 'hotel room', coffee: 'breakfast cafe', wifi: 'internet network', grid: 'icons apps', 'arrow-left': 'back previous', 'arrow-up': 'top ascending', 'arrow-down': 'bottom descending', 'arrow-up-right': 'diagonal open', 'arrow-up-down': 'sort order', 'chevron-up': 'arrow caret', 'chevrons-right': 'expand', 'external-link': 'open new tab', link: 'url chain href', home: 'house start', star: 'favourite rating', bookmark: 'save later', share: 'social send', send: 'submit message paper plane', phone: 'call contact', 'at-sign': 'email mention', save: 'floppy disk store', database: 'db sql storage', 'hard-drive': 'disk storage', cloud: 'hosting deploy weather', cpu: 'processor chip worker', 'git-branch': 'version fork', 'git-commit': 'version change', 'git-pull-request': 'pr merge review', bug: 'error debug issue', wrench: 'tool fix maintenance', plug: 'connect integration plugin', rss: 'feed subscribe broadcast', loader: 'spinner loading wait pending', power: 'on off shutdown', unlock: 'open unsecure', 'user-plus': 'invite add member register', 'log-in': 'sign in enter', play: 'start run video', pause: 'hold stop', video: 'camera movie record', mic: 'microphone audio voice record', volume: 'sound speaker audio', camera: 'photo picture snapshot', 'bar-chart': 'stats analytics graph', 'pie-chart': 'stats analytics share', 'trending-up': 'growth increase stats', 'trending-down': 'decline decrease stats', target: 'goal aim focus', compass: 'explore direction', map: 'location directions', navigation: 'location gps direction', building: 'company office organization', briefcase: 'work job business', dollar: 'money price currency', percent: 'discount rate', tag: 'label price category', cart: 'shopping basket checkout', receipt: 'invoice bill order', wallet: 'money balance payment', gift: 'present reward', truck: 'delivery shipping', award: 'badge medal achievement', book: 'docs manual read', 'file-text': 'document report log', clipboard: 'paste tasks', archive: 'box store old', printer: 'print', list: 'items bullets', 'check-square': 'checkbox done task todo', 'align-left': 'text paragraph', columns: 'split layout', hash: 'number channel tag', 'plus-circle': 'add new create', 'minus-circle': 'remove subtract', 'alert-circle': 'error warning danger', 'bell-off': 'mute notifications silent', undo: 'back revert', redo: 'forward repeat', minimize: 'exit fullscreen shrink collapse', smartphone: 'mobile phone device', monitor: 'desktop screen display', battery: 'power charge', toggle: 'switch on off', 'thumbs-up': 'like approve vote', smile: 'emoji happy feedback', lightbulb: 'idea tip hint', sparkles: 'ai magic new', bot: 'ai robot assistant agent mcp', rocket: 'launch deploy release ship' };

@Component({
  selector: 'sec-icons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="icons">
    <h2><span class="kit-index">03</span> Icons <small>one SVG sprite · 24×24 stroke · <code>currentColor</code></small></h2>
    <m-card>
      <div mToolbar>
        <div class="m-input-icon">
          <m-icon name="search" />
          <input class="m-input" type="search" placeholder="Search icons: user, delete, arrow…" aria-label="Search icons" autocomplete="off" [value]="query()" (input)="query.set($any($event.target).value)" (keydown.escape)="query.set('')" />
        </div>
        <m-segmented label="Preview size" [options]="['16', '20', '24', '32']" [(value)]="size" />
        <span mSpacer></span>
        <span class="m-text-sm m-muted" aria-live="polite">{{ count() }}</span>
        <button mButton size="sm" (click)="copySprite()"><m-icon name="copy" /> Copy sprite</button>
      </div>
      <m-card-body>
        <div class="icon-grid" [style.--icon-size]="size() + 'px'">
          @for (t of tiles(); track t.name) {
            <button type="button" class="icon-tile" [class.is-copied]="copied() === t.name" [title]="markup(t.name)" [attr.aria-label]="t.name + ': copy markup'" (click)="copyIcon(t.name)">
              <m-icon [name]="t.name" aria-hidden="true" /><span>@if (t.at >= 0) {{{ t.name.slice(0, t.at) }}<mark>{{ t.name.slice(t.at, t.at + q().length) }}</mark>{{ t.name.slice(t.at + q().length) }}} @else {{{ t.name }}}</span>
            </button>
          }
        </div>
        <div class="icon-empty" [hidden]="tiles().length > 0"><strong>No icon matches “<span>{{ query().trim() }}</span>”</strong>Add one to the sprite: a <code>&lt;symbol id="i-name" viewBox="0 0 24 24"&gt;</code> with stroke paths.</div>
      </m-card-body>
      <div mTableMore><m-icon name="info" /> Click an icon to copy its markup</div>
    </m-card>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Sizes · follow the font size</p>
        <m-card body class="m-row" style="align-items:flex-end;gap:1.4rem">
          <span class="m-text-sm"><m-icon name="bell" /> 14</span>
          <span><m-icon name="bell" /> 16</span>
          <m-icon name="bell" size="20px" />
          <m-icon name="bell" size="24px" />
          <m-icon name="bell" size="32px" />
          <svg class="m-icon" style="width:40px;height:40px;stroke-width:1.4"><use href="#i-bell"/></svg>
        </m-card>
      </div>
      <div>
        <p class="kit-label">Colour · takes the text colour</p>
        <m-card body class="m-row" style="gap:1.2rem;font-size:20px">
          <m-icon name="check-circle" />
          <m-icon name="zap" svgClass="m-text-accent" />
          <m-icon name="check-circle" svgClass="m-text-success" />
          <m-icon name="alert" svgClass="m-text-warning" />
          <m-icon name="x-circle" svgClass="m-text-danger" />
          <span class="m-muted"><m-icon name="clock" /></span>
        </m-card>
      </div>
      <div>
        <p class="kit-label">In components</p>
        <m-card body class="m-row" style="gap:.6rem;flex-wrap:wrap">
          <button mButton variant="primary"><m-icon name="plus" /> New job</button>
          <button mButton icon aria-label="Settings"><m-icon name="settings" /></button>
          <m-badge variant="success"><m-icon name="check" /> Healthy</m-badge>
          <span class="m-stat-icon"><m-icon name="server" /></span>
          <span class="m-stat-icon is-red"><m-icon name="alert" /></span>
        </m-card>
      </div>
      <div>
        <p class="kit-label">Accessible names</p>
        <m-card body class="m-stack" style="gap:.6rem">
          <span class="m-text-sm m-muted">Decorative next to text: nothing extra. Alone in a button: name the button.</span>
          <div class="m-row" style="gap:.6rem"><button mButton size="sm"><m-icon name="download" aria-hidden="true" /> Export</button><button mButton size="sm" icon aria-label="Delete user"><m-icon name="trash" aria-hidden="true" /></button></div>
        </m-card>
      </div>
    </div>
  </section>`,
})
export class SecIcons {
  private readonly toast = inject(ToastService);
  protected readonly query = signal('');
  protected readonly size = signal<string | undefined>('20');
  protected readonly copied = signal<string | null>(null);
  protected readonly q = computed(() => this.query().trim().toLowerCase());
  private readonly names = [...ICON_NAMES].sort();
  protected readonly tiles = computed(() => {
    const q = this.q();
    return this.names
      .filter((n) => !q || q.split(/\s+/).every((w) => `${n} ${ALIAS[n] ?? ''}`.toLowerCase().includes(w)))
      .map((name) => ({ name, at: q ? name.indexOf(q) : -1 }));
  });
  protected readonly count = computed(() => (this.q() ? `${this.tiles().length} of ${this.names.length} icons` : `${this.names.length} icons`));
  protected markup(n: string): string { return `<svg class="m-icon"><use href="#i-${n}"/></svg>`; }
  protected async copyIcon(n: string): Promise<void> {
    await this.copy(this.markup(n), `Copied i-${n}`);
    this.copied.set(n);
    setTimeout(() => this.copied.set(null), 900);
  }
  protected copySprite(): void {
    const sprite = document.querySelector('svg > symbol[id^="i-"]')?.parentElement;
    if (!sprite) return;
    const text = sprite.outerHTML.replace(/>\s*</g, '>\n<').replace(/\n<symbol/g, '\n  <symbol');
    void this.copy(text, `Copied the sprite: ${this.names.length} icons`);
  }
  private async copy(text: string, msg: string): Promise<void> {
    if (await copyToClipboard(text)) this.toast.show(msg, { type: 'success', timeout: 1800 });
    else this.toast.show('Copy failed: select it from the title tooltip instead', { type: 'warning' });
  }
}

// ---------- 04 layout ----------

@Component({
  selector: 'sec-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="layout">
    <h2><span class="kit-index">04</span> Layout <small>page shells · container · flex · 12-column grid · spacing</small></h2>
    <p class="m-muted" style="max-width:820px">A page is a column: header, the app row, footer. <code>&lt;body&gt;</code> already is one. When the root is something else (Inertia's <code>#app</code>, a layout component), wrap it in <code>&lt;m-shell&gt;</code>. Inside, <code>&lt;m-app&gt;</code> is the row: sidebar, page, optional panel.</p>

    <p class="kit-label">Admin shell: <code>m-shell</code> &gt; header + <code>m-app</code> (<code>mSidebar</code> + <code>mPage</code>) + <code>mAppFooter</code></p>
    <div class="kit-shell">
      <m-shell>
        <header mAppHeader><m-header-brand href="#layout" logo="megh-logo.svg" name="Admin" /><m-header-spacer /><button mHeaderBox type="button" aria-label="Notifications"><m-icon name="bell" size="18px" /></button></header>
        <m-app>
          <aside mSidebar label="Main">
            <p mSidebarLabel>Main</p>
            <a mSidebarLink href="#layout" icon="dashboard" active>Dashboard</a>
            <a mSidebarLink href="#layout" icon="users">Users</a>
            <a mSidebarLink href="#layout" icon="settings">Settings</a>
          </aside>
          <main mPage>
            <m-page-header title="Dashboard" subtitle="Header, sidebar, page and footer" />
            <div class="m-grid m-grid-3"><div class="kit-cell">m-card</div><div class="kit-cell">m-card</div><div class="kit-cell">m-card</div></div>
          </main>
        </m-app>
        <footer mAppFooter><span>© Megh</span><span mSpacer></span><a href="#layout">Status</a></footer>
      </m-shell>
    </div>

    <p class="kit-label">Top nav: header with <code>mHeaderNav</code> + <code>mPage contained</code> (max 1200px, centered)</p>
    <div class="kit-shell">
      <m-shell>
        <header mAppHeader>
          <m-header-brand href="#layout" logo="megh-logo.svg" name="Shop" />
          <nav mHeaderNav aria-label="Main"><a href="#layout" class="is-active">Home</a><a href="#layout">Orders</a><a href="#layout">Catalog</a></nav>
          <m-header-spacer />
        </header>
        <main mPage contained>
          <h1 class="m-page-title">Orders</h1>
          <p class="m-page-subtitle">No sidebar: the page is centered and capped by <code>--container</code></p>
          <m-grid cols="12">
            <m-col class="kit-cell" [span]="12" [md]="8">m-col md=8</m-col>
            <m-col class="kit-cell" [span]="12" [md]="4">m-col md=4</m-col>
          </m-grid>
        </main>
      </m-shell>
    </div>

    <p class="kit-label">Fixed viewport with a panel: <code>m-shell fixed</code>, <code>mAppAside</code> on the right</p>
    <div class="kit-shell is-fixed">
      <m-shell fixed>
        <header mAppHeader>
          <m-header-brand href="#layout" logo="megh-logo.svg" name="Ops" />
          <m-header-spacer />
          <button mHeaderBox class="m-hide-desktop" type="button" [attr.aria-expanded]="aside()" aria-label="Details" (click)="aside.set(!aside())"><m-icon name="info" size="18px" /></button>
        </header>
        <m-app>
          <aside mSidebar label="Main">
            <a mSidebarLink href="#layout" icon="activity" active>Live</a>
            <a mSidebarLink href="#layout" icon="clock">History</a>
          </aside>
          <main mPage>
            <h1 class="m-page-title">Live jobs</h1>
            <p class="m-page-subtitle">Header stays put; sidebar, page and panel each scroll</p>
            <div class="m-stack">@for (r of rows; track $index) {<div class="kit-cell">row</div>}</div>
          </main>
          <aside mAppAside title="Details" aria-label="Details" [(open)]="aside">
            <m-kv [items]="[['Queue', 'email'], ['Workers', 4], ['Failed', 0]]" />
          </aside>
        </m-app>
      </m-shell>
    </div>

    <p class="kit-label">Master-detail: <code>m-split</code> &gt; <code>mSplitList</code> + <code>mSplitDetail</code> (on phones one pane at a time)</p>
    <div class="kit-shell is-fixed">
      <m-shell fixed>
        <header mAppHeader><m-header-brand href="#layout" logo="megh-logo.svg" name="Inbox" /><m-header-spacer /></header>
        <m-app>
          <m-split [(detail)]="detail">
            <nav mSplitList aria-label="Messages">
              <div mSplitHead><strong>Inbox</strong><span mSpacer></span><m-badge variant="accent" count>3</m-badge></div>
              @for (m of messages; track m[0]; let i = $index) {
                <button mSplitItem [active]="i === picked()" (click)="picked.set(i)"><strong>{{ m[0] }}</strong><br><span class="m-text-sm m-muted">{{ m[1] }}</span></button>
              }
            </nav>
            <article mSplitDetail>
              <button mSplitBack>Back</button>
              <h2>{{ messages[picked()][0] }}</h2>
              <p class="m-muted">The list keeps its own scroll; the detail pane fills the rest.</p>
            </article>
          </m-split>
        </m-app>
      </m-shell>
    </div>

    <p class="kit-label">Sign-in with a brand panel: <code>mAuth split</code> &gt; <code>mAuthPanel</code> + the form</p>
    <div class="kit-shell">
      <m-shell>
        <main mAuth split>
          <div mAuthPanel style="display:contents">
            <img src="megh-logo.svg" alt="" style="height:36px;width:auto;align-self:flex-start;filter:brightness(0) invert(1)">
            <h2>Ship faster with Megh</h2>
            <p>One framework for the API, the views and the workers.</p>
          </div>
          <form class="m-card m-card-body m-stack" (submit)="$event.preventDefault()">
            <h3>Sign in</h3>
            <m-field label="Email" for="kit-auth-email"><input mInput id="kit-auth-email" type="email" placeholder="you@example.com" /></m-field>
            <button mButton variant="primary" block type="submit">Continue</button>
          </form>
        </main>
      </m-shell>
    </div>

    <p class="kit-label">12-column grid: <code>m-grid cols="12"</code> &gt; <code>m-col span sm md lg xl</code> from that width up</p>
    <m-grid cols="12">
      <m-col class="kit-cell" [span]="12">span 12</m-col>
      @for (i of [1, 2, 3, 4]; track i) {<m-col class="kit-cell" [span]="12" [md]="6" [lg]="3">12 · md-6 · lg-3</m-col>}
      <m-col class="kit-cell" [span]="8">span 8</m-col>
      <m-col class="kit-cell" [span]="4">span 4</m-col>
      <m-col class="kit-cell" span="full">span full</m-col>
    </m-grid>

    <p class="kit-label">Auto grid: <code>m-grid cols="auto" min="160px"</code> fills columns of at least <code>--grid-min</code></p>
    <div class="m-grid m-grid-auto m-grid-auto-sm">@for (i of [1, 2, 3, 4, 5, 6]; track i) {<div class="kit-cell">{{ i }}</div>}</div>

    <p class="kit-label">Flex &amp; alignment: <code>.m-flex</code>, <code>.m-flex-col</code>, <code>.m-items-*</code>, <code>.m-justify-*</code>, <code>.m-flex-1</code>, <code>.m-gap-0…6</code></p>
    <m-stack>
      <div class="m-flex m-items-center m-justify-between m-gap-3 kit-track"><div class="kit-cell">start</div><div class="kit-cell">.m-justify-between</div><div class="kit-cell">end</div></div>
      <div class="m-flex m-gap-3 kit-track"><div class="kit-cell m-flex-1">.m-flex-1</div><div class="kit-cell m-shrink-0">.m-shrink-0</div></div>
      <div class="m-flex m-flex-col m-flex-md-row m-gap-3 kit-track"><div class="kit-cell m-flex-1">column on phones</div><div class="kit-cell m-flex-1">.m-flex-md-row from 768px</div></div>
      <div class="m-place-center kit-track" style="height:96px"><div class="kit-cell">.m-place-center</div></div>
    </m-stack>

    <p class="kit-label">Container: <code>m-container size="sm|md|lg|xl|fluid"</code>, or set <code>--container</code></p>
    <div class="kit-track"><m-container size="sm"><div class="kit-cell">m-container size="sm"</div></m-container></div>

    <p class="kit-label">Responsive columns: <code>.m-grid-{{ bp }}-1…6 | 12</code> — resize the window: 1 → 2 (sm) → 3 (md) → 6 (lg)</p>
    <div class="m-grid m-grid-1 m-grid-sm-2 m-grid-md-3 m-grid-lg-6">
      @for (n of rows; track n) { <div class="kit-cell">{{ n }}</div> }
    </div>

    <p class="kit-label">Show &amp; hide: <code>.m-hide-below-{{ bp }}</code>, <code>.m-hide-{{ bp }}-up</code>, <code>.m-show-mobile</code> / <code>.m-hide-mobile</code></p>
    <div class="m-flex m-flex-wrap m-gap-3 kit-track">
      <div class="kit-cell m-hide-md-up">.m-hide-md-up — phones only</div>
      <div class="kit-cell m-hide-below-md">.m-hide-below-md — 768px and wider</div>
      <div class="kit-cell m-hide-below-lg">.m-hide-below-lg — 1024px and wider</div>
      <div class="kit-cell m-show-mobile">.m-show-mobile</div>
      <div class="kit-cell m-hide-mobile">.m-hide-mobile</div>
    </div>

    <p class="kit-label">Responsive flex, order, gap, text: <code>.m-flex-{{ bp }}-row|col</code>, <code>.m-items-{{ bp }}-*</code>, <code>.m-justify-{{ bp }}-*</code>, <code>.m-order-{{ bp }}-first</code>, <code>.m-gap-{{ bp }}-0…6</code>, <code>.m-text-{{ bp }}-left|center|right</code></p>
    <div class="m-flex m-flex-col m-flex-md-row m-items-md-center m-justify-md-between m-gap-2 m-gap-md-5 kit-track">
      <div class="kit-cell m-text-center m-text-md-left">centred on phones, left from md</div>
      <div class="kit-cell m-order-md-first">.m-order-md-first</div>
      <div class="kit-cell m-text-center m-text-md-right">right from md</div>
    </div>

    <p class="kit-label">Phone helpers (768px and under): <code>.m-stack-mobile</code>, <code>.m-btn-block-mobile</code>, <code>.m-scroll-x-mobile</code>, <code>.m-full-mobile</code>, <code>.m-text-center-mobile</code>, <code>.m-p-0-mobile</code></p>
    <m-stack>
      <div class="m-row m-btn-block-mobile"><button mButton variant="primary">Save</button><button mButton>Cancel</button></div>
      <div class="m-row m-stack-mobile kit-track"><div class="kit-cell">stacks</div><div class="kit-cell">on</div><div class="kit-cell">phones</div></div>
      <div class="m-flex m-gap-2 m-flex-wrap m-scroll-x-mobile kit-track">
        @for (c of chips; track c) { <span class="m-chip">{{ c }}</span> }
      </div>
    </m-stack>

    <p class="kit-label">Responsive class reference — mobile first: a <code>-sm / -md / -lg / -xl</code> class applies from 640 / 768 / 1024 / 1280px up</p>
    <div class="m-card">
      <div class="m-table-wrap">
        <table class="m-table">
          <thead><tr><th>Class</th><th>Does</th></tr></thead>
          <tbody>
            @for (r of responsiveRef; track r[0]) { <tr><td class="m-mono">{{ r[0] }}</td><td>{{ r[1] }}</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  </section>`,
})
export class SecLayout {
  protected readonly bp = '{bp}';
  protected readonly chips = ['Scrolls','sideways','on','phones','instead','of','wrapping'];
  protected readonly responsiveRef = [
    ['.m-hidden','Hides at every width'],
    ['.m-hide-{bp}-up · .m-hide-below-{bp}','Hides from that width up · below it'],
    ['.m-block-{bp} · .m-flex-{bp} · .m-inline-flex-{bp} · .m-inline-block-{bp} · .m-grid-on-{bp}','Sets display from that width up'],
    ['.m-grid-{bp}-1…6 · -12','Grid columns from that width up'],
    ['.m-span-{bp}-1…12 · .m-span-{bp}-full','Column span in .m-grid-12 from that width up'],
    ['.m-flex-{bp}-row · -col · -wrap · -nowrap','Flex direction and wrapping'],
    ['.m-items-{bp}-start|center|end|stretch|baseline','align-items'],
    ['.m-justify-{bp}-start|center|end|between|around|evenly','justify-content'],
    ['.m-order-{bp}-first · -last · -none','Reorders an item'],
    ['.m-gap-{bp}-0…6 · .m-p-{bp}-0…4','Gap and padding (same steps as .m-gap-*, .m-p-*)'],
    ['.m-text-left|center|right · .m-text-{bp}-*','Text alignment'],
    ['.m-w-full · .m-w-{bp}-auto|full','Width'],
    ['.m-scroll-x','One row that scrolls sideways at every width'],
    ['.m-show-mobile · .m-hide-mobile','Only on phones · hidden on phones (768px and under)'],
    ['.m-stack-mobile','Children stack full width on phones'],
    ['.m-btn-block-mobile','A button, or a row of them, goes full width on phones'],
    ['.m-scroll-x-mobile','A row scrolls sideways on phones instead of wrapping'],
    ['.m-full-mobile · .m-text-center-mobile · .m-p-0-mobile','Full width · centred text · no padding on phones'],
  ];
  protected readonly aside = signal(false);
  protected readonly detail = signal(false);
  protected readonly picked = signal(0);
  protected readonly rows = [1, 2, 3, 4, 5, 6];
  protected readonly messages = [['Order #1042 shipped', 'Your parcel is on the way'], ['Weekly report', 'Revenue up 12%'], ['New sign-in', 'Chrome on Windows']];
}
