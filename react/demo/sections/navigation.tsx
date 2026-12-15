import { useState, type ReactNode } from 'react';
import {
  MAlert, MAppHeader, MAvatar, MAvatarStack, MBadge, MBreadcrumb, MButton, MCard, MCardBody, MCardHeader, MCheckbox,
  MDrawer, MDropdown, MDropdownDivider, MDropdownItem, MDropdownLabel, MField, MGrid, MHeaderBox, MHeaderBrand,
  MHeaderNav, MHeaderSearch, MHeaderSpacer, MIcon, MInput, MInputGroup, MList, MListItem, MLoadingOverlay, MModal,
  MModalPanel, MPopover, MProgress, MRing, MRow, MScrollArea, MSegmented, MSelect, MSidebar, MSidebarAccount,
  MSidebarGroup, MSidebarLabel, MSidebarLink, MSidebarLogo, MSidebarSearch, MSkeleton, MSpinner, MStack, MSteps,
  MTabPanel, MTabs, MToast, MTooltip, MCode, MCopyButton, useToast, type SpinnerVariant, type ToastPosition,
} from '@meghjs/meghui-react';
import { Label, Section } from '../kit';

// ---------- 16 Navigation ----------
export function NavSection() {
  return (
    <Section id="nav" index={16} title="Navigation">
      <MCard body>
        <Label>Breadcrumb</Label>
        <MBreadcrumb items={[{ label: 'Dashboard', href: '#' }, { label: 'Users', href: '#' }, { label: 'Humasha Iqra' }]} />
        <Label>Tabs</Label>
        <MTabs items={[{ value: 'profile', label: 'Profile' }, { value: 'security', label: 'Security' }, { value: 'sessions', label: 'Sessions' }, { value: 'tokens', label: 'API tokens' }]} />
        <Label>Segmented control</Label>
        <MSegmented options={['24h', '7d', '30d', '90d']} />
        <Label>Tabs with panels · <code>data-tabs</code></Label>
        <MTabs items={[{ value: 'overview', label: 'Overview' }, { value: 'logs', label: 'Logs' }, { value: 'env', label: 'Environment' }]}>
          <MTabPanel value="overview">4 web replicas and 1 worker are running.</MTabPanel>
          <MTabPanel value="logs"><span className="m-mono m-text-sm">[12:04:11] worker started · queues: email, reports</span></MTabPanel>
          <MTabPanel value="env"><span className="m-mono m-text-sm">NODE_ENV=production · MEGH_MESSAGING_TRANSPORT=redis</span></MTabPanel>
        </MTabs>
        <Label>Steps</Label>
        <MSteps steps={['Account', 'Database', 'Messaging', 'Deploy']} current={2} />
        <Label>Avatars</Label>
        <MRow>
          <MAvatar size="sm" initials="HI" /><MAvatar initials="TH" /><MAvatar size="lg" initials="MJ" />
          <MAvatar tone="red" initials="MK" /><MAvatar tone="dark" initials="JS" />
          <MAvatarStack><MAvatar initials="HI" /><MAvatar tone="dark" initials="JS" /><MAvatar tone="red" initials="MK" /><MAvatar tone="muted" initials="+5" /></MAvatarStack>
          <MAvatar initials="ON" status="online" />
          <MAvatar tone="dark" initials="AW" status="away" />
          <MAvatar tone="red" initials="BU" status="busy" />
        </MRow>
      </MCard>
    </Section>
  );
}

// ---------- 17 Navbar ----------
function DemoHeader({ tone }: { tone?: 'dark' | 'light' }) {
  const [active, setActive] = useState('Dashboard');
  return (
    <MAppHeader tone={tone}>
      <MHeaderBrand href="#" logo="./megh-logo.svg" name="Shop" />
      <MHeaderNav aria-label="Main">
        {['Dashboard', 'Orders', 'Catalog', 'Reports'].map((n) => (
          <a key={n} href="#" className={n === active ? 'is-active' : undefined} onClick={(e) => { e.preventDefault(); setActive(n); }}>{n}</a>
        ))}
      </MHeaderNav>
      <MHeaderSpacer />
      <MHeaderSearch className="m-hide-mobile" style={{ flexBasis: 260 }} placeholder="Search orders" />
      <MHeaderBox aria-label="Notifications"><MIcon name="bell" style={{ fontSize: 18 }} /><MBadge count variant="accent">3</MBadge></MHeaderBox>
      <MHeaderBox href="#">
        <MAvatar initials="HI" status="online" />
        <span className="m-hide-mobile"><span className="m-line-1">Signed in</span><span className="m-line-2">Humasha <MIcon name="chevron-down" /></span></span>
      </MHeaderBox>
    </MAppHeader>
  );
}
/** A two-column reference table without a head (the HTML kit's markup tables). */
function RefTable({ rows, className }: { rows: Array<[string, ReactNode]>; className?: string }) {
  return (
    <div className={['m-table-wrap', className].filter(Boolean).join(' ')}>
      <table className="m-table m-table-compact">
        <tbody>{rows.map(([k, v]) => <tr key={k}><td className="m-mono">{k}</td><td>{v}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function NavbarSection() {
  return (
    <Section id="navbar" index={17} title="Navbar" small="follows the theme · pin it dark or light">
      <MCard body className="kit-navbar m-stack">
        <Label>Default <code>.m-app-header</code>: light in light mode, dark in dark mode</Label>
        <DemoHeader />
        <Label>Always dark <code>.m-app-header-dark</code> (the v0.1 look)</Label>
        <DemoHeader tone="dark" />
        <Label>Always light <code>.m-app-header-light</code></Label>
        <DemoHeader tone="light" />
        <RefTable className="m-mt-1" rows={[
          ['.m-app-header', 'Sticky glass bar with the light-beam edge; follows the theme'],
          ['.m-app-header-dark / -light', 'Pin it in both themes, e.g. a dark bar over a light app'],
          ['.m-header-box', <>Clickable item: brand, account, icon button; <code>.m-line-1</code> / <code>.m-line-2</code> stack two lines</>],
          ['.m-brand / .m-brand-name / .m-brand-divider', 'Logo, product name, the thin rule between'],
          ['.m-header-nav', <>Top-level links; <code>.is-active</code> marks the current one</>],
          ['.m-header-search', 'Search field with its button'],
          ['.m-header-spacer', 'Pushes what follows to the right'],
          ['.m-menu-toggle', <>Menu button shown below 768px; pair with <code>data-sidebar-toggle</code></>],
        ]} />
        <p className="m-muted m-text-sm m-m-0">Custom colours: override the <code>--header-*</code> tokens (<code>--header</code>, <code>--header-text</code>, <code>--header-muted</code>, <code>--header-brand</code>, <code>--header-input-bg</code>, …) on <code>.m-app-header</code> or a modifier of your own.</p>
      </MCard>
    </Section>
  );
}

// ---------- 18 Sidebar ----------
const SIDEBAR_CODE = `<aside class="m-sidebar m-sidebar-offcanvas" id="nav" data-remember>
  <div class="m-sidebar-header">…workspace switcher…</div>
  <nav class="m-sidebar-nav">
    <a class="m-sidebar-link is-active" href="/">
      <svg class="m-icon"><use href="#i-dashboard"/></svg>
      <span class="m-sidebar-text">Dashboard</span>
    </a>
    <details class="m-sidebar-group">
      <summary class="m-sidebar-link">…</summary>
      <div class="m-sidebar-sub"><a href="/products">Products</a></div>
    </details>
  </nav>
  <div class="m-sidebar-footer">
    <button class="m-sidebar-collapse" data-sidebar-collapse="nav">…</button>
  </div>
</aside>

<!-- in the header, shown below 768px -->
<button class="m-header-box m-menu-toggle" data-sidebar-toggle="nav">…</button>`;

export function SidebarSection() {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState('Categories');
  const link = (name: string) => ({ href: '#', active: active === name, onClick: (e: React.MouseEvent) => { e.preventDefault(); setActive(name); } });
  const sub = (name: string, extra?: ReactNode) => (
    <a href="#" className={active === name ? 'is-active' : undefined} onClick={(e) => { e.preventDefault(); setActive(name); }}>{name}{extra}</a>
  );
  return (
    <Section id="sidebar" index={18} title="Sidebar" small="header · search · groups · footer · rail · off-canvas">
      <MCard className="m-kit-frame">
        <MSidebar
          id="demo-sidebar"
          aria-label="Demo navigation"
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          header={
            <MDropdown style={{ display: 'block' }} menuStyle={{ width: '100%' }} trigger={<MSidebarAccount aria-haspopup="menu" avatar={<MSidebarLogo>SH</MSidebarLogo>} name="Shop Events" meta="Production" />}>
              <MDropdownLabel>Workspaces</MDropdownLabel>
              <MDropdownItem href="#"><MAvatar size="sm" initials="SH" /> Shop Events <MIcon name="check" className="m-ml-auto m-text-accent" /></MDropdownItem>
              <MDropdownItem href="#"><MAvatar size="sm" tone="dark" initials="BL" /> Blog</MDropdownItem>
              <MDropdownDivider />
              <MDropdownItem href="#" icon="plus">New workspace</MDropdownItem>
            </MDropdown>
          }
          footer={<MSidebarLink href="#" icon="help" style={{ margin: 0 }}>Help &amp; docs</MSidebarLink>}
          footerEnd={
            <>
              <hr style={{ margin: '.25rem 0' }} />
              <MDropdown style={{ display: 'block' }} menuStyle={{ top: 'auto', bottom: 'calc(100% + 6px)', width: '100%' }} trigger={<MSidebarAccount aria-haspopup="menu" avatar={<MAvatar size="sm" initials="HI" status="online" />} name="Humasha Iqra" meta="humasha@example.com" icon="more" />}>
                <MDropdownItem href="#" icon="user">Profile</MDropdownItem>
                <MDropdownItem href="#" icon="credit-card">Billing</MDropdownItem>
                <MDropdownDivider />
                <MDropdownItem href="#" icon="log-out" danger>Sign out</MDropdownItem>
              </MDropdown>
            </>
          }
        >
          <MSidebarSearch aria-label="Search the app" kbd="/" />
          <MSidebarLink icon="dashboard" {...link('Dashboard')}>Dashboard</MSidebarLink>
          <MSidebarLink icon="inbox" {...link('Orders')} badge={<MBadge count variant="accent">12</MBadge>}>Orders</MSidebarLink>
          <MSidebarGroup label="Catalog" icon="package" defaultOpen>
            {sub('Products')}{sub('Categories')}{sub('Stock', <> <MBadge variant="warning">Low</MBadge></>)}
          </MSidebarGroup>
          <MSidebarGroup label="Customers" icon="users" badge={<MBadge>1.2K</MBadge>}>
            {sub('All customers')}{sub('Segments')}
          </MSidebarGroup>
          <MSidebarLabel>Behind the scenes</MSidebarLabel>
          <MSidebarLink icon="zap" {...link('Events')}>Events</MSidebarLink>
          <MSidebarGroup label="Queues" icon="layers" badge={<MBadge variant="danger">3</MBadge>}>
            {sub('email')}{sub('reports')}{sub('Failed jobs', <> <MBadge variant="danger">3</MBadge></>)}
          </MSidebarGroup>
          <MSidebarLink icon="server" {...link('Processes')}>Processes</MSidebarLink>
          <MSidebarLink icon="settings" {...link('Settings')}>Settings</MSidebarLink>
        </MSidebar>
        <main className="m-page">
          <MBreadcrumb className="m-mb-1" items={[{ label: 'Catalog', href: '#' }, { label: active }]} />
          <h2 className="m-page-title">{active}</h2>
          <p className="m-page-subtitle">Click <strong>Collapse</strong> for the icon rail: hover an icon for its name, click a group to expand it again. The page's own sidebar does the same and remembers your choice.</p>
          <MGrid cols={2}>
            <MCard body><div className="m-stat-label" style={{ margin: 0 }}>Categories</div><div className="m-stat-value m-mt-1">24</div></MCard>
            <MCard body><div className="m-stat-label" style={{ margin: 0 }}>Products</div><div className="m-stat-value m-mt-1">1,284</div></MCard>
          </MGrid>
          <MAlert variant="info" className="m-mt-2" title="On phones">
            Give the sidebar <code>m-sidebar-offcanvas</code> and it slides in from the left with a backdrop, opened by a <code>data-sidebar-toggle</code> button in the header. Narrow this window below 768px and press the menu button to try it on this page.
          </MAlert>
        </main>
      </MCard>

      <MGrid cols={2} className="m-mt-2">
        <MCard>
          <MCardHeader title="Markup" />
          <MCardBody>
            <SidebarCode />
          </MCardBody>
        </MCard>
        <MCard>
          <MCardHeader title="Parts" />
          <RefTable rows={[
            ['.m-sidebar-header / -nav / -footer', 'Pinned header and footer, the nav scrolls'],
            ['.m-sidebar-text', 'Wrap link text so the rail can hide it (it stays readable to screen readers)'],
            ['.m-sidebar-group', <><code>&lt;details&gt;</code> with a <code>.m-sidebar-link</code> summary and a <code>.m-sidebar-sub</code> list</>],
            ['.m-sidebar-label', 'Section heading; a thin rule in the rail'],
            ['.m-sidebar-search', 'Filter box with a key hint'],
            ['.m-sidebar-account', <>Workspace switcher or signed-in user; pair with a <code>.m-dropdown</code></>],
            ['.m-sidebar-collapse', <><code>data-sidebar-collapse="id"</code>; <code>data-remember</code> on the sidebar saves it</>],
            ['.is-collapsed', 'Icon rail, desktop only; badges turn into dots'],
            ['.m-sidebar-offcanvas', <>Slides in on phones; <code>data-sidebar-toggle="id"</code> opens it</>],
          ]} />
        </MCard>
      </MGrid>
    </Section>
  );
}
// The markup sample: a head-less dark code block (lang label + copy + highlighted code), as in the HTML page.
function SidebarCode() {
  return (
    <div className="m-code-block">
      <span className="m-code-lang">html</span>
      <MCopyButton text={SIDEBAR_CODE} label="Copy" />
      <MCode code={SIDEBAR_CODE} lang="html" />
    </div>
  );
}

// ---------- 19 Scroll areas ----------
const LOG: Array<[string, string, string]> = [
  ['12:04:00', 'info', 'web-1 handled OrderPlaced #1042'], ['12:04:07', 'done', 'SendReceipt#8812 finished in 212 ms'],
  ['12:04:14', 'info', 'ReserveStock ran on web-2'], ['12:04:21', 'info', 'ClearCatalogCache on web-1'],
  ['12:04:28', 'info', 'ClearCatalogCache on web-2'], ['12:04:35', 'retry', 'SendReceipt#8813 attempt 2'],
  ['12:05:42', 'done', 'StockSnapshot tick, lock held by web-1'], ['12:05:49', 'fail', 'SyncStock#90 used its last attempt'],
  ['12:05:56', 'info', 'worker-1 picked BuildReport#311'], ['12:05:03', 'done', 'BuildReport#311 finished in 1.4 s'],
  ['12:05:10', 'info', 'web-2 handled OrderPlaced #1043'], ['12:05:17', 'info', 'ReserveStock ran on web-1'],
  ['12:06:24', 'done', 'SendReceipt#8814 finished in 190 ms'], ['12:06:31', 'info', 'web-1 handled OrderPlaced #1044'],
  ['12:06:38', 'retry', 'SendReceipt#8815 attempt 2'], ['12:06:45', 'done', 'SendReceipt#8815 finished in 240 ms'],
];
const LOG_TONE = { info: 'brand', done: 'success', retry: 'warning', fail: 'danger' } as const;
const GUIDES: Array<[string, 'brand' | 'success' | 'warning' | undefined, string, string]> = [
  ['Guide', 'brand', 'Queues', 'Jobs, retries and workers'], ['New', 'success', 'Broadcast listeners', 'Every replica handles it'],
  ['Guide', 'brand', 'Messaging', 'Redis, RabbitMQ, memory'], ['Beta', 'warning', 'Inertia', 'Vue, React, Svelte'],
  ['Guide', 'brand', 'Views', 'Layouts, partials, @json'], ['Guide', 'brand', 'MCP', 'Agents see your app'],
  ['Ref', undefined, 'CLI', 'Every megh command'],
];
export function ScrollSection() {
  return (
    <Section id="scroll" index={19} title="Scroll areas" small="Megh scrollbars · fading edges · smooth · snap">
      <MGrid cols={2}>
        <MCard>
          <MCardHeader title="Event log"><MBadge className="m-ml-auto m-mono">.m-scroll-area .m-scroll-fade</MBadge></MCardHeader>
          <MScrollArea fade style={{ maxHeight: 260 }} tabIndex={0} aria-label="Event log">
            <MList>
              {LOG.map(([t, kind, text], i) => (
                <MListItem key={i}>
                  <span className="m-mono m-text-xs m-muted" style={{ width: 62 }}>{t}</span>
                  <MBadge variant={LOG_TONE[kind as keyof typeof LOG_TONE]}>{kind}</MBadge>
                  <span className="m-truncate">{text}</span>
                </MListItem>
              ))}
            </MList>
          </MScrollArea>
        </MCard>
        <MCard>
          <MCardHeader title="Auto-hide, thin"><MBadge className="m-ml-auto m-mono">.m-scroll-auto .m-scroll-thin</MBadge></MCardHeader>
          <MScrollArea thin className="m-scroll-auto" style={{ maxHeight: 260 }} tabIndex={0} aria-label="Release notes">
            <MCardBody>
              <p className="m-muted m-text-sm">The thumb appears when you hover or focus the area, for dense panels where a permanent bar is noise.</p>
              {['0.9.0', '0.8.0', '0.7.0', '0.6.0', '0.5.0', '0.4.0'].map((v) => (
                <div key={v} style={{ display: 'contents' }}>
                  <h4 className="m-mt-2">{v}</h4>
                  <p className="m-muted m-m-0">Broadcast listeners, worker:run, list commands for events, listeners, queues, workers, tasks, features and agents.</p>
                </div>
              ))}
            </MCardBody>
          </MScrollArea>
        </MCard>
      </MGrid>
      <Label style={{ marginTop: '1.2rem' }}>Horizontal, snapping · <code>.m-scroll-x .m-scroll-snap .m-scroll-fade</code></Label>
      <MScrollArea x snap fade tabIndex={0} aria-label="Guides" style={{ padding: '.25rem 1.75rem .75rem' }}>
        {GUIDES.map(([tag, tone, title, text]) => (
          <MCard key={title} href="#" body style={{ width: 220 }}>
            <MBadge variant={tone}>{tag}</MBadge>
            <h3 className="m-mt-1" style={{ marginBottom: '.25rem' }}>{title}</h3>
            <p className="m-muted m-text-sm m-m-0">{text}</p>
          </MCard>
        ))}
      </MScrollArea>
      <MCard className="m-mt-2">
        <RefTable rows={[
          ['(global)', 'Every scrollbar gets the thin rail and gradient thumb, in both themes. Smooth scrolling for in-page links, off for reduced motion'],
          ['.m-scroll-area', <>Scroll container: smooth, contained overscroll, stable gutter. Set a <code>max-height</code></>],
          ['.m-scroll-fade', <>Fades the content at both edges (vertical, or horizontal on <code>.m-scroll-x</code>); size with <code>--fade-size</code></>],
          ['.m-scroll-x', 'Horizontal row of cards or chips'],
          ['.m-scroll-snap', 'Items snap into place'],
          ['.m-scroll-auto / .m-scroll-thin / .m-scroll-none', 'Hide the thumb until hover / a 6px bar / no bar at all'],
          ['.m-scroll-progress', <>Page progress beam, no JS; put it inside <code>.m-app-header</code>. It's the line under this page's navbar</>],
          ['--scrollbar-thumb, …', <>Retheme with <code>--scrollbar-size</code>, <code>--scrollbar-track</code>, <code>--scrollbar-thumb</code>, <code>--scrollbar-thumb-hover</code></>],
        ]} />
      </MCard>
    </Section>
  );
}

// ---------- 20 Modals ----------
const TERMS: Array<[string, string]> = [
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
export function ModalsSection() {
  const toast = useToast();
  const [open, setOpen] = useState<null | 'invite' | 'confirm' | 'long'>(null);
  const close = () => setOpen(null);
  const onChange = (o: boolean) => { if (!o) close(); };
  return (
    <Section id="modals" index={20} title="Modals" small={'<dialog class="m-modal"> · data-open · data-close · page scroll locks'}>
      <MGrid cols={2}>
        <MCard body>
          <Label>Live: <code>data-open="id"</code> opens the <code>&lt;dialog&gt;</code>, <code>data-close</code> or the backdrop closes it</Label>
          <MRow>
            <MButton variant="primary" onClick={() => setOpen('invite')}>Open modal</MButton>
            <MButton onClick={() => setOpen('confirm')}>Small confirm</MButton>
            <MButton icon="file" onClick={() => setOpen('long')}>Long modal</MButton>
          </MRow>
          <Label>Sizes</Label>
          <MRow><code>.m-modal-sm</code> 380px <code>.m-modal</code> 460px <code>.m-modal-lg</code> 720px <code>.m-modal-xl</code> 960px <code>.m-modal-full</code></MRow>
        </MCard>
        <MCard body>
          <Label>Modal (inline preview)</Label>
          <div className="m-modal-preview">
            <MModalPanel title="Delete user?" onClose={() => {}} footer={<><MButton>Cancel</MButton><MButton variant="danger">Delete user</MButton></>}>
              Humasha Iqra will lose access right away. This can't be undone.
            </MModalPanel>
          </div>
        </MCard>
      </MGrid>

      <MModal
        open={open === 'invite'}
        onOpenChange={onChange}
        title="Invite a teammate"
        bodyClassName="m-stack"
        footer={<><MButton onClick={close}>Cancel</MButton><MButton variant="primary" onClick={() => { toast.success('Invite sent'); close(); }}>Send invite</MButton></>}
      >
        <p className="m-m-0">They get an email with a link to join this project.</p>
        <MField label="Email"><MInput type="email" placeholder="jane@example.com" /></MField>
        <MField label="Role"><MSelect options={['Member', 'Editor', 'Admin']} /></MField>
      </MModal>
      <MModal
        open={open === 'confirm'}
        onOpenChange={onChange}
        size="sm"
        title="Delete 3 files?"
        closeButton={false}
        footer={<><MButton onClick={close}>Cancel</MButton><MButton variant="danger" onClick={() => { toast.danger('3 files deleted'); close(); }}>Delete</MButton></>}
      >
        They go to the bin for 30 days.
      </MModal>
      <MModal
        open={open === 'long'}
        onOpenChange={onChange}
        size="lg"
        title="Terms of service"
        bodyClassName="m-stack"
        footer={<><MButton onClick={close}>Decline</MButton><MButton variant="primary" onClick={close}>Accept</MButton></>}
      >
        <p className="m-m-0 m-text-sm">Scroll inside this box: the page behind it stays put, and the header and buttons stay in place.</p>
        {TERMS.map(([h, t]) => (
          <div key={h} style={{ display: 'contents' }}>
            <h4 className="m-m-0" style={{ color: 'var(--text-strong)' }}>{h}</h4>
            <p className="m-m-0">{t} {t}</p>
          </div>
        ))}
      </MModal>
    </Section>
  );
}

// ---------- 21 Drawers ----------
export function DrawersSection() {
  const toast = useToast();
  const [open, setOpen] = useState<null | 'right' | 'left' | 'bottom' | 'top'>(null);
  const close = () => setOpen(null);
  const props = (side: 'right' | 'left' | 'bottom' | 'top') => ({ open: open === side, onOpenChange: (o: boolean) => { if (!o) close(); } });
  return (
    <Section id="drawers" index={21} title="Drawers" small={'<dialog class="m-drawer"> · right · left · top · bottom'}>
      <MCard body>
        <Label>Live: <code>.m-drawer</code> (right), <code>.m-drawer-left</code>, <code>.m-drawer-bottom</code>, <code>.m-drawer-top</code>; <code>.m-drawer-lg</code> for 640px</Label>
        <MRow>
          <MButton icon="filter" onClick={() => setOpen('right')}>Right: filters</MButton>
          <MButton icon="panel-left" onClick={() => setOpen('left')}>Left: menu</MButton>
          <MButton icon="share" onClick={() => setOpen('bottom')}>Bottom: share sheet</MButton>
          <MButton icon="search" onClick={() => setOpen('top')}>Top: search</MButton>
        </MRow>
      </MCard>

      <MDrawer {...props('right')} title="Filters" bodyClassName="m-stack" footer={<><MButton variant="ghost" onClick={close}>Reset</MButton><MButton variant="primary" onClick={close}>Apply filters</MButton></>}>
        <MField label="Search"><MInput icon="search" placeholder="Name or email" /></MField>
        <div className="m-field"><span className="m-label">Status</span>
          <MCheckbox defaultChecked label="Active" />
          <MCheckbox label="Pending" />
          <MCheckbox label="Banned" />
        </div>
        <MField label="Role"><MSelect options={['Any', 'Admin', 'Editor', 'Member']} /></MField>
      </MDrawer>
      <MDrawer {...props('left')} side="left" title="Menu">
        <MSidebarLink href="#" icon="dashboard" active>Dashboard</MSidebarLink>
        <MSidebarLink href="#" icon="users">Users</MSidebarLink>
        <MSidebarLink href="#" icon="settings">Settings</MSidebarLink>
      </MDrawer>
      <MDrawer {...props('bottom')} side="bottom" title="Share report" bodyClassName="m-stack" footer={<MButton variant="primary" onClick={close}>Done</MButton>}>
        <MInputGroup>
          <MInput defaultValue="https://megh.app/r/8812" readOnly aria-label="Link" />
          <MButton icon="copy" onClick={() => toast.success('Link copied')}>Copy</MButton>
        </MInputGroup>
      </MDrawer>
      <MDrawer {...props('top')} side="top" title="Search">
        <MInput icon="search" placeholder="Orders, users, settings…" aria-label="Search" />
      </MDrawer>
    </Section>
  );
}

// ---------- 22 Toasts ----------
const POSITIONS: Array<[ToastPosition, string]> = [
  ['top-left', 'Top left'], ['top-center', 'Top center'], ['top-right', 'Top right'],
  ['bottom-left', 'Bottom left'], ['bottom-center', 'Bottom center'], ['bottom-right', 'Bottom right'],
];
export function ToastsSection() {
  const toast = useToast();
  const [flash, setFlash] = useState<Array<['success' | 'warning' | 'danger', string]>>([
    ['success', 'User invited'], ['warning', 'Storage 90% full'], ['danger', 'Connection lost'],
  ]);
  return (
    <Section id="toasts" index={22} title="Toasts" small="meghToast() · six positions · data-toast">
      <MGrid cols={2}>
        <MCard body>
          <Label>Positions: <code>meghToast(msg, {'{ position }'})</code> or <code>data-toast-position</code></Label>
          <div className="kit-toast-pad">
            {POSITIONS.map(([p, msg]) => <MButton key={p} size="sm" onClick={() => toast(msg, { position: p })}>{p}</MButton>)}
          </div>
          <p className="m-text-sm m-muted m-mt-2 m-mb-0">Default is bottom-right. Set it once for the app with <code>&lt;body data-toast-position="top-right"&gt;</code> or <code>meghToast.position = 'top-right'</code>.</p>
          <Label>Types: <code>data-toast-type</code> or <code>{'{ type }'}</code></Label>
          <MRow>
            <MButton variant="light" onClick={() => toast.success('Saved')}>Success</MButton>
            <MButton onClick={() => toast.warning('Your trial ends in 3 days')}>Warning</MButton>
            <MButton variant="danger-light" onClick={() => toast.danger('Connection lost')}>Danger</MButton>
            <MButton variant="ghost" onClick={() => toast('New version available')}>Info</MButton>
          </MRow>
        </MCard>
        <MCard body>
          <Label>Static toasts (server flash): <code>.m-toast.is-static</code></Label>
          <MStack>
            {flash.map(([type, text]) => (
              <MToast key={text} type={type} onClose={() => setFlash((f) => f.filter((x) => x[1] !== text))}>{text}</MToast>
            ))}
          </MStack>
        </MCard>
      </MGrid>
    </Section>
  );
}

// ---------- 23 Dropdowns ----------
export function DropdownsSection() {
  return (
    <Section id="dropdowns" index={23} title="Dropdowns" small=".m-dropdown · hover or click · align right · open up">
      <MGrid cols={2}>
        <MCard body>
          <Label>Click (<code>data-dropdown</code>): Esc or an outside click closes it</Label>
          <MDropdown label="Bulk actions">
            <MDropdownLabel>3 selected</MDropdownLabel>
            <MDropdownItem icon="refresh">Retry</MDropdownItem>
            <MDropdownItem icon="download">Export</MDropdownItem>
            <MDropdownDivider />
            <MDropdownItem icon="trash" danger>Delete</MDropdownItem>
          </MDropdown>
          <Label>Hover or focus (no JS)</Label>
          <MDropdown hover label="Actions">
            <MDropdownItem href="#" icon="edit">Edit</MDropdownItem>
            <MDropdownItem href="#" icon="copy">Duplicate</MDropdownItem>
            <MDropdownItem href="#" icon="key">Reset password</MDropdownItem>
            <MDropdownDivider />
            <MDropdownItem href="#" icon="trash" danger>Delete</MDropdownItem>
          </MDropdown>
        </MCard>
        <MCard body>
          <Label>Aligned right: <code>.m-dropdown-menu.is-right</code>, with shortcuts</Label>
          <MRow className="m-row-end">
            <MDropdown align="right" trigger={<MButton iconOnly icon="more" aria-label="More" />}>
              <MDropdownItem icon="edit" shortcut="F2">Rename </MDropdownItem>
              <MDropdownItem icon="copy" shortcut="Ctrl D">Duplicate </MDropdownItem>
              <MDropdownItem icon="share">Share</MDropdownItem>
            </MDropdown>
          </MRow>
          <Label>Opens up: <code>.m-dropdown-menu.is-up</code> (near the bottom of the screen)</Label>
          <MDropdown up trigger={<MButton icon="user" iconAfter="chevron-up">Account</MButton>}>
            <MDropdownItem href="#" icon="user">Profile</MDropdownItem>
            <MDropdownItem href="#" icon="settings">Settings</MDropdownItem>
            <MDropdownDivider />
            <MDropdownItem href="#" icon="log-out" danger>Sign out</MDropdownItem>
          </MDropdown>
        </MCard>
      </MGrid>
    </Section>
  );
}

// ---------- 24 Popovers & tooltips ----------
export function OverlaysSection() {
  return (
    <Section id="overlays" index={24} title="Popovers & tooltips">
      <MGrid cols={2}>
        <MCard body>
          <Label>Popover</Label>
          <MPopover>
            <MRow style={{ marginBottom: '.5rem' }}>
              <MAvatar initials="HI" status="online" />
              <div><strong className="m-text-strong">Humasha Iqra</strong><div className="m-muted m-text-sm">Admin · online</div></div>
            </MRow>
            <p className="m-muted m-text-sm m-m-0">Last sign-in 2 minutes ago from Kuala Lumpur.</p>
          </MPopover>
        </MCard>
        <MCard body>
          <Label>Tooltips: <code>.m-tooltip</code> + <code>data-tip</code></Label>
          <MRow>
            <MTooltip text="Above (default)"><MButton size="sm">Hover me</MButton></MTooltip>
            <MTooltip text="Below" placement="bottom"><MButton size="sm">And me</MButton></MTooltip>
          </MRow>
        </MCard>
      </MGrid>
    </Section>
  );
}

// ---------- 25 Progress & loading ----------
const SPINNERS: Array<[SpinnerVariant, string]> = [
  ['ring', 'Ring'], ['dual', 'Dual arcs'], ['comet', 'Comet'], ['arc', 'Growing arc'], ['dots', 'Dots'], ['wave', 'Wave'],
  ['bars', 'Bars'], ['grid', 'Grid'], ['spokes', 'Spokes'], ['pulse', 'Ripple'], ['orbit', 'Orbit'], ['radar', 'Radar'],
  ['flip', 'Flip'], ['hud', 'HUD'],
];
export function FeedbackSection() {
  const [overlay, setOverlay] = useState(false);
  const refresh = () => { setOverlay(true); setTimeout(() => setOverlay(false), 2000); };
  const bar = (label: string, value: string, el: ReactNode) => (
    <div><div className="m-row m-row-between m-text-sm"><span>{label}</span><span className="m-mono m-muted">{value}</span></div>{el}</div>
  );
  return (
    <Section id="feedback" index={25} title="Progress & loading">
      <MGrid cols={2}>
        <MCard body>
          <Label>Progress bars</Label>
          <MStack>
            {bar('Uploading', '64%', <MProgress value={64} />)}
            {bar('Healthy checks', '92%', <MProgress value={92} tone="green" />)}
            {bar('Disk', '88%', <MProgress value={88} tone="red" />)}
            {bar('Migrating', '…', <MProgress indeterminate />)}
          </MStack>
          <Label>Rings · <code>style="--value: 72"</code></Label>
          <MRow style={{ gap: '1.25rem' }}>
            <MRing value={72} />
            <MRing value={99} tone="green" />
            <MRing value={18} tone="red" />
            <MRing value={40} small>40</MRing>
          </MRow>
          <Label>Spinners</Label>
          <MRow style={{ gap: '1rem' }}>
            <MSpinner bare /><MSpinner bare size="lg" />
            <span className="m-muted m-text-sm m-row"><MSpinner bare /> Loading orders…</span>
          </MRow>
        </MCard>
        <MCard>
          <MCardHeader title="Skeleton"><MBadge className="m-ml-auto">Loading</MBadge></MCardHeader>
          <MCardBody>
            <div className="m-row m-row-nowrap" style={{ gap: '.75rem', marginBottom: '1rem' }}>
              <MSkeleton variant="circle" />
              <div className="m-w-full"><MSkeleton width="40%" /><MSkeleton width="25%" /></div>
            </div>
            <MSkeleton variant="title" />
            <MSkeleton />
            <MSkeleton />
            <MSkeleton width="70%" />
            <span className="m-skeleton m-mt-2" style={{ height: 120, borderRadius: 'var(--radius-card)' }} aria-hidden="true" />
          </MCardBody>
        </MCard>
      </MGrid>

      <div className="m-row m-mt-3" style={{ justifyContent: 'space-between' }}><Label className="m-m-0">More spinners · <code>--size</code> · <code>--spin-color</code> · CSS only</Label></div>
      <div className="anim-grid m-mt-1">
        {SPINNERS.map(([v, name]) => (
          <div key={v} className="anim-tile is-static">
            <MSpinner variant={v} size="lg" className="anim-demo" />
            <span className="anim-name">{name}</span>
            <code>{v === 'ring' ? '.m-spinner' : `.m-spinner-${v}`}</code>
          </div>
        ))}
      </div>

      <MGrid cols={2} className="m-mt-3">
        <div>
          <Label>Sizes · <code>.m-spinner-sm</code> · default · <code>-lg</code> · <code>-xl</code></Label>
          <MCard body className="m-stack">
            <MRow style={{ gap: '1.5rem' }}>
              <MSpinner bare variant="comet" size="sm" /><MSpinner bare variant="comet" /><MSpinner bare variant="comet" size="lg" />
              <MSpinner bare variant="comet" size="xl" /><MSpinner bare variant="hud" size="xl" /><MSpinner bare variant="radar" size="xl" />
            </MRow>
            <Label className="m-m-0">Colours · <code>.is-green</code> · <code>.is-amber</code> · <code>.is-red</code> · <code>style="--spin-color:…"</code></Label>
            <MRow style={{ gap: '1.5rem' }}>
              <MSpinner bare variant="dual" size="lg" color="green" />
              <MSpinner bare variant="bars" size="lg" color="amber" />
              <MSpinner bare variant="pulse" size="lg" color="red" />
              <MSpinner bare variant="orbit" size="lg" style={{ '--spin-color': '#b39dff' } as React.CSSProperties} />
              <MSpinner bare variant="grid" size="lg" style={{ '--spin-color': '#ff6b8a' } as React.CSSProperties} />
            </MRow>
            <Label className="m-m-0">Inline</Label>
            <MRow className="m-text-sm m-muted" style={{ gap: '1.25rem' }}>
              <span className="m-row" style={{ gap: '.5rem' }}><MSpinner bare variant="arc" size="sm" /> Syncing 3 files…</span>
              <span className="m-row" style={{ gap: '.5rem' }}><MSpinner bare variant="dots" size="sm" /> Humasha is typing</span>
              <span className="m-row" style={{ gap: '.5rem' }}><MSpinner bare variant="bars" size="sm" color="green" /> Live</span>
            </MRow>
          </MCard>
        </div>
        <div>
          <Label>In buttons · <code>.is-current</code> takes the text colour · <code>aria-busy="true"</code></Label>
          <MCard body className="m-stack">
            <MRow style={{ gap: '.6rem', flexWrap: 'wrap' }}>
              <MButton variant="primary" aria-busy="true"><MSpinner bare variant="arc" color="current" /> Saving</MButton>
              <MButton aria-busy="true"><MSpinner bare variant="dots" color="current" /> Sending</MButton>
              <MButton variant="danger" aria-busy="true"><MSpinner bare color="white" style={{ '--size': '1em' } as React.CSSProperties} /> Deleting</MButton>
              <MButton variant="ghost" aria-busy="true"><MSpinner bare variant="bars" color="current" /> Exporting</MButton>
            </MRow>
            <Label className="m-m-0">Over a card · <code>.m-loading-overlay</code></Label>
            <MCard style={{ position: 'relative' }}>
              <MCardBody><strong>Revenue this month</strong><div className="m-hero-figure" style={{ fontSize: '1.9rem' }}>$48.2K</div><span className="m-muted m-text-sm">Up 12% on last month</span></MCardBody>
              <MLoadingOverlay hidden={!overlay} title="Refreshing" description="Fetching the latest numbers" />
            </MCard>
            <MRow><MButton size="sm" icon="refresh" disabled={overlay} onClick={refresh}>Refresh</MButton><span className="m-text-sm m-muted">Shows the overlay for 2 seconds</span></MRow>
          </MCard>
        </div>
      </MGrid>
    </Section>
  );
}
