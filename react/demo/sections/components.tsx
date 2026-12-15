import { useState } from 'react';
import {
  MAlert, MAmenities, MAvatar, MAvatarStack, MBadge, MBanner, MBars, MButton, MButtonGroup, MCard, MCardActions,
  MCardBody, MCardContent, MCardCover, MCardEyebrow, MCardFooter, MCardHeader, MCardMedia, MCardSide, MCardStats,
  MCardTileFooter, MEmpty, MIcon, MMediaAction, MPrice, MProgress, MQuoteCard, MRating, MRatingRow, MScore, MStat,
  MStepper, MSummaryLine, MSummaryTotals, MSwatches, MTicket, MToggleButton, useToast,
} from '@meghjs/meghui-react';
import { Label, Section } from '../kit';

// ---------- 05 Buttons ----------
export function ButtonsSection() {
  const [range, setRange] = useState('Day');
  return (
    <Section id="buttons" index={5} title="Buttons" small={<>6px corners, not pills · <code>.m-btn</code></>}>
      <MCard body>
        <Label>Variants</Label>
        <div className="m-row">
          <MButton variant="primary">Primary</MButton>
          <MButton variant="solid">Solid</MButton>
          <MButton>Secondary</MButton>
          <MButton variant="accent">Accent</MButton>
          <MButton variant="dark">Dark</MButton>
          <MButton variant="success">Success</MButton>
          <MButton variant="danger">Danger</MButton>
        </div>

        <Label>Soft, outline, ghost</Label>
        <div className="m-row">
          <MButton variant="light">Light</MButton>
          <MButton variant="outline">Outline</MButton>
          <MButton variant="ghost">Ghost</MButton>
          <MButton variant="danger-light">Delete</MButton>
        </div>

        <Label>Sizes</Label>
        <div className="m-row">
          <MButton variant="primary" size="sm">Small</MButton>
          <MButton variant="primary">Default</MButton>
          <MButton variant="primary" size="lg">Large</MButton>
        </div>

        <Label>With icons</Label>
        <div className="m-row">
          <MButton variant="primary" icon="plus">New user</MButton>
          <MButton icon="download">Export CSV</MButton>
          <MButton variant="danger-light" icon="trash">Remove</MButton>
          <MButton variant="ghost" iconAfter="arrow-right">View all</MButton>
          <MButton iconOnly icon="edit" className="m-tooltip" data-tip="Edit" aria-label="Edit" />
          <MButton iconOnly icon="copy" variant="light" className="m-tooltip" data-tip="Copy" aria-label="Copy" />
          <MButton iconOnly icon="trash" variant="danger" className="m-tooltip" data-tip="Delete" aria-label="Delete" />
        </div>

        <Label>States</Label>
        <div className="m-row">
          <MButton variant="primary" loading>Saving</MButton>
          <MButton loading>Loading</MButton>
          <MButton variant="primary" disabled>Disabled</MButton>
          <MButton disabled>Disabled</MButton>
        </div>

        <Label>Group</Label>
        <div className="m-row">
          <MButtonGroup>
            {['Day', 'Week', 'Month'].map((r) => (
              <MButton key={r} active={range === r} aria-pressed={range === r} onClick={() => setRange(r)}>{r}</MButton>
            ))}
          </MButtonGroup>
          <MButtonGroup>
            <MButton iconOnly icon="chevron-left" aria-label="Previous" />
            <MButton>Today</MButton>
            <MButton iconOnly icon="chevron-right" aria-label="Next" />
          </MButtonGroup>
        </div>

        <Label>Full width</Label>
        <div style={{ maxWidth: 360 }} className="m-stack">
          <MButton variant="primary" block>Sign in</MButton>
          <MButton block>Create your Megh account</MButton>
        </div>
      </MCard>
    </Section>
  );
}

// ---------- 06 Cards ----------
const ROLES: Array<[string, string, number, boolean?]> = [['Admin', '12', 10], ['Editor', '248', 42], ['Member', '1,024', 84], ['Banned', '9', 6, true]];

export function CardsSection() {
  const toast = useToast();
  const [qty1, setQty1] = useState(1);
  const [qty2, setQty2] = useState(2);
  return (
    <Section id="cards" index={6} title="Cards" small="glass · gradient edge · 12px corners">
      <Label>Stat cards</Label>
      <div className="m-grid m-grid-4">
        <MStat icon="users" value="1,284" label="Total users" delta="12%" />
        <MStat icon="check-circle" iconTone="green" value="1,102" label="Active" delta="4%" />
        <MStat icon="x-circle" iconTone="red" value="182" label="Inactive" delta="2%" trend="down" />
        <MStat icon="shield" value="6" label="Roles" />
      </div>

      <Label>Content cards</Label>
      <div className="m-grid m-grid-3">
        <MCard>
          <MCardHeader title="Sign-ups, last 14 days" actions={<MButton variant="ghost" size="sm" iconOnly icon="more" aria-label="More" />} />
          <MCardBody><MBars values={[30, 45, 38, 60, 52, 72, 66, 80, 58, 90, 76, 100]} /></MCardBody>
        </MCard>

        <MCard tile>
          <h3>Users by role</h3>
          <div className="m-stack">
            {ROLES.map(([role, n, pct, red]) => (
              <div key={role}>
                <div className="m-row" style={{ justifyContent: 'space-between' }}><span>{role}</span><span className="m-muted">{n}</span></div>
                <MProgress value={pct} tone={red ? 'red' : undefined} label={role} />
              </div>
            ))}
          </div>
          <MCardTileFooter><a href="#">Manage roles</a></MCardTileFooter>
        </MCard>

        <MCard>
          <MCardHeader title="Recent activity"><MBadge variant="brand" style={{ marginLeft: 'auto' }}>Live</MBadge></MCardHeader>
          <ul className="m-list">
            <li><MAvatar size="sm" initials="HI" /><span><strong>Humasha</strong> signed up</span><span className="m-list-meta">2m</span></li>
            <li><MAvatar size="sm" tone="red" initials="MK" /><span><strong>Marco</strong> was banned</span><span className="m-list-meta">18m</span></li>
            <li><MAvatar size="sm" tone="dark" initials="JS" /><span><strong>Jin</strong> became Editor</span><span className="m-list-meta">1h</span></li>
            <li><MAvatar size="sm" initials="LP" /><span><strong>Lena</strong> reset password</span><span className="m-list-meta">3h</span></li>
          </ul>
        </MCard>
      </div>

      <Label>Header, body, footer · media · brand</Label>
      <div className="m-grid m-grid-3">
        <MCard>
          <MCardHeader icon="server" iconClassName="" title="Production" style={{}}>
            <MBadge variant="success" dot style={{ marginLeft: 'auto' }}>Healthy</MBadge>
          </MCardHeader>
          <MCardBody><p className="m-muted" style={{ margin: 0 }}>4 workers · Node 22 · 38 ms p95 · uptime 14d 6h</p></MCardBody>
          <MCardFooter>
            <span className="m-muted" style={{ fontSize: 12 }}>Deployed 2h ago</span><span className="m-spacer" />
            <MButton size="sm">Logs</MButton><MButton size="sm" variant="primary">Redeploy</MButton>
          </MCardFooter>
        </MCard>

        <MCard href="#">
          <MCardCover />
          <MCardBody>
            <MBadge variant="brand">Guide</MBadge>
            <h3 style={{ marginTop: '.5rem' }}>Build an admin panel in 10 minutes</h3>
            <p className="m-muted" style={{ margin: 0 }}>Auth, roles and a dashboard from one command.</p>
          </MCardBody>
        </MCard>

        <div className="m-stack">
          <MCard brand body>
            <h3>Upgrade to Megh 0.8</h3>
            <p style={{ opacity: 0.9 }}>Inertia, the unified transport layer and a new CLI.</p>
            <MButton size="sm" style={{ background: '#fff', color: 'var(--megh-blue-700)', borderColor: '#fff' }}>Read release notes</MButton>
          </MCard>
          <MCard dark body>
            <h3>megh monit</h3>
            <p style={{ margin: 0 }}>Requests, slowest routes and process stats in your terminal.</p>
          </MCard>
        </div>
      </div>

      <Label className="m-mt-3">Product cards · <code>.m-card-media</code> · <code>.m-card-content</code> · <code>.m-price</code> · <code>.m-rating</code> · <code>.m-swatches</code></Label>
      <div className="m-grid m-grid-4">
        <MCard as="article" layout="stack">
          <MCardMedia square icon="headphones" badges={<MBadge variant="danger" solid>−20%</MBadge>} action={<MMediaAction label="Save Pulse headphones" />} />
          <MCardContent>
            <MCardEyebrow>Audio</MCardEyebrow>
            <h3><a href="#">Pulse ANC headphones</a></h3>
            <MRatingRow value={4.6} count="(1,204)" />
            <MSwatches aria-label="Colour" options={[{ value: 'blue', color: '#1a8cff', label: 'Blue' }, { value: 'black', color: '#111827', label: 'Black' }, { value: 'silver', color: '#e5e7eb', label: 'Silver' }]} />
            <MCardActions>
              <MPrice value="$159" was="$199" />
              <MButton variant="primary" size="sm" icon="bag" onClick={() => toast('Added to cart', { type: 'success' })}>Add</MButton>
            </MCardActions>
          </MCardContent>
        </MCard>
        <MCard as="article" layout="stack">
          <MCardMedia square tone="violet" icon="watch" badges={<MBadge variant="solid">New</MBadge>} action={<MMediaAction label="Save Orbit watch" defaultPressed />} />
          <MCardContent>
            <MCardEyebrow>Wearables</MCardEyebrow>
            <h3><a href="#">Orbit smart watch, 44 mm</a></h3>
            <MRatingRow value={4.2} count="(318)" />
            <MSwatches aria-label="Colour" options={[{ value: 'violet', color: '#6c4bf0', label: 'Violet' }, { value: 'rose', color: '#e0247f', label: 'Rose' }]} />
            <MCardActions><MPrice value="$249" /><MButton variant="primary" size="sm" icon="bag">Add</MButton></MCardActions>
          </MCardContent>
        </MCard>
        <MCard as="article" layout="stack">
          <MCardMedia square tone="teal" icon="package" action={<MMediaAction label="Save Cargo backpack" />} />
          <MCardContent>
            <MCardEyebrow>Travel</MCardEyebrow>
            <h3><a href="#">Cargo 28 L backpack</a></h3>
            <MRatingRow value={4.8} count="(92)" />
            <span className="m-text-sm m-text-warning">Only 3 left</span>
            <MCardActions><MPrice value="$89" /><MButton variant="primary" size="sm" icon="bag">Add</MButton></MCardActions>
          </MCardContent>
        </MCard>
        <MCard as="article" layout="stack" disabled>
          <MCardMedia square tone="night" icon="zap" badges={<MBadge>Sold out</MBadge>} />
          <MCardContent>
            <MCardEyebrow>Power</MCardEyebrow>
            <h3><a href="#">Flux 20K power bank</a></h3>
            <MRatingRow value={3.9} count="(57)" />
            <MCardActions><MPrice value="$49" muted /><MButton size="sm" icon="bell">Notify me</MButton></MCardActions>
          </MCardContent>
        </MCard>
      </div>

      <Label className="m-mt-3">Hotel rooms · <code>.m-amenities</code> · <code>.m-score</code> · <code>.m-card-row</code> for result lists</Label>
      <div className="m-grid m-grid-3">
        <MCard as="article" layout="stack">
          <MCardMedia tone="night" icon="bed" badges={<MBadge variant="success" solid>Free cancellation</MBadge>} action={<MMediaAction label="Save Skyline King" />} caption="1 / 14" />
          <MCardContent>
            <div className="m-row m-row-between"><MCardEyebrow>Deluxe · 32nd floor</MCardEyebrow><MScore value="9.2" /></div>
            <h3><a href="#">Skyline King room</a></h3>
            <p><MIcon name="map-pin" /> Bukit Bintang, Kuala Lumpur</p>
            <MAmenities items={[['bed', '1 king'], ['maximize', '38 m²'], ['wifi', 'Wi-Fi'], ['coffee', 'Breakfast']]} />
            <MCardActions><MPrice value="$129" was="$165" unit="/ night" /><MButton variant="primary" size="sm">Reserve</MButton></MCardActions>
          </MCardContent>
        </MCard>
        <MCard as="article" layout="stack">
          <MCardMedia tone="teal" icon="waves" badges={<MBadge variant="solid">Sea view</MBadge>} action={<MMediaAction label="Save Lagoon Suite" defaultPressed />} caption="1 / 22" />
          <MCardContent>
            <div className="m-row m-row-between"><MCardEyebrow>Suite · pool access</MCardEyebrow><MScore value="9.6" /></div>
            <h3><a href="#">Lagoon pool suite</a></h3>
            <p><MIcon name="map-pin" /> Pantai Cenang, Langkawi</p>
            <MAmenities items={[['bed', '1 king + sofa'], ['maximize', '64 m²'], ['waves', 'Pool'], ['car', 'Parking']]} />
            <MCardActions><MPrice value="$310" unit="/ night" /><MButton variant="primary" size="sm">Reserve</MButton></MCardActions>
          </MCardContent>
        </MCard>
        <MCard as="article" layout="stack">
          <MCardMedia tone="amber" icon="mountain" badges={<MBadge variant="warning" solid>2 left</MBadge>} action={<MMediaAction label="Save Highland Twin" />} />
          <MCardContent>
            <div className="m-row m-row-between"><MCardEyebrow>Standard · garden</MCardEyebrow><MScore value="8.4" /></div>
            <h3><a href="#">Highland twin room</a></h3>
            <p><MIcon name="map-pin" /> Tanah Rata, Cameron Highlands</p>
            <MAmenities items={[['bed', '2 single'], ['maximize', '24 m²'], ['wifi', 'Wi-Fi']]} />
            <MCardActions><MPrice value="$68" unit="/ night" /><MButton variant="primary" size="sm">Reserve</MButton></MCardActions>
          </MCardContent>
        </MCard>
      </div>
      <MCard as="article" layout="row" className="m-mt-2">
        <MCardMedia tone="night" icon="bed" badges={<MBadge variant="brand" solid>Genius deal</MBadge>} action={<MMediaAction label="Save Skyline Executive" />} />
        <MCardContent>
          <MCardEyebrow>Executive · club lounge</MCardEyebrow>
          <h3><a href="#">Skyline executive suite</a></h3>
          <MRatingRow value={4.7} count={<>· 812 reviews · <MIcon name="map-pin" /> 0.4 km from KLCC</>} />
          <MAmenities items={[['bed', '1 king'], ['maximize', '52 m²'], ['wifi', 'Wi-Fi'], ['coffee', 'Breakfast'], ['car', 'Valet']]} />
          <p className="m-text-success m-text-sm">Free cancellation until Dec 18 · no prepayment</p>
        </MCardContent>
        <MCardSide>
          <MScore value="9.4" />
          <div>
            <span className="m-muted m-text-xs">3 nights, 2 adults</span>
            <MPrice value="$594" was="$720" wasFirst style={{ justifyContent: 'flex-end' }} />
            <span className="m-muted m-text-xs">+$48 taxes</span>
          </div>
          <MButton variant="primary" iconAfter="arrow-right">See availability</MButton>
        </MCardSide>
      </MCard>

      <div className="m-grid m-grid-3 m-mt-3">
        <div>
          <Label>Cart summary · <code>.m-summary-line</code> · <code>.m-stepper</code></Label>
          <MCard>
            <MCardHeader icon="bag" title="Your cart"><MBadge count style={{ marginLeft: 'auto' }}>2</MBadge></MCardHeader>
            <MSummaryLine
              media={<MCardMedia icon="headphones" />}
              title="Pulse ANC headphones"
              meta="Blue"
              aside={<><span className="m-mono m-text-sm m-text-strong">${159 * qty1}</span><MStepper value={qty1} onChange={setQty1} min={1} max={5} /></>}
            />
            <MSummaryLine
              media={<MCardMedia tone="teal" icon="package" />}
              title="Cargo 28 L backpack"
              meta="Olive"
              aside={<><span className="m-mono m-text-sm m-text-strong">${89 * qty2}</span><MStepper value={qty2} onChange={setQty2} min={1} max={3} /></>}
            />
            <MSummaryTotals items={[
              { label: 'Subtotal', value: '$337.00' },
              { label: 'Shipping', value: 'Free', className: 'm-text-success' },
              { label: 'Tax', value: '$20.22' },
              { label: 'Total', value: '$357.22', total: true },
            ]} />
            <MCardFooter><MButton variant="primary" block icon="lock">Checkout</MButton></MCardFooter>
          </MCard>
        </div>
        <div>
          <Label>Article · whole card is the link</Label>
          <MCard as="article" layout="stack">
            <MCardMedia tone="violet" icon="layers" badges={<MBadge variant="solid">Guide</MBadge>} />
            <MCardContent>
              <MCardEyebrow>Messaging · 6 min read</MCardEyebrow>
              <h3><a href="#">Broadcast listeners: one event, every replica</a></h3>
              <p>When a cache must clear on every web process, not just one. How <code>broadcast: true</code> works under Redis and RabbitMQ.</p>
              <MCardActions><MAvatar size="sm" initials="HI" /><span className="m-text-sm"><strong className="m-text-strong">Humasha Iqra</strong> <span className="m-muted">· Dec 6</span></span></MCardActions>
            </MCardContent>
          </MCard>
        </div>
        <div>
          <Label>Profile · <code>.m-card-profile</code> · <code>.m-card-stats</code></Label>
          <MCard as="article" layout="profile">
            <MCardMedia tone="night" />
            <MAvatar size="lg" initials="HI" status="online" />
            <MCardContent>
              <h3>Humasha Iqra</h3>
              <p>Platform engineer · Kuala Lumpur</p>
              <div className="m-row" style={{ justifyContent: 'center' }}><MBadge variant="brand">core</MBadge><MBadge>queues</MBadge><MBadge>cli</MBadge></div>
              <MCardStats items={[['214', 'Commits'], ['38', 'PRs'], ['4.9', 'Rating']]} />
              <div className="m-row" style={{ justifyContent: 'center' }}>
                <MButton size="sm" icon="message">Message</MButton>
                <MToggleButton variant="primary" size="sm">Follow</MToggleButton>
              </div>
            </MCardContent>
          </MCard>
        </div>
      </div>

      <div className="m-grid m-grid-2 m-mt-3">
        <div>
          <Label>Event ticket · <code>.m-ticket</code></Label>
          <MTicket month="Dec" day="18" weekday="Thu" stub="GA · #0184">
            <MCardEyebrow>Meetup · in person</MCardEyebrow>
            <h3>Megh 1.0 launch night</h3>
            <MAmenities items={[['clock', '19:00 – 22:00'], ['map-pin', 'Common Ground, KL'], ['users', '84 going']]} />
            <MCardActions>
              <MAvatarStack><MAvatar size="sm" initials="HI" /><MAvatar size="sm" tone="dark" initials="JS" /><MAvatar size="sm" tone="red" initials="MK" /></MAvatarStack>
              <MButton variant="primary" size="sm" icon="ticket">Get ticket</MButton>
            </MCardActions>
          </MTicket>
        </div>
        <div>
          <Label>Testimonial · <code>.m-quote-card</code></Label>
          <MQuoteCard
            className="m-m-0"
            rating={5}
            quote="We moved 40 queues from three tools to Megh in a week. Failures now land in one place, and the on-call pager finally sleeps."
            avatar={<MAvatar tone="dark" initials="JS" />}
            name="Jin Song"
            role="Head of platform, Shopline"
          />
        </div>
      </div>

      <Label className="m-mt-3">Empty state</Label>
      <MEmpty className="m-card" icon="inbox" title="No users yet">
        <p className="m-muted">People who sign up will show here.</p>
        <MButton variant="primary" icon="plus">Invite user</MButton>
      </MEmpty>
      <RatingPicker />
    </Section>
  );
}

/** Not in the HTML page: MRating with onChange is the interactive picker. Hidden from the comparison. */
function RatingPicker() {
  const [v, setV] = useState(4);
  return (
    <div hidden data-react-only="">
      <MRating value={v} onChange={setV} size="20px" />
    </div>
  );
}

// ---------- 12 Badges & alerts ----------
export function BadgesSection() {
  const [shown, setShown] = useState(true);
  return (
    <Section id="badges" index={12} title="Badges & alerts">
      <MCard body>
        <Label>Badges</Label>
        <div className="m-row">
          <MBadge>Default</MBadge>
          <MBadge variant="brand">Admin</MBadge>
          <MBadge variant="solid">v0.8.0</MBadge>
          <MBadge variant="success" dot>Active</MBadge>
          <MBadge variant="warning" dot>Pending</MBadge>
          <MBadge variant="accent">New</MBadge>
          <MBadge count variant="accent">9</MBadge>
          <MBadge count variant="solid">24</MBadge>
        </div>
        <Label>Alerts</Label>
        <div className="m-stack">
          <MAlert variant="info" title="Heads up">Megh 0.8.0 is out. Run <code>megh upgrade</code> to update.</MAlert>
          <MAlert variant="success">User saved.</MAlert>
          <MAlert variant="warning">Your session expires in 5 minutes.</MAlert>
          <MAlert variant="danger" icon="x-circle" title="Couldn't save">The email is already taken.</MAlert>
          {shown && <MAlert variant="info" icon="bell" onDismiss={() => setShown(false)}>Dismissible: the × removes it (<code>data-dismiss</code>).</MAlert>}
        </div>
        <Label>Banner</Label>
        <MBanner icon="eye" style={{ borderRadius: 'var(--radius-btn)' }}>
          <span>You're viewing the app as <strong>Humasha Iqra</strong>.</span> <a href="#">Stop</a>
        </MBanner>
        <Label>More badges</Label>
        <div className="m-row">
          <MBadge variant="danger" dot>Failed</MBadge>
          <MBadge variant="brand" className="m-mono">GET</MBadge>
          <MBadge variant="success" className="m-mono">200</MBadge>
          <MBadge variant="warning" className="m-mono">429</MBadge>
          <MBadge variant="danger" className="m-mono">500</MBadge>
        </div>
      </MCard>
    </Section>
  );
}
