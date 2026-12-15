import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { M_UI, MCodeBlock } from '@meghjs/meghui-angular';

// ---------- 16 nav ----------

@Component({
  selector: 'sec-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="nav">
    <h2><span class="kit-index">16</span> Navigation</h2>
    <m-card body>
      <p class="kit-label">Breadcrumb</p>
      <m-breadcrumb [items]="[{ label: 'Dashboard', href: '#nav' }, { label: 'Users', href: '#nav' }, { label: 'Humasha Iqra' }]" />
      <p class="kit-label">Tabs</p>
      <m-tabs label="Account" [items]="accountTabs" [(value)]="account" />
      <p class="kit-label">Segmented control</p>
      <m-segmented label="Range" [options]="['24h', '7d', '30d', '90d']" [(value)]="range" />
      <p class="kit-label">Tabs with panels · <code>m-tabs</code> + <code>m-tab-panel</code></p>
      <m-tabs [items]="panelTabs">
        <m-tab-panel value="overview">4 web replicas and 1 worker are running.</m-tab-panel>
        <m-tab-panel value="logs"><span class="m-mono m-text-sm">[12:04:11] worker started · queues: email, reports</span></m-tab-panel>
        <m-tab-panel value="env"><span class="m-mono m-text-sm">NODE_ENV=production · MEGH_MESSAGING_TRANSPORT=redis</span></m-tab-panel>
      </m-tabs>
      <p class="kit-label">Steps</p>
      <m-steps [steps]="['Account', 'Database', 'Messaging', 'Deploy']" [current]="2" />
      <p class="kit-label">Avatars</p>
      <div class="m-row">
        <m-avatar size="sm" initials="HI" /><m-avatar initials="TH" /><m-avatar size="lg" initials="MJ" />
        <m-avatar tone="red" initials="MK" /><m-avatar tone="dark" initials="JS" />
        <span mAvatarStack><m-avatar initials="HI" /><m-avatar tone="dark" initials="JS" /><m-avatar tone="red" initials="MK" /><m-avatar tone="muted" initials="+5" /></span>
        <m-avatar initials="ON" status="online" />
        <m-avatar tone="dark" initials="AW" status="away" />
        <m-avatar tone="red" initials="BU" status="busy" />
      </div>
    </m-card>
  </section>`,
})
export class SecNav {
  protected readonly accountTabs = [{ value: 'profile', label: 'Profile', href: '#nav' }, { value: 'security', label: 'Security', href: '#nav' }, { value: 'sessions', label: 'Sessions', href: '#nav' }, { value: 'tokens', label: 'API tokens', href: '#nav' }];
  protected readonly panelTabs = [{ value: 'overview', label: 'Overview' }, { value: 'logs', label: 'Logs' }, { value: 'env', label: 'Environment' }];
  protected readonly account = signal<string | undefined>('profile');
  protected readonly range = signal<string | undefined>('24h');
}

// ---------- 17 navbar ----------

@Component({
  selector: 'sec-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="navbar">
    <h2><span class="kit-index">17</span> Navbar <small>follows the theme · pin it dark or light</small></h2>
    <m-card body class="kit-navbar m-stack">
      @for (v of variants; track v.label) {
        <p class="kit-label">{{ v.label }} <code>{{ v.code }}</code>{{ v.note }}</p>
        <header mAppHeader [tone]="v.tone">
          <m-header-brand href="#navbar" logo="megh-logo.svg" name="Shop" />
          <nav mHeaderNav aria-label="Main"><a href="#navbar" class="is-active">Dashboard</a><a href="#navbar">Orders</a><a href="#navbar">Catalog</a><a href="#navbar">Reports</a></nav>
          <m-header-spacer />
          <form mHeaderSearch class="m-hide-mobile" (submit)="$event.preventDefault()" style="flex-basis:260px"><input type="search" placeholder="Search orders" aria-label="Search orders"><button type="submit" aria-label="Search"><m-icon name="search" /></button></form>
          <button mHeaderBox type="button" aria-label="Notifications"><m-icon name="bell" style="font-size:18px" /><m-badge count variant="accent">3</m-badge></button>
          <a mHeaderBox href="#navbar"><m-avatar initials="HI" status="online" /><span class="m-hide-mobile"><span class="m-line-1">Signed in</span><span class="m-line-2">Humasha <m-icon name="chevron-down" /></span></span></a>
        </header>
      }
      <p class="m-muted m-text-sm m-m-0">Custom colours: override the <code>--header-*</code> tokens (<code>--header</code>, <code>--header-text</code>, <code>--header-muted</code>, <code>--header-brand</code>, <code>--header-input-bg</code>, …) on <code>.m-app-header</code> or a modifier of your own.</p>
    </m-card>
  </section>`,
})
export class SecNavbar {
  protected readonly variants: Array<{ label: string; code: string; note: string; tone?: 'dark' | 'light' }> = [
    { label: 'Default', code: 'mAppHeader', note: ': light in light mode, dark in dark mode' },
    { label: 'Always dark', code: 'tone="dark"', note: ' (the v0.1 look)', tone: 'dark' },
    { label: 'Always light', code: 'tone="light"', note: '', tone: 'light' },
  ];
}

// ---------- 18 sidebar ----------

const SIDEBAR_CODE = `<aside mSidebar offcanvas remember #nav="mSidebar" label="Main">
  <div mSidebarHeader>…workspace switcher…</div>
  <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
  <m-sidebar-group label="Catalog" icon="package">
    <a href="/products">Products</a>
  </m-sidebar-group>
  <div mSidebarFooter>
    <button mSidebarCollapse></button>
  </div>
</aside>

<!-- in the header, shown below 768px -->
<button [mSidebarToggle]="nav"></button>`;

@Component({
  selector: 'sec-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI, MCodeBlock],
  template: `<section class="kit-section" id="sidebar">
    <h2><span class="kit-index">18</span> Sidebar <small>header · search · groups · footer · rail · off-canvas</small></h2>

    <div class="m-card m-kit-frame">
      <aside mSidebar label="Demo navigation">
        <div mSidebarHeader>
          <m-dropdown block menuStyle="width:100%">
            <button mSidebarAccount mDropdownTrigger title="Shop Events" subtitle="Production"><span mSidebarLogo>SH</span></button>
            <p mDropdownLabel>Workspaces</p>
            <a mDropdownItem href="#sidebar"><m-avatar size="sm" initials="SH" /> Shop Events <m-icon name="check" svgClass="m-ml-auto m-text-accent" /></a>
            <a mDropdownItem href="#sidebar"><m-avatar size="sm" tone="dark" initials="BL" /> Blog</a>
            <m-dropdown-divider />
            <a mDropdownItem href="#sidebar" icon="plus">New workspace</a>
          </m-dropdown>
        </div>
        <m-sidebar-search ariaLabel="Search the app" kbd="/" />
        <a mSidebarLink href="#sidebar" icon="dashboard" active>Dashboard</a>
        <a mSidebarLink href="#sidebar" icon="inbox">Orders <m-badge count variant="accent">12</m-badge></a>
        <m-sidebar-group label="Catalog" icon="package" open>
          <a href="#sidebar">Products</a>
          <a href="#sidebar" class="is-active">Categories</a>
          <a href="#sidebar">Stock <m-badge variant="warning">Low</m-badge></a>
        </m-sidebar-group>
        <m-sidebar-group label="Customers" icon="users"><m-badge>1.2K</m-badge>
          <a href="#sidebar">All customers</a>
          <a href="#sidebar">Segments</a>
        </m-sidebar-group>
        <p mSidebarLabel>Behind the scenes</p>
        <a mSidebarLink href="#sidebar" icon="zap">Events</a>
        <m-sidebar-group label="Queues" icon="layers"><m-badge variant="danger">3</m-badge>
          <a href="#sidebar">email</a>
          <a href="#sidebar">reports</a>
          <a href="#sidebar">Failed jobs <m-badge variant="danger">3</m-badge></a>
        </m-sidebar-group>
        <a mSidebarLink href="#sidebar" icon="server">Processes</a>
        <a mSidebarLink href="#sidebar" icon="settings">Settings</a>
        <div mSidebarFooter>
          <a mSidebarLink href="#sidebar" icon="help" style="margin:0">Help &amp; docs</a>
          <button mSidebarCollapse></button>
          <hr style="margin:.25rem 0">
          <m-dropdown block menuStyle="top:auto;bottom:calc(100% + 6px);width:100%">
            <button mSidebarAccount mDropdownTrigger title="Humasha Iqra" subtitle="humasha@example.com" icon="more"><m-avatar size="sm" initials="HI" status="online" /></button>
            <a mDropdownItem href="#sidebar" icon="user">Profile</a>
            <a mDropdownItem href="#sidebar" icon="credit-card">Billing</a>
            <m-dropdown-divider />
            <a mDropdownItem href="#sidebar" icon="log-out" danger>Sign out</a>
          </m-dropdown>
        </div>
      </aside>
      <main mPage>
        <m-breadcrumb class="m-mb-1" [items]="[{ label: 'Catalog', href: '#sidebar' }, { label: 'Categories' }]" />
        <h2 class="m-page-title">Categories</h2>
        <p class="m-page-subtitle">Click <strong>Collapse</strong> for the icon rail: hover an icon for its name, click a group to expand it again. The page's own sidebar does the same and remembers your choice.</p>
        <div class="m-grid m-grid-2">
          <m-card body><div class="m-stat-label" style="margin:0">Categories</div><div class="m-stat-value m-mt-1">24</div></m-card>
          <m-card body><div class="m-stat-label" style="margin:0">Products</div><div class="m-stat-value m-mt-1">1,284</div></m-card>
        </div>
        <m-alert variant="info" title="On phones" class="m-mt-2">Give the sidebar <code>offcanvas</code> and it slides in from the left with a backdrop, opened by a <code>[mSidebarToggle]</code> button in the header. Narrow this window below 768px and press the menu button to try it on this page.</m-alert>
      </main>
    </div>

    <div class="m-grid m-grid-2 m-mt-2">
      <m-card>
        <m-card-header title="Markup" />
        <m-card-body><m-code-block lang="html" [code]="code" /></m-card-body>
      </m-card>
      <m-card>
        <m-card-header title="Parts" />
        <m-table compact [header]="false" [columns]="[{ key: 'k', label: 'Part', mono: true }, { key: 'v', label: 'What it does' }]" [rows]="parts" />
      </m-card>
    </div>
  </section>`,
})
export class SecSidebar {
  protected readonly code = SIDEBAR_CODE;
  protected readonly parts = [
    ['[mSidebarHeader] / nav / [mSidebarFooter]', 'Pinned header and footer, the nav scrolls'],
    ['a[mSidebarLink]', 'Link text sits in .m-sidebar-text so the rail can hide it (it stays readable to screen readers)'],
    ['m-sidebar-group', '<details> with a link summary and a sub list'],
    ['[mSidebarLabel]', 'Section heading; a thin rule in the rail'],
    ['m-sidebar-search', 'Filter box with a key hint'],
    ['button[mSidebarAccount]', 'Workspace switcher or signed-in user; pair with m-dropdown + mDropdownTrigger'],
    ['button[mSidebarCollapse]', 'Collapse to the rail; remember on the sidebar saves it'],
    ['[(collapsed)]', 'Icon rail, desktop only; badges turn into dots'],
    ['offcanvas · [(open)]', 'Slides in on phones; [mSidebarToggle]="ref" opens it'],
  ].map(([k, v], i) => ({ id: i, k, v }));
}

// ---------- 19 scroll ----------

@Component({
  selector: 'sec-scroll',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="scroll">
    <h2><span class="kit-index">19</span> Scroll areas <small>Megh scrollbars · fading edges · smooth · snap</small></h2>
    <div class="m-grid m-grid-2">
      <m-card>
        <m-card-header title="Event log"><m-badge class="m-ml-auto m-mono">mScrollArea fade</m-badge></m-card-header>
        <div mScrollArea fade label="Event log" style="max-height:260px">
          <ul mList>
            @for (e of log; track $index) {
              <li><span class="m-mono m-text-xs m-muted" style="width:62px">{{ e[0] }}</span><m-badge [variant]="tone[e[1]]">{{ e[1] }}</m-badge><span class="m-truncate">{{ e[2] }}</span></li>
            }
          </ul>
        </div>
      </m-card>
      <m-card>
        <m-card-header title="Auto-hide, thin"><m-badge class="m-ml-auto m-mono">mScrollArea auto thin</m-badge></m-card-header>
        <div mScrollArea auto thin label="Release notes" style="max-height:260px">
          <m-card-body>
            <p class="m-muted m-text-sm">The thumb appears when you hover or focus the area, for dense panels where a permanent bar is noise.</p>
            @for (v of versions; track v) {
              <h4 class="m-mt-2">{{ v }}</h4><p class="m-muted m-m-0">Broadcast listeners, worker:run, list commands for events, listeners, queues, workers, tasks, features and agents.</p>
            }
          </m-card-body>
        </div>
      </m-card>
    </div>
    <p class="kit-label" style="margin-top:1.2rem">Horizontal, snapping · <code>mScrollArea x snap fade</code></p>
    <div mScrollArea x snap fade label="Guides" style="padding:.25rem 1.75rem .75rem">
      @for (g of guides; track g[1]) {
        <a mCard href="#scroll" class="m-card-body" style="width:220px"><m-badge [variant]="g[3]">{{ g[0] }}</m-badge><h3 class="m-mt-1" style="margin-bottom:.25rem">{{ g[1] }}</h3><p class="m-muted m-text-sm m-m-0">{{ g[2] }}</p></a>
      }
    </div>
  </section>`,
})
export class SecScroll {
  protected readonly tone: Record<string, 'brand' | 'success' | 'warning' | 'danger'> = { info: 'brand', done: 'success', retry: 'warning', fail: 'danger' };
  protected readonly log = [
    ['12:04:00', 'info', 'web-1 handled OrderPlaced #1042'], ['12:04:07', 'done', 'SendReceipt#8812 finished in 212 ms'], ['12:04:14', 'info', 'ReserveStock ran on web-2'],
    ['12:04:21', 'info', 'ClearCatalogCache on web-1'], ['12:04:28', 'info', 'ClearCatalogCache on web-2'], ['12:04:35', 'retry', 'SendReceipt#8813 attempt 2'],
    ['12:05:42', 'done', 'StockSnapshot tick, lock held by web-1'], ['12:05:49', 'fail', 'SyncStock#90 used its last attempt'], ['12:05:56', 'info', 'worker-1 picked BuildReport#311'],
    ['12:05:03', 'done', 'BuildReport#311 finished in 1.4 s'], ['12:05:10', 'info', 'web-2 handled OrderPlaced #1043'], ['12:05:17', 'info', 'ReserveStock ran on web-1'],
    ['12:06:24', 'done', 'SendReceipt#8814 finished in 190 ms'], ['12:06:31', 'info', 'web-1 handled OrderPlaced #1044'], ['12:06:38', 'retry', 'SendReceipt#8815 attempt 2'],
    ['12:06:45', 'done', 'SendReceipt#8815 finished in 240 ms'],
  ];
  protected readonly versions = ['0.9.0', '0.8.0', '0.7.0', '0.6.0', '0.5.0', '0.4.0'];
  protected readonly guides: Array<[string, string, string, 'brand' | 'success' | 'warning' | undefined]> = [
    ['Guide', 'Queues', 'Jobs, retries and workers', 'brand'], ['New', 'Broadcast listeners', 'Every replica handles it', 'success'], ['Guide', 'Messaging', 'Redis, RabbitMQ, memory', 'brand'],
    ['Beta', 'Inertia', 'Vue, React, Svelte', 'warning'], ['Guide', 'Views', 'Layouts, partials, @json', 'brand'], ['Guide', 'MCP', 'Agents see your app', 'brand'], ['Ref', 'CLI', 'Every megh command', undefined],
  ];
}
