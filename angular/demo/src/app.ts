import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { type IconName, M_UI } from '@meghjs/meghui-angular';
import { SecColors, SecIcons, SecLayout, SecType } from './sections/foundations';
import { SecButtons, SecCards } from './sections/actions';
import { SecCalendar, SecChoices, SecDates, SecForms } from './sections/forms';
import { SecKanban, SecPatterns } from './sections/patterns';
import { SecBadges, SecDatatables, SecFiles, SecTables } from './sections/data';
import { SecNav, SecNavbar, SecScroll, SecSidebar } from './sections/navigation';
import { SecCharts, SecData, SecDrawers, SecDropdowns, SecFeedback, SecModals, SecOverlays, SecToasts } from './sections/overlays';
import { SecAnimations, SecCode, SecIntegration, SecTheming } from './sections/more';

type Link = [id: string, label: string, icon: IconName, isNew?: boolean];
const GROUPS: Array<[string, Link[]]> = [
  ['Foundations', [['colors', 'Colours', 'layers'], ['type', 'Typography', 'type'], ['icons', 'Icons', 'grid'], ['layout', 'Layout', 'columns', true]]],
  ['Components', [
    ['buttons', 'Buttons', 'square'], ['cards', 'Cards', 'dashboard'], ['forms', 'Forms', 'edit'], ['choices', 'Choices', 'check'],
    ['dates', 'Date & time', 'calendar'], ['calendar', 'Calendar', 'calendar'], ['kanban', 'Kanban', 'kanban'], ['badges', 'Badges & alerts', 'key'],
    ['tables', 'Tables', 'table'], ['datatables', 'Data tables', 'sliders'], ['files', 'Upload & download', 'upload'], ['nav', 'Navigation', 'sliders'],
    ['navbar', 'Navbar', 'menu'], ['sidebar', 'Sidebar', 'panel-left'], ['scroll', 'Scroll areas', 'sliders', true], ['modals', 'Modals', 'square'],
    ['drawers', 'Drawers', 'panel-left'], ['toasts', 'Toasts', 'bell', true], ['dropdowns', 'Dropdowns', 'chevron-down'], ['overlays', 'Popovers & tooltips', 'message'],
    ['feedback', 'Progress & loading', 'refresh'], ['data', 'Data display', 'clock'], ['charts', 'Charts', 'activity'], ['patterns', 'Page patterns', 'package'],
    ['code', 'Code', 'terminal'], ['animations', 'Animations', 'zap'],
  ]],
  ['Using the kit', [['theming', 'Theming', 'sun-moon'], ['integration', 'Integration', 'code']]],
];

@Component({
  selector: 'demo-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    M_UI,
    SecColors, SecType, SecIcons, SecLayout, SecButtons, SecCards, SecForms, SecChoices, SecDates, SecCalendar, SecKanban,
    SecBadges, SecTables, SecDatatables, SecFiles, SecNav, SecNavbar, SecSidebar, SecScroll, SecModals, SecDrawers, SecToasts,
    SecDropdowns, SecOverlays, SecFeedback, SecData, SecCharts, SecPatterns, SecCode, SecAnimations, SecTheming, SecIntegration,
  ],
  template: `<m-icon-sprite />
  <m-toaster />

  <header mAppHeader>
    <m-header-brand href="#" logo="megh-logo.svg" alt="MeghJs" name="UI Kit // Neo" />
    <m-header-spacer />
    <form mHeaderSearch (submit)="$event.preventDefault()">
      <input type="search" placeholder="Search components" aria-label="Search components">
      <button type="submit" aria-label="Search"><m-icon name="search" /></button>
    </form>
    <m-header-spacer />
    <m-theme-toggle />
    <m-dropdown align="right">
      <button mHeaderBox mDropdownTrigger type="button">
        <m-avatar initials="TH" status="online" />
        <span class="m-hide-mobile"><span class="m-line-1">Hello, Tareq</span><span class="m-line-2">Account <m-icon name="chevron-down" /></span></span>
      </button>
      <p mDropdownLabel>Signed in as tareq</p>
      <a mDropdownItem href="#" icon="user">Profile</a>
      <a mDropdownItem href="#" icon="settings" shortcut=",">Settings</a>
      <m-dropdown-divider />
      <a mDropdownItem href="#" icon="log-out" danger>Sign out</a>
    </m-dropdown>
    <m-scroll-progress />
    <button [mSidebarToggle]="nav"></button>
  </header>

  <m-app>
    <aside mSidebar #nav="mSidebar" offcanvas remember label="Kit sections">
      @for (g of groups; track g[0]) {
        <p mSidebarLabel>{{ g[0] }}</p>
        @for (l of g[1]; track l[0]) {
          <a mSidebarLink [href]="'#' + l[0]" [icon]="l[2]" [active]="active() === l[0]">{{ l[1] }}@if (l[3]) {<m-badge variant="brand">New</m-badge>}</a>
        }
      }
      <div mSidebarFooter><button mSidebarCollapse></button></div>
    </aside>

    <main mPage>
      <div class="m-card hero">
        <span class="hud tl"></span><span class="hud tr"></span><span class="hud bl"></span><span class="hud br"></span>
        <span class="scan"></span>
        <img src="megh-logo.svg" alt="MeghJs" class="hero-logo">
        <div><span class="hero-tag">&#9670; Angular edition &middot; v0.3</span></div>
        <h1><span>Megh UI Kit</span> // Neo</h1>
        <p>The futuristic Megh kit as Angular 21 and 22 components: standalone, OnPush, signals, zoneless and SSR-safe. Same markup as the HTML kit, same <code>megh-ui-future.css</code>, every behaviour rebuilt natively, no <code>megh-ui-future.js</code>.</p>
        <div class="m-row">
          <a href="#buttons" mButton variant="primary" size="lg">Launch components <m-icon name="arrow-right" /></a>
          <a href="#integration" mButton size="lg" class="hero-btn"><m-icon name="code" /> Add it to an app</a>
        </div>
        <div class="hero-stats"><div><b>150+</b>components</div><div><b>2</b>themes</div><div><b>0</b>runtime deps</div><div><b>6px</b>button radius</div></div>
      </div>

      <sec-colors /><sec-type /><sec-icons /><sec-layout />
      <sec-buttons /><sec-cards /><sec-forms /><sec-choices /><sec-dates /><sec-calendar /><sec-kanban />
      <sec-badges /><sec-tables /><sec-datatables /><sec-files /><sec-nav /><sec-navbar /><sec-sidebar /><sec-scroll />
      <sec-modals /><sec-drawers /><sec-toasts /><sec-dropdowns /><sec-overlays /><sec-feedback /><sec-data /><sec-charts />
      <sec-patterns /><sec-code /><sec-animations /><sec-theming /><sec-integration />

      <p class="m-muted m-mono" style="text-align:center;font-size:11px;letter-spacing:.1em;text-transform:uppercase">Megh UI Kit // Neo · Angular · colours from the Megh logo</p>
    </main>
  </m-app>`,
})
export class App {
  protected readonly groups = GROUPS;
  protected readonly active = signal('colors');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let observer: IntersectionObserver | null = null;
    // Highlight the sidebar link of the section in view (the HTML kit's showcase script).
    afterNextRender(() => {
      observer = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) this.active.set(e.target.id);
      }, { rootMargin: '-30% 0px -60% 0px' });
      host.querySelectorAll('.kit-section').forEach((s) => observer!.observe(s));
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }
}
