import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { M_UI, ToastService } from '@meghjs/meghui-angular';

// ---------- 05 buttons ----------

@Component({
  selector: 'sec-buttons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="buttons">
    <h2><span class="kit-index">05</span> Buttons <small>6px corners, not pills · <code>mButton</code></small></h2>
    <m-card body>
      <p class="kit-label">Variants</p>
      <div class="m-row">
        <button mButton variant="primary">Primary</button>
        <button mButton variant="solid">Solid</button>
        <button mButton>Secondary</button>
        <button mButton variant="accent">Accent</button>
        <button mButton variant="dark">Dark</button>
        <button mButton variant="success">Success</button>
        <button mButton variant="danger">Danger</button>
      </div>

      <p class="kit-label">Soft, outline, ghost</p>
      <div class="m-row">
        <button mButton variant="light">Light</button>
        <button mButton variant="outline">Outline</button>
        <button mButton variant="ghost">Ghost</button>
        <button mButton variant="danger-light">Delete</button>
      </div>

      <p class="kit-label">Sizes</p>
      <div class="m-row">
        <button mButton variant="primary" size="sm">Small</button>
        <button mButton variant="primary">Default</button>
        <button mButton variant="primary" size="lg">Large</button>
      </div>

      <p class="kit-label">With icons</p>
      <div class="m-row">
        <button mButton variant="primary"><m-icon name="plus" /> New user</button>
        <button mButton><m-icon name="download" /> Export CSV</button>
        <button mButton variant="danger-light"><m-icon name="trash" /> Remove</button>
        <button mButton variant="ghost">View all <m-icon name="arrow-right" /></button>
        <button mButton icon mTooltip="Edit" aria-label="Edit"><m-icon name="edit" /></button>
        <button mButton icon variant="light" mTooltip="Copy" aria-label="Copy"><m-icon name="copy" /></button>
        <button mButton icon variant="danger" mTooltip="Delete" aria-label="Delete"><m-icon name="trash" /></button>
      </div>

      <p class="kit-label">States</p>
      <div class="m-row">
        <button mButton variant="primary" loading>Saving</button>
        <button mButton loading>Loading</button>
        <button mButton variant="primary" disabled>Disabled</button>
        <button mButton disabled>Disabled</button>
      </div>

      <p class="kit-label">Group · <code>mToggleGroup</code> + <code>mToggle</code></p>
      <div class="m-row">
        <div mButtonGroup mToggleGroup [(value)]="period">
          @for (p of ['Day', 'Week', 'Month']; track p) {<button mButton mToggle [value]="p" [class.is-active]="period() === p">{{ p }}</button>}
        </div>
        <div mButtonGroup>
          <button mButton icon aria-label="Previous"><m-icon name="chevron-left" /></button>
          <button mButton>Today</button>
          <button mButton icon aria-label="Next"><m-icon name="chevron-right" /></button>
        </div>
      </div>

      <p class="kit-label">Full width</p>
      <div style="max-width:360px" class="m-stack">
        <button mButton variant="primary" block>Sign in</button>
        <button mButton block>Create your Megh account</button>
      </div>
    </m-card>
  </section>`,
})
export class SecButtons {
  protected readonly period = signal<string | null>('Day');
}

// ---------- 06 cards ----------

interface Product { icon: string; tone?: string; badge?: [string, string?]; saved?: boolean; save?: string; eyebrow: string; name: string; rating: number; reviews: string; swatches?: Array<[string, string]>; note?: string; price: string; was?: string; soldOut?: boolean }
interface Room { icon: string; tone: string; badge: [string, string?]; saved: boolean; label: string; caption?: string; eyebrow: string; score: string; name: string; place: string; amenities: Array<{ icon: string; text: string }>; price: string; was?: string }

@Component({
  selector: 'sec-cards',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI, FormsModule],
  template: `<section class="kit-section" id="cards">
    <h2><span class="kit-index">06</span> Cards <small>glass · gradient edge · 12px corners</small></h2>

    <p class="kit-label">Stat cards</p>
    <div class="m-grid m-grid-4">
      <m-stat icon="users" value="1,284" label="Total users" delta="12%" />
      <m-stat icon="check-circle" tone="green" value="1,102" label="Active" delta="4%" />
      <m-stat icon="x-circle" tone="red" value="182" label="Inactive" delta="2%" trend="down" />
      <m-stat icon="shield" value="6" label="Roles" />
    </div>

    <p class="kit-label">Content cards</p>
    <div class="m-grid m-grid-3">
      <m-card>
        <m-card-header title="Sign-ups, last 14 days"><div mCardActions><button mButton variant="ghost" size="sm" icon aria-label="More"><m-icon name="more" /></button></div></m-card-header>
        <m-card-body><m-bars [values]="[30, 45, 38, 60, 52, 72, 66, 80, 58, 90, 76, 100]" /></m-card-body>
      </m-card>

      <m-card tile>
        <h3>Users by role</h3>
        <m-stack>
          @for (r of roles; track r[0]) {
            <div><div class="m-row" style="justify-content:space-between"><span>{{ r[0] }}</span><span class="m-muted">{{ r[1] }}</span></div><m-progress [value]="r[2]" [tone]="r[3]" /></div>
          }
        </m-stack>
        <div mCardTileFooter><a href="#cards">Manage roles</a></div>
      </m-card>

      <m-card>
        <m-card-header title="Recent activity"><m-badge variant="brand" style="margin-left:auto">Live</m-badge></m-card-header>
        <ul mList>
          @for (a of activity; track a[1]) {
            <li><m-avatar size="sm" [initials]="a[0]" [tone]="a[3]" /><span><strong>{{ a[1] }}</strong> {{ a[2] }}</span><span mListMeta>{{ a[4] }}</span></li>
          }
        </ul>
      </m-card>
    </div>

    <p class="kit-label">Header, body, footer · media · brand</p>
    <div class="m-grid m-grid-3">
      <m-card>
        <m-card-header><m-icon name="server" style="color:var(--link)" /><h3>Production</h3><m-badge variant="success" style="margin-left:auto"><span mDot></span> Healthy</m-badge></m-card-header>
        <m-card-body><p class="m-muted" style="margin:0">4 workers · Node 22 · 38 ms p95 · uptime 14d 6h</p></m-card-body>
        <m-card-footer><span class="m-muted" style="font-size:12px">Deployed 2h ago</span><span mSpacer></span><button mButton size="sm">Logs</button><button mButton size="sm" variant="primary">Redeploy</button></m-card-footer>
      </m-card>

      <a mCard href="#cards">
        <div mCardCover></div>
        <m-card-body>
          <m-badge variant="brand">Guide</m-badge>
          <h3 style="margin-top:.5rem">Build an admin panel in 10 minutes</h3>
          <p class="m-muted" style="margin:0">Auth, roles and a dashboard from one command.</p>
        </m-card-body>
      </a>

      <m-stack>
        <m-card brand body>
          <h3>Upgrade to Megh 0.8</h3>
          <p style="opacity:.9">Inertia, the unified transport layer and a new CLI.</p>
          <button mButton size="sm" style="background:#fff;color:var(--megh-blue-700);border-color:#fff">Read release notes</button>
        </m-card>
        <m-card dark body>
          <h3>megh monit</h3>
          <p style="margin:0">Requests, slowest routes and process stats in your terminal.</p>
        </m-card>
      </m-stack>
    </div>

    <p class="kit-label m-mt-3">Product cards · <code>mCardMedia</code> · <code>mCardContent</code> · <code>m-price</code> · <code>m-rating</code> · <code>mSwatches</code></p>
    <div class="m-grid m-grid-4">
      @for (p of products; track p.name) {
        <article mCard stack [attr.aria-disabled]="p.soldOut ? 'true' : null">
          <div mCardMedia square [tone]="p.tone"><m-icon [name]="p.icon" />
            @if (p.badge) {<div mMediaBadges><m-badge [variant]="$any(p.badge[1])" [solid]="p.badge[0] !== 'Sold out'">{{ p.badge[0] }}</m-badge></div>}
            @if (p.save) {<button mMediaAction mToggle [pressed]="!!p.saved" [attr.aria-label]="p.save"><m-icon name="heart" /></button>}
          </div>
          <div mCardContent>
            <span mCardEyebrow>{{ p.eyebrow }}</span>
            <h3><a href="#cards">{{ p.name }}</a></h3>
            <span mRatingRow><m-rating [value]="p.rating" /><strong>{{ p.rating }}</strong> ({{ p.reviews }})</span>
            @if (p.swatches) {
              <div mSwatches mToggleGroup aria-label="Colour">@for (s of p.swatches; track s[0]; let first = $first) {<button mSwatch mToggle [color]="s[1]" [value]="s[0]" [pressed]="first" [attr.aria-label]="s[0]"></button>}</div>
            }
            @if (p.note) {<span class="m-text-sm m-text-warning">{{ p.note }}</span>}
            <div mCardActions>
              <m-price [price]="p.price" [was]="p.was" [muted]="!!p.soldOut" />
              @if (p.soldOut) {<button mButton size="sm"><m-icon name="bell" /> Notify me</button>}
              @else {<button mButton variant="primary" size="sm" (click)="toast.success('Added to cart')"><m-icon name="bag" /> Add</button>}
            </div>
          </div>
        </article>
      }
    </div>

    <p class="kit-label m-mt-3">Hotel rooms · <code>m-amenities</code> · <code>m-score</code> · <code>m-card row</code> for result lists</p>
    <div class="m-grid m-grid-3">
      @for (r of rooms; track r.name) {
        <article mCard stack>
          <div mCardMedia [tone]="r.tone"><m-icon [name]="r.icon" />
            <div mMediaBadges><m-badge solid [variant]="$any(r.badge[1])">{{ r.badge[0] }}</m-badge></div>
            <button mMediaAction mToggle [pressed]="r.saved" [attr.aria-label]="r.label"><m-icon name="heart" /></button>
            @if (r.caption) {<span mMediaCaption><m-icon name="image" /> {{ r.caption }}</span>}
          </div>
          <div mCardContent>
            <div class="m-row m-row-between"><span mCardEyebrow>{{ r.eyebrow }}</span><m-score [value]="r.score" /></div>
            <h3><a href="#cards">{{ r.name }}</a></h3>
            <p><m-icon name="map-pin" /> {{ r.place }}</p>
            <m-amenities [items]="r.amenities" />
            <div mCardActions><m-price [price]="r.price" [was]="r.was" per="/ night" /><button mButton variant="primary" size="sm">Reserve</button></div>
          </div>
        </article>
      }
    </div>
    <article mCard row class="m-mt-2">
      <div mCardMedia tone="night"><m-icon name="bed" />
        <div mMediaBadges><m-badge variant="brand" solid>Genius deal</m-badge></div>
        <button mMediaAction mToggle aria-label="Save Skyline Executive"><m-icon name="heart" /></button>
      </div>
      <div mCardContent>
        <span mCardEyebrow>Executive · club lounge</span>
        <h3><a href="#cards">Skyline executive suite</a></h3>
        <span mRatingRow><m-rating [value]="4.7" /><strong>4.7</strong> · 812 reviews · <m-icon name="map-pin" /> 0.4 km from KLCC</span>
        <m-amenities [items]="[{ icon: 'bed', text: '1 king' }, { icon: 'maximize', text: '52 m²' }, { icon: 'wifi', text: 'Wi-Fi' }, { icon: 'coffee', text: 'Breakfast' }, { icon: 'car', text: 'Valet' }]" />
        <p class="m-text-success m-text-sm">Free cancellation until Dec 18 · no prepayment</p>
      </div>
      <div mCardSide>
        <m-score value="9.4" />
        <div><span class="m-muted m-text-xs">3 nights, 2 adults</span><m-price price="$594" was="$720" wasFirst style="justify-content:flex-end" /><span class="m-muted m-text-xs">+$48 taxes</span></div>
        <button mButton variant="primary">See availability <m-icon name="arrow-right" /></button>
      </div>
    </article>

    <div class="m-grid m-grid-3 m-mt-3">
      <div>
        <p class="kit-label">Cart summary · <code>mSummaryLine</code> · <code>m-stepper</code></p>
        <m-card>
          <m-card-header><m-icon name="bag" svgClass="m-text-accent" /><h3>Your cart</h3><m-badge count style="margin-left:auto">{{ qtyA() + qtyB() }}</m-badge></m-card-header>
          <div mSummaryLine><div mCardMedia><m-icon name="headphones" /></div><div><strong>Pulse ANC headphones</strong><span class="m-muted m-text-xs">Blue</span></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:.4rem"><span class="m-mono m-text-sm m-text-strong">{{ money(159 * qtyA(), 0) }}</span><m-stepper [min]="1" [max]="5" [(value)]="qtyA" /></div></div>
          <div mSummaryLine><div mCardMedia tone="teal"><m-icon name="package" /></div><div><strong>Cargo 28 L backpack</strong><span class="m-muted m-text-xs">Olive</span></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:.4rem"><span class="m-mono m-text-sm m-text-strong">{{ money(89 * qtyB(), 0) }}</span><m-stepper [min]="1" [max]="3" [(value)]="qtyB" /></div></div>
          <m-summary-totals [items]="totals()" />
          <m-card-footer><button mButton variant="primary" block><m-icon name="lock" /> Checkout</button></m-card-footer>
        </m-card>
      </div>
      <div>
        <p class="kit-label">Article · whole card is the link</p>
        <article mCard stack>
          <div mCardMedia tone="violet"><m-icon name="layers" /><div mMediaBadges><m-badge solid>Guide</m-badge></div></div>
          <div mCardContent>
            <span mCardEyebrow>Messaging · 6 min read</span>
            <h3><a href="#cards">Broadcast listeners: one event, every replica</a></h3>
            <p>When a cache must clear on every web process, not just one. How <code>broadcast: true</code> works under Redis and RabbitMQ.</p>
            <div mCardActions><m-avatar size="sm" initials="HI" /><span class="m-text-sm"><strong class="m-text-strong">Humasha Iqra</strong> <span class="m-muted">· Dec 6</span></span></div>
          </div>
        </article>
      </div>
      <div>
        <p class="kit-label">Profile · <code>m-card profile</code> · <code>m-card-stats</code></p>
        <article mCard profile>
          <div mCardMedia tone="night"></div>
          <m-avatar size="lg" initials="HI" status="online" />
          <div mCardContent>
            <h3>Humasha Iqra</h3>
            <p>Platform engineer · Kuala Lumpur</p>
            <div class="m-row" style="justify-content:center"><m-badge variant="brand">core</m-badge><m-badge>queues</m-badge><m-badge>cli</m-badge></div>
            <m-card-stats [items]="[['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']]" />
            <div class="m-row" style="justify-content:center"><button mButton size="sm"><m-icon name="message" /> Message</button><button mButton variant="primary" size="sm" mToggle (pressedChange)="following.set($event)">{{ following() ? 'Following' : 'Follow' }}</button></div>
          </div>
        </article>
      </div>
    </div>

    <div class="m-grid m-grid-2 m-mt-3">
      <div>
        <p class="kit-label">Event ticket · <code>m-card ticket</code></p>
        <article mCard ticket>
          <m-ticket-date month="Dec" day="18" weekday="Thu" />
          <div mCardContent>
            <span mCardEyebrow>Meetup · in person</span>
            <h3>Megh 1.0 launch night</h3>
            <m-amenities [items]="[{ icon: 'clock', text: '19:00 – 22:00' }, { icon: 'map-pin', text: 'Common Ground, KL' }, { icon: 'users', text: '84 going' }]" />
            <div mCardActions><span mAvatarStack><m-avatar size="sm" initials="HI" /><m-avatar size="sm" initials="JS" tone="dark" /><m-avatar size="sm" initials="MK" tone="red" /></span><button mButton variant="primary" size="sm"><m-icon name="ticket" /> Get ticket</button></div>
          </div>
          <m-ticket-stub text="GA · #0184" />
        </article>
      </div>
      <div>
        <p class="kit-label">Testimonial · <code>m-quote-card</code></p>
        <m-quote-card [rating]="5" name="Jin Song" role="Head of platform, Shopline" initials="JS" tone="dark">We moved 40 queues from three tools to Megh in a week. Failures now land in one place, and the on-call pager finally sleeps.</m-quote-card>
      </div>
    </div>

    <p class="kit-label m-mt-3">Empty state</p>
    <m-empty card icon="inbox" title="No users yet" text="People who sign up will show here.">
      <button mButton variant="primary"><m-icon name="plus" /> Invite user</button>
    </m-empty>
  </section>`,
})
export class SecCards {
  protected readonly toast = inject(ToastService);
  protected readonly following = signal(false);
  protected readonly qtyA = signal(1);
  protected readonly qtyB = signal(2);
  protected readonly roles: Array<[string, string, number, 'red' | undefined]> = [['Admin', '12', 10, undefined], ['Editor', '248', 42, undefined], ['Member', '1,024', 84, undefined], ['Banned', '9', 6, 'red']];
  protected readonly activity: Array<[string, string, string, 'red' | 'dark' | undefined, string]> = [
    ['HI', 'Humasha', 'signed up', undefined, '2m'], ['MK', 'Marco', 'was banned', 'red', '18m'], ['JS', 'Jin', 'became Editor', 'dark', '1h'], ['LP', 'Lena', 'reset password', undefined, '3h'],
  ];
  protected readonly products: Product[] = [
    { icon: 'headphones', badge: ['−20%', 'danger'], save: 'Save Pulse headphones', eyebrow: 'Audio', name: 'Pulse ANC headphones', rating: 4.6, reviews: '1,204', swatches: [['Blue', '#1a8cff'], ['Black', '#111827'], ['Silver', '#e5e7eb']], price: '$159', was: '$199' },
    { icon: 'watch', tone: 'violet', badge: ['New'], saved: true, save: 'Save Orbit watch', eyebrow: 'Wearables', name: 'Orbit smart watch, 44 mm', rating: 4.2, reviews: '318', swatches: [['Violet', '#6c4bf0'], ['Rose', '#e0247f']], price: '$249' },
    { icon: 'package', tone: 'teal', save: 'Save Cargo backpack', eyebrow: 'Travel', name: 'Cargo 28 L backpack', rating: 4.8, reviews: '92', note: 'Only 3 left', price: '$89' },
    { icon: 'zap', tone: 'night', badge: ['Sold out'], eyebrow: 'Power', name: 'Flux 20K power bank', rating: 3.9, reviews: '57', price: '$49', soldOut: true },
  ];
  protected readonly rooms: Room[] = [
    { icon: 'bed', tone: 'night', badge: ['Free cancellation', 'success'], saved: false, label: 'Save Skyline King', caption: '1 / 14', eyebrow: 'Deluxe · 32nd floor', score: '9.2', name: 'Skyline King room', place: 'Bukit Bintang, Kuala Lumpur',
      amenities: [{ icon: 'bed', text: '1 king' }, { icon: 'maximize', text: '38 m²' }, { icon: 'wifi', text: 'Wi-Fi' }, { icon: 'coffee', text: 'Breakfast' }], price: '$129', was: '$165' },
    { icon: 'waves', tone: 'teal', badge: ['Sea view'], saved: true, label: 'Save Lagoon Suite', caption: '1 / 22', eyebrow: 'Suite · pool access', score: '9.6', name: 'Lagoon pool suite', place: 'Pantai Cenang, Langkawi',
      amenities: [{ icon: 'bed', text: '1 king + sofa' }, { icon: 'maximize', text: '64 m²' }, { icon: 'waves', text: 'Pool' }, { icon: 'car', text: 'Parking' }], price: '$310' },
    { icon: 'mountain', tone: 'amber', badge: ['2 left', 'warning'], saved: false, label: 'Save Highland Twin', eyebrow: 'Standard · garden', score: '8.4', name: 'Highland twin room', place: 'Tanah Rata, Cameron Highlands',
      amenities: [{ icon: 'bed', text: '2 single' }, { icon: 'maximize', text: '24 m²' }, { icon: 'wifi', text: 'Wi-Fi' }], price: '$68' },
  ];
  protected money(v: number, d = 2): string { return '$' + v.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  protected readonly totals = computed(() => {
    const sub = 159 * this.qtyA() + 89 * this.qtyB();
    const tax = Math.round(sub * 0.06 * 100) / 100;
    return [
      { label: 'Subtotal', value: this.money(sub) },
      { label: 'Shipping', value: 'Free', tone: 'success' as const },
      { label: 'Tax', value: this.money(tax) },
      { label: 'Total', value: this.money(sub + tax), total: true },
    ];
  });
}
