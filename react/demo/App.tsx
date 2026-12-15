import { useEffect, useState } from 'react';
import {
  MApp, MAppHeader, MBadge, MButton, MDropdown, MDropdownDivider, MDropdownItem, MDropdownLabel, MHeaderBox,
  MHeaderBrand, MHeaderSearch, MHeaderSpacer, MIcon, MIconSprite, MPage, MSidebar, MSidebarLabel, MSidebarLink,
  MThemeToggle, MToaster, MAvatar, type IconName,
} from '@meghjs/meghui-react';
import { ColorsSection, TypeSection, IconsSection, LayoutSection, ThemingSection, IntegrationSection } from './sections/foundations';
import { ButtonsSection, CardsSection, BadgesSection } from './sections/components';
import { FormsSection, ChoicesSection, DatesSection, CalendarSection, FilesSection } from './sections/forms';
import { KanbanSection, TablesSection, DataTablesSection, DataSection, ChartsSection } from './sections/data';
import {
  NavSection, NavbarSection, SidebarSection, ScrollSection, ModalsSection, DrawersSection, ToastsSection,
  DropdownsSection, OverlaysSection, FeedbackSection,
} from './sections/navigation';
import { PatternsSection, CodeSection, AnimationsSection } from './sections/patterns';

type NavEntry = [id: string, label: string, icon: IconName, badge?: boolean] | string;
const NAV: NavEntry[] = [
  'Foundations',
  ['colors', 'Colours', 'layers'], ['type', 'Typography', 'type'], ['icons', 'Icons', 'grid'], ['layout', 'Layout', 'columns', true],
  'Components',
  ['buttons', 'Buttons', 'square'], ['cards', 'Cards', 'dashboard'], ['forms', 'Forms', 'edit'], ['choices', 'Choices', 'check'],
  ['dates', 'Date & time', 'calendar'], ['calendar', 'Calendar', 'calendar'], ['kanban', 'Kanban', 'kanban'],
  ['badges', 'Badges & alerts', 'key'], ['tables', 'Tables', 'table'], ['datatables', 'Data tables', 'sliders'],
  ['files', 'Upload & download', 'upload'], ['nav', 'Navigation', 'sliders'], ['navbar', 'Navbar', 'menu'],
  ['sidebar', 'Sidebar', 'panel-left'], ['scroll', 'Scroll areas', 'sliders', true], ['modals', 'Modals', 'square'],
  ['drawers', 'Drawers', 'panel-left'], ['toasts', 'Toasts', 'bell', true], ['dropdowns', 'Dropdowns', 'chevron-down'],
  ['overlays', 'Popovers & tooltips', 'message'], ['feedback', 'Progress & loading', 'refresh'], ['data', 'Data display', 'clock'],
  ['charts', 'Charts', 'activity'], ['patterns', 'Page patterns', 'package'], ['code', 'Code', 'terminal'], ['animations', 'Animations', 'zap'],
  'Using the kit',
  ['theming', 'Theming', 'sun-moon'], ['integration', 'Integration', 'code'],
];

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [current, setCurrent] = useState('colors');
  // showcase only: highlight the sidebar link of the section in view
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.kit-section').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return (
    <MToaster>
      <MIconSprite />
      <MAppHeader>
        <MHeaderBrand href="#" logo="./megh-logo.svg" logoAlt="MeghJs" name="UI Kit // React" />
        <MHeaderSpacer />
        <MHeaderSearch placeholder="Search components" />
        <MHeaderSpacer />
        <MThemeToggle />
        <MDropdown
          align="right"
          trigger={
            <MHeaderBox aria-haspopup="menu">
              <MAvatar initials="TH" status="online" />
              <span className="m-hide-mobile"><span className="m-line-1">Hello, Tareq</span><span className="m-line-2">Account <MIcon name="chevron-down" /></span></span>
            </MHeaderBox>
          }
        >
          <MDropdownLabel>Signed in as tareq</MDropdownLabel>
          <MDropdownItem href="#" icon="user">Profile</MDropdownItem>
          <MDropdownItem href="#" icon="settings">Settings <kbd>,</kbd></MDropdownItem>
          <MDropdownDivider />
          <MDropdownItem href="#" icon="log-out" danger>Sign out</MDropdownItem>
        </MDropdown>
        <span className="m-scroll-progress" aria-hidden="true" />
        <MHeaderBox className="m-menu-toggle" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <MIcon name="menu" style={{ fontSize: 18 }} />
        </MHeaderBox>
      </MAppHeader>
      <MApp>
        <MSidebar id="kit-sidebar" offcanvas remember open={menuOpen} onOpenChange={setMenuOpen} aria-label="Kit sections">
          {NAV.map((e) =>
            typeof e === 'string'
              ? <MSidebarLabel key={e}>{e}</MSidebarLabel>
              : <MSidebarLink key={e[0]} href={`#${e[0]}`} icon={e[2]} active={e[0] === current} badge={e[3] ? <MBadge variant="brand">New</MBadge> : undefined}>{e[1]}</MSidebarLink>,
          )}
        </MSidebar>
        <MPage>
          <Hero />
          <ColorsSection />
          <TypeSection />
          <IconsSection />
          <LayoutSection />
          <ButtonsSection />
          <CardsSection />
          <FormsSection />
          <ChoicesSection />
          <DatesSection />
          <CalendarSection />
          <KanbanSection />
          <BadgesSection />
          <TablesSection />
          <DataTablesSection />
          <FilesSection />
          <NavSection />
          <NavbarSection />
          <SidebarSection />
          <ScrollSection />
          <ModalsSection />
          <DrawersSection />
          <ToastsSection />
          <DropdownsSection />
          <OverlaysSection />
          <FeedbackSection />
          <DataSection />
          <ChartsSection />
          <PatternsSection />
          <CodeSection />
          <AnimationsSection />
          <ThemingSection />
          <IntegrationSection />
        </MPage>
      </MApp>
    </MToaster>
  );
}

function Hero() {
  return (
    <div className="m-card hero">
      <span className="hud tl" /><span className="hud tr" /><span className="hud bl" /><span className="hud br" />
      <span className="scan" />
      <img src="./megh-logo.svg" alt="MeghJs" className="hero-logo" />
      <div><span className="hero-tag">&#9670; React edition &middot; @meghjs/meghui-react</span></div>
      <h1><span>Megh UI Kit</span> // React</h1>
      <p>
        The same Megh components as typed React components: glass cards, neon edges and a HUD grid. They render the kit's
        exact <code>m-</code> markup from <code>megh-ui-future.css</code>, with the behaviour rebuilt in React state.
      </p>
      <div className="m-row">
        <MButton href="#buttons" variant="primary" size="lg" iconAfter="arrow-right">Launch components</MButton>
        <MButton href="#integration" size="lg" icon="code" className="hero-btn">Add it to an app</MButton>
      </div>
      <div className="hero-stats"><div><b>70+</b>components</div><div><b>2</b>themes</div><div><b>0</b>dependencies</div><div><b>6px</b>button radius</div></div>
    </div>
  );
}
