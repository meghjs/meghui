/*
 * Megh UI kit — Futuristic edition: data table. v0.3
 *
 * Optional, zero dependencies; builds on the kit's .m-table, .m-toolbar,
 * .m-bulk-bar, .m-table-foot, .m-pagination and loading states
 * (megh-ui-future.js gives the skeleton and refresh beam when present).
 *
 *   meghDataTable(el, { columns, rows })            data in the browser
 *   meghDataTable(el, { columns, fetch })           data from the server
 *   <table class="m-table" data-datatable>…</table>   enhance plain HTML
 *
 * Column: { key, label, type?: 'text' | 'number' | 'date', align?: 'right',
 *   sortable? (true), hideable? (true), hidden?, width?, skeleton?: 'pill' | 'avatar',
 *   render?(row) → HTML string or Node, text?(row) → plain text for search,
 *   sort and CSV, className? }
 * Config:
 *   rowId        key or (row) => id (default 'id')
 *   pageSize     10;  pageSizes [10, 25, 50, 100]
 *   sort         { key, dir: 'asc' | 'desc' }
 *   search       true | 'Placeholder…' | false
 *   filters      [{ key, label, options: ['a', …] | [{ value, label }] }]
 *   selectable   true: checkbox column + bulk bar; bulkActions [{ id, label, danger? }]
 *   actions      [{ id, label, primary? }] buttons in the toolbar
 *   columnsMenu  true; density true; exportCsv true | 'file-name'
 *   dense        false (compact rows); height px for a scrolling body with a
 *                sticky header; storageKey keeps columns, density, page size
 *   empty        { title, text } when there's no data at all
 *   fetch        async ({ page, pageSize, sort, dir, search, filters, signal })
 *                → { rows, total }; search is debounced
 * Events (bubble from el):
 *   megh:datatable-change  { page, pageSize, sort, dir, search, filters, total }
 *   megh:datatable-bulk    { action, ids, rows, allMatching }
 *   megh:datatable-action  { action }        a toolbar button
 *   megh:datatable-row     { row, id }       a click on a row, not on a control
 * API: reload(), setRows(rows), getSelection(), clearSelection(), setFilter(key, v),
 *   setSearch(q), goto(page), state, destroy()
 */
(() => {
  if (window.meghDataTable) return;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const PATHS = {
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    columns: 'M12 3v18M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    density: 'M3 6h18M3 12h18M3 18h18',
    roomy: 'M3 5h18M3 12h18M3 19h18M3 5v0',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    x: 'M18 6 6 18M6 6l12 12',
    alert: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
    refresh: 'M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16M16 16h5v5',
  };
  const icon = (name) => {
    const svg = document.createElementNS(SVGNS, 'svg');
    const a = { class: 'm-icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (const k in a) svg.setAttribute(k, a[k]);
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', PATHS[name]);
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
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stripTags = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  let uid = 0;

  function meghDataTable(el, config = {}) {
    if (el._dt) el._dt.destroy();
    const o = { rowId: 'id', pageSize: 10, pageSizes: [10, 25, 50, 100], search: true, filters: [], selectable: false, bulkActions: [], actions: [], columnsMenu: true, density: true, exportCsv: true, dense: false, ...config };
    const id = 'dt' + ++uid;
    const server = typeof o.fetch === 'function';
    const store = o.storageKey ? (() => { try { return JSON.parse(localStorage.getItem(o.storageKey)) || {}; } catch { return {}; } })() : {};
    const columns = o.columns.map((c) => ({ sortable: true, hideable: true, type: 'text', ...c, hidden: store.hidden ? store.hidden.includes(c.key) : !!c.hidden }));
    const state = {
      page: 1,
      pageSize: store.pageSize || o.pageSize,
      sort: o.sort?.key || null,
      dir: o.sort?.dir || 'asc',
      search: '',
      filters: Object.fromEntries(o.filters.map((f) => [f.key, ''])),
      dense: store.dense ?? o.dense,
      total: 0,
    };
    let all = o.rows || [];
    let pageRows = [];
    let firstLoad = true;
    let seq = 0;
    let ctrl = null;
    let error = null;
    const selected = new Map(); // id → row
    let allMatching = false;
    const rowKey = (r, i) => String(typeof o.rowId === 'function' ? o.rowId(r) : r[o.rowId] ?? i);
    const textOf = (c, r) => {
      if (c.text) return String(c.text(r) ?? '');
      const v = r[c.key];
      if (v == null) return '';
      if (r.__html && r.__html[c.key] != null && r.__text) return r.__text[c.key];
      return String(v);
    };
    const sortValue = (c, r) => {
      if (r.__sort && r.__sort[c.key] != null) return r.__sort[c.key];
      const v = c.text ? c.text(r) : r[c.key];
      if (c.type === 'number') return Number(String(v).replace(/[^\d.-]/g, '')) || 0;
      if (c.type === 'date') return new Date(v).getTime() || 0;
      return String(v ?? '');
    };
    const persist = () => {
      if (!o.storageKey) return;
      try { localStorage.setItem(o.storageKey, JSON.stringify({ hidden: columns.filter((c) => c.hidden).map((c) => c.key), dense: state.dense, pageSize: state.pageSize })); } catch {}
    };
    const visibleCols = () => columns.filter((c) => !c.hidden);

    // ----- skeleton -----
    el.classList.add('m-datatable');
    el.textContent = '';
    const bar = make('div', 'm-toolbar');
    let searchInput = null;
    if (o.search !== false) {
      const wrap = make('div', 'm-input-icon');
      searchInput = make('input', 'm-input');
      searchInput.type = 'search';
      searchInput.placeholder = typeof o.search === 'string' ? o.search : 'Search…';
      searchInput.setAttribute('aria-label', 'Search the table');
      searchInput.autocomplete = 'off';
      wrap.append(icon('search'), searchInput);
      bar.append(wrap);
    }
    const filterEls = {};
    for (const f of o.filters) {
      const s = make('select', 'm-select');
      s.setAttribute('aria-label', f.label);
      s.dataset.filter = f.key;
      s.append(new Option(f.all || `All ${f.label.toLowerCase()}`, ''));
      for (const op of f.options) typeof op === 'object' ? s.append(new Option(op.label, op.value)) : s.append(new Option(op, op));
      filterEls[f.key] = s;
      bar.append(s);
    }
    const clearBtn = make('button', 'm-btn m-btn-ghost m-btn-sm', 'Reset');
    clearBtn.hidden = true;
    bar.append(clearBtn, make('span', 'm-spacer'));
    for (const a of o.actions) {
      const b = make('button', 'm-btn m-btn-sm' + (a.primary ? ' m-btn-primary' : ''), a.label);
      b.dataset.dtAction = a.id;
      bar.append(b);
    }
    let densityBtn = null;
    if (o.density) {
      densityBtn = make('button', 'm-btn m-btn-sm m-btn-icon');
      densityBtn.append(icon('density'));
      bar.append(densityBtn);
    }
    let colMenu = null;
    if (o.columnsMenu) {
      const dd = make('div', 'm-dropdown');
      dd.dataset.dropdown = '';
      const b = make('button', 'm-btn m-btn-sm');
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-haspopup', 'true');
      b.append(icon('columns'), ' Columns');
      colMenu = make('div', 'm-dropdown-menu is-right m-dt-columns');
      colMenu.append(make('div', 'm-menu-label', 'Show columns'));
      for (const c of columns) {
        if (!c.label) continue;
        const l = make('label', 'm-check m-dt-col-toggle');
        const cb = make('input');
        cb.type = 'checkbox';
        cb.checked = !c.hidden;
        cb.disabled = !c.hideable;
        cb.dataset.col = c.key;
        l.append(cb, ' ' + c.label);
        colMenu.append(l);
      }
      dd.append(b, colMenu);
      bar.append(dd);
    }
    let exportBtn = null;
    if (o.exportCsv) {
      exportBtn = make('button', 'm-btn m-btn-sm');
      exportBtn.append(icon('download'), ' CSV');
      exportBtn.setAttribute('aria-label', 'Download as CSV');
      bar.append(exportBtn);
    }

    const bulk = make('div', 'm-bulk-bar');
    bulk.hidden = true;
    bulk.id = id + '-bulk';
    const bulkCount = make('span');
    const bulkAll = make('button', 'm-btn m-btn-ghost m-btn-sm m-dt-select-all');
    bulkAll.hidden = true;
    bulk.append(bulkCount, bulkAll, make('span', 'm-spacer'));
    for (const a of o.bulkActions) {
      const b = make('button', 'm-btn m-btn-sm' + (a.danger ? ' m-btn-danger-light' : ''), a.label);
      b.dataset.dtBulk = a.id;
      bulk.append(b);
    }
    const bulkClear = make('button', 'm-btn m-btn-ghost m-btn-sm', 'Clear');
    bulk.append(bulkClear);

    const wrap = make('div', 'm-table-wrap');
    if (o.height) { wrap.style.maxHeight = o.height + 'px'; wrap.classList.add('is-scroll'); }
    const table = make('table', 'm-table m-dt-table');
    const caption = o.caption ? make('caption', 'm-sr-only', o.caption) : null;
    if (caption) table.append(caption);
    const thead = table.createTHead();
    const tbody = table.createTBody();
    wrap.append(table);

    const foot = make('div', 'm-table-foot');
    const info = make('span', 'm-dt-info');
    info.setAttribute('aria-live', 'polite');
    const sizeWrap = make('label', 'm-dt-size');
    const sizeSel = make('select', 'm-select m-input-sm');
    for (const n of o.pageSizes) sizeSel.append(new Option(n, n));
    sizeSel.value = state.pageSize;
    sizeWrap.append('Rows', sizeSel);
    const pager = make('nav', 'm-pagination');
    pager.setAttribute('aria-label', 'Pages');
    foot.append(info, sizeWrap, pager);
    el.append(bar);
    if (o.selectable) el.append(bulk);
    el.append(wrap, foot);

    // ----- rendering -----
    const renderHead = () => {
      thead.textContent = '';
      const tr = thead.insertRow();
      if (o.selectable) {
        const th = make('th', 'm-col-check');
        const cb = make('input');
        cb.type = 'checkbox';
        cb.className = 'm-dt-check-all';
        cb.setAttribute('aria-label', 'Select all rows on this page');
        th.append(cb);
        tr.append(th);
      }
      for (const c of visibleCols()) {
        const th = make('th');
        th.scope = 'col';
        if (c.type === 'number' || c.align === 'right') th.classList.add('m-num');
        if (c.className) th.classList.add(...c.className.split(' '));
        if (c.width) th.style.width = typeof c.width === 'number' ? c.width + 'px' : c.width;
        if (c.skeleton) th.dataset.skeleton = c.skeleton;
        if (c.sortable && c.label) {
          const b = make('button', 'm-dt-sort', c.label);
          b.dataset.sort = c.key;
          th.append(b);
          th.classList.add('m-sortable');
          const on = state.sort === c.key;
          if (on) th.classList.add(state.dir === 'asc' ? 'is-asc' : 'is-desc');
          th.setAttribute('aria-sort', on ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none');
        } else if (c.label) th.textContent = c.label;
        else th.append(make('span', 'm-sr-only', c.srLabel || c.key));
        tr.append(th);
      }
    };
    const cell = (c, r) => {
      const td = make('td');
      if (c.type === 'number' || c.align === 'right') td.classList.add('m-num');
      if (c.className) td.classList.add(...c.className.split(' '));
      td.dataset.label = c.label || '';
      if (c.render) {
        const out = c.render(r);
        if (out instanceof Node) td.append(out); else td.innerHTML = out ?? '';
      } else if (r.__html && r.__html[c.key] != null) td.innerHTML = r.__html[c.key];
      else td.textContent = r[c.key] ?? '';
      return td;
    };
    const state_ = (html) => {
      tbody.textContent = '';
      const tr = tbody.insertRow();
      const td = make('td', 'm-table-state');
      td.colSpan = visibleCols().length + (o.selectable ? 1 : 0);
      td.innerHTML = html;
      tr.append(td);
    };
    const renderBody = () => {
      if (error) {
        state_(`<span class="m-stat-icon is-red"></span><strong>Couldn't load the data</strong>${esc(error.message || error)}<div class="m-row"><button type="button" class="m-btn m-btn-primary m-btn-sm" data-dt-retry>Try again</button></div>`);
        tbody.querySelector('.m-stat-icon').append(icon('alert'));
        return;
      }
      if (!pageRows.length) {
        const filtered = state.search || Object.values(state.filters).some(Boolean);
        if (filtered) {
          state_(`<span class="m-stat-icon"></span><strong>No rows match</strong>${state.search ? `Nothing found for “${esc(state.search)}”.` : 'Try another filter.'}<div class="m-row"><button type="button" class="m-btn m-btn-sm" data-dt-reset>Clear search and filters</button></div>`);
          tbody.querySelector('.m-stat-icon').append(icon('search'));
        } else {
          state_(`<span class="m-stat-icon"></span><strong>${esc(o.empty?.title || 'Nothing here yet')}</strong>${esc(o.empty?.text || '')}`);
          tbody.querySelector('.m-stat-icon').append(icon('inbox'));
        }
        return;
      }
      const frag = document.createDocumentFragment();
      pageRows.forEach((r, i) => {
        const tr = make('tr');
        const k = rowKey(r, (state.page - 1) * state.pageSize + i);
        tr.dataset.id = k;
        if (o.selectable) {
          const td = make('td', 'm-col-check');
          const cb = make('input');
          cb.type = 'checkbox';
          cb.className = 'm-dt-check';
          cb.checked = allMatching || selected.has(k);
          cb.setAttribute('aria-label', `Select row ${textOf(visibleCols()[0] || columns[0], r)}`);
          td.append(cb);
          tr.append(td);
          if (cb.checked) tr.classList.add('is-selected');
        }
        for (const c of visibleCols()) tr.append(cell(c, r));
        frag.append(tr);
      });
      tbody.textContent = '';
      tbody.append(frag);
    };
    const pageList = (cur, last) => {
      if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
      const out = [1];
      const a = Math.max(2, cur - 1), b = Math.min(last - 1, cur + 1);
      if (a > 2) out.push('…');
      for (let p = a; p <= b; p++) out.push(p);
      if (b < last - 1) out.push('…');
      out.push(last);
      return out;
    };
    const renderFoot = () => {
      const last = Math.max(1, Math.ceil(state.total / state.pageSize));
      const from = state.total ? (state.page - 1) * state.pageSize + 1 : 0;
      const to = Math.min(state.total, state.page * state.pageSize);
      const fmt = (n) => n.toLocaleString();
      info.textContent = state.total ? `${fmt(from)}–${fmt(to)} of ${fmt(state.total)}` : '0 rows';
      pager.textContent = '';
      const link = (label, page, extra, aria) => {
        const a = make('a', extra, label);
        a.href = '#';
        a.dataset.page = page;
        if (aria) a.setAttribute('aria-label', aria);
        if (page === state.page && !extra) { a.className = 'is-current'; a.setAttribute('aria-current', 'page'); }
        pager.append(a);
        return a;
      };
      link('‹', state.page - 1, state.page <= 1 ? 'is-disabled' : '', 'Previous page');
      for (const p of pageList(state.page, last)) {
        if (p === '…') pager.append(make('span', 'm-ellipsis', '…'));
        else link(String(p), p, '', `Page ${p}`);
      }
      link('›', state.page + 1, state.page >= last ? 'is-disabled' : '', 'Next page');
      pager.hidden = last <= 1;
    };
    const renderBulk = () => {
      if (!o.selectable) return;
      const n = allMatching ? state.total : selected.size;
      bulk.hidden = n === 0;
      bulkCount.innerHTML = `<strong>${n.toLocaleString()}</strong> selected`;
      const pageIds = [...tbody.querySelectorAll('tr[data-id]')].map((t) => t.dataset.id);
      const pageAll = pageIds.length > 0 && (allMatching || pageIds.every((k) => selected.has(k)));
      const some = pageIds.some((k) => allMatching || selected.has(k));
      const head = thead.querySelector('.m-dt-check-all');
      if (head) { head.checked = pageAll; head.indeterminate = some && !pageAll; }
      const more = !allMatching && pageAll && state.total > selected.size;
      bulkAll.hidden = !more && !allMatching;
      bulkAll.textContent = allMatching ? 'Select this page only' : `Select all ${state.total.toLocaleString()}`;
    };
    const renderTools = () => {
      table.classList.toggle('m-table-compact', !!state.dense);
      if (densityBtn) {
        densityBtn.setAttribute('aria-label', state.dense ? 'Roomy rows' : 'Compact rows');
        densityBtn.setAttribute('aria-pressed', String(!!state.dense));
        densityBtn.classList.toggle('is-active', !!state.dense);
        densityBtn.title = densityBtn.getAttribute('aria-label');
      }
      const dirty = !!state.search || Object.values(state.filters).some(Boolean);
      clearBtn.hidden = !dirty;
    };
    const draw = () => { renderTools(); renderHead(); renderBody(); renderFoot(); renderBulk(); };

    // ----- data -----
    const matches = (r) => {
      for (const f of o.filters) {
        const want = state.filters[f.key];
        if (want && String(r[f.key]) !== want) return false;
      }
      if (!state.search) return true;
      const words = state.search.toLowerCase().split(/\s+/).filter(Boolean);
      const hay = columns.map((c) => textOf(c, r)).join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    };
    let filteredRows = [];
    const local = () => {
      filteredRows = all.filter(matches);
      const c = columns.find((x) => x.key === state.sort);
      if (c) {
        const m = state.dir === 'asc' ? 1 : -1;
        filteredRows = filteredRows.map((r, i) => [r, i]).sort((a, b) => {
          const x = sortValue(c, a[0]), y = sortValue(c, b[0]);
          const d = typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y));
          return d * m || a[1] - b[1];
        }).map((p) => p[0]);
      }
      state.total = filteredRows.length;
      const last = Math.max(1, Math.ceil(state.total / state.pageSize));
      if (state.page > last) state.page = last;
      pageRows = filteredRows.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
      error = null;
      draw();
      changed();
    };
    const remote = async () => {
      const my = ++seq;
      ctrl?.abort();
      ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const MT = window.meghTable;
      renderTools();
      renderHead();
      if (MT) {
        if (firstLoad) MT.skeleton(table, Math.min(state.pageSize, 8));
        else MT.refresh(table, true, 'Loading…');
      } else wrap.setAttribute('aria-busy', 'true');
      try {
        const res = await o.fetch({ page: state.page, pageSize: state.pageSize, sort: state.sort, dir: state.dir, search: state.search, filters: { ...state.filters }, signal: ctrl?.signal });
        if (my !== seq) return;
        pageRows = res?.rows || [];
        state.total = Number(res?.total ?? pageRows.length);
        error = null;
      } catch (err) {
        if (my !== seq || err?.name === 'AbortError') return;
        error = err;
        pageRows = [];
      }
      firstLoad = false;
      if (MT) MT.done(table); else wrap.setAttribute('aria-busy', 'false');
      const last = Math.max(1, Math.ceil(state.total / state.pageSize));
      if (!error && state.page > last && state.total > 0) { state.page = last; return remote(); }
      renderBody();
      renderFoot();
      renderBulk();
      changed();
    };
    const load = () => (server ? remote() : local());
    const changed = () => el.dispatchEvent(new CustomEvent('megh:datatable-change', { bubbles: true, detail: { page: state.page, pageSize: state.pageSize, sort: state.sort, dir: state.dir, search: state.search, filters: { ...state.filters }, total: state.total } }));
    const resetSelection = () => { selected.clear(); allMatching = false; };

    // ----- input -----
    let debounce = null;
    searchInput?.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => { state.search = searchInput.value.trim(); state.page = 1; resetSelection(); load(); }, server ? 300 : 120);
    });
    searchInput?.addEventListener('keydown', (e) => { if (e.key === 'Escape' && searchInput.value) { e.stopPropagation(); searchInput.value = ''; state.search = ''; state.page = 1; load(); } });
    for (const [k, s] of Object.entries(filterEls)) s.addEventListener('change', () => { state.filters[k] = s.value; state.page = 1; resetSelection(); load(); });
    const resetAll = () => {
      state.search = '';
      if (searchInput) searchInput.value = '';
      for (const [k, s] of Object.entries(filterEls)) { state.filters[k] = ''; s.value = ''; }
      state.page = 1;
      resetSelection();
      load();
    };
    clearBtn.addEventListener('click', resetAll);
    densityBtn?.addEventListener('click', () => { state.dense = !state.dense; persist(); renderTools(); });
    colMenu?.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-col]');
      if (!cb) return;
      const c = columns.find((x) => x.key === cb.dataset.col);
      c.hidden = !cb.checked;
      if (!visibleCols().length) { c.hidden = false; cb.checked = true; }
      persist();
      renderHead();
      renderBody();
      renderBulk();
    });
    exportBtn?.addEventListener('click', () => {
      const cols = visibleCols().filter((c) => c.label && c.export !== false);
      const rows = server ? pageRows : filteredRows;
      const q = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const csv = [cols.map((c) => q(c.label)), ...rows.map((r) => cols.map((c) => q(textOf(c, r))))].map((l) => l.join(',')).join('\r\n');
      const a = make('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
      a.download = (typeof o.exportCsv === 'string' ? o.exportCsv : 'table') + '.csv';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    sizeSel.addEventListener('change', () => { state.pageSize = Number(sizeSel.value); state.page = 1; persist(); load(); });
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dt-action]');
      if (b) el.dispatchEvent(new CustomEvent('megh:datatable-action', { bubbles: true, detail: { action: b.dataset.dtAction } }));
    });
    thead.addEventListener('click', (e) => {
      const b = e.target.closest('th')?.querySelector('[data-sort]');
      if (!b || e.target.closest('input')) return;
      const k = b.dataset.sort;
      if (state.sort !== k) { state.sort = k; state.dir = 'asc'; }
      else if (state.dir === 'asc') state.dir = 'desc';
      else { state.sort = null; state.dir = 'asc'; }
      state.page = 1;
      load();
      thead.querySelector(`[data-sort="${CSS.escape(k)}"]`)?.focus();
    });
    thead.addEventListener('change', (e) => {
      if (!e.target.matches('.m-dt-check-all')) return;
      const on = e.target.checked;
      allMatching = false;
      tbody.querySelectorAll('tr[data-id]').forEach((tr, i) => {
        const k = tr.dataset.id;
        if (on) selected.set(k, pageRows[i]); else selected.delete(k);
        tr.classList.toggle('is-selected', on);
        tr.querySelector('.m-dt-check').checked = on;
      });
      renderBulk();
    });
    tbody.addEventListener('change', (e) => {
      if (!e.target.matches('.m-dt-check')) return;
      const tr = e.target.closest('tr');
      const i = [...tbody.rows].indexOf(tr);
      if (allMatching) {
        // leave "all matching": keep every row on this page but this one
        allMatching = false;
        tbody.querySelectorAll('tr[data-id]').forEach((t, j) => selected.set(t.dataset.id, pageRows[j]));
      }
      if (e.target.checked) selected.set(tr.dataset.id, pageRows[i]); else selected.delete(tr.dataset.id);
      tr.classList.toggle('is-selected', e.target.checked);
      renderBulk();
    });
    tbody.addEventListener('click', (e) => {
      if (e.target.closest('[data-dt-retry]')) { error = null; load(); return; }
      if (e.target.closest('[data-dt-reset]')) { resetAll(); return; }
      const tr = e.target.closest('tr[data-id]');
      if (!tr || e.target.closest('a, button, input, select, textarea, label, [data-no-row-click]')) return;
      const i = [...tbody.rows].indexOf(tr);
      el.dispatchEvent(new CustomEvent('megh:datatable-row', { bubbles: true, detail: { row: pageRows[i], id: tr.dataset.id } }));
    });
    pager.addEventListener('click', (e) => {
      const a = e.target.closest('[data-page]');
      if (!a) return;
      e.preventDefault();
      if (a.classList.contains('is-disabled')) return;
      api.goto(Number(a.dataset.page));
      pager.querySelector('.is-current')?.focus();
    });
    bulkAll.addEventListener('click', () => {
      if (allMatching) { allMatching = false; }
      else if (server) allMatching = true;
      else { filteredRows.forEach((r, i) => selected.set(rowKey(r, i), r)); }
      renderBody();
      renderBulk();
    });
    bulkClear.addEventListener('click', () => { resetSelection(); renderBody(); renderBulk(); });
    bulk.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dt-bulk]');
      if (!b) return;
      el.dispatchEvent(new CustomEvent('megh:datatable-bulk', { bubbles: true, detail: { action: b.dataset.dtBulk, ids: allMatching ? null : [...selected.keys()], rows: allMatching ? null : [...selected.values()], allMatching } }));
    });

    const api = {
      el,
      table,
      get state() { return { ...state, filters: { ...state.filters } }; },
      reload() { error = null; return load(); },
      setRows(rows) { all = rows || []; resetSelection(); local(); },
      getSelection() { return { ids: [...selected.keys()], rows: [...selected.values()], allMatching }; },
      clearSelection() { resetSelection(); renderBody(); renderBulk(); },
      setSearch(q) { state.search = q || ''; if (searchInput) searchInput.value = state.search; state.page = 1; resetSelection(); load(); },
      setFilter(k, v) { state.filters[k] = v || ''; if (filterEls[k]) filterEls[k].value = v || ''; state.page = 1; resetSelection(); load(); },
      goto(p) { const last = Math.max(1, Math.ceil(state.total / state.pageSize)); state.page = Math.min(Math.max(1, p), last); load(); },
      destroy() { ctrl?.abort(); clearTimeout(debounce); el.textContent = ''; el.classList.remove('m-datatable'); delete el._dt; },
    };
    el._dt = api;
    load();
    return api;
  }

  // Plain HTML: <table class="m-table" data-datatable data-page-size="10"> with
  // th[data-key], th[data-type="number|date"], th[data-sortable="false"];
  // td[data-value] for a sort value that differs from what's shown.
  const fromTable = (table) => {
    if (table._dtDone) return;
    table._dtDone = true;
    const ths = [...(table.tHead?.rows[0]?.cells || [])];
    const columns = ths.map((th, i) => {
      if (th.classList.contains('m-col-check')) return null;
      const label = th.textContent.trim();
      return {
        key: th.dataset.key || 'c' + i,
        label,
        type: th.dataset.type || (th.classList.contains('m-num') ? 'number' : 'text'),
        sortable: th.dataset.sortable !== 'false' && !!label,
        hideable: th.dataset.hideable !== 'false',
        className: [...th.classList].filter((c) => c !== 'm-num' && c !== 'm-sortable').join(' ') || undefined,
        skeleton: th.dataset.skeleton,
        _i: i,
      };
    }).filter(Boolean);
    const rows = [...(table.tBodies[0]?.rows || [])].map((tr, r) => {
      const row = { id: tr.dataset.id || String(r), __html: {}, __text: {}, __sort: {} };
      for (const c of columns) {
        const td = tr.cells[c._i];
        if (!td) continue;
        row.__html[c.key] = td.innerHTML;
        row.__text[c.key] = td.textContent.replace(/\s+/g, ' ').trim();
        row[c.key] = row.__text[c.key];
        if (td.dataset.value != null) row.__sort[c.key] = c.type === 'number' ? Number(td.dataset.value) : c.type === 'date' ? new Date(td.dataset.value).getTime() : td.dataset.value;
      }
      return row;
    });
    const host = document.createElement('div');
    host.className = table.closest('.m-card') ? '' : 'm-card';
    const d = table.dataset;
    table.replaceWith(host);
    meghDataTable(host, {
      columns,
      rows,
      pageSize: Number(d.pageSize) || 10,
      selectable: 'selectable' in d,
      search: d.search === 'false' ? false : d.search || true,
      exportCsv: d.export === 'false' ? false : d.export || true,
      dense: table.classList.contains('m-table-compact'),
      caption: table.caption?.textContent,
    });
    if (table.classList.contains('m-table-striped')) host.querySelector('table').classList.add('m-table-striped');
  };
  window.meghDataTable = meghDataTable;
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    (node.matches('table[data-datatable]') ? [node] : node.querySelectorAll('table[data-datatable]')).forEach(fromTable);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan(document.body)); else scan(document.body);
  new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach(scan); }).observe(document.documentElement, { childList: true, subtree: true });
})();
