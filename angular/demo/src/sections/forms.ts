import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { type CalendarEvent, M_UI, MCalendar, type SelectOption, ToastService } from '@meghjs/meghui-angular';

// ---------- 07 forms ----------

@Component({
  selector: 'sec-forms',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI, FormsModule],
  template: `<section class="kit-section" id="forms">
    <h2><span class="kit-index">07</span> Forms <small>glow focus ring</small></h2>
    <div class="m-grid m-grid-2">
      <m-card>
        <m-card-header title="Create user" />
        <m-card-body class="m-stack">
          <m-field label="Full name" for="f-name"><input mInput id="f-name" placeholder="Jane Doe" /></m-field>
          <m-field label="Email" for="f-email" [error]="emailOk() ? null : 'Enter a valid email address'">
            <m-input-icon icon="mail"><input mInput id="f-email" [invalid]="!emailOk()" [(ngModel)]="email" /></m-input-icon>
          </m-field>
          <m-field label="Role" for="f-role"><select mSelect id="f-role"><option>Member</option><option>Editor</option><option>Admin</option></select></m-field>
          <m-field label="Notes" for="f-bio" help="Only admins see this."><textarea mTextarea id="f-bio" placeholder="Optional"></textarea></m-field>
        </m-card-body>
        <m-card-footer><span mSpacer></span><button mButton>Cancel</button><button mButton variant="primary">Create user</button></m-card-footer>
      </m-card>

      <m-card body class="m-stack">
        <m-field label="Search with a button" group>
          <div mInputGroup><input mInput placeholder="Find a user" /><button mButton variant="solid"><m-icon name="search" /> Search</button></div>
        </m-field>
        <m-field label="Success" group success="Name is available"><input mInput valid value="megh-app" /></m-field>
        <m-field label="Disabled" group><input mInput value="read-only value" disabled /></m-field>
        <m-field label="Checkboxes" group>
          <div class="m-row" style="gap:1rem">
            <m-checkbox label="users.view" [checked]="true" />
            <m-checkbox label="users.edit" [checked]="true" />
            <m-checkbox label="roles.manage" />
          </div>
        </m-field>
        <m-field label="Radios" group>
          <div class="m-row" style="gap:1rem">
            <m-radio name="r" value="monthly" label="Monthly" [(selected)]="billing" />
            <m-radio name="r" value="yearly" label="Yearly" [(selected)]="billing" />
          </div>
        </m-field>
        <m-field label="Switches" group>
          <m-switch label="Email notifications" [checked]="true" />
          <m-switch label="Two-factor authentication" />
        </m-field>
      </m-card>
    </div>

    <p class="kit-label" style="margin-top:1.2rem">Fieldset, addons, sizes, range, tags, upload</p>
    <div class="m-grid m-grid-2">
      <m-card body class="m-stack">
        <fieldset mFieldset legend="Deployment" class="m-stack">
          <div mFieldRow>
            <m-field label="Host" for="f-host" required><div mInputGroup><span mInputAddon>https://</span><input mInput id="f-host" value="shop.example.com" /></div></m-field>
            <m-field label="Port" for="f-port"><div mInputGroup><input mInput id="f-port" value="3000" /><span mInputAddon>tcp</span></div></m-field>
          </div>
          <div class="m-field">
            <label class="m-label" for="f-workers">Worker replicas <span class="m-mono m-text-accent">{{ workers() }}</span></label>
            <input mRange type="range" id="f-workers" min="1" max="16" [value]="workers()" (input)="workers.set($any($event.target).value)" />
          </div>
        </fieldset>
        <div class="m-row">
          <input mInput size="sm" placeholder="Small" style="max-width:140px" />
          <input mInput placeholder="Default" style="max-width:160px" />
          <input mInput size="lg" placeholder="Large" style="max-width:180px" />
        </div>
        <m-field label="Read-only" group><input mInput class="m-mono" value="sk_live_••••••••4f2a" readonly /></m-field>
      </m-card>
      <m-card body class="m-stack">
        <m-field label="Tags" for="f-tags"><m-chip-input id="f-tags" placeholder="Add a tag" [(value)]="tags" /></m-field>
        <m-field label="Chips" group>
          <div class="m-row">
            <m-chip><m-avatar size="sm" initials="HI" /> Humasha</m-chip>
            @if (jin()) {<m-chip removable label="Jin" (remove)="jin.set(false)"><m-avatar size="sm" initials="JS" tone="dark" /> Jin</m-chip>}
            <m-chip>users.view</m-chip>
          </div>
        </m-field>
        <m-field label="Upload" group>
          <m-dropzone accept=".csv" title="Drop a CSV here" hint=".csv up to 10 MB" (files)="toast.success($event[0].name + ' selected')" />
        </m-field>
      </m-card>
    </div>
  </section>`,
})
export class SecForms {
  protected readonly toast = inject(ToastService);
  protected readonly email = signal('jane@');
  protected emailOk(): boolean { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email()); }
  protected readonly billing = signal<unknown>('monthly');
  protected readonly workers = signal('4');
  protected readonly tags = signal(['billing', 'queue']);
  protected readonly jin = signal(true);
}

// ---------- 08 choices ----------

const REGIONS: SelectOption[] = [
  { value: 'ap-southeast-1', label: 'ap-southeast-1', hint: 'Singapore', group: 'Asia Pacific' },
  { value: 'ap-southeast-3', label: 'ap-southeast-3', hint: 'Jakarta', group: 'Asia Pacific' },
  { value: 'ap-southeast-5', label: 'ap-southeast-5', hint: 'Kuala Lumpur', keywords: 'malaysia', group: 'Asia Pacific' },
  { value: 'ap-northeast-1', label: 'ap-northeast-1', hint: 'Tokyo', group: 'Asia Pacific' },
  { value: 'ap-south-1', label: 'ap-south-1', hint: 'Mumbai', keywords: 'india', group: 'Asia Pacific' },
  { value: 'eu-west-1', label: 'eu-west-1', hint: 'Ireland', group: 'Europe' },
  { value: 'eu-central-1', label: 'eu-central-1', hint: 'Frankfurt', keywords: 'germany', group: 'Europe' },
  { value: 'eu-north-1', label: 'eu-north-1', hint: 'Stockholm', disabled: true, group: 'Europe' },
  { value: 'us-east-1', label: 'us-east-1', hint: 'N. Virginia', group: 'Americas' },
  { value: 'us-west-2', label: 'us-west-2', hint: 'Oregon', group: 'Americas' },
  { value: 'sa-east-1', label: 'sa-east-1', hint: 'São Paulo', keywords: 'brazil', group: 'Americas' },
];
const QUEUES: SelectOption[] = ['email', 'reports', 'default', 'webhooks', 'billing', 'search-index', 'thumbnails', 'notifications']
  .map((q) => ({ value: q, label: q }))
  .concat({ value: 'exports', label: 'exports (paused)', disabled: true } as SelectOption);
const OWNERS: SelectOption[] = [['humasha', 'Humasha Iqra'], ['ben', 'Ben Okafor'], ['chen', 'Chen Wei'], ['dana', 'Dana Kowalski'], ['eli', 'Eli Navarro']]
  .map(([value, label]) => ({ value, label, hint: '@' + value }));

@Component({
  selector: 'sec-choices',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI, FormsModule],
  template: `<section class="kit-section" id="choices">
    <h2><span class="kit-index">08</span> Choices <small>checkbox · radio · switch · searchable select</small></h2>
    <div class="m-grid m-grid-3">
      <m-card body>
        <p class="kit-label">Checkbox</p>
        <div mCheckList>
          <m-checkbox label="Send receipts" [checked]="true" />
          <m-checkbox label="Retry failed jobs" />
          <m-checkbox label="Some queues" indeterminate> <span class="m-muted m-text-xs">(indeterminate)</span></m-checkbox>
          <m-checkbox label="Locked on" [checked]="true" [disabled]="true" />
          <m-checkbox label="I accept the terms" invalid> <span class="m-req">*</span></m-checkbox>
          <m-checkbox label="Broadcast listeners" description="Every replica handles the event" [checked]="true" />
        </div>
        <p class="kit-label m-mt-3">Sizes</p>
        <div mCheckList inline>
          <m-checkbox size="sm" label="Small" [checked]="true" />
          <m-checkbox label="Default" [checked]="true" />
          <m-checkbox size="lg" label="Large" [checked]="true" />
        </div>
      </m-card>
      <m-card body>
        <p class="kit-label">Radio</p>
        <div mCheckList role="radiogroup" aria-label="Transport">
          <m-radio name="demo-transport" value="redis" label="Redis" [(selected)]="transport" />
          <m-radio name="demo-transport" value="rabbitmq" label="RabbitMQ" [(selected)]="transport" />
          <m-radio name="demo-transport" value="memory" label="In memory" [(selected)]="transport" />
          <m-radio name="demo-transport" value="kafka" label="Kafka" [disabled]="true"> <m-badge>soon</m-badge></m-radio>
        </div>
        <p class="kit-label m-mt-3">Switch</p>
        <div mCheckList>
          <m-switch label="Run workers at startup" [checked]="true" />
          <m-switch label="Debug logging" />
          <m-switch label="Locked on" [checked]="true" [disabled]="true" />
          <m-switch label="Locked off" [disabled]="true" />
        </div>
      </m-card>
      <m-card body>
        <p class="kit-label">Selectable cards · <code>m-check-card</code></p>
        <div mCheckList>
          <m-check-card name="demo-plan" value="starter" title="Starter" description="1 worker, 10K jobs a day" meta="$0" [(ngModel)]="plan" />
          <m-check-card name="demo-plan" value="team" title="Team" description="5 workers, retries, alerts" meta="$29" [(ngModel)]="plan" />
          <m-check-card name="demo-plan" value="enterprise" title="Enterprise" description="Talk to us" meta="—" disabled />
        </div>
      </m-card>
    </div>

    <div class="m-grid m-grid-2 m-mt-3">
      <m-card>
        <m-card-header title="Select, single"><m-badge>m-search-select</m-badge></m-card-header>
        <form #f="ngForm" class="m-card-body m-stack" (ngSubmit)="submit(f)">
          <m-field label="Region" for="demo-region" required help='Type to search by code, city or country. The "Stockholm" option is disabled.'>
            <m-search-select id="demo-region" name="region" placeholder="Pick a region" clearable required [options]="regions" [(ngModel)]="region" />
          </m-field>
          <m-field for="demo-env" label="Environment">
            <span mLabelExtra> <span class="m-muted m-text-xs">(no search)</span></span>
            <m-search-select id="demo-env" name="env" [searchable]="false" [options]="envs" [(ngModel)]="env" />
          </m-field>
          <div class="m-row-between"><span class="m-muted m-text-sm">The value posts with the form</span><button mButton variant="primary" size="sm">Submit</button></div>
        </form>
      </m-card>
      <m-card>
        <m-card-header title="Select, multiple"><m-badge>multiple</m-badge></m-card-header>
        <m-card-body class="m-stack">
          <m-field label="Queues to watch" for="demo-queues">
            <m-search-select id="demo-queues" name="queues" multiple clearable placeholder="All queues" [options]="queues" [(value)]="watched" />
            <p class="m-help">Chips in the field, Backspace removes the last one, <code>Select all</code> respects the search.</p>
          </m-field>
          <m-field label="Reviewers" for="demo-owners">
            <span mLabelExtra> <span class="m-muted m-text-xs">(at most 2)</span></span>
            <m-search-select id="demo-owners" name="owners" multiple [max]="2" placeholder="Pick up to two" [options]="owners" />
          </m-field>
          <m-field label="Locked" for="demo-locked">
            <m-search-select id="demo-locked" disabled [options]="[{ value: 'us-east-1', label: 'us-east-1' }]" value="us-east-1" />
          </m-field>
        </m-card-body>
      </m-card>
    </div>
  </section>`,
})
export class SecChoices {
  private readonly toast = inject(ToastService);
  protected readonly regions = REGIONS;
  protected readonly queues = QUEUES;
  protected readonly owners = OWNERS;
  protected readonly envs: SelectOption[] = ['production', 'staging', 'preview'].map((v) => ({ value: v, label: v }));
  protected readonly transport = signal<unknown>('redis');
  protected plan: unknown = 'starter';
  protected region: string | null = null;
  protected env = 'staging';
  protected readonly watched = signal<string | string[] | null>(['email', 'reports']);
  protected submit(f: NgForm): void {
    if (f.invalid) { this.toast.show('Pick a region first', { type: 'warning' }); return; }
    this.toast.show('Posted: ' + new URLSearchParams(f.value).toString());
  }
}

// ---------- 09 dates ----------

@Component({
  selector: 'sec-dates',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI, FormsModule],
  template: `<section class="kit-section" id="dates">
    <h2><span class="kit-index">09</span> Date &amp; time <small>m-date-picker · date · date &amp; time · range · time</small></h2>
    <form class="m-card" #f="ngForm" (ngSubmit)="out.set(post(f.value))">
      <m-card-body>
        <div class="m-grid m-grid-3">
          <m-field label="Date" for="dt-date" help="Clear button, today marked with a dot"><m-date-picker id="dt-date" name="due" clearable [(ngModel)]="v.due" /></m-field>
          <m-field label="Date & time" for="dt-datetime" help="Calendar plus hour and minute columns, 15-minute steps"><m-date-picker id="dt-datetime" kind="datetime" name="deploy_at" [step]="900" [(ngModel)]="v.deploy_at" /></m-field>
          <m-field label="Time, 24 h" for="dt-time"><m-date-picker id="dt-time" kind="time" name="backup_at" [step]="1800" [(ngModel)]="v.backup_at" /><p class="m-help"><code>step="1800"</code>: every 30 minutes</p></m-field>
          <m-field label="Stay" for="dt-checkin" required help="Two months, nights counted, quick picks"><m-date-picker id="dt-checkin" kind="range" name="check_in" endName="check_out" presets="future" rangeUnit="night" placeholder="Check-in – check-out" min="2026-12-08" required [(ngModel)]="v.stay" /></m-field>
          <m-field label="Report period" for="dt-from" help="Shortcuts: last 7 days, this month…"><m-date-picker id="dt-from" kind="range" name="from" endName="to" presets="past" max="2026-12-08" [(ngModel)]="v.period" /></m-field>
          <m-field label="Meeting, 12 h" for="dt-time12"><m-date-picker id="dt-time12" kind="time" name="meeting" hour12 [step]="900" [(ngModel)]="v.meeting" /><p class="m-help"><code>hour12</code> adds AM / PM</p></m-field>
          <m-field label="Workdays only" for="dt-weekday" help="Weekends off, week starts Sunday"><m-date-picker id="dt-weekday" name="ship_on" disable="weekends" [weekStart]="0" min="2026-12-08" [(ngModel)]="v.ship_on" /></m-field>
          <m-field label="Another locale" for="dt-locale"><m-date-picker id="dt-locale" name="datum" locale="de-DE" [(ngModel)]="v.datum" /><p class="m-help"><code>locale="de-DE"</code></p></m-field>
          <m-field label="Disabled" for="dt-off"><m-date-picker id="dt-off" [ngModel]="'2026-12-01'" [ngModelOptions]="{ standalone: true }" [disabled]="true" /></m-field>
        </div>
      </m-card-body>
      <m-card-footer><pre class="m-code m-m-0" style="flex:1;white-space:pre-wrap">{{ out() }}</pre><button mButton variant="primary" size="sm">Submit</button></m-card-footer>
    </form>

    <div class="m-grid m-grid-2 m-mt-3" style="align-items:start">
      <div><p class="kit-label">Inline calendar · <code>inline</code></p><m-date-picker inline ariaLabel="Release date" [ngModel]="'2026-12-18'" /></div>
      <div><p class="kit-label">Inline time · <code>inline</code></p><m-date-picker kind="time" inline [step]="300" ariaLabel="Daily digest time" [ngModel]="'09:45'" /></div>
    </div>
    <p class="kit-label m-mt-3">Inline range, one month · <code>oneMonth</code></p>
    <m-date-picker kind="range" inline oneMonth presets="past" ariaLabel="Period" [ngModel]="{ start: '2026-12-01', end: '2026-12-07' }" />
  </section>`,
})
export class SecDates {
  protected readonly v = {
    due: '2026-12-18', deploy_at: '2026-12-18T19:30', backup_at: '02:30', stay: { start: '', end: '' }, period: { start: '2026-11-09', end: '2026-12-08' },
    meeting: '14:15', ship_on: '', datum: '2026-12-24',
  };
  protected readonly out = signal('Submit to see what the form posts');
  protected post(value: Record<string, unknown>): string {
    const p = new URLSearchParams();
    for (const [k, val] of Object.entries(value)) {
      if (val && typeof val === 'object') {
        const r = val as { start: string; end: string };
        const [a, b] = k === 'check_in' ? ['check_in', 'check_out'] : ['from', 'to'];
        p.append(a, r.start ?? '');
        p.append(b, r.end ?? '');
      } else p.append(k, String(val ?? ''));
    }
    return p.toString().replaceAll('&', '\n');
  }
}

// ---------- 10 calendar ----------

const pad = (n: number) => String(n).padStart(2, '0');

@Component({
  selector: 'sec-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [M_UI],
  template: `<section class="kit-section" id="calendar">
    <h2><span class="kit-index">10</span> Calendar <small>m-calendar · month · week · day · agenda</small></h2>
    <div mLayoutAside left>
      <aside class="m-card">
        <m-card-body class="m-stack">
          <button mButton variant="primary" block (click)="add(d(0, '15:00'), false)"><m-icon name="plus" /> New event</button>
          <div>
            <p class="kit-label">Calendars</p>
            <div class="m-cal-legend">
              @for (c of calendars; track c.id) {
                <label><input type="checkbox" [value]="c.id" [checked]="on().has(c.id)" (change)="toggle(c.id)"><span class="m-chart-key" [class]="'m-s-' + c.slot"></span> {{ c.name }}</label>
              }
            </div>
          </div>
          <p class="m-text-sm m-muted">Click an event for details, an empty day or time slot to add one, a date to open its day.</p>
        </m-card-body>
      </aside>
      <m-card><m-calendar [config]="config" (slotClick)="add($event.allDay ? $event.date : $event.start, $event.allDay)" (action)="act($event)" /></m-card>
    </div>
  </section>`,
})
export class SecCalendar {
  private readonly toast = inject(ToastService);
  private readonly cal = viewChild.required(MCalendar);
  private readonly t = new Date();
  protected readonly calendars = [{ id: 'team', name: 'Team', slot: 1 }, { id: 'releases', name: 'Releases', slot: 2 }, { id: 'customers', name: 'Customers', slot: 6 }, { id: 'personal', name: 'Personal', slot: 7 }, { id: 'oncall', name: 'On-call', slot: 3 }];
  protected readonly on = signal(new Set(this.calendars.map((c) => c.id)));
  private n = 0;
  protected d(off: number, hm?: string): string {
    const t = this.t;
    const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + off);
    return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}` + (hm ? 'T' + hm : '');
  }
  private w(day: number, hm?: string): string { return this.d(day - ((this.t.getDay() + 6) % 7), hm); }
  private events(): CalendarEvent[] {
    const w = (a: number, b?: string) => this.w(a, b);
    return [
      { title: 'Stand-up', start: w(0, '09:30'), end: w(0, '09:45'), calendar: 'team', location: 'Huddle room', people: ['Humasha Iqra', 'Jon Sato', 'Mira Khan'] },
      ...[1, 2, 3, 4].map((i) => ({ title: 'Stand-up', start: w(i, '09:30'), end: w(i, '09:45'), calendar: 'team' })),
      { title: 'Sprint planning', start: w(0, '10:30'), end: w(0, '12:00'), calendar: 'team', location: 'Room Nimbus · 3rd floor', notes: 'Bring estimates for the transport layer tickets.' },
      { title: 'Design review: checkout', start: w(1, '14:00'), end: w(1, '15:30'), calendar: 'team', location: 'Zoom', people: ['Humasha Iqra', 'Lena Park'] },
      { title: 'Acme onboarding call', start: w(1, '14:30'), end: w(1, '15:15'), calendar: 'customers', location: 'Google Meet' },
      { title: 'Support sync', start: w(1, '15:00'), end: w(1, '16:00'), calendar: 'customers' },
      { title: 'v0.9.0-next.2', start: w(2), calendar: 'releases', notes: 'Publish to @next, docs at /next/.' },
      { title: 'Focus: queue workers', start: w(2, '13:00'), end: w(2, '17:00'), calendar: 'personal' },
      { title: 'Lunch with Mira', start: w(3, '12:30'), end: w(3, '13:30'), calendar: 'personal', location: 'Kopi & Co.' },
      { title: 'Northwind QBR', start: w(3, '16:00'), end: w(3, '17:00'), calendar: 'customers', location: 'Their office · Level 12', people: ['Humasha Iqra', 'Tom Reyes'] },
      { title: 'Demo day', start: w(4, '15:00'), end: w(4, '16:30'), calendar: 'team', location: 'Main hall' },
      { title: 'On-call: Humasha', start: w(4), end: w(10), calendar: 'oncall' },
      { title: 'Team offsite', start: w(9), end: w(10), calendar: 'team', location: 'Bukit Tinggi' },
      { title: 'Retro', start: w(-3, '16:00'), end: w(-3, '17:00'), calendar: 'team' },
      { title: 'v0.8.1', start: w(-5), calendar: 'releases' },
      { title: 'Dentist', start: w(8, '08:30'), end: w(8, '09:15'), calendar: 'personal' },
      { title: 'Security review', start: w(11, '11:00'), end: w(11, '12:00'), calendar: 'team' },
      { title: 'Globex renewal', start: w(12, '10:00'), end: w(12, '10:30'), calendar: 'customers' },
      { title: 'v0.9.0', start: w(16), calendar: 'releases' },
      { title: 'Hiring panel', start: w(15, '14:00'), end: w(15, '15:00'), calendar: 'team' },
      { title: 'Book club', start: w(17, '19:00'), end: w(17, '20:30'), calendar: 'personal' },
    ] as CalendarEvent[];
  }
  protected readonly config = {
    view: 'month', events: this.events(), calendars: this.calendars,
    actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete', danger: true }],
  } as never;
  protected toggle(id: string): void {
    const next = new Set(this.on());
    if (next.has(id)) next.delete(id); else next.add(id);
    this.on.set(next);
    this.cal().instance()?.filter((e: CalendarEvent) => next.has(e.calendar ?? ''));
  }
  /** A slot gives a Date for a timed slot; events take local 'YYYY-MM-DDTHH:mm' strings. */
  protected add(at: string | Date, allDay: boolean): void {
    const pad = (n: number) => String(n).padStart(2, '0');
    const start = typeof at === 'string' ? at
      : `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}T${pad(at.getHours())}:${pad(at.getMinutes())}`;
    this.cal().instance()?.addEvent({ id: 'new' + ++this.n, title: 'New event', start, allDay, calendar: 'team' } as CalendarEvent);
    this.toast.success('Event added');
  }
  protected act(e: { action: string; event: CalendarEvent }): void {
    if (e.action === 'delete') { this.cal().instance()?.removeEvent(e.event['id'] as string); this.toast.show(`Deleted “${e.event['title']}”`); }
    else this.toast.show(`Edit “${e.event['title']}”`);
  }
}
