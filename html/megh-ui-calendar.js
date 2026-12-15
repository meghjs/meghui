/*
 * Megh UI kit — Futuristic edition: event calendar. v0.3
 *
 * Optional, zero dependencies; styles live in megh-ui-future.css.
 *
 *   const cal = meghCalendar(el, { view: 'week', events: [...] });
 *   <div data-calendar><script type="application/json">{ "events": [...] }</script></div>
 *
 * Event: { id, title, start, end?, allDay?, slot?, calendar?, location?, people?, notes? }
 *   start / end   '2026-12-18T19:00' (timed) or '2026-12-18' (all day; a
 *                 date-only end is inclusive). No end: 1 hour, or 1 day.
 *   slot          1-8 (the chart series colours, in order) or 'success' |
 *                 'warning' | 'danger'; or take it from the event's calendar
 * Config:
 *   view          'month' | 'week' | 'day' | 'agenda' (default month)
 *   views         which views the switcher offers (default all four)
 *   date          the date to show (default today)
 *   calendars     [{ id, name, slot }] for colours and the popover
 *   weekStart     1 = Monday (default), 0 = Sunday
 *   locale, hour12  names and clock (default: <html lang>)
 *   dayStart      hour week / day views scroll to (default 7; today: now)
 *   height        scroll height of week / day views in px (default 560)
 *   maxPerDay     chips per month cell before "+N more" (default 3)
 *   agendaDays    days the agenda covers (default 14)
 *   slotMinutes   click-to-create rounding in week / day (default 30)
 *   actions       buttons in the event popover: [{ id, label, primary? }]
 * Events, bubbling from el:
 *   megh:calendar-event   { event }  a click on an event; preventDefault()
 *                         skips the built-in popover
 *   megh:calendar-slot    { start, end, allDay, date }  a click on empty time
 *   megh:calendar-action  { action, event }  a popover button
 *   megh:calendar-change  { view, date, from, to }  after every render
 * API: setView(v), goto(date), next(), prev(), today(), setEvents(list),
 *   addEvent(e), removeEvent(id), filter(fn | null), destroy(); view, date
 */
(() => {
  if (window.meghCalendar) return;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const I = {
    left: 'm15 18-6-6 6-6', right: 'm9 18 6-6-6-6', x: 'M18 6 6 18M6 6l12 12',
    clock: 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
    pin: 'M20 10c0 5-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 15 4 10a8 8 0 0 1 16 0M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    note: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8',
  };
  const icon = (d, size = 14) => {
    const svg = document.createElementNS(SVGNS, 'svg');
    const a = { class: 'm-icon', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (const k in a) svg.setAttribute(k, a[k]);
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
    return svg;
  };
  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (tag === 'button') n.type = 'button';
    return n;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDT = (s) => {
    if (s instanceof Date) return new Date(s);
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
  };
  const hasTime = (s) => s instanceof Date || /[T ]\d{2}:\d{2}/.test(String(s || ''));
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;
  const SLOTS = new Set(['1', '2', '3', '4', '5', '6', '7', '8', 'other', 'success', 'warning', 'danger']);
  const HOUR_H = 48; // keep in step with --hour-h in the CSS

  function meghCalendar(el, config = {}) {
    if (el._cal) el._cal.destroy();
    const o = { view: 'month', views: ['month', 'week', 'day', 'agenda'], weekStart: 1, dayStart: 7, height: 560, maxPerDay: 3, agendaDays: 14, slotMinutes: 30, actions: [], ...config };
    const locale = o.locale || document.documentElement.lang || undefined;
    const calendars = new Map((o.calendars || []).map((c) => [String(c.id), c]));
    let view = o.views.includes(o.view) ? o.view : o.views[0];
    let cursor = day0(parseDT(o.date) || new Date());
    let events = [];
    let predicate = null;
    let pop = null;
    let popAnchorId = null;

    const F = (opts) => new Intl.DateTimeFormat(locale, opts);
    const fMonth = F({ month: 'long', year: 'numeric' });
    const fDayLong = F({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const fRange = F({ month: 'short', day: 'numeric', year: 'numeric' });
    const fWd = F({ weekday: 'short' });
    const fWdLong = F({ weekday: 'long' });
    const fDayMonth = F({ day: 'numeric', month: 'short' });
    const fTime = F({ hour: 'numeric', minute: '2-digit', hour12: o.hour12 });
    const fHour = F({ hour: 'numeric', hour12: o.hour12 });

    const norm = (e, i) => {
      const start = parseDT(e.start);
      if (!start || !e.title) return null;
      const allDay = e.allDay ?? !hasTime(e.start);
      let end = parseDT(e.end);
      if (!end) end = allDay ? addDays(day0(start), 1) : new Date(start.getTime() + 36e5);
      else if (allDay && !hasTime(e.end)) end = addDays(day0(end), 1); // inclusive end date
      if (allDay) { end = day0(end) <= day0(start) ? addDays(day0(start), 1) : day0(end); }
      if (end <= start) end = new Date(start.getTime() + 30 * 6e4);
      const slot = String(e.slot ?? calendars.get(String(e.calendar))?.slot ?? 1);
      return { ...e, id: String(e.id ?? 'e' + i), start: allDay ? day0(start) : start, end, allDay, slot: SLOTS.has(slot) ? slot : '1' };
    };
    const multiDay = (e) => e.end - e.start > 864e5 || (e.allDay && e.end - e.start >= 864e5 * 2);
    const byStart = (x, y) => (y.allDay - x.allDay) || (multiDay(y) - multiDay(x)) || (x.start - y.start) || (y.end - x.end);
    const visible = () => (predicate ? events.filter(predicate) : events);
    const onDay = (d) => { const a = day0(d), b = addDays(a, 1); return visible().filter((e) => e.start < b && e.end > a).sort(byStart); };
    const weekStartOf = (d) => addDays(d, -((d.getDay() - o.weekStart + 7) % 7));
    const range = () => {
      if (view === 'month') { const from = weekStartOf(new Date(cursor.getFullYear(), cursor.getMonth(), 1)); return [from, addDays(from, 42)]; }
      if (view === 'week') { const from = weekStartOf(cursor); return [from, addDays(from, 7)]; }
      if (view === 'day') return [cursor, addDays(cursor, 1)];
      return [cursor, addDays(cursor, o.agendaDays)];
    };
    const title = () => {
      if (view === 'month') return fMonth.format(cursor);
      if (view === 'day') return fDayLong.format(cursor);
      const [a, b] = range();
      const last = addDays(b, -1);
      return fRange.formatRange ? fRange.formatRange(a, last) : `${fRange.format(a)} – ${fRange.format(last)}`;
    };
    const timeText = (e) => {
      if (e.allDay) {
        const last = addDays(e.end, -1);
        return same(e.start, last) ? 'All day' : `All day · ${fRange.formatRange ? fRange.formatRange(e.start, last) : fRange.format(e.start) + ' – ' + fRange.format(last)}`;
      }
      return `${fTime.format(e.start)} – ${fTime.format(e.end)}`;
    };

    // ----- skeleton: toolbar + body -----
    el.textContent = '';
    el.classList.add('m-cal-host');
    const root = make('div', 'm-cal');
    const bar = make('div', 'm-cal-toolbar');
    const todayBtn = make('button', 'm-btn m-btn-sm', 'Today');
    const prevBtn = make('button', 'm-btn m-btn-sm m-btn-icon');
    const nextBtn = make('button', 'm-btn m-btn-sm m-btn-icon');
    prevBtn.append(icon(I.left, 16));
    nextBtn.append(icon(I.right, 16));
    const titleEl = make('h3', 'm-cal-title');
    titleEl.setAttribute('aria-live', 'polite');
    const nav = make('div', 'm-row');
    nav.append(todayBtn, make('span', 'm-btn-group'), titleEl);
    nav.children[1].append(prevBtn, nextBtn);
    const seg = make('nav', 'm-segmented');
    seg.setAttribute('aria-label', 'View');
    const VIEW_NAMES = { month: 'Month', week: 'Week', day: 'Day', agenda: 'Agenda' };
    for (const v of o.views) { const b = make('button', null, VIEW_NAMES[v] || v); b.dataset.view = v; seg.append(b); }
    bar.append(nav, make('span', 'm-spacer'), seg);
    const body = make('div', 'm-cal-body');
    root.append(bar, body);
    el.append(root);

    // ----- views -----
    const chip = (e, d, withTime) => {
      const b = make('button', `m-cal-event m-s-${e.slot} ${e.allDay || multiDay(e) && d ? 'is-allday' : 'is-timed'}`);
      b.dataset.id = e.id;
      if (d && (e.allDay || multiDay(e))) {
        if (e.start < day0(d)) b.classList.add('is-continued');
        if (e.end > addDays(day0(d), 1)) b.classList.add('is-continues');
      }
      if (withTime && !e.allDay && !multiDay(e)) b.append(make('span', 'm-cal-event-time', fTime.format(e.start)));
      b.append(make('span', 'm-cal-event-title', e.title));
      b.setAttribute('aria-label', `${e.title}, ${timeText(e)}${e.location ? ', ' + e.location : ''}`);
      return b;
    };
    const renderMonth = () => {
      const [from] = range();
      const today = day0(new Date());
      const grid = make('div', 'm-cal-month');
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', fMonth.format(cursor));
      const head = make('div', 'm-cal-weekdays');
      head.setAttribute('role', 'row');
      for (let i = 0; i < 7; i++) {
        const d = addDays(from, i);
        const c = make('div', 'm-cal-wd', fWd.format(d));
        c.setAttribute('role', 'columnheader');
        c.title = fWdLong.format(d);
        head.append(c);
      }
      grid.append(head);
      for (let w = 0; w < 6; w++) {
        const row = make('div', 'm-cal-week');
        row.setAttribute('role', 'row');
        for (let i = 0; i < 7; i++) {
          const d = addDays(from, w * 7 + i);
          const list = onDay(d);
          const cell = make('div', 'm-cal-day');
          cell.setAttribute('role', 'gridcell');
          cell.dataset.date = iso(d);
          if (d.getMonth() !== cursor.getMonth()) cell.classList.add('is-outside');
          if (same(d, today)) cell.classList.add('is-today');
          if (isWeekend(d)) cell.classList.add('is-weekend');
          const num = make('button', 'm-cal-date', d.getDate() === 1 ? fDayMonth.format(d) : String(d.getDate()));
          num.dataset.goto = iso(d);
          num.setAttribute('aria-label', `${fDayLong.format(d)}${list.length ? `, ${list.length} event${list.length > 1 ? 's' : ''}` : ''}`);
          if (same(d, today)) num.setAttribute('aria-current', 'date');
          const box = make('div', 'm-cal-events');
          const fit = list.length > o.maxPerDay ? o.maxPerDay - 1 : o.maxPerDay;
          list.slice(0, fit).forEach((e) => box.append(chip(e, d, true)));
          if (list.length > fit) { const more = make('button', 'm-cal-more', `+${list.length - fit} more`); more.dataset.more = iso(d); box.append(more); }
          cell.append(num, box);
          row.append(cell);
        }
        grid.append(row);
      }
      body.append(grid);
    };
    const layout = (list, d) => {
      // Overlapping events share the column: greedy columns per cluster.
      const a = day0(d).getTime(), b = addDays(day0(d), 1).getTime();
      const segs = list.map((e) => ({ e, s: Math.max(e.start.getTime(), a), t: Math.min(e.end.getTime(), b) })).sort((x, y) => x.s - y.s || y.t - x.t);
      const out = [];
      let cluster = [], cols = [], clusterEnd = -Infinity;
      const flush = () => { cluster.forEach((c) => { c.n = cols.length; }); out.push(...cluster); cluster = []; cols = []; clusterEnd = -Infinity; };
      for (const sg of segs) {
        if (cluster.length && sg.s >= clusterEnd) flush();
        let col = cols.findIndex((end) => end <= sg.s);
        if (col < 0) { col = cols.length; cols.push(sg.t); } else cols[col] = sg.t;
        sg.col = col;
        cluster.push(sg);
        clusterEnd = Math.max(clusterEnd, sg.t);
      }
      flush();
      // Cascade: each column starts further right but reaches past its share,
      // so titles stay readable; later columns sit on top (z-index).
      return out.map((sg) => {
        const left = sg.n > 1 ? (sg.col / sg.n) * 0.85 : 0;
        const width = sg.n > 1 && sg.col < sg.n - 1 ? Math.min(1 - left, 1.7 / sg.n) : 1 - left;
        return { e: sg.e, top: ((sg.s - a) / 36e5) * HOUR_H, height: ((sg.t - sg.s) / 36e5) * HOUR_H - 2, left, width, n: sg.n, z: sg.col + 1 };
      });
    };
    const nowTop = () => { const n = new Date(); return ((n.getHours() * 60 + n.getMinutes()) / 60) * HOUR_H; };
    const renderTime = (days) => {
      const [from] = range();
      const today = day0(new Date());
      const tg = make('div', 'm-cal-tg');
      tg.style.setProperty('--days', days);
      const head = make('div', 'm-cal-tg-head');
      head.append(make('div', 'm-cal-gutter'));
      const allRow = make('div', 'm-cal-tg-allday');
      allRow.append(make('div', 'm-cal-gutter', 'all-day'));
      const scroller = make('div', 'm-cal-tg-body');
      scroller.style.maxHeight = o.height + 'px';
      const inner = make('div', 'm-cal-tg-inner');
      const hours = make('div', 'm-cal-gutter m-cal-hours');
      for (let h = 1; h < 24; h++) { const l = make('span', 'm-cal-hour', fHour.format(new Date(2000, 0, 1, h))); l.style.top = h * HOUR_H + 'px'; hours.append(l); }
      inner.append(hours);
      let hasToday = false;
      for (let i = 0; i < days; i++) {
        const d = addDays(from, i);
        const isToday = same(d, today);
        hasToday ||= isToday;
        const h = make('button', 'm-cal-tg-day' + (isToday ? ' is-today' : ''));
        h.dataset.goto = iso(d);
        h.setAttribute('aria-label', fDayLong.format(d));
        h.append(make('span', 'm-cal-tg-wd', fWd.format(d)), make('span', 'm-cal-tg-num', String(d.getDate())));
        head.append(h);
        const list = onDay(d);
        const ad = make('div', 'm-cal-tg-allday-cell');
        ad.dataset.date = iso(d);
        list.filter((e) => e.allDay || multiDay(e)).forEach((e) => ad.append(chip(e, d, false)));
        allRow.append(ad);
        const col = make('div', 'm-cal-col' + (isToday ? ' is-today' : '') + (isWeekend(d) ? ' is-weekend' : ''));
        col.dataset.date = iso(d);
        col.setAttribute('aria-label', fDayLong.format(d));
        for (const { e, top, height, left, width, n, z } of layout(list.filter((x) => !x.allDay && !multiDay(x)), d)) {
          const b = chip(e, null, false);
          b.classList.replace('is-timed', 'm-cal-block');
          b.style.top = top + 'px';
          b.style.height = Math.max(height, 20) + 'px';
          b.style.left = `calc(${left * 100}% + 2px)`;
          b.style.width = `calc(${width * 100}% - 4px)`;
          b.style.zIndex = z;
          if (height < 34) b.classList.add('is-short');
          else b.append(make('span', 'm-cal-event-time', n > 2 ? fTime.format(e.start) : `${fTime.format(e.start)} – ${fTime.format(e.end)}`));
          if (height >= 70 && e.location && n < 3) b.append(make('span', 'm-cal-event-loc', e.location));
          col.append(b);
        }
        if (isToday) { const line = make('div', 'm-cal-now'); line.style.top = nowTop() + 'px'; line.setAttribute('aria-hidden', 'true'); col.append(line); }
        inner.append(col);
      }
      scroller.append(inner);
      tg.append(head, allRow, scroller);
      body.append(tg);
      scroller.scrollTop = Math.max(0, (hasToday ? new Date().getHours() - 2 : o.dayStart) * HOUR_H - 10);
    };
    const renderAgenda = () => {
      const [from, to] = range();
      const today = day0(new Date());
      const list = make('div', 'm-cal-agenda');
      for (let d = from; d < to; d = addDays(d, 1)) {
        const evs = onDay(d);
        if (!evs.length) continue;
        const day = make('section', 'm-cal-agenda-day' + (same(d, today) ? ' is-today' : ''));
        const h = make('button', 'm-cal-agenda-date');
        h.dataset.goto = iso(d);
        h.setAttribute('aria-label', fDayLong.format(d));
        h.append(make('strong', null, String(d.getDate())), make('span', null, `${fWd.format(d)} · ${F({ month: 'short' }).format(d)}`));
        const ul = make('div', 'm-cal-agenda-list');
        for (const e of evs) {
          const r = make('button', `m-cal-agenda-item m-s-${e.slot}`);
          r.dataset.id = e.id;
          r.append(make('span', 'm-cal-agenda-time', e.allDay || multiDay(e) ? 'All day' : fTime.format(e.start)), make('span', 'm-chart-key'), make('span', 'm-cal-agenda-title', e.title));
          if (e.location) r.append(make('span', 'm-cal-agenda-loc', e.location));
          r.setAttribute('aria-label', `${e.title}, ${timeText(e)}${e.location ? ', ' + e.location : ''}`);
          ul.append(r);
        }
        day.append(h, ul);
        list.append(day);
      }
      if (!list.children.length) {
        const empty = make('div', 'm-cal-empty');
        empty.append(make('strong', null, 'Nothing scheduled'), make('span', null, `${fRange.format(from)} – ${fRange.format(addDays(to, -1))}`));
        list.append(empty);
      }
      body.append(list);
    };

    const render = () => {
      closePop(false);
      titleEl.textContent = title();
      prevBtn.setAttribute('aria-label', `Previous ${view === 'agenda' ? o.agendaDays + ' days' : view}`);
      nextBtn.setAttribute('aria-label', `Next ${view === 'agenda' ? o.agendaDays + ' days' : view}`);
      seg.querySelectorAll('button').forEach((b) => { const on = b.dataset.view === view; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      body.textContent = '';
      body.dataset.view = view;
      if (view === 'month') renderMonth();
      else if (view === 'week') renderTime(7);
      else if (view === 'day') renderTime(1);
      else renderAgenda();
      const [a, b] = range();
      el.dispatchEvent(new CustomEvent('megh:calendar-change', { bubbles: true, detail: { view, date: iso(cursor), from: iso(a), to: iso(addDays(b, -1)) } }));
    };
    const step = (dir) => {
      if (view === 'month') {
        const y = cursor.getFullYear(), m = cursor.getMonth() + dir;
        cursor = new Date(y, m, Math.min(cursor.getDate(), new Date(y, m + 1, 0).getDate()));
      } else cursor = addDays(cursor, (view === 'week' ? 7 : view === 'day' ? 1 : o.agendaDays) * dir);
      render();
    };

    // ----- popovers -----
    const closePop = (refocus) => {
      if (!pop) return;
      pop.remove();
      pop = null;
      if (refocus && popAnchorId) root.querySelector(popAnchorId)?.focus();
    };
    const place = (p, anchor) => {
      root.append(p);
      const rr = root.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
      const pw = p.offsetWidth, ph = p.offsetHeight;
      let left = ar.right - rr.left + 8, top = ar.top - rr.top;
      if (left + pw > rr.width) left = ar.left - rr.left - pw - 8;
      if (left < 0) { left = Math.min(Math.max(0, ar.left - rr.left), rr.width - pw); top = ar.bottom - rr.top + 6; }
      top = Math.max(0, Math.min(top, rr.height - ph - 4));
      p.style.left = left + 'px';
      p.style.top = top + 'px';
      pop = p;
      popAnchorId = anchor.dataset.id ? `[data-id="${CSS.escape(anchor.dataset.id)}"]` : anchor.dataset.more ? `[data-more="${anchor.dataset.more}"]` : null;
      p.focus({ preventScroll: true });
    };
    const shell = (label) => {
      closePop(false);
      const p = make('div', 'm-cal-pop');
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-label', label);
      p.tabIndex = -1;
      const x = make('button', 'm-btn m-btn-ghost m-btn-icon m-btn-sm m-cal-pop-close');
      x.setAttribute('aria-label', 'Close');
      x.append(icon(I.x, 15));
      x.addEventListener('click', () => closePop(true));
      p.append(x);
      return p;
    };
    const openEvent = (e, anchor) => {
      const go = el.dispatchEvent(new CustomEvent('megh:calendar-event', { bubbles: true, cancelable: true, detail: { event: e } }));
      if (!go) return;
      const p = shell(e.title);
      p.classList.add('m-s-' + e.slot);
      p.append(make('h4', null, e.title));
      const meta = make('ul', 'm-cal-pop-meta');
      const line = (d, text) => { const li = make('li'); li.append(icon(d), make('span', null, text)); meta.append(li); };
      line(I.clock, `${e.allDay ? fDayLong.format(e.start) : fDayLong.format(e.start)} · ${timeText(e)}`);
      if (e.location) line(I.pin, e.location);
      if (e.people?.length) line(I.users, e.people.join(', '));
      const cal = calendars.get(String(e.calendar));
      if (cal) line(I.cal, cal.name);
      if (e.notes) line(I.note, e.notes);
      p.append(meta);
      if (o.actions.length) {
        const foot = make('div', 'm-cal-pop-foot');
        for (const a of o.actions) {
          const b = make('button', 'm-btn m-btn-sm ' + (a.primary ? 'm-btn-primary' : a.danger ? 'm-btn-danger-light' : ''), a.label);
          b.addEventListener('click', () => { closePop(false); el.dispatchEvent(new CustomEvent('megh:calendar-action', { bubbles: true, detail: { action: a.id, event: e } })); });
          foot.append(b);
        }
        p.append(foot);
      }
      place(p, anchor);
    };
    const openMore = (d, anchor) => {
      const p = shell(fDayLong.format(d));
      p.classList.add('m-cal-pop-day');
      const h = make('button', 'm-cal-pop-date');
      h.dataset.goto = iso(d);
      h.append(make('span', null, fWd.format(d)), make('strong', null, String(d.getDate())));
      const box = make('div', 'm-cal-events');
      onDay(d).forEach((e) => box.append(chip(e, d, true)));
      p.append(h, box);
      p.addEventListener('click', (ev) => {
        const c = ev.target.closest('[data-id]');
        if (c) { const e = events.find((x) => x.id === c.dataset.id); if (e) openEvent(e, anchor); }
        const g = ev.target.closest('[data-goto]');
        if (g) { cursor = day0(parseDT(g.dataset.goto)); if (o.views.includes('day')) view = 'day'; render(); }
      });
      place(p, anchor);
    };

    // ----- input -----
    todayBtn.addEventListener('click', () => api.today());
    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    seg.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) api.setView(b.dataset.view); });
    const slotEvent = (start, end, allDay) => el.dispatchEvent(new CustomEvent('megh:calendar-slot', { bubbles: true, detail: { start, end, allDay, date: iso(start) } }));
    body.addEventListener('click', (e) => {
      const ev = e.target.closest('[data-id]');
      if (ev) { const item = events.find((x) => x.id === ev.dataset.id); if (item) openEvent(item, ev); return; }
      const g = e.target.closest('[data-goto]');
      if (g) { cursor = day0(parseDT(g.dataset.goto)); if (o.views.includes('day')) view = 'day'; render(); return; }
      const more = e.target.closest('[data-more]');
      if (more) { openMore(parseDT(more.dataset.more), more); return; }
      const col = e.target.closest('.m-cal-col');
      if (col) {
        const mins = Math.floor((((e.clientY - col.getBoundingClientRect().top) / HOUR_H) * 60) / o.slotMinutes) * o.slotMinutes;
        const start = new Date(parseDT(col.dataset.date).getTime() + mins * 6e4);
        slotEvent(start, new Date(start.getTime() + 36e5), false);
        return;
      }
      const cell = e.target.closest('.m-cal-day, .m-cal-tg-allday-cell');
      if (cell) { const d = parseDT(cell.dataset.date); slotEvent(d, addDays(d, 1), true); }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopPropagation(); closePop(true); }
    });
    const outside = (e) => { if (pop && !pop.contains(e.target) && !e.target.closest?.('[data-id], [data-more]')) closePop(false); };
    document.addEventListener('pointerdown', outside);
    const timer = setInterval(() => { root.querySelectorAll('.m-cal-now').forEach((l) => { l.style.top = nowTop() + 'px'; }); }, 60000);

    const api = {
      el,
      get view() { return view; },
      get date() { return iso(cursor); },
      setView(v) { if (o.views.includes(v)) { view = v; render(); } },
      goto(d) { cursor = day0(parseDT(d) || new Date()); render(); },
      next() { step(1); },
      prev() { step(-1); },
      today() { cursor = day0(new Date()); render(); },
      setEvents(list) { events = (list || []).map(norm).filter(Boolean); render(); },
      addEvent(e) {
        const n = norm(e, events.length + Date.now());
        if (!n) return null;
        events.push(n);
        render();
        root.querySelectorAll(`[data-id="${CSS.escape(n.id)}"]`).forEach((b) => b.classList.add('is-new'));
        return n;
      },
      removeEvent(id) { events = events.filter((e) => e.id !== String(id)); render(); },
      filter(fn) { predicate = fn || null; render(); },
      destroy() { clearInterval(timer); document.removeEventListener('pointerdown', outside); el.textContent = ''; delete el._cal; },
    };
    el._cal = api;
    events = (o.events || []).map(norm).filter(Boolean);
    render();
    return api;
  }

  window.meghCalendar = meghCalendar;
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    const list = node.matches('[data-calendar]') ? [node] : node.querySelectorAll('[data-calendar]');
    list.forEach((el) => {
      if (el._cal) return;
      const json = el.querySelector('script[type="application/json"]');
      let cfg = {};
      try { cfg = json ? JSON.parse(json.textContent) : {}; } catch (err) { console.error('data-calendar: bad JSON', err); }
      meghCalendar(el, cfg);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan(document.body));
  else scan(document.body);
  new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach(scan); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
