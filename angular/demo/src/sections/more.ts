import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild, viewChildren } from '@angular/core';
import { type CodeFile, M_UI, MAnimate, MCountUp, ThemeService, replay } from '@meghjs/meghui-angular';

// ---------- 29 code ----------

const CONTROLLER = `import { Controller, Get, Param } from '@meghjs/core';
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
const PKG = `{
  "name": "shop-events",
  "private": true,
  "scripts": { "dev": "megh dev", "worker": "megh worker:run" },
  "dependencies": { "@meghjs/core": "^0.8.0" },
  "megh": { "queues": ["email", "reports"], "retries": 5, "inertia": false }
}`;
const TABS: CodeFile[] = [
  { name: 'show.megh', lang: 'html', code: `<div class="m-card">
  <div class="m-card-header">
    <h3>Order #{{ order.id }}</h3>
    <span class="m-badge m-badge-success">paid</span>
  </div>
  <!-- line items -->
  <table class="m-table" data-datatable data-page-size="10">…</table>
</div>` },
  { name: 'order.css', lang: 'css', code: `.order-total {
  font-family: var(--mono);
  font-size: 1.25rem;
  color: var(--accent);
  text-shadow: 0 0 12px rgba(58, 179, 244, .45);
}
@media (max-width: 640px) {
  .order-total { font-size: 1rem; }
}` },
  { name: 'package.json', lang: 'json', code: PKG },
];
const CONSOLE = `$ npx megh make:controller Order --resource
created  app/controllers/order.controller.ts
created  app/views/orders/index.megh
$ npm test
✓ 42 passed (1.8 s)
$ npx megh worker:run EmailWorker --queue=email
EmailWorker ready on queue "email"`;
const DIFF = `@@ -12,7 +12,9 @@ export class OrderController {
   @Get('/:id')
   async show(@Param('id') id: string) {
-    const order = await this.orders.find(id);
+    const order = await this.orders.findOrFail(id);
+    await this.audit.log('order.viewed', { id });
     return view('orders/show', { order });
   }`;
const LISTENER = `import { Listener, Inject } from '@meghjs/core';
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

@Component({
  selector: 'sec-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="code">
    <h2><span class="kit-index">29</span> Code <small>highlighting · line numbers · files · terminal · diff · dark in both themes</small></h2>
    <div class="m-grid m-grid-2">
      <div>
        <p class="kit-label">File · <code>lang="ts" lines highlight="10-11"</code></p>
        <m-code-block dots filename="app/controllers/order.controller.ts" lang="ts" lines highlight="10-11" [code]="controller" />
      </div>
      <div>
        <p class="kit-label">Tabs · <code>[files]</code></p>
        <m-code-block [files]="tabs" />
      </div>
      <div>
        <p class="kit-label">Terminal · <code>lang="console"</code> · copy takes the commands</p>
        <m-code-block dots filename="Terminal" [fileIcon]="false" lang="console" label="zsh" [code]="console" />
      </div>
      <div>
        <p class="kit-label">Diff · <code>lang="diff" base="ts"</code></p>
        <m-code-block filename="order.controller.ts" lang="diff" base="ts" label="" [code]="diff">
          <m-badge mCodeHead variant="success" style="margin-left:auto">+2</m-badge><m-badge mCodeHead variant="danger">−1</m-badge>
        </m-code-block>
      </div>
      <div>
        <p class="kit-label">Long code folds · <code>[collapse]="10"</code></p>
        <m-code-block filename="app/listeners/clear-catalog-cache.ts" lang="ts" lines [collapse]="10" [code]="listener" />
      </div>
      <div>
        <p class="kit-label">Follows the theme · <code>themed</code></p>
        <m-code-block themed lang="json" [code]="pkg" />
        <p class="kit-label m-mt-3">Inline · <code>m-code</code> · <code>&lt;kbd&gt;</code></p>
        <m-card body>
          <p class="m-m-0">Run <m-code>npx megh dev</m-code>, then press <kbd>Ctrl</kbd> + <kbd>K</kbd> to open the command palette. Config lives in <m-code>megh.config.ts</m-code>.</p>
        </m-card>
      </div>
    </div>
  </section>`,
})
export class SecCode {
  protected readonly controller = CONTROLLER;
  protected readonly tabs = TABS;
  protected readonly console = CONSOLE;
  protected readonly diff = DIFF;
  protected readonly listener = LISTENER;
  protected readonly pkg = PKG;
}

// ---------- 30 animations ----------

@Component({
  selector: 'sec-animations',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="animations">
    <h2><span class="kit-index">30</span> Animations <small>tokens · entrances · loops · hover · stagger · scroll reveal · count-up</small></h2>

    <div class="m-row m-mb-1" style="justify-content:space-between">
      <p class="kit-label m-m-0">Entrances · play once · click a tile to replay</p>
      <div class="m-row"><span class="m-text-sm m-muted m-hide-mobile">Speed</span><m-segmented label="Speed" [options]="speeds" [(value)]="speed" /><button mButton size="sm" variant="primary" (click)="playAll()"><m-icon name="refresh" /> Play all</button></div>
    </div>
    <div class="anim-grid" #entrances>
      @for (e of entranceList; track e[0]) {
        <button type="button" class="anim-tile" (click)="play($event.currentTarget, e[0])"><span class="anim-demo"><span class="anim-chip"><m-icon name="zap" /></span></span><span class="anim-name">{{ e[1] }}</span><code>.{{ e[0] }}</code></button>
      }
    </div>

    <p class="kit-label m-mt-3">Loops &amp; attention</p>
    <div class="anim-grid">
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-chip m-anim-glow"><m-icon name="zap" /></span></span><span class="anim-name">Glow pulse</span><code>.m-anim-glow</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-chip m-anim-float"><m-icon name="package" /></span></span><span class="anim-name">Float</span><code>.m-anim-float</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-chip m-anim-ping" style="border-radius:50%"><m-icon name="bell" /></span></span><span class="anim-name">Ping</span><code>.m-anim-ping</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-chip m-anim-heartbeat" style="color:var(--danger)"><m-icon name="heart" /></span></span><span class="anim-name">Heartbeat</span><code>.m-anim-heartbeat</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-chip m-anim-bounce"><m-icon name="download" /></span></span><span class="anim-name">Bounce</span><code>.m-anim-bounce</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-chip"><m-icon name="refresh" svgClass="m-anim-spin" /></span></span><span class="anim-name">Spin</span><code>.m-anim-spin</code></div>
      <button type="button" class="anim-tile" (click)="play($event.currentTarget, 'm-anim-shake')"><span class="anim-demo"><span class="anim-chip" style="color:var(--danger)"><m-icon name="lock" /></span></span><span class="anim-name">Shake · wrong password</span><code>.m-anim-shake</code></button>
      <div class="anim-tile is-static"><span class="anim-demo"><strong class="m-anim-flicker" style="font-family:var(--mono);color:var(--accent);letter-spacing:.2em">ONLINE</strong></span><span class="anim-name">Neon flicker</span><code>.m-anim-flicker</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><strong class="m-anim-gradient" style="font-size:1.4rem">Megh</strong></span><span class="anim-name">Gradient text</span><code>.m-anim-gradient</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-box m-anim-scan"><m-icon name="shield" /> scanning</span></span><span class="anim-name">Scan line</span><code>.m-anim-scan</code></div>
      <div class="anim-tile is-static"><span class="anim-demo"><span class="anim-box m-anim-border">live</span></span><span class="anim-name">Running border</span><code>.m-anim-border</code></div>
      <button type="button" class="anim-tile" (click)="play($event.currentTarget, 'm-anim-typing')"><span class="anim-demo"><span class="m-anim-typing" style="--chars:14">npx megh dev_</span></span><span class="anim-name">Typing · <code>--chars</code></span><code>.m-anim-typing</code></button>
    </div>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Hover · move the pointer over the cards</p>
        <div class="anim-hover-grid">
          <m-card body class="m-hover-lift"><strong>Lift</strong><code>.m-hover-lift</code></m-card>
          <m-card body class="m-hover-glow"><strong>Glow</strong><code>.m-hover-glow</code></m-card>
          <m-card body class="m-hover-scale"><strong>Scale</strong><code>.m-hover-scale</code></m-card>
          <m-card body class="m-hover-tilt"><strong>Tilt</strong><code>.m-hover-tilt</code></m-card>
          <m-card body class="m-hover-shine"><strong>Shine</strong><code>.m-hover-shine</code></m-card>
          <button mButton variant="primary" class="m-hover-shine">Shine on a button</button>
        </div>
      </div>
      <div>
        <div class="m-row" style="justify-content:space-between"><p class="kit-label">Stagger · <code>.m-anim-stagger</code></p><button mButton variant="ghost" size="sm" (click)="replayStagger()"><m-icon name="refresh" /> Replay</button></div>
        <ul mList class="m-card m-anim-stagger" #stagger>
          @for (a of feed; track a[1]) {
            <li><m-avatar size="sm" [initials]="a[0]" [tone]="a[3]" /><span><strong>{{ a[1] }}</strong> <span [innerHTML]="a[2]"></span></span><span mListMeta>{{ a[4] }}</span></li>
          }
        </ul>
      </div>
    </div>

    <div class="m-row m-mt-3" style="justify-content:space-between"><p class="kit-label m-m-0">On scroll · <code>[mAnimate]</code> · <code>[mCountUp]</code> · scroll inside the box</p><button mButton variant="ghost" size="sm" (click)="replayScroll()"><m-icon name="refresh" /> Replay</button></div>
    <div class="m-card m-scroll-area m-mt-1" style="height:340px" #scrollBox>
      <m-card-body class="m-stack">
        <p class="m-muted m-text-sm m-m-0">↓ Scroll: each block animates the first time it comes into view.</p>
        <div style="height:200px;display:grid;place-items:center" class="m-muted m-text-sm">…</div>
        <div class="m-grid m-grid-4">
          <m-card body mAnimate="up"><span class="m-muted m-text-sm">Orders</span><strong class="m-hero-figure" mCountUp [to]="1284"></strong></m-card>
          <m-card body mAnimate="up" [delay]="100"><span class="m-muted m-text-sm">Revenue</span><strong class="m-hero-figure" mCountUp [to]="48.2" [decimals]="1" prefix="$" suffix="K"></strong></m-card>
          <m-card body mAnimate="up" [delay]="200"><span class="m-muted m-text-sm">Uptime</span><strong class="m-hero-figure" mCountUp [to]="99.98" [decimals]="2" suffix="%"></strong></m-card>
          <m-card body mAnimate="up" [delay]="300"><span class="m-muted m-text-sm">p95</span><strong class="m-hero-figure" mCountUp [to]="38" suffix=" ms"></strong></m-card>
        </div>
        <div class="m-grid m-grid-3">
          <m-card body mAnimate="left"><strong>mAnimate="left"</strong><span class="m-muted m-text-sm">Slides in from the right</span></m-card>
          <m-card body mAnimate="scale" [delay]="120"><strong>mAnimate="scale"</strong><span class="m-muted m-text-sm">Grows in</span></m-card>
          <m-card body mAnimate="right" [delay]="240"><strong>mAnimate="right"</strong><span class="m-muted m-text-sm">Slides in from the left</span></m-card>
        </div>
        <m-card body mAnimate="blur"><strong>mAnimate="blur"</strong><span class="m-muted m-text-sm">Comes into focus, good for a hero or a big number</span></m-card>
      </m-card-body>
    </div>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <div class="m-row" style="justify-content:space-between"><p class="kit-label">Timing tokens · same distance, different easing</p><button mButton variant="ghost" size="sm" (click)="runEase()"><m-icon name="refresh" /> Run</button></div>
        <m-card body class="m-stack" #ease [class.is-run]="easeRun()" [style.--track-w]="trackW()">
          @for (e of eases; track e) {
            <div class="ease-row"><code>{{ e }}</code><span class="ease-track" #track><i [style.--e]="e.startsWith('--') ? 'var(' + e + ')' : e"></i></span></div>
          }
        </m-card>
      </div>
      <div>
        <p class="kit-label">Usage</p>
        <m-code-block lang="html" [code]="usage" />
      </div>
    </div>
  </section>`,
})
export class SecAnimations {
  protected readonly speeds = [{ value: 'm-anim-fast', label: 'Fast' }, { value: '', label: 'Normal' }, { value: 'm-anim-slow', label: 'Slow' }];
  protected readonly speed = signal<string | undefined>('');
  protected readonly entranceList = [
    ['m-anim-fade', 'Fade'], ['m-anim-up', 'Up'], ['m-anim-down', 'Down'], ['m-anim-left', 'From right'], ['m-anim-right', 'From left'], ['m-anim-scale', 'Scale'],
    ['m-anim-pop', 'Pop · spring'], ['m-anim-blur', 'Blur in'], ['m-anim-reveal', 'Reveal · wipe'], ['m-anim-flip', 'Flip'], ['m-anim-glitch', 'Glitch'],
  ];
  protected readonly feed: Array<[string, string, string, 'dark' | 'red' | undefined, string]> = [
    ['HI', 'Humasha Iqra', 'deployed <code>v0.9.0</code>', undefined, 'now'], ['JS', 'Jon Sato', 'opened a pull request', 'dark', '2m'], ['MK', 'Mira Khan', 'retried 4 jobs', 'red', '5m'],
    ['LP', 'Lena Park', 'invited 2 users', undefined, '9m'], ['TR', 'Tom Reyes', 'changed billing', 'dark', '12m'],
  ];
  protected readonly eases = ['--ease-out', '--ease-in-out', '--ease-spring', 'linear'];
  protected readonly usage = `<span class="anim-chip m-anim-pop">…</span>
<div mAnimate="up" [delay]="100">…</div>
<strong mCountUp [to]="48.2" [decimals]="1" prefix="$" suffix="K"></strong>

// replay a class from code
replay(el, 'm-anim-shake');`;
  private readonly entrances = viewChild.required<ElementRef<HTMLElement>>('entrances');
  private readonly stagger = viewChild.required<ElementRef<HTMLElement>>('stagger');
  private readonly scrollBox = viewChild.required<ElementRef<HTMLElement>>('scrollBox');
  private readonly track = viewChildren<ElementRef<HTMLElement>>('track');
  private readonly animates = viewChildren(MAnimate);
  private readonly counters = viewChildren(MCountUp);
  protected readonly easeRun = signal(false);
  protected readonly trackW = signal<string | null>(null);
  private observer: IntersectionObserver | null = null;

  constructor() {
    // play the entrances once when the section first shows
    queueMicrotask(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      this.observer = new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { ob.disconnect(); this.playAll(); } }, { threshold: 0.2 });
      this.observer.observe(this.entrances().nativeElement);
    });
  }

  protected play(tile: EventTarget | null, cls: string, delay = 0): void {
    const target = (tile as HTMLElement).querySelector<HTMLElement>('.anim-chip, .m-anim-typing');
    if (!target) return;
    target.classList.remove('m-anim-fast', 'm-anim-slow');
    if (this.speed()) target.classList.add(this.speed()!);
    target.style.setProperty('--anim-delay', delay + 'ms');
    replay(target, cls);
  }
  protected playAll(): void {
    this.entrances().nativeElement.querySelectorAll<HTMLElement>('.anim-tile').forEach((t, i) => this.play(t, this.entranceList[i][0], i * 60));
  }
  protected replayStagger(): void { replay(this.stagger().nativeElement, 'm-anim-stagger'); }
  protected replayScroll(): void {
    this.scrollBox().nativeElement.scrollTop = 0;
    this.animates().forEach((a) => a.reveal());
    this.counters().forEach((c) => c.replay());
  }
  protected runEase(): void {
    this.trackW.set((this.track()[0]?.nativeElement.clientWidth ?? 0) + 'px');
    this.easeRun.set(!this.easeRun());
  }
}

// ---------- 31 theming ----------

@Component({
  selector: 'sec-theming',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="theming">
    <h2><span class="kit-index">31</span> Theming <small>dark first · light by token</small></h2>
    <div class="m-grid m-grid-2">
      <m-card body>
        <p class="kit-label">How it decides</p>
        <ul mTimeline>
          <li><strong class="m-text-strong"><code>&lt;html data-theme="dark"&gt;</code></strong> <span class="m-muted">always dark</span></li>
          <li><strong class="m-text-strong"><code>&lt;html data-theme="light"&gt;</code></strong> <span class="m-muted">always light</span></li>
          <li><strong class="m-text-strong">No attribute</strong> <span class="m-muted">follows the OS (<code>prefers-color-scheme</code>)</span></li>
        </ul>
        <p class="kit-label">Try it · <code>ThemeService.set()</code></p>
        <div mButtonGroup>
          <button mButton [class.is-active]="theme.theme() === 'system'" (click)="theme.set('system')">System</button>
          <button mButton [class.is-active]="theme.theme() === 'light'" (click)="theme.set('light')"><m-icon name="sun" /> Light</button>
          <button mButton [class.is-active]="theme.theme() === 'dark'" (click)="theme.set('dark')"><m-icon name="moon" /> Dark</button>
        </div>
        <p class="m-muted m-text-sm m-mt-2 m-m-0">The navbar follows the theme; pin it with <code>tone="dark"</code> or <code>tone="light"</code>. Tooltips, <code>m-card dark</code>, <code>variant="dark"</code> buttons and code blocks stay dark in both themes on purpose.</p>
      </m-card>
      <m-card>
        <m-card-header title="Semantic tokens"><m-badge class="m-ml-auto">use these</m-badge></m-card-header>
        <m-table compact [columns]="cols" [rows]="tokens">
          <ng-template mCell="swatch" let-r>@if (r.swatch) {<span class="m-avatar m-avatar-sm" [style.background]="r.swatch"></span>}</ng-template>
        </m-table>
      </m-card>
    </div>
  </section>`,
})
export class SecTheming {
  protected readonly theme = inject(ThemeService);
  protected readonly cols = [{ key: 'token', label: 'Token', mono: true }, { key: 'use', label: 'Use it for' }, { key: 'swatch', label: 'Swatch', srOnly: true }];
  protected readonly tokens = [
    ['--text / --text-strong / --muted', 'Body, headings, secondary text', 'var(--text-strong)'],
    ['--surface / --surface-2', 'Card fill, subtle fill', 'var(--surface-solid)'],
    ['--border / --border-strong', 'Dividers, input borders', 'var(--border-strong)'],
    ['--accent / --tint', 'Active text and icons / brand fill', 'var(--accent)'],
    ['--success / --warning / --danger', 'Status text, plus -tint and -border', 'var(--danger)'],
    ['--overlay / --backdrop', 'Menus, modals, drawers, toasts', 'var(--overlay)'],
    ['--glow / --text-glow', 'Neon in dark, soft shadow / none in light', ''],
  ].map(([token, use, swatch]) => ({ id: token, token, use, swatch }));
}

// ---------- 32 integration ----------

const INSTALL = `npm install @meghjs/meghui-angular`;
const STYLES = `// main.ts (Vite / Analog), or "styles" in angular.json
import '@meghjs/meghui-angular/styles.css';`;
const ROOT = `import { Component } from '@angular/core';
import { M_UI } from '@meghjs/meghui-angular';

@Component({
  selector: 'app-root',
  imports: [M_UI],
  host: { class: 'm-shell' },
  template: \`
    <m-icon-sprite />
    <header mAppHeader>
      <button [mSidebarToggle]="nav"></button>
      <m-header-brand href="/" logo="/megh-logo.svg" name="Admin" />
      <m-header-spacer />
      <m-theme-toggle />
    </header>
    <m-app>
      <aside mSidebar #nav="mSidebar" offcanvas remember>
        <a mSidebarLink href="/" icon="dashboard" active>Dashboard</a>
      </aside>
      <main mPage><router-outlet /></main>
    </m-app>
    <m-toaster />\`,
})
export class App {}`;
const FORMS = `<form [formGroup]="form" mDirty>
  <m-field label="Region" for="region">
    <m-search-select id="region" formControlName="region" [options]="regions" clearable />
  </m-field>
  <m-field label="Password" for="pw">
    <m-password-input id="pw" formControlName="password" strength [rules]="rules" />
  </m-field>
  <m-otp formControlName="code" [separator]="3" />
  <m-save-bar><button mButton variant="primary">Save</button></m-save-bar>
</form>`;
const WIDGETS = `<!-- loaded on demand, on the client only -->
<m-chart title="Orders per day" [config]="{ type: 'line', labels, series }" />
<m-data-table [options]="{ columns, rows, selectable: true }" (bulk)="onBulk($event)" />
<m-date-picker kind="range" presets="past" [(ngModel)]="period" />
<m-calendar [config]="{ view: 'month', events }" />
<m-uploader [options]="{ url: '/upload', maxSize: '5MB' }" />`;
const HEAD = `<meta name="color-scheme" content="light dark">
<script>try{const t=localStorage.getItem('megh-ui-future-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch{}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap">`;

@Component({
  selector: 'sec-integration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="integration">
    <h2><span class="kit-index">32</span> Integration <small>Angular 21+ · standalone · signals · SSR-safe</small></h2>

    <m-alert variant="info" title="No megh-ui-future.js" class="m-mb-2">Every behaviour (dropdowns, dialogs, select, OTP, kanban, sidebar rail, table states, code copy) is rebuilt in Angular. Load only the CSS; widgets load their own script when first rendered, and never on the server.</m-alert>

    <m-card>
      <m-tabs style="padding:0 .8rem" [items]="tabs" [(value)]="tab">
        <m-tab-panel value="setup" class="m-card-body">
          <m-steps class="m-mb-3" [steps]="['Install', 'Styles', 'Head', 'Root']" [current]="3" />
          <p><strong class="m-text-strong">1.</strong> Install the package (peers: <code>&#64;angular/core</code>, <code>common</code>, <code>forms</code> ^21 or ^22).</p>
          <m-code-block class="m-mb-2" lang="console" [code]="'$ ' + install" />
          <p><strong class="m-text-strong">2.</strong> Import the kit stylesheet once, globally.</p>
          <m-code-block class="m-mb-2" lang="ts" [code]="styles" />
          <p><strong class="m-text-strong">3.</strong> In <code>index.html</code>: the colour scheme, the pre-paint theme script (no dark flash for light-mode users) and the fonts.</p>
          <m-code-block class="m-mb-2" lang="html" [code]="head" />
          <p class="m-m-0"><strong class="m-text-strong">4.</strong> Build the shell in the root component (next tab).</p>
        </m-tab-panel>
        <m-tab-panel value="root" class="m-card-body">
          <p>The sprite, the toaster and the shell go once in the root. <code>remember</code> keeps the sidebar rail across visits; <code>offcanvas</code> slides it in on phones.</p>
          <m-code-block filename="app.ts" lang="ts" [code]="root" />
        </m-tab-panel>
        <m-tab-panel value="forms" class="m-card-body">
          <p>Form controls implement <code>ControlValueAccessor</code>: <code>ngModel</code>, reactive forms and <code>disabled</code> work. Without forms, bind <code>[(value)]</code>.</p>
          <m-code-block lang="html" [code]="forms" />
        </m-tab-panel>
        <m-tab-panel value="widgets" class="m-card-body">
          <p>Charts, data tables, pickers, the calendar and the uploader are the kit's vendor widgets, imported on demand after the first render.</p>
          <m-code-block lang="html" [code]="widgets" />
        </m-tab-panel>
      </m-tabs>
    </m-card>

    <div class="m-grid m-grid-2 m-mt-2">
      <m-card>
        <m-card-header><m-icon name="zap" svgClass="m-text-accent" /><h3>Conventions</h3><m-badge class="m-ml-auto">Angular</m-badge></m-card-header>
        <m-table compact [header]="false" [columns]="convCols" [rows]="conventions" />
      </m-card>
      <m-card>
        <m-card-header><m-icon name="check-circle" svgClass="m-text-accent" /><h3>Checklist</h3></m-card-header>
        <ul mList>
          @for (c of checklist; track c) {<li><input type="checkbox" checked aria-label="done"> <span [innerHTML]="c"></span></li>}
        </ul>
      </m-card>
    </div>
  </section>`,
})
export class SecIntegration {
  protected readonly tabs = [{ value: 'setup', label: 'Setup' }, { value: 'root', label: 'Root component' }, { value: 'forms', label: 'Forms' }, { value: 'widgets', label: 'Widgets' }];
  protected readonly tab = signal<string | undefined>('setup');
  protected readonly install = INSTALL;
  protected readonly styles = STYLES;
  protected readonly head = HEAD;
  protected readonly root = ROOT;
  protected readonly forms = FORMS;
  protected readonly widgets = WIDGETS;
  protected readonly convCols = [{ key: 'k', label: 'Pattern', mono: true }, { key: 'v', label: 'Meaning' }];
  protected readonly conventions = [
    ['<m-card>, <m-modal>', 'Element components carry the kit class on the host'],
    ['button[mButton], input[mInput]', 'Native controls stay native, with an attribute directive'],
    ['[(value)] · [(open)] · [(selected)]', 'Two-way state is a model() signal'],
    ['(select) · (move) · (dismiss)', 'Kit events are outputs (onFoo → foo)'],
    ['M_UI · M_FORMS · M_DATA …', 'Import everything, or one group'],
    ['afterNextRender', 'No window or document on the server'],
  ].map(([k, v], i) => ({ id: i, k, v }));
  protected readonly checklist = [
    'Stylesheet imported once, globally',
    'Space Grotesk + JetBrains Mono loaded',
    'Pre-paint theme script in <code>&lt;head&gt;</code>',
    '<code>&lt;meta name="color-scheme" content="light dark"&gt;</code>',
    'A theme toggle in the header (<code>m-theme-toggle</code>)',
    '<code>m-icon-sprite</code> and <code>m-toaster</code> once in the root',
    'Charts keep their legend and table view',
    'Own CSS uses tokens only; checked in light <em>and</em> dark',
  ];
}
