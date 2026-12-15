import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MAvatar, MBadge, MButton, MCalendar, MCard, MCardBody, MCardFooter, MCardHeader, MCheckbox, MCheckCard, MCheckList,
  MChip, MChipInput, MCode, MDatePicker, MDownloadItem, MDownloadList, MDropzone, MField, MFieldRow, MFieldset,
  MGrid, MImporter, MInput, MInputAddon, MInputGroup, MLayoutAside, MRadio, MRange, MSearchSelect, MSelect, MSwitch,
  MTable, MTextarea, MUploader, download, parseCsv, useToast,
  type CalendarEvent, type CalendarInstance, type CsvParseResult, type ImporterInstance, type SearchSelectOption,
  type UploaderInstance,
} from '@meghjs/meghui-react';
import { Label, Section, localDate } from '../kit';

/** A two-column "Markup / What it does" reference table, as under each HTML section. */
function RefTable({ head = ['Markup', 'What it does'], rows }: { head?: [string, string]; rows: Array<[string, React.ReactNode]> }) {
  return (
    <MCard className="m-mt-3">
      <MTable
        compact
        columns={[
          { key: 'k', label: head[0], className: 'm-mono' },
          { key: 'v', label: head[1], render: (r) => r.v as React.ReactNode },
        ]}
        rows={rows.map(([k, v], i) => ({ id: i, k, v }))}
      />
    </MCard>
  );
}

// ---------- 07 Forms ----------
export function FormsSection() {
  const toast = useToast();
  const [workers, setWorkers] = useState(4);
  const [tags, setTags] = useState(['billing', 'queue']);
  const [jin, setJin] = useState(true);
  return (
    <Section id="forms" index={7} title="Forms" small="glow focus ring">
      <MGrid cols={2}>
        <MCard>
          <MCardHeader title="Create user" />
          <MCardBody className="m-stack">
            <MField label="Full name" htmlFor="f-name"><MInput placeholder="Jane Doe" /></MField>
            <MField label="Email" htmlFor="f-email" error="Enter a valid email address" helpAs="span"><MInput icon="mail" defaultValue="jane@" /></MField>
            <MField label="Role" htmlFor="f-role"><MSelect options={['Member', 'Editor', 'Admin']} /></MField>
            <MField label="Notes" htmlFor="f-bio" help="Only admins see this." helpAs="span"><MTextarea placeholder="Optional" /></MField>
          </MCardBody>
          <MCardFooter><span className="m-spacer" /><MButton>Cancel</MButton><MButton variant="primary">Create user</MButton></MCardFooter>
        </MCard>

        <MCard body className="m-stack">
          <MField label="Search with a button">
            <MInputGroup><MInput placeholder="Find a user" /><MButton variant="solid" icon="search">Search</MButton></MInputGroup>
          </MField>
          <MField label="Success" success="Name is available" helpAs="span"><MInput valid defaultValue="megh-app" /></MField>
          <MField label="Disabled"><MInput defaultValue="read-only value" disabled /></MField>
          <MField label="Checkboxes" group>
            <div className="m-row" style={{ gap: '1rem' }}>
              <MCheckbox defaultChecked label="users.view" />
              <MCheckbox defaultChecked label="users.edit" />
              <MCheckbox label="roles.manage" />
            </div>
          </MField>
          <MField label="Radios" group>
            <div className="m-row" style={{ gap: '1rem' }}>
              <MRadio name="r" defaultChecked label="Monthly" />
              <MRadio name="r" label="Yearly" />
            </div>
          </MField>
          <MField label="Switches" group>
            <MSwitch defaultChecked label="Email notifications" />
            <MSwitch label="Two-factor authentication" />
          </MField>
        </MCard>
      </MGrid>

      <Label style={{ marginTop: '1.2rem' }}>Fieldset, addons, sizes, range, tags, upload</Label>
      <MGrid cols={2}>
        <MCard body className="m-stack">
          <MFieldset legend="Deployment" className="m-stack">
            <MFieldRow>
              <MField label="Host" required htmlFor="f-host">
                <MInputGroup><MInputAddon>https://</MInputAddon><MInput defaultValue="shop.example.com" /></MInputGroup>
              </MField>
              <MField label="Port" htmlFor="f-port">
                <MInputGroup><MInput defaultValue="3000" /><MInputAddon>tcp</MInputAddon></MInputGroup>
              </MField>
            </MFieldRow>
            <MField label={<>Worker replicas <span className="m-mono m-text-accent">{workers}</span></>} htmlFor="f-workers">
              <MRange min={1} max={16} value={workers} onChange={(e) => setWorkers(Number(e.target.value))} />
            </MField>
          </MFieldset>
          <div className="m-row">
            <MInput size="sm" placeholder="Small" style={{ maxWidth: 140 }} />
            <MInput placeholder="Default" style={{ maxWidth: 160 }} />
            <MInput size="lg" placeholder="Large" style={{ maxWidth: 180 }} />
          </div>
          <MField label="Read-only"><MInput className="m-mono" defaultValue="sk_live_••••••••4f2a" readOnly /></MField>
        </MCard>
        <MCard body className="m-stack">
          <MField label="Tags" htmlFor="f-tags"><MChipInput value={tags} onChange={setTags} placeholder="Add a tag" /></MField>
          <MField label="Chips" group>
            <div className="m-row">
              <MChip><MAvatar size="sm" initials="HI" /> Humasha</MChip>
              {jin && <MChip onRemove={() => setJin(false)} removeLabel="Remove Jin"><MAvatar size="sm" tone="dark" initials="JS" /> Jin </MChip>}
              <MChip>users.view</MChip>
            </div>
          </MField>
          <MField label="Upload" group>
            <MDropzone accept=".csv" onFiles={(f) => toast.success(`${f[0].name} selected`)}>
              <span><strong>Drop a CSV here</strong> or click to choose one</span>
              <span className="m-text-xs m-mono">.csv up to 10 MB</span>
            </MDropzone>
          </MField>
        </MCard>
      </MGrid>
    </Section>
  );
}

// ---------- 08 Choices ----------
const REGIONS: SearchSelectOption[] = [
  ...([['ap-southeast-1', 'Singapore'], ['ap-southeast-3', 'Jakarta'], ['ap-southeast-5', 'Kuala Lumpur', 'malaysia'], ['ap-northeast-1', 'Tokyo'], ['ap-south-1', 'Mumbai', 'india']] as const)
    .map(([v, h, k]) => ({ value: v, label: v, hint: h, keywords: k, group: 'Asia Pacific' })),
  { value: 'eu-west-1', label: 'eu-west-1', hint: 'Ireland', group: 'Europe' },
  { value: 'eu-central-1', label: 'eu-central-1', hint: 'Frankfurt', keywords: 'germany', group: 'Europe' },
  { value: 'eu-north-1', label: 'eu-north-1', hint: 'Stockholm', disabled: true, group: 'Europe' },
  { value: 'us-east-1', label: 'us-east-1', hint: 'N. Virginia', group: 'Americas' },
  { value: 'us-west-2', label: 'us-west-2', hint: 'Oregon', group: 'Americas' },
  { value: 'sa-east-1', label: 'sa-east-1', hint: 'São Paulo', keywords: 'brazil', group: 'Americas' },
];
const QUEUES: SearchSelectOption[] = [
  ...['email', 'reports', 'default', 'webhooks', 'billing', 'search-index', 'thumbnails', 'notifications'].map((q) => ({ value: q, label: q })),
  { value: 'exports', label: 'exports (paused)', disabled: true },
];
const OWNERS: SearchSelectOption[] = [['humasha', 'Humasha Iqra'], ['ben', 'Ben Okafor'], ['chen', 'Chen Wei'], ['dana', 'Dana Kowalski'], ['eli', 'Eli Navarro']]
  .map(([v, l]) => ({ value: v, label: l, hint: `@${v}` }));

export function ChoicesSection() {
  const toast = useToast();
  return (
    <Section id="choices" index={8} title="Choices" small="checkbox · radio · switch · searchable select">
      <MGrid cols={3}>
        <MCard body>
          <Label>Checkbox</Label>
          <MCheckList>
            <MCheckbox defaultChecked label="Send receipts" />
            <MCheckbox label="Retry failed jobs" />
            <MCheckbox indeterminate label={<>Some queues <span className="m-muted m-text-xs">(indeterminate)</span></>} />
            <MCheckbox defaultChecked disabled label="Locked on" />
            <MCheckbox aria-invalid="true" label={<>I accept the terms <span className="m-req">*</span></>} />
            <MCheckbox defaultChecked label="Broadcast listeners" description="Every replica handles the event" />
          </MCheckList>
          <Label className="m-mt-3">Sizes</Label>
          <MCheckList inline>
            <MCheckbox size="sm" defaultChecked label="Small" />
            <MCheckbox defaultChecked label="Default" />
            <MCheckbox size="lg" defaultChecked label="Large" />
          </MCheckList>
        </MCard>
        <MCard body>
          <Label>Radio</Label>
          <MCheckList role="radiogroup" aria-label="Transport">
            <MRadio name="demo-transport" defaultChecked label="Redis" />
            <MRadio name="demo-transport" label="RabbitMQ" />
            <MRadio name="demo-transport" label="In memory" />
            <MRadio name="demo-transport" disabled label={<>Kafka <MBadge>soon</MBadge></>} />
          </MCheckList>
          <Label className="m-mt-3">Switch</Label>
          <MCheckList>
            <MSwitch defaultChecked label="Run workers at startup" />
            <MSwitch label="Debug logging" />
            <MSwitch defaultChecked disabled label="Locked on" />
            <MSwitch disabled label="Locked off" />
          </MCheckList>
        </MCard>
        <MCard body>
          <Label>Selectable cards · <code>.m-check-card</code></Label>
          <MCheckList>
            <MCheckCard name="demo-plan" defaultChecked title="Starter" description="1 worker, 10K jobs a day" meta="$0" />
            <MCheckCard name="demo-plan" title="Team" description="5 workers, retries, alerts" meta="$29" />
            <MCheckCard name="demo-plan" disabled title="Enterprise" description="Talk to us" meta="—" />
          </MCheckList>
        </MCard>
      </MGrid>

      <MGrid cols={2} className="m-mt-3">
        <MCard>
          <MCardHeader title="Select, single"><MBadge>data-select</MBadge></MCardHeader>
          <form
            className="m-card-body m-stack"
            id="demo-select-form"
            onSubmit={(e) => { e.preventDefault(); toast('Posted: ' + new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString()); }}
          >
            <MField label="Region" required htmlFor="demo-region" help={'Type to search by code, city or country. The "Stockholm" option is disabled.'}>
              <MSearchSelect name="region" clearable placeholder="Pick a region" options={REGIONS} />
            </MField>
            <MField label={<>Environment <span className="m-muted m-text-xs">(no search)</span></>} htmlFor="demo-env">
              <MSearchSelect name="env" searchable={false} defaultValue="staging" options={['production', 'staging', 'preview'].map((v) => ({ value: v, label: v }))} />
            </MField>
            <div className="m-row-between"><span className="m-muted m-text-sm">The real &lt;select&gt; posts with the form</span><MButton type="submit" variant="primary" size="sm">Submit</MButton></div>
          </form>
        </MCard>
        <MCard>
          <MCardHeader title="Select, multiple"><MBadge>multiple</MBadge></MCardHeader>
          <MCardBody className="m-stack">
            <MField label="Queues to watch" htmlFor="demo-queues" help={<>Chips in the field, Backspace removes the last one, <code>Select all</code> respects the search.</>}>
              <MSearchSelect multiple name="queues" clearable placeholder="All queues" defaultValue={['email', 'reports']} options={QUEUES} />
            </MField>
            <MField label={<>Reviewers <span className="m-muted m-text-xs">(at most 2)</span></>} htmlFor="demo-owners">
              <MSearchSelect multiple name="owners" max={2} placeholder="Pick up to two" options={OWNERS} />
            </MField>
            <MField label="Locked" htmlFor="demo-locked">
              <MSearchSelect disabled defaultValue="us-east-1" options={[{ value: 'us-east-1', label: 'us-east-1' }]} />
            </MField>
          </MCardBody>
        </MCard>
      </MGrid>
      <RefTable rows={[
        ['input[type=checkbox|radio]', <>Megh look everywhere, no class needed; <code>indeterminate</code>, <code>disabled</code>, <code>aria-invalid</code>. Add <code>.m-native</code> to opt out</>],
        ['.m-check / .m-check-desc / .m-check-sm / .m-check-lg', 'Label wrapper, a second line, sizes'],
        ['.m-check-list (.is-inline)', 'Stack or row of choices'],
        ['.m-check-card', <>Selectable card around a radio or checkbox; <code>.m-check-meta</code> on the right</>],
        ['.m-switch > input + .m-track', 'On/off toggle'],
        ['select[data-select]', <>Searchable select (needs <code>megh-ui-future.js</code>); add <code>multiple</code> for chips</>],
        ['data-search="false" · data-clearable · data-placeholder · data-max · data-chips · data-empty', 'Turn search off, a clear button, empty text, a selection limit, chips shown before "+N more", the no-match text'],
        ['option data-hint · data-keywords', 'Grey text on the right · extra words to match; search covers the label, hint and keywords'],
        ['meghSelect(el).refresh()', 'Re-read the options after you change them in code'],
      ]} />
    </Section>
  );
}

// ---------- 09 Date & time ----------
export function DatesSection() {
  const [out, setOut] = useState('Submit to see what the form posts');
  return (
    <Section id="dates" index={9} title="Date & time" small="megh-ui-pickers.js · date · date & time · range · time">
      <form
        className="m-card"
        id="demo-dates"
        onSubmit={(e) => { e.preventDefault(); setOut(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString().replaceAll('&', '\n')); }}
      >
        <MCardBody>
          <MGrid cols={3}>
            <MField label="Date" htmlFor="dt-date" help="Clear button, today marked with a dot">
              <MDatePicker name="due" clearable defaultValue="2026-12-18" />
            </MField>
            <MField label="Date & time" htmlFor="dt-datetime" help="Calendar plus hour and minute columns, 15-minute steps">
              <MDatePicker kind="datetime" name="deploy_at" defaultValue="2026-12-18T19:30" step={900} />
            </MField>
            <MField label="Time, 24 h" htmlFor="dt-time" help={<><code>step="1800"</code>: every 30 minutes</>}>
              <MDatePicker kind="time" name="backup_at" defaultValue="02:30" step={1800} />
            </MField>
            <MField label="Stay" required htmlFor="dt-checkin" help="Two months, hover previews the stay, counts nights, past days off">
              <MDatePicker kind="range" name="check_in" endName="check_out" presets="future" rangeUnit="night" placeholder="Check-in – check-out" min="2026-12-08" />
            </MField>
            <MField label="Report period" htmlFor="dt-from" help="Shortcuts: last 7 days, this month…">
              <MDatePicker kind="range" name="from" endName="to" presets="past" defaultValue="2026-11-09" endValue="2026-12-08" max="2026-12-08" />
            </MField>
            <MField label="Meeting, 12 h" htmlFor="dt-time12" help={<><code>data-hour12</code> adds AM / PM</>}>
              <MDatePicker kind="time" name="meeting" hour12 defaultValue="14:15" step={900} />
            </MField>
            <MField label="Workdays only" htmlFor="dt-weekday" help="Weekends off, week starts Sunday">
              <MDatePicker name="ship_on" disable="weekends" weekStart={0} min="2026-12-08" />
            </MField>
            <MField label="Another locale" htmlFor="dt-locale" help={<><code>data-locale="de-DE"</code></>}>
              <MDatePicker name="datum" locale="de-DE" defaultValue="2026-12-24" />
            </MField>
            <MField label="Disabled" htmlFor="dt-off">
              <MDatePicker defaultValue="2026-12-01" disabled />
            </MField>
          </MGrid>
        </MCardBody>
        <MCardFooter>
          <MCode code={out} className="m-m-0" style={{ flex: 1, whiteSpace: 'pre-wrap' }} />
          <MButton type="submit" variant="primary" size="sm">Submit</MButton>
        </MCardFooter>
      </form>

      <MGrid cols={2} className="m-mt-3" style={{ alignItems: 'start' }}>
        <div><Label>Inline calendar · <code>data-inline</code></Label><MDatePicker inline defaultValue="2026-12-18" aria-label="Release date" /></div>
        <div><Label>Inline time · <code>data-inline</code></Label><MDatePicker kind="time" inline defaultValue="09:45" step={300} aria-label="Daily digest time" /></div>
      </MGrid>
      <Label className="m-mt-3">Inline range, one month · <code>data-one-month</code></Label>
      <MDatePicker kind="range" inline oneMonth presets="past" defaultValue="2026-12-01" endValue="2026-12-07" aria-label="Period" />

      <RefTable rows={[
        ['input[type=date][data-picker]', <>Date. The native input keeps the ISO value (<code>2026-12-18</code>); <code>min</code>, <code>max</code>, <code>required</code> work</>],
        ['input[type=datetime-local][data-picker]', <>Date and time; <code>step</code> sets the minute step</>],
        ['input[type=time][data-picker]', <>Hour and minute columns; <code>data-hour12</code> for AM / PM</>],
        ['data-picker="range" data-range-end="id"', <>Start input + end input, two months; <code>data-range-unit="night"</code>, <code>data-one-month</code></>],
        ['data-presets="past" | "future"', 'Range shortcuts: last 7 days, this month… or tonight, this weekend…'],
        ['data-inline · data-clearable · data-placeholder', 'Always-open calendar, a clear button, empty text'],
        ['data-week-start="0" · data-locale · data-disable="weekends"', 'Sunday first, names in another language, no weekends'],
        ['meghPicker(input).refresh()', 'Re-read the value after you set the native input in code'],
      ]} />
    </Section>
  );
}

// ---------- 10 Calendar ----------
const CALENDARS = [
  { id: 'team', name: 'Team', slot: 1 }, { id: 'releases', name: 'Releases', slot: 2 }, { id: 'customers', name: 'Customers', slot: 6 },
  { id: 'personal', name: 'Personal', slot: 7 }, { id: 'oncall', name: 'On-call', slot: 3 },
];
/** Events placed around today so the showcase never looks empty; dates from local parts. */
function calendarEvents(): CalendarEvent[] {
  const t = new Date();
  const d = (off: number, hm?: string) => localDate(new Date(t.getFullYear(), t.getMonth(), t.getDate() + off)) + (hm ? 'T' + hm : '');
  const mon = (t.getDay() + 6) % 7;
  const w = (day: number, hm?: string) => d(day - mon, hm);
  return [
    { title: 'Stand-up', start: w(0, '09:30'), end: w(0, '09:45'), calendar: 'team', location: 'Huddle room', people: ['Humasha Iqra', 'Jon Sato', 'Mira Khan'] },
    { title: 'Stand-up', start: w(1, '09:30'), end: w(1, '09:45'), calendar: 'team' },
    { title: 'Stand-up', start: w(2, '09:30'), end: w(2, '09:45'), calendar: 'team' },
    { title: 'Stand-up', start: w(3, '09:30'), end: w(3, '09:45'), calendar: 'team' },
    { title: 'Stand-up', start: w(4, '09:30'), end: w(4, '09:45'), calendar: 'team' },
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

export function CalendarSection() {
  const toast = useToast();
  const cal = useRef<CalendarInstance | null>(null);
  const events = useMemo(calendarEvents, []);
  const [on, setOn] = useState(() => new Set(CALENDARS.map((c) => c.id)));
  const n = useRef(0);
  useEffect(() => {
    cal.current?.filter((e) => on.has(String(e.calendar)));
  }, [on]);
  const add = (start: string, allDay: boolean) => {
    cal.current?.addEvent({ id: 'new' + ++n.current, title: 'New event', start, allDay, calendar: 'team' } as CalendarEvent);
    toast.success('Event added');
  };
  const today = () => { const t = new Date(); return localDate(t) + 'T15:00'; };
  return (
    <Section id="calendar" index={10} title="Calendar" small="megh-ui-calendar.js · month · week · day · agenda">
      <MLayoutAside left>
        <MCard as="aside">
          <MCardBody className="m-stack">
            <MButton variant="primary" block icon="plus" onClick={() => add(today(), false)}>New event</MButton>
            <div>
              <Label>Calendars</Label>
              <div className="m-cal-legend">
                {CALENDARS.map((c) => (
                  <label key={c.id}>
                    <input
                      type="checkbox"
                      value={c.id}
                      checked={on.has(c.id)}
                      onChange={(e) => setOn((s) => { const x = new Set(s); if (e.target.checked) x.add(c.id); else x.delete(c.id); return x; })}
                    />
                    <span className={`m-chart-key m-s-${c.slot}`} /> {c.name}
                  </label>
                ))}
              </div>
            </div>
            <p className="m-text-sm m-muted">Click an event for details, an empty day or time slot to add one, a date to open its day.</p>
          </MCardBody>
        </MCard>
        <MCard>
          <MCalendar
            ref={cal}
            config={{ view: 'month', calendars: CALENDARS, actions: [{ id: 'edit', label: 'Edit', primary: true }, { id: 'delete', label: 'Delete', danger: true }] } as never}
            events={events}
            onSlotClick={(d) => add(d.allDay ? d.date : localDate(d.start) + 'T' + d.start.toTimeString().slice(0, 5), d.allDay)}
            onAction={(d) => {
              if (d.action === 'delete') { cal.current?.removeEvent(d.event.id as string); toast(`Deleted “${d.event.title}”`); }
              else toast(`Edit “${d.event.title}”`);
            }}
          />
        </MCard>
      </MLayoutAside>
      <RefTable head={['Markup / JS', 'What it does']} rows={[
        ['meghCalendar(el, { view, events, calendars })', <>Builds the calendar. Views: <code>month</code>, <code>week</code>, <code>day</code>, <code>agenda</code>; <code>views</code> limits the switcher</>],
        ['<div data-calendar><script type="application/json">', 'No script call: config as JSON inside the element'],
        ['{ title, start, end, allDay, calendar, slot }', <>An event. <code>'2026-12-18T19:00'</code> is timed, <code>'2026-12-18'</code> all day (date-only end is inclusive). Colour is a chart slot 1–8, from the event or its calendar</>],
        ['location, people, notes', <>Shown in the event popover; <code>actions: [&#123; id, label, primary, danger &#125;]</code> adds buttons</>],
        ['megh:calendar-event / -slot / -action / -change', <>Click on an event (cancel to skip the popover), on empty time, on a popover button; after every render with the visible <code>from</code>–<code>to</code></>],
        ['cal.setEvents() · addEvent() · removeEvent() · filter(fn)', <>Load a range from the server on <code>-change</code>, add, remove, filter by calendar</>],
        ['cal.setView() · goto(date) · next() · prev() · today()', 'Drive it from your own controls'],
        ['weekStart · locale · hour12 · maxPerDay · height', <>Monday first by default, names from <code>Intl</code>, "+N more" after 3 per day, week / day scroll height</>],
      ]} />
    </Section>
  );
}

// ---------- 15 Upload & download ----------
const SAMPLE = ['Full name,E-mail,Department,Role,Start date,Seats,Notes',
  'Humasha Iqra,humasha@example.com,Platform,Admin,2026-03-14,3,lead',
  'Jon Sato,jon@example.com,Mobile,editor,2026-04-02,1,',
  '"Khan, Mira",mira@example,Data,Viewer,2026-05-20,2,"says ""hi"""',
  'Lena Park,lena@example.com,Design,Owner,2026-06-01,1,',
  ',tom@example.com,Billing,Viewer,2026-06-11,two,',
  'Ava Chen,ava@example.com,Platform,Editor,2026-07-30,4,',
  'Noor Ali,noor@example.com,Support,viewer,not yet,1,',
  'Sam Okafor,sam@example.com,Mobile,Editor,2026-08-08,2,',
  'Priya Das,priya@example.com,Data,Admin,2026-09-15,5,',
  'Leo Rossi,leo@example.com,Design,Viewer,2026-10-01,1,',
  'Maya Cohen,maya@example.com,Platform,Editor,2026-10-20,2,'].join('\n');
const CSV_START = 'name;city;note\n"Iqra, Humasha";Dhaka;"says ""hi"""\nJon Sato;Osaka;\nMira Khan;Lahore;"two\nlines"';
const PEOPLE = [['Humasha Iqra', 'humasha@example.com', 'Admin'], ['Jon Sato', 'jon@example.com', 'Editor'], ['Mira Khan', 'mira@example.com', 'Viewer']]
  .map(([name, email, role]) => ({ name, email, role }));

/** A fake server: progress over ~1.5 s, rejects on abort. */
const fakeUpload = (fail: boolean) => (_file: File, { onProgress, signal }: { onProgress: (p: number) => void; signal: AbortSignal }) => new Promise((resolve, reject) => {
  let p = 0;
  const t = setInterval(() => {
    p += 0.04 + Math.random() * 0.08;
    if (fail && p > 0.6) { clearInterval(t); reject(new Error('Server said 500 · try again')); return; }
    if (p >= 1) { clearInterval(t); resolve({ id: Math.random().toString(36).slice(2, 8) }); return; }
    onProgress(p);
  }, 90);
  signal?.addEventListener('abort', () => { clearInterval(t); reject(new DOMException('Cancelled', 'AbortError')); });
});

interface Export { id: string; name: string; meta: string; sheet?: boolean; icon?: 'file' | 'code'; kind: string; progress?: number }

export function FilesSection() {
  const toast = useToast();
  const failRef = useRef(false);
  const count = useRef(0);
  const up = useRef<UploaderInstance | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const imp = useRef<ImporterInstance | null>(null);
  const [log, setLog] = useState('No uploads yet');
  const [formOut, setFormOut] = useState('');
  const [exports, setExports] = useState<Export[]>([
    { id: 'csv', name: 'users.csv', meta: '140 rows · CSV · today 09:12', sheet: true, kind: 'csv' },
    { id: 'json', name: 'users.json', meta: '140 records · JSON · today 09:12', icon: 'code', kind: 'json' },
    { id: 'tsv', name: 'users.tsv', meta: 'For spreadsheets · TSV', sheet: true, kind: 'tsv' },
  ]);
  const [csvText, setCsvText] = useState(CSV_START);
  const [csv, setCsv] = useState<CsvParseResult | null>(null);
  useEffect(() => { let live = true; parseCsv(csvText).then((r) => { if (live) setCsv(r); }); return () => { live = false; }; }, [csvText]);

  const fake = (name: string, type: string, size: number) => new File([new Uint8Array(size)], name, { type });
  const newExport = () => {
    const id = 'r' + Date.now();
    setExports((xs) => [{ id, name: 'usage-report.txt', meta: 'Preparing… 0%', kind: 'report', progress: 0 }, ...xs]);
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + 9);
      setExports((xs) => xs.map((x) => (x.id === id ? { ...x, progress: p, meta: p < 100 ? `Preparing… ${p}%` : 'Ready · TXT · just now' } : x)));
      if (p >= 100) clearInterval(t);
    }, 120);
  };
  const dl = (kind: string) => {
    if (kind === 'report') download('Report generated ' + new Date().toISOString() + '\n', 'usage-report.txt');
    else download(PEOPLE, 'users.' + kind);
  };

  return (
    <Section id="files" index={15} title="Upload & download" small="megh-ui-files.js · drag & drop · progress · CSV import · exports">
      <MGrid cols={2}>
        <div>
          <div className="m-row" style={{ justifyContent: 'space-between' }}>
            <Label className="m-m-0">Uploader · <code>[data-uploader]</code> · progress, retry, cancel</Label>
            <MSwitch className="m-text-sm" label="Fail some" onChange={(e) => { failRef.current = e.target.checked; }} />
          </div>
          <MCard body className="m-mt-1">
            <MUploader
              ref={up}
              title="Drop files here, paste, or browse"
              name="files"
              accept="image/*,.pdf,.csv,.zip"
              maxSize="5MB"
              maxFiles={6}
              multiple
              upload={(file, ctx) => fakeUpload(failRef.current && count.current++ % 2 === 1)(file, ctx)}
              onDone={(d) => setLog(`${d.files.length} uploaded`)}
              onError={(d) => setLog(`${(d.file as File).name}: ${String(d.error)}`)}
            />
            <div className="m-row m-mt-2">
              <MButton size="sm" icon="plus" onClick={() => up.current?.add([
                fake('team-offsite.jpg', 'image/jpeg', 1_840_000), fake('invoice-1043.pdf', 'application/pdf', 220_000),
                fake('users-export.csv', 'text/csv', 48_000), fake('release-0.9.0.zip', 'application/zip', 3_900_000),
                fake('screen-recording.mov', 'video/quicktime', 9_400_000), fake('raw-photos.zip', 'application/zip', 12_000_000),
              ])}>Add sample files</MButton>
              <span className="m-spacer" /><span className="m-text-sm m-muted">{log}</span>
            </div>
          </MCard>
        </div>
        <div>
          <Label>In a form · no <code>data-url</code>: files go with the submit</Label>
          <form ref={formRef} className="m-card m-card-body m-stack" onSubmit={(e) => e.preventDefault()}>
            {/* the kit page uses bare <label>s here (no .m-label) */}
            <div className="m-field"><label htmlFor="up-subject">Subject</label><MInput id="up-subject" defaultValue="Invoice 1043 is wrong" /></div>
            <div className="m-field">
              <label>Attachments</label>
              <MUploader compact icon="paperclip" title="Attach files" name="attachments" maxFiles={3} maxSize="2MB" multiple />
            </div>
            <div className="m-row"><span className="m-spacer" /><MButton variant="primary" type="submit" onClick={() => {
              const input = formRef.current?.querySelector<HTMLInputElement>('input[name="attachments"]');
              const files = [...(input?.files ?? [])];
              setFormOut(files.length ? `The form would send: ${files.map((f) => f.name).join(', ')}` : 'No attachments: drop or browse some first.');
            }}>Send</MButton></div>
            <p className="m-text-sm m-muted m-m-0">{formOut}</p>
          </form>
        </div>
      </MGrid>

      <div className="m-row m-mt-3" style={{ justifyContent: 'space-between' }}>
        <Label className="m-m-0">CSV import · <code>meghImport(el, &#123; fields, onImport &#125;)</code> · upload → match columns → review → import</Label>
        <MButton size="sm" icon="file" onClick={() => { imp.current?.reset(); imp.current?.loadText(SAMPLE, 'team-members.csv'); }}>Use a sample file</MButton>
      </div>
      <MImporter
        ref={imp}
        className="m-mt-1"
        entity="users"
        templateName="users-template"
        templateRow={{ name: 'Humasha Iqra', email: 'humasha@example.com', role: 'Admin', team: 'Platform', joined: '2026-03-14', seats: 3 }}
        fields={[
          { key: 'name', label: 'Name', required: true, aliases: ['full name', 'user'] },
          { key: 'email', label: 'Email', required: true, type: 'email', aliases: ['e-mail', 'mail'] },
          { key: 'role', label: 'Role', type: 'enum', options: ['Admin', 'Editor', 'Viewer'] },
          { key: 'team', label: 'Team', aliases: ['department', 'group'] },
          { key: 'joined', label: 'Joined', type: 'date', aliases: ['start date', 'created'] },
          { key: 'seats', label: 'Seats', type: 'number' },
        ]}
        onImport={(rows, { onProgress, signal }) => new Promise((resolve, reject) => {
          let done = 0;
          const t = setInterval(() => {
            done = Math.min(rows.length, done + Math.ceil(rows.length / 18));
            onProgress(done / rows.length);
            if (done >= rows.length) { clearInterval(t); resolve({ created: rows.length - 2, updated: 2 }); }
          }, 80);
          signal?.addEventListener('abort', () => { clearInterval(t); reject(new DOMException('Cancelled', 'AbortError')); });
        })}
        onDone={(d) => toast.success(`Imported ${d.rows.length} users`)}
      />

      <MGrid cols={2} className="m-mt-3">
        <div>
          <Label>Downloads page · prepared exports</Label>
          <MCard>
            <MCardHeader title="Exports" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <MButton size="sm" variant="primary" icon="plus" onClick={newExport}>New export</MButton>
            </MCardHeader>
            <MDownloadList>
              {exports.map((x) => (
                <MDownloadItem key={x.id} name={x.name} meta={x.meta} sheet={x.sheet} icon={x.icon} progress={x.progress} onDownload={() => dl(x.kind)} />
              ))}
            </MDownloadList>
          </MCard>
        </div>
        <div>
          <Label>CSV parser · <code>meghCsv.parse</code> · edit the text</Label>
          <MCard body className="m-stack">
            <MTextarea
              className="m-input"
              style={{ fontFamily: 'var(--mono)', fontSize: '12.5px' }}
              rows={5}
              spellCheck={false}
              aria-label="CSV text"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
            <p className="m-text-sm m-muted m-m-0">{csv && `${csv.rows.length} rows · separator ${csv.delimiter === '\t' ? 'tab' : `"${csv.delimiter}"`} detected`}</p>
            <MTable
              compact
              style={{ maxHeight: 160, overflow: 'auto' }}
              columns={(csv?.headers ?? []).map((h, k) => ({ key: String(k), label: h, render: (r: Record<string, unknown>) => <span style={{ whiteSpace: 'pre-line' }}>{String(r[k] ?? '')}</span> }))}
              rows={(csv?.rows ?? []).map((r, i) => ({ ...r, id: i }) as Record<string, unknown>)}
            />
          </MCard>
        </div>
      </MGrid>
    </Section>
  );
}
