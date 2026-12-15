import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ICON_NAMES, MAlert, MApp, MAppAside, MAppFooter, MAppHeader, MAuthLayout, MBadge, MButton, MButtonGroup, MCard,
  MCardBody, MCardHeader, MCode, MCol, MContainer, MCopyButton, MField, MGrid, MHeaderBox, MHeaderBrand, MHeaderNav,
  MHeaderSpacer, MIcon, MInput, MKv, MList, MListItem, MPage, MPageHeader, MRow, MSegmented, MShell,
  MSidebarLabel, MSidebarLink, MSplit, MSplitBack, MSplitDetail, MSplitItem, MSplitList, MStack, MStatIcon, MSteps,
  MTable, MTabPanel, MTabs, MTimeline, useTheme, useToast, type IconName, type Theme,
} from '@meghjs/meghui-react';
import { Cell, Label, Section } from '../kit';

const LOGO = './megh-logo.svg';

// ---------- 01 colours ----------
function Swatch({ bg, name, code, edge }: { bg: string; name: string; code: string; edge?: boolean }) {
  return (
    <MCard className="swatch">
      <div className="swatch-chip" style={{ background: bg, ...(edge ? { borderBottom: '1px solid var(--border)' } : null) }} />
      <div className="meta"><strong>{name}</strong><code>{code}</code></div>
    </MCard>
  );
}
export function ColorsSection() {
  return (
    <Section id="colors" index={1} title="Colours" small="from the Megh logo">
      <MGrid cols={4}>
        <Swatch bg="var(--megh-gradient)" name="Cloud gradient" code="--megh-gradient" />
        <Swatch bg="#016ad3" name="Megh Blue 700" code="#016AD3 · primary" />
        <Swatch bg="#0183ef" name="Megh Blue 500" code="#0183EF · focus, active" />
        <Swatch bg="#3ab3f4" name="Megh Blue 300" code="#3AB3F4 · dark links" />
        <Swatch bg="#e40205" name="Megh Red" code="#E40205 · hot accent" />
        <Swatch bg="var(--header)" name="Header" code="--header · follows the theme" />
        <Swatch bg="var(--bg)" edge name="Page" code="--bg · per theme" />
        <Swatch bg="var(--surface-solid)" edge name="Surface" code="--surface · per theme" />
      </MGrid>
      <Label style={{ marginTop: '1.2rem' }}>Semantic colours · switch the theme to see both values</Label>
      <MGrid cols={4}>
        <Swatch bg="var(--accent)" name="Accent" code="--accent · active, icons" />
        <Swatch bg="var(--success)" name="Success" code="--success" />
        <Swatch bg="var(--warning)" name="Warning" code="--warning" />
        <Swatch bg="var(--danger)" name="Danger" code="--danger" />
      </MGrid>
    </Section>
  );
}

// ---------- 02 typography ----------
export function TypeSection() {
  const row = (label: string, el: ReactNode) => <div className="type-row"><span className="m-muted">{label}</span>{el}</div>;
  return (
    <Section id="type" index={2} title="Typography" small="Space Grotesk + JetBrains Mono">
      <MCard body>
        {row('H1 · 28 / 400', <h1>Hello, Tareq</h1>)}
        {row('H2 · 22 / 700', <h2>Sign-ups, last 14 days</h2>)}
        {row('H3 · 18 / 700', <h3>Users by role</h3>)}
        {row('Body · 14', <p>Megh is a batteries-included Node.js framework. <a href="#">This is a link</a>, and it turns red on hover.</p>)}
        {row('Muted · 13', <p className="m-muted">Here's what's happening with your users.</p>)}
        {row('Code', <p>Run <code>megh new my-app</code> or press <kbd>Ctrl</kbd> + <kbd>K</kbd></p>)}
      </MCard>
    </Section>
  );
}

// ---------- 03 icons ----------
// other words people search for (the HTML gallery's aliases)
const ALIAS: Record<string, string> = { trash: 'delete remove bin', x: 'close cancel times', 'x-circle': 'error fail close', 'check-circle': 'success done ok', alert: 'warning danger triangle', edit: 'pencil write rename', plus: 'add new create', minus: 'remove subtract', more: 'dots menu ellipsis options', menu: 'hamburger nav', search: 'find magnify', settings: 'gear cog preferences', sliders: 'filters adjust controls', user: 'person account profile', users: 'people team group', mail: 'email envelope', message: 'chat comment', bell: 'notification alert', 'log-out': 'sign out exit', lock: 'password secure private', key: 'password api token', shield: 'security protect', 'eye-off': 'hide password', eye: 'show view visible', clock: 'time history', calendar: 'date schedule', 'map-pin': 'location place', globe: 'world web language', zap: 'fast lightning power', server: 'database host', package: 'box npm module', terminal: 'console shell cli', code: 'source html', file: 'document page', folder: 'directory', download: 'save export', upload: 'import', refresh: 'reload retry sync', copy: 'duplicate clipboard', heart: 'like favourite love', bag: 'cart shop buy', 'credit-card': 'payment billing', help: 'question support', info: 'about information', 'chevron-down': 'arrow caret', 'chevron-left': 'arrow back previous', 'chevron-right': 'arrow next forward', 'chevrons-left': 'collapse', 'arrow-right': 'next forward go', 'panel-left': 'sidebar', layers: 'stack', activity: 'pulse chart health', inbox: 'tray queue', table: 'grid data', dashboard: 'home overview', 'sun-moon': 'theme auto', moon: 'dark theme', sun: 'light theme', kanban: 'board columns', grip: 'drag handle', flag: 'priority report', paperclip: 'attachment', image: 'photo picture', maximize: 'fullscreen expand', ticket: 'event pass', bed: 'hotel room', coffee: 'breakfast cafe', wifi: 'internet network', grid: 'icons apps', 'arrow-left': 'back previous', 'arrow-up': 'top ascending', 'arrow-down': 'bottom descending', 'arrow-up-right': 'diagonal open', 'arrow-up-down': 'sort order', 'chevron-up': 'arrow caret', 'chevrons-right': 'expand', 'external-link': 'open new tab', link: 'url chain href', home: 'house start', star: 'favourite rating', bookmark: 'save later', share: 'social send', send: 'submit message paper plane', phone: 'call contact', 'at-sign': 'email mention', save: 'floppy disk store', database: 'db sql storage', 'hard-drive': 'disk storage', cloud: 'hosting deploy weather', cpu: 'processor chip worker', 'git-branch': 'version fork', 'git-commit': 'version change', 'git-pull-request': 'pr merge review', bug: 'error debug issue', wrench: 'tool fix maintenance', plug: 'connect integration plugin', rss: 'feed subscribe broadcast', loader: 'spinner loading wait pending', power: 'on off shutdown', unlock: 'open unsecure', 'user-plus': 'invite add member register', 'log-in': 'sign in enter', play: 'start run video', pause: 'hold stop', video: 'camera movie record', mic: 'microphone audio voice record', volume: 'sound speaker audio', camera: 'photo picture snapshot', 'bar-chart': 'stats analytics graph', 'pie-chart': 'stats analytics share', 'trending-up': 'growth increase stats', 'trending-down': 'decline decrease stats', target: 'goal aim focus', compass: 'explore direction', map: 'location directions', navigation: 'location gps direction', building: 'company office organization', briefcase: 'work job business', dollar: 'money price currency', percent: 'discount rate', tag: 'label price category', cart: 'shopping basket checkout', receipt: 'invoice bill order', wallet: 'money balance payment', gift: 'present reward', truck: 'delivery shipping', award: 'badge medal achievement', book: 'docs manual read', 'file-text': 'document report log', clipboard: 'paste tasks', archive: 'box store old', printer: 'print', list: 'items bullets', 'check-square': 'checkbox done task todo', 'align-left': 'text paragraph', columns: 'split layout', hash: 'number channel tag', 'plus-circle': 'add new create', 'minus-circle': 'remove subtract', 'alert-circle': 'error warning danger', 'bell-off': 'mute notifications silent', undo: 'back revert', redo: 'forward repeat', minimize: 'exit fullscreen shrink collapse', smartphone: 'mobile phone device', monitor: 'desktop screen display', battery: 'power charge', toggle: 'switch on off', 'thumbs-up': 'like approve vote', smile: 'emoji happy feedback', lightbulb: 'idea tip hint', sparkles: 'ai magic new', bot: 'ai robot assistant agent mcp', rocket: 'launch deploy release ship' };
const NAMES = [...ICON_NAMES].sort() as IconName[];
const tagOf = (n: string) => `<svg class="m-icon"><use href="#i-${n}"/></svg>`;

function IconGallery() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [size, setSize] = useState('20');
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef(0);
  const query = q.trim().toLowerCase();
  const shown = useMemo(
    () => NAMES.filter((n) => !query || query.split(/\s+/).every((w) => `${n} ${ALIAS[n] || ''}`.toLowerCase().includes(w))),
    [query],
  );
  const copy = async (text: string, msg: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(msg, { timeout: 1800 }); }
    catch { toast.warning('Copy failed: select it from the title tooltip instead'); }
  };
  const label = (n: string) => {
    const at = query ? n.indexOf(query) : -1;
    return at >= 0 ? <>{n.slice(0, at)}<mark>{n.slice(at, at + query.length)}</mark>{n.slice(at + query.length)}</> : n;
  };
  return (
    <MCard>
      <div className="m-toolbar">
        <MInput
          type="search"
          icon="search"
          placeholder="Search icons: user, delete, arrow…"
          aria-label="Search icons"
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape' && q) { e.stopPropagation(); setQ(''); } }}
        />
        <MSegmented aria-label="Preview size" options={['16', '20', '24', '32']} value={size} onChange={setSize} />
        <span className="m-spacer" />
        <span className="m-text-sm m-muted" aria-live="polite">{query ? `${shown.length} of ${NAMES.length} icons` : `${NAMES.length} icons`}</span>
        <MButton
          size="sm"
          icon="copy"
          onClick={() => {
            const sprite = document.querySelector('svg > symbol[id^="i-"]')?.parentElement;
            if (!sprite) return;
            const text = sprite.outerHTML.replace(/>\s*</g, '>\n<').replace(/\n<symbol/g, '\n  <symbol');
            copy(text, `Copied the sprite: ${NAMES.length} icons`);
          }}
        >
          Copy sprite
        </MButton>
      </div>
      <MCardBody>
        <div className="icon-grid" style={{ '--icon-size': `${size}px` } as CSSProperties}>
          {NAMES.map((n) => (
            <button
              key={n}
              type="button"
              className={['icon-tile', copied === n && 'is-copied'].filter(Boolean).join(' ')}
              title={tagOf(n)}
              aria-label={`${n}: copy markup`}
              hidden={!shown.includes(n)}
              onClick={() => {
                copy(tagOf(n), `Copied i-${n}`);
                setCopied(n);
                clearTimeout(timer.current);
                timer.current = window.setTimeout(() => setCopied(null), 900);
              }}
            >
              <MIcon name={n} /><span>{label(n)}</span>
            </button>
          ))}
        </div>
        <div className="icon-empty" hidden={shown.length > 0}>
          <strong>No icon matches “<span>{q.trim()}</span>”</strong>Add one to the sprite: a <code>&lt;symbol id="i-name" viewBox="0 0 24 24"&gt;</code> with stroke paths.
        </div>
      </MCardBody>
      <div className="m-table-more"><MIcon name="info" /> Click an icon to copy its markup</div>
    </MCard>
  );
}

export function IconsSection() {
  return (
    <Section id="icons" index={3} title="Icons" small={<>one SVG sprite · 24×24 stroke · <code>currentColor</code></>}>
      <IconGallery />
      <MGrid cols={2} className="m-mt-3">
        <div>
          <Label>Sizes · follow the font size</Label>
          <MCard body className="m-row" style={{ alignItems: 'flex-end', gap: '1.4rem' }}>
            <span className="m-text-sm"><MIcon name="bell" /> 14</span>
            <span><MIcon name="bell" /> 16</span>
            <span style={{ fontSize: 20 }}><MIcon name="bell" /></span>
            <span style={{ fontSize: 24 }}><MIcon name="bell" /></span>
            <span style={{ fontSize: 32 }}><MIcon name="bell" /></span>
            <MIcon name="bell" style={{ width: 40, height: 40, strokeWidth: 1.4 }} />
          </MCard>
        </div>
        <div>
          <Label>Colour · takes the text colour</Label>
          <MCard body className="m-row" style={{ gap: '1.2rem', fontSize: 20 }}>
            <MIcon name="check-circle" />
            <MIcon name="zap" className="m-text-accent" />
            <MIcon name="check-circle" className="m-text-success" />
            <MIcon name="alert" className="m-text-warning" />
            <MIcon name="x-circle" className="m-text-danger" />
            <span className="m-muted"><MIcon name="clock" /></span>
          </MCard>
        </div>
        <div>
          <Label>In components</Label>
          <MCard body className="m-row" style={{ gap: '.6rem', flexWrap: 'wrap' }}>
            <MButton variant="primary" icon="plus">New job</MButton>
            <MButton iconOnly icon="settings" aria-label="Settings" />
            <MBadge variant="success"><MIcon name="check" /> Healthy</MBadge>
            <MStatIcon icon="server" />
            <MStatIcon icon="alert" tone="red" />
          </MCard>
        </div>
        <div>
          <Label>Accessible names</Label>
          <MCard body className="m-stack" style={{ gap: '.6rem' }}>
            <span className="m-text-sm m-muted">Decorative next to text: nothing extra. Alone in a button: name the button.</span>
            <MRow style={{ gap: '.6rem' }}>
              <MButton size="sm" icon="download">Export</MButton>
              <MButton size="sm" iconOnly icon="trash" aria-label="Delete user" />
            </MRow>
          </MCard>
        </div>
      </MGrid>
    </Section>
  );
}

// ---------- 04 layout ----------
// The frames use a plain aside.m-sidebar: MSidebar always adds an .m-sidebar-nav wrapper, which the kit
// styles as a full-height column (header/footer variant), so a simple frame wouldn't match the HTML.
const cards3 = <MGrid cols={3}><Cell>.m-card</Cell><Cell>.m-card</Cell><Cell>.m-card</Cell></MGrid>;

function FixedShellDemo() {
  const [aside, setAside] = useState(false);
  return (
    <div className="kit-shell is-fixed">
      <MShell fixed>
        <MAppHeader>
          <MHeaderBrand href="#" logo={LOGO} name="Ops" />
          <MHeaderSpacer />
          <MHeaderBox className="m-hide-desktop" aria-expanded={aside} aria-label="Details" onClick={() => setAside(!aside)}>
            <MIcon name="info" style={{ fontSize: 18 }} />
          </MHeaderBox>
        </MAppHeader>
        <MApp>
          <aside className="m-sidebar" aria-label="Main">
            <MSidebarLink href="#" icon="activity" active>Live</MSidebarLink>
            <MSidebarLink href="#" icon="clock">History</MSidebarLink>
          </aside>
          <MPage>
            <h1 className="m-page-title">Live jobs</h1>
            <p className="m-page-subtitle">Header stays put; sidebar, page and panel each scroll</p>
            <MStack>{Array.from({ length: 6 }, (_, i) => <Cell key={i}>row</Cell>)}</MStack>
          </MPage>
          <MAppAside id="kit-aside" aria-label="Details" title="Details" open={aside} onOpenChange={setAside}>
            <MKv items={[['Queue', 'email'], ['Workers', '4'], ['Failed', '0']]} />
          </MAppAside>
        </MApp>
      </MShell>
    </div>
  );
}

const MESSAGES = [
  ['Order #1042 shipped', 'Your parcel is on the way'],
  ['Weekly report', 'Revenue up 12%'],
  ['New sign-in', 'Chrome on Windows'],
];
function SplitDemo() {
  const [active, setActive] = useState(0);
  const [detail, setDetail] = useState(false);
  return (
    <div className="kit-shell is-fixed">
      <MShell fixed>
        <MAppHeader>
          <MHeaderBrand href="#" logo={LOGO} name="Inbox" />
          <MHeaderSpacer />
        </MAppHeader>
        <MApp>
          <MSplit detail={detail}>
            <MSplitList aria-label="Messages" header={<><strong>Inbox</strong><span className="m-spacer" /><MBadge count variant="accent">3</MBadge></>}>
              {MESSAGES.map(([t, s], i) => (
                <MSplitItem key={t} active={i === active} onClick={() => { setActive(i); setDetail(true); }}>
                  <strong>{t}</strong><br /><span className="m-text-sm m-muted">{s}</span>
                </MSplitItem>
              ))}
            </MSplitList>
            <MSplitDetail>
              <MSplitBack onClick={() => setDetail(false)} />
              <h2>{MESSAGES[active][0]}</h2>
              <p className="m-muted">The list keeps its own scroll; the detail pane fills the rest.</p>
            </MSplitDetail>
          </MSplit>
        </MApp>
      </MShell>
    </div>
  );
}

export function LayoutSection() {
  return (
    <Section id="layout" index={4} title="Layout" small="page shells · container · flex · 12-column grid · spacing">
      <p className="m-muted" style={{ maxWidth: 820 }}>
        A page is a column: header, the app row, footer. <code>&lt;body&gt;</code> already is one. When the root is something else (Inertia's <code>#app</code>, a layout component), put <code>.m-shell</code> on it (<code>&lt;MShell&gt;</code>). The frames below are live components. Megh view layouts for all of them are in <code>ui-kit/html/views/</code>.
      </p>

      <Label>Admin shell: <code>.m-shell</code> &gt; header + <code>.m-app</code> (<code>.m-sidebar</code> + <code>.m-page</code>) + <code>.m-app-footer</code></Label>
      <div className="kit-shell">
        <MShell>
          <MAppHeader>
            <MHeaderBrand href="#" logo={LOGO} name="Admin" />
            <MHeaderSpacer />
            <MHeaderBox aria-label="Notifications"><MIcon name="bell" style={{ fontSize: 18 }} /></MHeaderBox>
          </MAppHeader>
          <MApp>
            <aside className="m-sidebar" aria-label="Main">
              <MSidebarLabel>Main</MSidebarLabel>
              <MSidebarLink href="#" icon="dashboard" active>Dashboard</MSidebarLink>
              <MSidebarLink href="#" icon="users">Users</MSidebarLink>
              <MSidebarLink href="#" icon="settings">Settings</MSidebarLink>
            </aside>
            <MPage>
              <MPageHeader title="Dashboard" subtitle="Header, sidebar, page and footer" />
              {cards3}
            </MPage>
          </MApp>
          <MAppFooter><span>© Megh</span><span className="m-spacer" /><a href="#">Status</a></MAppFooter>
        </MShell>
      </div>

      <Label>Top nav: header with <code>.m-header-nav</code> + <code>.m-page.m-page-contained</code> (max 1200px, centered)</Label>
      <div className="kit-shell">
        <MShell>
          <MAppHeader>
            <MHeaderBrand href="#" logo={LOGO} name="Shop" />
            <MHeaderNav aria-label="Main"><a href="#" className="is-active">Home</a><a href="#">Orders</a><a href="#">Catalog</a></MHeaderNav>
            <MHeaderSpacer />
          </MAppHeader>
          <MPage contained>
            <h1 className="m-page-title">Orders</h1>
            <p className="m-page-subtitle">No sidebar: the page is centered and capped by <code>--container</code></p>
            <MGrid cols={12}>
              <MCol span={12} md={8} className="kit-cell">.m-span-md-8</MCol>
              <MCol span={12} md={4} className="kit-cell">.m-span-md-4</MCol>
            </MGrid>
          </MPage>
        </MShell>
      </div>

      <Label>Fixed viewport with a panel: <code>.m-shell.m-shell-fixed</code>, <code>.m-app-aside</code> on the right</Label>
      <FixedShellDemo />

      <Label>Master-detail: <code>.m-split</code> &gt; <code>.m-split-list</code> + <code>.m-split-detail</code> (on phones one pane at a time; <code>detail</code> prop / <code>MSplitBack</code>)</Label>
      <SplitDemo />

      <Label>Sign-in with a brand panel: <code>.m-auth.m-auth-split</code> &gt; <code>.m-auth-panel</code> + <code>.m-auth-main</code></Label>
      <div className="kit-shell">
        <MShell>
          <MAuthLayout
            panel={<>
              <img src={LOGO} alt="" style={{ height: 36, width: 'auto', alignSelf: 'flex-start' }} />
              <h2>Ship faster with Megh</h2>
              <p>One framework for the API, the views and the workers.</p>
            </>}
          >
            <MCard as="form" body className="m-stack" onSubmit={(e) => e.preventDefault()}>
              <h3>Sign in</h3>
              <MField label="Email" htmlFor="kit-auth-email"><MInput id="kit-auth-email" type="email" placeholder="you@example.com" /></MField>
              <MButton variant="primary" block type="submit">Continue</MButton>
            </MCard>
          </MAuthLayout>
        </MShell>
      </div>

      <Label>12-column grid: <code>.m-grid.m-grid-12</code> &gt; <code>.m-span-1…12</code>, <code>-sm / -md / -lg / -xl</code> from that width up</Label>
      <MGrid cols={12}>
        <MCol span={12} className="kit-cell">.m-span-12</MCol>
        {[0, 1, 2, 3].map((i) => <MCol key={i} span={12} md={6} lg={3} className="kit-cell">12 · md-6 · lg-3</MCol>)}
        <MCol span={8} className="kit-cell">.m-span-8</MCol>
        <MCol span={4} className="kit-cell">.m-span-4</MCol>
        <MCol span="full" className="kit-cell">.m-span-full</MCol>
      </MGrid>

      <Label>Auto grid: <code>.m-grid-auto</code> fills columns of at least <code>--grid-min</code> (240px; <code>.m-grid-auto-sm</code> 160, <code>-lg</code> 320)</Label>
      <MGrid cols="auto" className="m-grid-auto-sm">
        {[1, 2, 3, 4, 5, 6].map((n) => <Cell key={n}>{n}</Cell>)}
      </MGrid>

      <Label>Flex &amp; alignment: <code>.m-flex</code>, <code>.m-flex-col</code>, <code>.m-items-*</code>, <code>.m-justify-*</code>, <code>.m-flex-1</code>, <code>.m-gap-0…6</code></Label>
      <MStack>
        <div className="m-flex m-items-center m-justify-between m-gap-3 kit-track"><Cell>start</Cell><Cell>.m-justify-between</Cell><Cell>end</Cell></div>
        <div className="m-flex m-gap-3 kit-track"><Cell className="m-flex-1">.m-flex-1</Cell><Cell className="m-shrink-0">.m-shrink-0</Cell></div>
        <div className="m-flex m-flex-col m-flex-md-row m-gap-3 kit-track"><Cell className="m-flex-1">column on phones</Cell><Cell className="m-flex-1">.m-flex-md-row from 768px</Cell></div>
        <div className="m-place-center kit-track" style={{ height: 96 }}><Cell>.m-place-center</Cell></div>
      </MStack>

      <Label>Container: <code>.m-container</code> (1200px) · <code>-sm</code> 640 · <code>-md</code> 960 · <code>-lg</code> 1200 · <code>-xl</code> 1440 · <code>-fluid</code>, or set <code>--container</code></Label>
      <div className="kit-track"><MContainer size="sm"><Cell>.m-container.m-container-sm</Cell></MContainer></div>

      <Label>Responsive columns: <code>.m-grid-{BP}-1…6 | 12</code> — resize the window: 1 → 2 (sm) → 3 (md) → 6 (lg)</Label>
      <div className="m-grid m-grid-1 m-grid-sm-2 m-grid-md-3 m-grid-lg-6">
        {[1, 2, 3, 4, 5, 6].map((n) => <Cell key={n}>{n}</Cell>)}
      </div>

      <Label>Show &amp; hide: <code>.m-hide-below-{BP}</code>, <code>.m-hide-{BP}-up</code>, <code>.m-show-mobile</code> / <code>.m-hide-mobile</code></Label>
      <div className="m-flex m-flex-wrap m-gap-3 kit-track">
        <Cell className="m-hide-md-up">.m-hide-md-up — phones only</Cell>
        <Cell className="m-hide-below-md">.m-hide-below-md — 768px and wider</Cell>
        <Cell className="m-hide-below-lg">.m-hide-below-lg — 1024px and wider</Cell>
        <Cell className="m-show-mobile">.m-show-mobile</Cell>
        <Cell className="m-hide-mobile">.m-hide-mobile</Cell>
      </div>

      <Label>Responsive flex, order, gap, text: <code>.m-flex-{BP}-row|col</code>, <code>.m-items-{BP}-*</code>, <code>.m-justify-{BP}-*</code>, <code>.m-order-{BP}-first</code>, <code>.m-gap-{BP}-0…6</code>, <code>.m-text-{BP}-left|center|right</code></Label>
      <div className="m-flex m-flex-col m-flex-md-row m-items-md-center m-justify-md-between m-gap-2 m-gap-md-5 kit-track">
        <Cell className="m-text-center m-text-md-left">centred on phones, left from md</Cell>
        <Cell className="m-order-md-first">.m-order-md-first</Cell>
        <Cell className="m-text-center m-text-md-right">right from md</Cell>
      </div>

      <Label>Phone helpers (768px and under): <code>.m-stack-mobile</code>, <code>.m-btn-block-mobile</code>, <code>.m-scroll-x-mobile</code>, <code>.m-full-mobile</code>, <code>.m-text-center-mobile</code>, <code>.m-p-0-mobile</code></Label>
      <MStack>
        <div className="m-row m-btn-block-mobile"><MButton variant="primary">Save</MButton><MButton>Cancel</MButton></div>
        <div className="m-row m-stack-mobile kit-track"><Cell>stacks</Cell><Cell>on</Cell><Cell>phones</Cell></div>
        <div className="m-flex m-gap-2 m-flex-wrap m-scroll-x-mobile kit-track">
          {RESPONSIVE_CHIPS.map((c) => <span key={c} className="m-chip">{c}</span>)}
        </div>
      </MStack>

      <Label>Responsive class reference — mobile first: a <code>-sm / -md / -lg / -xl</code> class applies from 640 / 768 / 1024 / 1280px up</Label>
      <div className="m-card">
        <div className="m-table-wrap">
          <table className="m-table">
            <thead><tr><th>Class</th><th>Does</th></tr></thead>
            <tbody>
              {RESPONSIVE_REF.map(([cls, does]) => <tr key={cls}><td className="m-mono">{cls}</td><td>{does}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  );
}

const BP = '{bp}';
const RESPONSIVE_CHIPS = ['Scrolls','sideways','on','phones','instead','of','wrapping'];
const RESPONSIVE_REF: [string, string][] = [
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

// ---------- 31 theming ----------
const tokenSwatch = (bg: string) => <span className="m-avatar m-avatar-sm" style={{ background: bg }} />;
const TOKENS: Array<{ token: string; use: ReactNode; sw: ReactNode }> = [
  { token: '--text / --text-strong / --muted', use: 'Body, headings, secondary text', sw: tokenSwatch('var(--text-strong)') },
  { token: '--surface / --surface-2', use: 'Card fill, subtle fill', sw: tokenSwatch('var(--surface-solid)') },
  { token: '--border / --border-strong', use: 'Dividers, input borders', sw: tokenSwatch('var(--border-strong)') },
  { token: '--accent / --tint', use: 'Active text and icons / brand fill', sw: tokenSwatch('var(--accent)') },
  { token: '--success / --warning / --danger', use: <>Status text, plus <code>-tint</code> and <code>-border</code></>, sw: tokenSwatch('var(--danger)') },
  { token: '--overlay / --backdrop', use: 'Menus, modals, drawers, toasts', sw: tokenSwatch('var(--overlay)') },
  { token: '--glow / --text-glow', use: 'Neon in dark, soft shadow / none in light', sw: null },
];
export function ThemingSection() {
  const { theme, setTheme } = useTheme();
  const pick = (t: Theme, label: string, icon?: IconName) => (
    <MButton active={theme === t} icon={icon} onClick={() => setTheme(t)}>{label}</MButton>
  );
  return (
    <Section id="theming" index={31} title="Theming" small="dark first · light by token">
      <MGrid cols={2}>
        <MCard body>
          <Label>How it decides</Label>
          <MTimeline as="ul" items={[
            { content: <><strong className="m-text-strong"><code>&lt;html data-theme="dark"&gt;</code></strong> <span className="m-muted">always dark</span></> },
            { content: <><strong className="m-text-strong"><code>&lt;html data-theme="light"&gt;</code></strong> <span className="m-muted">always light</span></> },
            { content: <><strong className="m-text-strong">No attribute</strong> <span className="m-muted">follows the OS (<code>prefers-color-scheme</code>)</span></> },
          ]} />
          <Label>Try it</Label>
          <MButtonGroup>
            {pick('system', 'System')}
            {pick('light', 'Light', 'sun')}
            {pick('dark', 'Dark', 'moon')}
          </MButtonGroup>
          <p className="m-muted m-text-sm m-mt-2 m-m-0">The navbar follows the theme; pin it with <code>.m-app-header-dark</code> or <code>.m-app-header-light</code> (<code>&lt;MAppHeader tone&gt;</code>). Tooltips, <code>.m-card-dark</code>, <code>.m-btn-dark</code> and code blocks stay dark in both themes on purpose.</p>
        </MCard>
        <MCard>
          <MCardHeader title="Semantic tokens"><MBadge className="m-ml-auto">use these</MBadge></MCardHeader>
          <MTable
            compact
            rowKey={(r) => r.token}
            columns={[
              { key: 'token', label: 'Token', className: 'm-mono' },
              { key: 'use', label: 'Use it for', render: (r) => r.use },
              { key: 'sw', label: '', render: (r) => r.sw },
            ]}
            rows={TOKENS}
          />
        </MCard>
      </MGrid>
    </Section>
  );
}

// ---------- 32 integration ----------
/** .m-code-block without a head bar: the language label and copy button float over the code. */
function Snippet({ label, lang, code, className }: { label: string; lang: string; code: string; className?: string }) {
  return (
    <div className={['m-code-block', className].filter(Boolean).join(' ')}>
      <span className="m-code-lang">{label}</span>
      <MCopyButton text={code} label="Copy" />
      <MCode lang={lang} code={code} />
    </div>
  );
}
const FONTS = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap';
const PREPAINT = `<script>try { const t = localStorage.getItem('megh-ui-future-theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch {}</script>`;
const SNIP = {
  appTs: `app.useViews({ root: path.join(process.cwd(), "views") });
app.useStaticFiles({ root: path.join(process.cwd(), "public"), prefix: "/static/" });`,
  layout: `<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>@yield('title', 'Dashboard') · My app</title>
  ${PREPAINT}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="${FONTS}">
  <link rel="stylesheet" href="/static/css/megh-ui-future.css">
  <script src="/static/js/megh-ui-future.js" defer></script>
</head>
<body>
  @include('partials.icons')
  <header class="m-app-header">
    <a href="/" class="m-header-box m-brand"><img src="/static/megh-logo.svg" alt="Megh"></a>
    <div class="m-header-spacer"></div>
    <button class="m-header-box" data-theme-toggle>
      <span><span class="m-line-1">Theme</span><span class="m-line-2" data-theme-label>System</span></span>
    </button>
  </header>
  <div class="m-app">
    <aside class="m-sidebar">…</aside>
    <main class="m-page">@yield('content')</main>
  </div>
</body>
</html>`,
  root: `<head>
  <meta name="color-scheme" content="light dark">
  ${PREPAINT}
  <link rel="stylesheet" href="${FONTS}">
  @vite('frontend/app.ts')
</head>
<body>@inertia</body>`,
  vueEntry: `import './css/megh-ui-future.css';
import './js/megh-ui-future.js';   // optional: theme toggle, dialogs, toasts
import './css/app.css';              // your page layout only`,
  vueIcon: `<!-- Render the sprite once in Layout.vue, then: <Icon name="users" /> -->
<script setup lang="ts">defineProps<{ name: string }>();</script>
<template><svg class="m-icon" aria-hidden="true"><use :href="\`#i-\${name}\`" /></svg></template>`,
  reactEntry: `import './css/megh-ui-future.css';
import './js/megh-ui-future.js';`,
  reactCard: `export const Icon = ({ name }: { name: string }) =>
  <svg className="m-icon" aria-hidden><use href={\`#i-\${name}\`} /></svg>;

export function StatCard({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <div className="m-card m-stat">
      <span className="m-stat-icon"><Icon name={icon} /></span>
      <div><div className="m-stat-value">{value}</div><div className="m-stat-label">{label}</div></div>
    </div>
  );
}`,
  svelte: `<script lang="ts"> export let name: string; </script>
<svg class="m-icon" aria-hidden="true"><use href="#i-{name}" /></svg>`,
  angular: `"styles": ["src/styles/megh-ui-future.css", "src/styles.css"],
"scripts": ["src/scripts/megh-ui-future.js"]`,
  chartView: `{{-- the controller passes \`chart\` --}}
<figure class="m-chart" data-chart>
  <figcaption class="m-chart-head">
    <h3 class="m-chart-title">Orders per day</h3>
  </figcaption>
  <script type="application/json">@json(chart)</script>
</figure>`,
  chartVue: `const el = ref<HTMLElement>();
let chart: { update(c: object): void; destroy(): void };
onMounted(() => { chart = meghChart(el.value, props.chart); });
watch(() => props.chart, (c) => chart.update(c));
onBeforeUnmount(() => chart.destroy());
// <figure ref="el" class="m-chart">…</figure>`,
};
const JS_API: Array<[string, ReactNode]> = [
  ['data-theme-toggle', 'Cycles System → Light → Dark, saved'],
  ['data-theme-label', 'Shows the current theme name'],
  ['data-open="id"', <>Opens <code>&lt;dialog id&gt;</code> as a modal</>],
  ['data-close', "Closes the dialog it's in"],
  ['data-dropdown', <>Click-to-open <code>.m-dropdown</code>, Esc closes</>],
  ['data-dismiss', 'Removes its alert, toast, chip or banner'],
  ['data-tabs', <>Tabs with <code>aria-controls</code> panels</>],
  ['table[data-datatable] · meghDataTable(el, cfg)', <>Data table: search, filters, sort, pages, bulk, CSV, server mode (<code>megh-ui-datatable.js</code>)</>],
  ['.m-board[data-board]', <>Kanban drag &amp; drop with keyboard moves and WIP limits; <code>megh:board-move</code></>],
  ['[data-calendar] · meghCalendar(el, cfg)', <>Event calendar, month / week / day / agenda (<code>megh-ui-calendar.js</code>)</>],
  ['input[data-picker]', <>Date, date &amp; time, range and time pickers (<code>megh-ui-pickers.js</code>)</>],
  ['select[data-select]', <>Searchable select, single or <code>multiple</code>; the real select stays in the form</>],
  ['table[data-bulk="id"]', <>Header checkbox selects all rows; shows the <code>.m-bulk-bar</code> with a count</>],
  ['form[data-dirty="id"]', <>Shows the <code>.m-save-bar</code> after an edit; reset or submit hides it</>],
  ['.m-otp[data-otp]', <>Code boxes: auto-advance, paste, Backspace; fires <code>megh:otp</code></>],
  ['dialog.m-command[data-command]', <>Command palette; <code>data-hotkey="k"</code> for Ctrl/⌘+K, <code>data-command-open="id"</code> on a button</>],
  ['data-copy', 'Copies text, or the code block'],
  ['data-toggle="id"', <>Toggles <code>.is-open</code> on any element</>],
  ['data-sidebar-collapse="id"', <>Icon rail on desktop; saved with <code>data-remember</code></>],
  ['data-sidebar-toggle="id"', <>Opens a <code>.m-sidebar-offcanvas</code> on phones</>],
  ['meghToast(msg, opts)', <><code>{"{ type: 'success' | 'danger' | 'warning' }"}</code></>],
  ['meghChart(el, config)', <>In <code>megh-ui-charts.js</code>; returns <code>{'{ update, destroy }'}</code></>],
  ['meghTheme.set(t)', <><code>'light' | 'dark' | 'system'</code>; fires <code>megh:theme</code></>],
];
const CHECKLIST: ReactNode[] = [
  <>CSS copied into the app, not linked to <code>.internal</code></>,
  'Space Grotesk + JetBrains Mono loaded',
  <>Pre-paint theme script in <code>&lt;head&gt;</code></>,
  <><code>&lt;meta name="color-scheme" content="light dark"&gt;</code></>,
  'A theme toggle in the header',
  'Icon sprite rendered once per page',
  'Charts keep their legend and table view',
  <>Own CSS uses tokens only; checked in light <em>and</em> dark</>,
];

export function IntegrationSection() {
  return (
    <>
      <Section id="integration" index={32} title="Integration" small="Megh views · Inertia">
        <MAlert variant="info" className="m-mb-2" title="Copy, don't link">
          The kit lives in <code>.internal/ui-kit</code>, which is gitignored. Copy <code>megh-ui-future.css</code>, <code>megh-ui-future.js</code> (optional) and <code>megh-logo.svg</code> into the app. Refresh the copies when the kit changes.
        </MAlert>

        <MCard>
          <MTabs
            style={{ padding: '0 .8rem' }}
            items={[
              { value: 'views', label: 'Megh views' },
              { value: 'vue', label: 'Inertia + Vue' },
              { value: 'react', label: 'Inertia + React' },
              { value: 'svelte', label: 'Inertia + Svelte' },
              { value: 'angular', label: 'Angular' },
            ]}
          >
            <MTabPanel value="views" className="m-card-body">
              <MSteps className="m-mb-3" steps={['Copy files', 'Serve them', 'Layout', 'Use classes']} current={3} />
              <p><strong className="m-text-strong">1.</strong> Put the files in <code>public/</code>: <code>public/css/megh-ui-future.css</code>, <code>public/js/megh-ui-future.js</code>, <code>public/megh-logo.svg</code>. Serve them in <code>src/app.ts</code>:</p>
              <Snippet className="m-mb-2" label="ts" lang="ts" code={SNIP.appTs} />
              <p><strong className="m-text-strong">2.</strong> Make a layout, <code>views/layouts/app.megh.html</code>. The inline script applies the saved theme before first paint, so light-mode users don't see a dark flash. Put the icon sprite in <code>views/partials/icons.megh.html</code> (copy the <code>&lt;svg&gt;</code> of <code>&lt;symbol&gt;</code>s from this page).</p>
              <Snippet className="m-mb-2" label="html" lang="html" code={SNIP.layout} />
              <p className="m-m-0"><strong className="m-text-strong">3.</strong> Pages extend it with <code>@extends('layouts.app')</code> and <code>@section('content')</code>, and use the kit's classes. Put page-only layout in a small <code>public/css/app.css</code> that uses the tokens (<code>var(--surface)</code>, <code>var(--accent)</code>), never fixed colours, so it works in both themes. See <code>samples/shop-events</code>.</p>
            </MTabPanel>
            <MTabPanel value="vue" className="m-card-body">
              <p>The root view (<code>views/app.megh.html</code>) stays tiny: fonts, the pre-paint theme script and <code>@vite</code>. Copy the CSS to <code>frontend/css/</code> and import it from the entry; the JS too if you want its behaviours. Its listeners are delegated, so they keep working as Inertia swaps pages.</p>
              <Snippet className="m-mb-2" label="views/app.megh.html" lang="html" code={SNIP.root} />
              <Snippet className="m-mb-2" label="frontend/app.ts" lang="ts" code={SNIP.vueEntry} />
              <Snippet label="frontend/Icon.vue" lang="html" code={SNIP.vueIcon} />
            </MTabPanel>
            <MTabPanel value="react" className="m-card-body">
              <p>Same root view as Vue. In JSX use <code>className</code>; for SVG <code>&lt;use&gt;</code>, <code>href</code> works in React 17+. Open dialogs with a ref (<code>ref.current.showModal()</code>) or keep <code>data-open</code> with the JS. Or use <code>@meghjs/meghui-react</code>, the typed components this page is built with.</p>
              <Snippet className="m-mb-2" label="frontend/app.tsx" lang="ts" code={SNIP.reactEntry} />
              <Snippet label="frontend/components/StatCard.tsx" lang="ts" code={SNIP.reactCard} />
            </MTabPanel>
            <MTabPanel value="svelte" className="m-card-body">
              <p>Same root view. Import the CSS from the entry (<code>frontend/app.ts</code>). Svelte scopes component styles, so the kit's global classes apply unchanged; don't redefine them in <code>&lt;style&gt;</code> blocks.</p>
              <Snippet label="frontend/Icon.svelte" lang="html" code={SNIP.svelte} />
            </MTabPanel>
            <MTabPanel value="angular" className="m-card-body">
              <p>Add the CSS (and optional JS) to <code>angular.json</code> so they're global, not component-scoped. With <code>ViewEncapsulation</code> on, component styles can't restyle kit classes, which is what you want.</p>
              <Snippet label="angular.json" lang="json" code={SNIP.angular} />
              <p className="m-mt-2 m-m-0">For <code>&lt;use&gt;</code> in templates bind the attribute: <code>[attr.href]="'#i-' + name"</code>.</p>
            </MTabPanel>
          </MTabs>
        </MCard>

        <MCard className="m-mt-2">
          <MCardHeader icon="activity" title="Charts: megh-ui-charts.js"><MBadge className="m-ml-auto">optional</MBadge></MCardHeader>
          <MCardBody>
            <p>Load <code>megh-ui-charts.js</code> after the CSS. Types: <code>line</code>, <code>area</code>, <code>column</code>, <code>stacked</code>, <code>bar</code>, <code>segments</code>, <code>heatmap</code>, <code>sparkline</code>. Every chart gets a tooltip on hover and keyboard focus, a table view, and a legend when it has two or more series. Colours are CSS variables, so the theme toggle needs no re-render.</p>
            <MGrid cols={2}>
              <Snippet label="Megh view" lang="html" code={SNIP.chartView} />
              <Snippet label="Vue (Inertia)" lang="ts" code={SNIP.chartVue} />
            </MGrid>
            <p className="m-mt-2 m-m-0 m-text-sm m-muted">Rules the kit follows, keep them in your configs: give each entity a fixed <code>slot</code> so a filter never repaints the others; at most 8 series (fold the rest into <code>"Other"</code>); use <code>slot: "success" | "warning" | "danger"</code> only when the colour means status; one y-axis per chart, so two measures of different scale make two charts. Filters sit in one <code>.m-filter-row</code> above the charts they scope; add <code>.is-loading</code> to a chart while it refetches.</p>
          </MCardBody>
        </MCard>

        <MGrid cols={2} className="m-mt-2">
          <MCard>
            <MCardHeader icon="zap" title="megh-ui-future.js"><MBadge className="m-ml-auto">optional</MBadge></MCardHeader>
            <div className="m-table-wrap">
              <table className="m-table m-table-compact">
                <tbody>{JS_API.map(([k, v]) => <tr key={k}><td className="m-mono">{k}</td><td>{v}</td></tr>)}</tbody>
              </table>
            </div>
          </MCard>
          <MCard>
            <MCardHeader icon="check-circle" title="Checklist" />
            <MList>
              {CHECKLIST.map((c, i) => <MListItem key={i}><input type="checkbox" defaultChecked aria-label="done" /> {c}</MListItem>)}
            </MList>
          </MCard>
        </MGrid>
      </Section>
      <p className="m-muted m-mono" style={{ textAlign: 'center', fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase' }}>Megh UI Kit // React · colours from the Megh logo</p>
    </>
  );
}
