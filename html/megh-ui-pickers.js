/*
 * Megh UI kit — Futuristic edition: date & time pickers. v0.3
 *
 * Optional, zero dependencies; styles live in megh-ui-future.css. It
 * enhances native inputs, which keep holding the value (ISO format), so
 * form posts, min / max, required, reset and v-model keep working, and
 * without this file the browser's own picker still works.
 *
 *   <input type="date" data-picker>                     date
 *   <input type="datetime-local" data-picker>           date + time
 *   <input type="time" data-picker step="900">          time (step in seconds)
 *   <input type="date" data-picker="range" data-range-end="to-id">
 *   <input type="date" id="to-id">                      range: start + end
 *
 * Options (attributes on the data-picker input):
 *   data-inline            always-open calendar, no field
 *   data-placeholder="…"   text while empty
 *   data-clearable         × button in the field
 *   data-week-start="0"    Sunday first (default Monday)
 *   data-locale="en-GB"    month / day names (default: <html lang>)
 *   data-hour12            12-hour clock with AM / PM
 *   data-disable="weekends"
 *   data-presets="past"    range shortcuts: Today, Last 7 days, This month…
 *   data-presets="future"  range shortcuts: Tonight, This weekend, Next week
 *   data-range-unit="night" range count in nights (default: days)
 *   data-one-month         range with one month instead of two
 *
 * Keyboard: arrows move a day / week, PageUp / PageDown a month (with
 * Shift a year), Home / End the week, Enter picks, Esc closes; the month
 * title switches to a month, then year grid.
 *
 *   meghPicker(input) → { open(), close(), refresh() }  refresh() after you
 *   set the native input's value in code. New inputs are found by itself.
 */
(() => {
  if (window.meghPicker) return;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const I = {
    cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    clock: 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
    left: 'm15 18-6-6 6-6',
    right: 'm9 18 6-6-6-6',
    x: 'M18 6 6 18M6 6l12 12',
  };
  const icon = (d, size) => {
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
  const parse = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const parseTime = (s) => { const m = /(\d{1,2}):(\d{2})/.exec(s || ''); return m ? [+m[1], +m[2]] : null; };
  const same = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const firstOf = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
  const addMonths = (d, n) => {
    const r = new Date(d.getFullYear(), d.getMonth() + n, 1);
    r.setDate(Math.min(d.getDate(), new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
    return r;
  };
  const daysBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const todayDate = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

  let openPicker = null;
  let seq = 0;

  function meghPicker(input) {
    if (!(input instanceof HTMLInputElement)) return null;
    if (input._dp) return input._dp;
    const kind = input.dataset.picker === 'range' ? 'range'
      : input.type === 'datetime-local' ? 'datetime'
      : input.type === 'time' ? 'time' : 'date';
    const endInput = kind === 'range' ? document.getElementById(input.dataset.rangeEnd || '') : null;
    const locale = input.dataset.locale || document.documentElement.lang || undefined;
    const weekStart = input.dataset.weekStart != null ? Number(input.dataset.weekStart) : 1;
    const hour12 = input.hasAttribute('data-hour12');
    const inline = input.hasAttribute('data-inline');
    const minuteStep = input.step && Number(input.step) >= 60 ? Math.round(Number(input.step) / 60) : 5;
    let months = 1; // set per render: a range shows two, one on phones or with data-one-month
    const unit = input.dataset.rangeUnit || 'day';
    const id = 'dp' + ++seq;

    const fmtMonth = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
    const fmtMonthShort = new Intl.DateTimeFormat(locale, { month: 'short' });
    const fmtWeekday = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const fmtLong = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const fmtShort = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    const fmtShortNoYear = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    const fmtTime = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', hour12 });

    // ----- DOM: wrapper, hidden natives, field button, popover -----
    let root = input.parentElement;
    if (!root.classList.contains('m-dp')) { root = make('div', 'm-dp'); input.before(root); root.append(input); }
    if (endInput && endInput.parentElement !== root) root.append(endInput);
    root.classList.add('m-dp-kind-' + kind); // not dp-time: that's the time panel inside
    if (inline) root.classList.add('is-inline');
    for (const el of [input, endInput]) {
      if (!el) continue;
      el.classList.add('m-dp-native');
      el.tabIndex = -1;
      el.setAttribute('aria-hidden', 'true');
    }
    const label = input.id ? document.querySelector(`label[for="${CSS.escape(input.id)}"]`) : null;
    if (label) label.id ||= id + '-label';

    let trigger = null, valueEl = null, countEl = null, clearBtn = null;
    if (!inline) {
      trigger = make('button', 'm-dp-trigger');
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', id + '-pop');
      valueEl = make('span', 'm-dp-value');
      valueEl.id = id + '-value';
      if (label) {
        trigger.setAttribute('aria-labelledby', `${label.id} ${valueEl.id}`);
        label.addEventListener('click', (e) => { e.preventDefault(); trigger.focus(); });
      }
      trigger.append(icon(kind === 'time' ? I.clock : I.cal, 16), valueEl);
      if (kind === 'range') { countEl = make('span', 'm-dp-count'); trigger.append(countEl); }
      root.append(trigger);
      if (input.hasAttribute('data-clearable')) {
        clearBtn = make('button', 'm-dp-clear');
        clearBtn.setAttribute('aria-label', 'Clear');
        clearBtn.append(icon(I.x, 13));
        root.append(clearBtn);
      }
    }
    const pop = make('div', 'm-dp-pop');
    pop.id = id + '-pop';
    pop.setAttribute('role', inline ? 'group' : 'dialog');
    pop.setAttribute('aria-label', label?.textContent.trim() || (kind === 'time' ? 'Choose a time' : 'Choose a date'));
    root.append(pop);

    // ----- state -----
    let sel = null, selEnd = null, time = null, hover = null;
    let view = firstOf(todayDate()), focusDay = todayDate(), mode = 'days';
    const readNative = () => {
      sel = parse(input.value);
      selEnd = endInput ? parse(endInput.value) : null;
      time = kind === 'time' ? parseTime(input.value) : kind === 'datetime' ? parseTime(input.value.split('T')[1]) : null;
    };
    const minD = () => parse(input.min);
    const maxD = () => parse((endInput && endInput.max) || input.max);
    const isOff = (d) => {
      const lo = minD(), hi = maxD();
      if ((lo && d < lo) || (hi && d > hi)) return true;
      return input.dataset.disable === 'weekends' && (d.getDay() === 0 || d.getDay() === 6);
    };

    const setNative = (el, v) => {
      if (!el || el.value === v) return;
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const timeText = (t) => fmtTime.format(new Date(2000, 0, 1, t[0], t[1]));
    const countText = () => {
      if (!sel || !selEnd) return '';
      const n = daysBetween(sel, selEnd) + (unit === 'night' ? 0 : 1);
      return `${n} ${unit}${n === 1 ? '' : 's'}`;
    };
    const commit = () => {
      if (kind === 'date') setNative(input, sel ? iso(sel) : '');
      else if (kind === 'datetime') setNative(input, sel ? `${iso(sel)}T${pad(time?.[0] ?? 0)}:${pad(time?.[1] ?? 0)}` : '');
      else if (kind === 'time') setNative(input, time ? `${pad(time[0])}:${pad(time[1])}` : '');
      else {
        // end first, so a listener on the start input sees a consistent pair
        setNative(endInput, selEnd ? iso(selEnd) : '');
        setNative(input, sel ? iso(sel) : '');
      }
      showValue();
    };
    const showValue = () => {
      let text = '';
      if (kind === 'date' && sel) text = fmtShort.format(sel);
      else if (kind === 'datetime' && sel) text = fmtShort.format(sel) + (time ? ' · ' + timeText(time) : '');
      else if (kind === 'time' && time) text = timeText(time);
      else if (kind === 'range' && sel) {
        const sameYear = selEnd && sel.getFullYear() === selEnd.getFullYear();
        text = selEnd ? `${(sameYear ? fmtShortNoYear : fmtShort).format(sel)} – ${fmtShort.format(selEnd)}` : `${fmtShort.format(sel)} – …`;
      }
      root.classList.toggle('has-value', !!text);
      if (!valueEl) return;
      const ph = input.dataset.placeholder || { date: 'Pick a date', datetime: 'Pick date & time', time: 'Pick a time', range: 'Start – end' }[kind];
      valueEl.textContent = text || ph;
      valueEl.classList.toggle('is-placeholder', !text);
      if (countEl) { countEl.textContent = countText(); countEl.hidden = !countEl.textContent; }
      if (clearBtn) clearBtn.hidden = !text || input.disabled;
    };

    // ----- rendering -----
    const navBtn = (dir, label) => {
      const b = make('button', 'm-dp-nav');
      b.dataset.key = dir < 0 ? 'prev' : 'next';
      b.setAttribute('aria-label', label);
      b.append(icon(dir < 0 ? I.left : I.right, 16));
      b.addEventListener('click', () => shift(dir));
      return b;
    };
    const shift = (dir) => {
      if (mode === 'days') { view = addMonths(view, dir); focusDay = addMonths(focusDay, dir); }
      else if (mode === 'months') view = new Date(view.getFullYear() + dir, view.getMonth(), 1);
      else view = new Date(view.getFullYear() + dir * 12, view.getMonth(), 1);
      render();
    };
    const monthGrid = (v) => {
      const grid = make('div', 'm-dp-grid');
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', fmtMonth.format(v));
      const head = make('div', 'm-dp-weekdays');
      head.setAttribute('role', 'row');
      for (let i = 0; i < 7; i++) {
        const c = make('span', 'm-dp-wd', fmtWeekday.format(new Date(2024, 0, 7 + ((weekStart + i) % 7)))); // Jan 7 2024 is a Sunday
        c.setAttribute('role', 'columnheader');
        head.append(c);
      }
      grid.append(head);
      const offset = (v.getDay() - weekStart + 7) % 7;
      let d = addDays(v, -offset);
      const today = todayDate();
      for (let w = 0; w < 6; w++) {
        const row = make('div', 'm-dp-row');
        row.setAttribute('role', 'row');
        for (let i = 0; i < 7; i++, d = addDays(d, 1)) {
          const cell = make('button', 'm-dp-day', String(d.getDate()));
          cell.setAttribute('role', 'gridcell');
          cell.tabIndex = -1;
          const outside = d.getMonth() !== v.getMonth();
          if (outside) {
            cell.classList.add('is-outside');
            if (months > 1) { cell.classList.add('is-hidden'); cell.disabled = true; cell.setAttribute('aria-hidden', 'true'); row.append(cell); continue; }
          }
          cell.dataset.date = iso(d);
          cell.setAttribute('aria-label', fmtLong.format(d));
          if (same(d, today)) { cell.classList.add('is-today'); cell.setAttribute('aria-current', 'date'); }
          if (isOff(d)) { cell.disabled = true; cell.classList.add('is-disabled'); }
          if (kind !== 'range') {
            const on = same(d, sel);
            cell.classList.toggle('is-selected', on);
            cell.setAttribute('aria-selected', String(on));
          }
          if (same(d, focusDay) && !outside) { cell.tabIndex = 0; cell.dataset.focus = ''; }
          row.append(cell);
        }
        grid.append(row);
      }
      return grid;
    };
    const pickGrid = (items) => {
      const g = make('div', 'm-dp-months');
      for (const [text, key, selected, current, onPick] of items) {
        const b = make('button', null, text);
        b.dataset.key = key;
        if (selected) { b.classList.add('is-selected'); b.dataset.focus = ''; }
        if (current) b.classList.add('is-current');
        b.addEventListener('click', onPick);
        g.append(b);
      }
      return g;
    };
    const calendar = () => {
      const wrap = make('div', 'm-dp-cal');
      const head = make('div', 'm-dp-head');
      head.append(navBtn(-1, mode === 'days' ? 'Previous month' : mode === 'months' ? 'Previous year' : 'Previous years'));
      const y0 = Math.floor(view.getFullYear() / 12) * 12;
      const titles = mode === 'days' ? Array.from({ length: months }, (_, m) => fmtMonth.format(addMonths(view, m)))
        : [mode === 'months' ? String(view.getFullYear()) : `${y0} – ${y0 + 11}`];
      titles.forEach((t, i) => {
        const b = make('button', 'm-dp-title', t);
        b.dataset.key = 'title' + i;
        b.setAttribute('aria-live', 'polite');
        b.setAttribute('aria-label', `${t}, ${mode === 'years' ? 'back to days' : 'choose ' + (mode === 'days' ? 'month' : 'year')}`);
        b.addEventListener('click', () => { mode = mode === 'days' ? 'months' : mode === 'months' ? 'years' : 'days'; render(); });
        head.append(b);
      });
      head.append(navBtn(1, mode === 'days' ? 'Next month' : mode === 'months' ? 'Next year' : 'Next years'));
      wrap.append(head);
      const grids = make('div', 'm-dp-grids');
      const now = todayDate();
      if (mode === 'days') for (let m = 0; m < months; m++) grids.append(monthGrid(addMonths(view, m)));
      else if (mode === 'months') {
        grids.append(pickGrid(Array.from({ length: 12 }, (_, m) => [
          fmtMonthShort.format(new Date(2024, m, 1)), 'm' + m, m === view.getMonth(), m === now.getMonth() && view.getFullYear() === now.getFullYear(),
          () => { view = new Date(view.getFullYear(), m, 1); focusDay = new Date(view.getFullYear(), m, Math.min(focusDay.getDate(), 28)); mode = 'days'; render(); },
        ])));
      } else {
        grids.append(pickGrid(Array.from({ length: 12 }, (_, i) => [
          String(y0 + i), 'y' + (y0 + i), y0 + i === view.getFullYear(), y0 + i === now.getFullYear(),
          () => { view = new Date(y0 + i, view.getMonth(), 1); mode = 'months'; render(); },
        ])));
      }
      wrap.append(grids);
      return wrap;
    };
    const timePanel = () => {
      const wrap = make('div', 'm-dp-time');
      wrap.append(make('div', 'm-dp-time-display', time ? timeText(time) : '– – : – –'));
      const cols = make('div', 'm-dp-time-cols');
      const cur = time || [null, null];
      const set = (h, m) => {
        time = [h, m];
        if (kind === 'time' || sel) commit(); else showValue();
        render();
      };
      const col = (label, values, isOn, onPick, fmt, key) => {
        const c = make('div', 'm-dp-time-col');
        c.setAttribute('role', 'listbox');
        c.setAttribute('aria-label', label);
        for (const v of values) {
          const b = make('button', 'm-dp-opt', fmt(v));
          b.setAttribute('role', 'option');
          b.dataset.key = key + v;
          const on = isOn(v);
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-selected', String(on));
          b.addEventListener('click', () => onPick(v));
          c.append(b);
        }
        return c;
      };
      const mins = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep);
      if (hour12) {
        const pm = (cur[0] ?? 0) >= 12;
        cols.append(
          col('Hour', [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], (v) => time && (cur[0] % 12 || 12) === v, (v) => set((v % 12) + (pm ? 12 : 0), cur[1] ?? 0), String, 'h'),
          col('Minute', mins, (v) => time && cur[1] === v, (v) => set(cur[0] ?? 9, v), pad, 'm'),
          col('AM or PM', ['AM', 'PM'], (v) => time && (v === 'PM') === pm, (v) => set(((cur[0] ?? 9) % 12) + (v === 'PM' ? 12 : 0), cur[1] ?? 0), String, 'p'),
        );
      } else {
        cols.append(
          col('Hour', Array.from({ length: 24 }, (_, i) => i), (v) => time && cur[0] === v, (v) => set(v, cur[1] ?? 0), pad, 'h'),
          col('Minute', mins, (v) => time && cur[1] === v, (v) => set(cur[0] ?? 9, v), pad, 'm'),
        );
      }
      wrap.append(cols);
      return wrap;
    };
    const presets = () => {
      const t = todayDate();
      const sat = addDays(t, (6 - t.getDay() + 7) % 7);
      const defs = input.dataset.presets === 'future'
        ? [['Tonight', t, addDays(t, 1)], ['This weekend', sat, addDays(sat, 2)], ['Next week', addDays(t, 7), addDays(t, 14)], ['Two weeks', t, addDays(t, 14)]]
        : [['Today', t, t], ['Yesterday', addDays(t, -1), addDays(t, -1)], ['Last 7 days', addDays(t, -6), t], ['Last 30 days', addDays(t, -29), t],
          ['This month', firstOf(t), new Date(t.getFullYear(), t.getMonth() + 1, 0)], ['Last month', firstOf(addMonths(t, -1)), new Date(t.getFullYear(), t.getMonth(), 0)]];
      const list = make('div', 'm-dp-presets');
      list.setAttribute('aria-label', 'Shortcuts');
      defs.forEach(([name, a, b], i) => {
        const btn = make('button', null, name);
        btn.dataset.key = 'preset' + i;
        if (same(a, sel) && same(b, selEnd)) btn.classList.add('is-active');
        btn.addEventListener('click', () => {
          sel = a; selEnd = b; hover = null; focusDay = b;
          view = months > 1 && a.getMonth() === b.getMonth() && input.dataset.presets !== 'future' ? firstOf(addMonths(b, -1)) : firstOf(a);
          commit();
          if (!inline) close(true); else render();
        });
        list.append(btn);
      });
      return list;
    };
    const footer = () => {
      const f = make('div', 'm-dp-foot');
      const info = make('span', 'm-dp-info');
      info.setAttribute('aria-live', 'polite');
      if (kind === 'range') {
        if (sel && selEnd) { info.append(make('strong', null, countText())); }
        else info.textContent = sel ? 'Now pick the end date' : 'Pick the start date';
      } else if (kind === 'datetime') info.textContent = sel ? (time ? '' : 'Now pick a time') : 'Pick a day, then a time';
      f.append(info);
      const btn = (text, cls, fn) => { const b = make('button', 'm-btn m-btn-sm ' + cls, text); b.addEventListener('click', fn); f.append(b); };
      if (kind === 'time') btn('Now', 'm-btn-ghost', () => { const n = new Date(); const m = Math.round(n.getMinutes() / minuteStep) * minuteStep; time = m >= 60 ? [(n.getHours() + 1) % 24, 0] : [n.getHours(), m]; commit(); render(); });
      else if (kind !== 'range' && !isOff(todayDate())) btn('Today', 'm-btn-ghost', () => { focusDay = todayDate(); view = firstOf(focusDay); pick(focusDay); });
      btn('Clear', 'm-btn-ghost', () => { sel = selEnd = time = hover = null; commit(); render(); });
      if (!inline && (kind === 'datetime' || kind === 'time')) btn('Done', 'm-btn-primary', () => close(true));
      return f;
    };
    const paintRange = () => {
      if (kind !== 'range') return;
      const end = selEnd || (sel && hover && hover >= sel ? hover : null);
      pop.classList.toggle('has-range', !!end);
      pop.querySelectorAll('.m-dp-day[data-date]').forEach((c) => {
        const d = parse(c.dataset.date);
        const isStart = same(d, sel), isEnd = !!end && same(d, end), inside = !!(sel && end && d > sel && d < end);
        c.classList.toggle('is-start', isStart);
        c.classList.toggle('is-end', isEnd);
        c.classList.toggle('is-in-range', inside);
        c.classList.toggle('is-selected', isStart || (isEnd && !!selEnd));
        c.classList.toggle('is-preview', !selEnd && (isEnd || inside));
        c.setAttribute('aria-selected', String(isStart || inside || (isEnd && !!selEnd)));
      });
    };
    const render = (moveFocus = true) => {
      months = kind === 'range' && !input.hasAttribute('data-one-month') && !matchMedia('(max-width: 640px)').matches ? 2 : 1;
      const activeKey = pop.contains(document.activeElement) ? document.activeElement.dataset.key : null;
      const scrolls = [...pop.querySelectorAll('.m-dp-time-col')].map((c) => c.scrollTop);
      pop.textContent = '';
      const body = make('div', 'm-dp-body');
      if (kind === 'range' && input.hasAttribute('data-presets')) body.append(presets());
      if (kind !== 'time') body.append(calendar());
      if (kind === 'time' || kind === 'datetime') body.append(timePanel());
      pop.append(body, footer());
      paintRange();
      pop.querySelectorAll('.m-dp-time-col').forEach((c, i) => {
        if (scrolls[i] != null) { c.scrollTop = scrolls[i]; return; }
        const s = c.querySelector('.is-selected');
        if (s) c.scrollTop = s.offsetTop - c.clientHeight / 2 + s.offsetHeight / 2;
      });
      if (!moveFocus) return;
      const target = (activeKey && pop.querySelector(`[data-key="${activeKey}"]`)) || pop.querySelector('[data-focus]') || pop.querySelector('.m-dp-opt.is-selected, .m-dp-opt, button:not(:disabled)');
      target?.focus({ preventScroll: true });
    };

    // ----- behaviour -----
    const pick = (d) => {
      focusDay = d;
      if (kind === 'range') {
        if (!sel || selEnd || d < sel) { sel = d; selEnd = null; hover = null; render(); return; }
        selEnd = d;
        commit();
        if (!inline) close(true); else render();
        return;
      }
      sel = d;
      if (kind === 'datetime') { commit(); render(); return; } // stay open for the time
      commit();
      if (!inline) close(true); else render();
    };
    const open = () => {
      if (inline || input.disabled || root.classList.contains('is-open')) return;
      if (openPicker && openPicker !== api) openPicker.close(false);
      readNative();
      mode = 'days';
      hover = null;
      focusDay = sel || (minD() && minD() > todayDate() ? minD() : todayDate());
      view = firstOf(focusDay);
      root.classList.remove('is-up', 'is-right');
      root.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      openPicker = api;
      render();
      if (matchMedia('(max-width: 640px)').matches) return; // full width under the field on phones
      const r = pop.getBoundingClientRect(), t = trigger.getBoundingClientRect();
      if (r.right > innerWidth - 8) root.classList.add('is-right');
      if (r.bottom > innerHeight - 8 && t.top > r.height + 16) root.classList.add('is-up');
    };
    const close = (refocus) => {
      if (inline || !root.classList.contains('is-open')) return;
      root.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      if (openPicker === api) openPicker = null;
      readNative(); // drop a half-picked range
      showValue();
      if (refocus) trigger.focus();
    };

    trigger?.addEventListener('click', () => { if (root.classList.contains('is-open')) close(true); else open(); });
    trigger?.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); } });
    clearBtn?.addEventListener('click', () => { sel = selEnd = time = null; commit(); trigger.focus(); });
    pop.addEventListener('click', (e) => {
      const day = e.target.closest('.m-dp-day');
      if (day && !day.disabled && day.dataset.date) pick(parse(day.dataset.date));
    });
    pop.addEventListener('mouseover', (e) => {
      if (kind !== 'range' || !sel || selEnd) return;
      const day = e.target.closest('.m-dp-day[data-date]');
      if (!day) return;
      hover = parse(day.dataset.date);
      paintRange();
      const info = pop.querySelector('.m-dp-info');
      if (info && hover >= sel) { const n = daysBetween(sel, hover) + (unit === 'night' ? 0 : 1); info.textContent = `${n} ${unit}${n === 1 ? '' : 's'}`; }
    });
    pop.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (mode !== 'days') { mode = 'days'; render(); } else close(true);
        return;
      }
      const day = e.target.closest('.m-dp-day[data-date]');
      if (day && mode === 'days') {
        const d = parse(day.dataset.date);
        const dow = (d.getDay() - weekStart + 7) % 7;
        const next = {
          ArrowLeft: () => addDays(d, -1), ArrowRight: () => addDays(d, 1), ArrowUp: () => addDays(d, -7), ArrowDown: () => addDays(d, 7),
          Home: () => addDays(d, -dow), End: () => addDays(d, 6 - dow),
          PageUp: () => addMonths(d, e.shiftKey ? -12 : -1), PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
        }[e.key]?.();
        if (!next) return;
        e.preventDefault();
        focusDay = next;
        const last = addMonths(view, months - 1);
        if (next < view) view = firstOf(next);
        else if (next > new Date(last.getFullYear(), last.getMonth() + 1, 0)) view = firstOf(addMonths(next, 1 - months));
        if (kind === 'range' && sel && !selEnd) hover = next;
        render(); // days carry no data-key, so focus follows data-focus
        return;
      }
      const opt = e.target.closest('.m-dp-opt');
      if (opt && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        (e.key === 'ArrowDown' ? opt.nextElementSibling : opt.previousElementSibling)?.focus();
      }
    });
    root.addEventListener('focusout', (e) => { if (!inline && e.relatedTarget && !root.contains(e.relatedTarget)) close(false); });
    for (const el of [input, endInput]) {
      if (!el) continue;
      el.addEventListener('change', () => {
        if (root.classList.contains('is-open')) return;
        readNative();
        showValue();
        if (inline) render(false);
        if (input.validity.valid) root.classList.remove('is-danger');
      });
      el.addEventListener('invalid', () => root.classList.add('is-danger'));
    }
    input.form?.addEventListener('reset', () => setTimeout(() => { readNative(); showValue(); if (inline) render(false); }));

    const api = {
      root, input, open, close,
      refresh() { readNative(); showValue(); if (inline || root.classList.contains('is-open')) render(false); },
    };
    input._dp = api;
    readNative();
    if (sel) { focusDay = sel; view = firstOf(sel); }
    showValue();
    if (inline) render(false);
    return api;
  }

  window.meghPicker = meghPicker;
  // pointerdown, not click: picking a day re-renders the popover, and a click
  // on a node that is gone would look like a click outside.
  document.addEventListener('pointerdown', (e) => { if (openPicker && !openPicker.root.contains(e.target)) openPicker.close(false); });
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    if (node.matches('input[data-picker]')) meghPicker(node);
    else node.querySelectorAll('input[data-picker]').forEach(meghPicker);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan(document.body));
  else scan(document.body);
  new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach(scan); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
