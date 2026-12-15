/*
 * Megh UI kit — Futuristic edition: uploads, CSV import, downloads. v0.3
 *
 * Optional, zero dependencies; styles live in megh-ui-future.css.
 *
 * Uploader: drop, browse or paste files; a list with progress, retry, remove.
 *   <div class="m-uploader" data-uploader data-url="/upload" data-accept="image/*,.pdf"
 *        data-max-size="5MB" data-max-files="5" data-multiple>
 *     <label class="m-dropzone">…<input type="file" name="files"></label>
 *   </div>
 *   meghUploader(el, { url | upload(file, { onProgress, signal }) → Promise, accept,
 *     maxSize, maxFiles, multiple, auto (true), field ('file'), headers, paste (true) })
 *   No url / upload: files stay in the <input> and go with the form.
 *   Events: megh:file-added { file }, megh:file-uploaded { file, result },
 *     megh:file-error { file, error }, megh:file-removed { file }, megh:upload-done { files }
 *   API: files, add(fileList), start(), clear()
 *
 * CSV: meghCsv.parse(text) → { headers, rows, delimiter } (quotes, "" escapes,
 *   CRLF, BOM, delimiter , ; tab | detected); meghCsv.stringify(rows, columns?).
 *
 * Import wizard: file → map columns → review → import.
 *   meghImport(el, { fields: [{ key, label, required, type: 'text' | 'email' |
 *     'number' | 'date' | 'enum', options, aliases }], entity ('rows'),
 *     onImport: async (rows, { onProgress, signal }) → { created, updated? },
 *     maxRows, templateName })
 *   Events: megh:import-done { rows, result, skipped }
 *
 * Downloads: meghDownload(data, filename, { type, columns }): data is a string,
 *   a Blob, or rows (CSV / TSV / JSON by the file's extension).
 */
(() => {
  if (window.meghUploader) return;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const PATHS = {
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
    sheet: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8M12 11v8',
    image: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    pdf: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15h1.5a1.5 1.5 0 0 0 0-3H9v6',
    zip: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M10 6h1M10 9h1M10 12h1M10 15h1',
    x: 'M18 6 6 18M6 6l12 12',
    retry: 'M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16M16 16h5v5',
    check: 'M20 6 9 17l-5-5',
    alert: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01',
    upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    arrow: 'M5 12h14M13 6l6 6-6 6',
  };
  const icon = (name, size) => {
    const svg = document.createElementNS(SVGNS, 'svg');
    const a = { class: 'm-icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (const k in a) svg.setAttribute(k, a[k]);
    if (size) { svg.style.width = size + 'px'; svg.style.height = size + 'px'; }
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
  const fmtSize = (b) => (b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB' : b < 1073741824 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1073741824).toFixed(2) + ' GB');
  const parseSize = (s) => {
    if (!s) return 0;
    const m = /^([\d.]+)\s*(b|kb|mb|gb)?$/i.exec(String(s).trim());
    if (!m) return Number(s) || 0;
    return Number(m[1]) * { b: 1, kb: 1024, mb: 1048576, gb: 1073741824 }[(m[2] || 'b').toLowerCase()];
  };
  const kindOf = (f) => {
    const n = f.name.toLowerCase();
    if (f.type.startsWith('image/')) return 'image';
    if (/\.(csv|tsv|xlsx?|ods)$/.test(n)) return 'sheet';
    if (n.endsWith('.pdf')) return 'pdf';
    if (/\.(zip|gz|tar|7z|rar)$/.test(n)) return 'zip';
    return 'file';
  };
  const accepts = (file, accept) => {
    if (!accept) return true;
    const name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
    return accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean).some((a) =>
      a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a);
  };

  // ---------- uploader ----------
  function meghUploader(el, config = {}) {
    if (el._up) return el._up;
    const input = el.querySelector('input[type="file"]');
    const d = el.dataset;
    const o = {
      url: d.url, accept: d.accept || input?.accept || '', maxSize: parseSize(d.maxSize), maxFiles: Number(d.maxFiles) || 0,
      multiple: 'multiple' in d || !!input?.multiple, auto: d.auto !== 'false', field: d.field || 'file', paste: d.paste !== 'false', headers: {},
      ...config,
    };
    if (typeof o.maxSize === 'string') o.maxSize = parseSize(o.maxSize);
    if (input) { if (o.accept) input.accept = o.accept; input.multiple = o.multiple; }
    el.classList.add('m-uploader');
    const zone = el.querySelector('.m-dropzone') || el;
    const hint = zone.querySelector('[data-uploader-hint]');
    if (hint) {
      const bits = [];
      if (o.accept) bits.push(o.accept.split(',').map((a) => a.trim().replace(/^\./, '').replace('/*', '').toUpperCase()).join(', '));
      if (o.maxSize) bits.push('up to ' + fmtSize(o.maxSize));
      if (o.maxFiles) bits.push(o.maxFiles === 1 ? 'one file' : `${o.maxFiles} files max`);
      hint.textContent = bits.join(' · ');
    }
    const list = make('ul', 'm-file-list');
    list.setAttribute('aria-live', 'polite');
    el.append(list);
    const items = []; // { file, li, status, xhr, ctrl, result }
    const send = !!(o.url || o.upload);
    const emit = (name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
    const syncInput = () => {
      // without an upload target the <input> carries the files with the form
      if (send || !input || typeof DataTransfer !== 'function') return;
      const dt = new DataTransfer();
      items.filter((it) => it.status !== 'error').forEach((it) => dt.items.add(it.file));
      input.files = dt.files;
    };
    const paint = (it) => {
      const { li } = it;
      li.className = 'm-file-item is-' + it.status;
      const bar = li.querySelector('.m-progress > span');
      const meta = li.querySelector('.m-file-meta');
      const pct = Math.round(it.progress * 100);
      if (bar) bar.style.width = (it.status === 'done' ? 100 : pct) + '%';
      li.querySelector('.m-progress').hidden = it.status !== 'uploading';
      const size = fmtSize(it.file.size);
      meta.textContent = it.status === 'uploading' ? `${fmtSize(it.file.size * it.progress)} of ${size} · ${pct}%`
        : it.status === 'error' ? it.error
        : it.status === 'done' ? (send ? `${size} · uploaded` : size)
        : it.status === 'queued' ? `${size} · waiting` : size;
      li.querySelector('[data-retry]').hidden = it.status !== 'error' || !send || it.invalid;
      const rm = li.querySelector('[data-remove]');
      rm.setAttribute('aria-label', (it.status === 'uploading' ? 'Cancel ' : 'Remove ') + it.file.name);
      li.querySelector('.m-file-state').replaceChildren(it.status === 'done' && send ? icon('check', 16) : it.status === 'error' ? icon('alert', 16) : '');
    };
    const addOne = (file) => {
      const it = { file, status: send ? 'queued' : 'done', progress: 0, error: '' };
      if (!accepts(file, o.accept)) { it.status = 'error'; it.invalid = true; it.error = 'This file type isn\'t allowed'; }
      else if (o.maxSize && file.size > o.maxSize) { it.status = 'error'; it.invalid = true; it.error = `Too large: ${fmtSize(file.size)} (max ${fmtSize(o.maxSize)})`; }
      const li = make('li', 'm-file-item');
      const thumb = make('span', 'm-file-thumb is-' + kindOf(file));
      if (kindOf(file) === 'image' && !it.invalid) {
        const img = make('img');
        img.alt = '';
        img.src = URL.createObjectURL(file);
        img.onload = () => URL.revokeObjectURL(img.src);
        img.onerror = () => { URL.revokeObjectURL(img.src); img.replaceWith(icon('image', 18)); };
        thumb.append(img);
      } else thumb.append(icon(kindOf(file), 18));
      const body = make('div', 'm-file-body');
      const name = make('span', 'm-file-name', file.name);
      name.title = file.name;
      const prog = make('div', 'm-progress');
      prog.append(make('span'));
      body.append(name, make('span', 'm-file-meta'), prog);
      const state = make('span', 'm-file-state');
      const retry = make('button', 'm-btn m-btn-ghost m-btn-sm m-btn-icon');
      retry.dataset.retry = '';
      retry.setAttribute('aria-label', 'Retry ' + file.name);
      retry.append(icon('retry', 15));
      const rm = make('button', 'm-btn m-btn-ghost m-btn-sm m-btn-icon');
      rm.dataset.remove = '';
      rm.append(icon('x', 15));
      li.append(thumb, body, state, retry, rm);
      it.li = li;
      li._it = it;
      items.push(it);
      list.append(li);
      paint(it);
      emit(it.invalid ? 'megh:file-error' : 'megh:file-added', it.invalid ? { file, error: it.error } : { file });
      return it;
    };
    const run = (it) => new Promise((resolve) => {
      it.status = 'uploading';
      it.progress = 0;
      paint(it);
      const done = (ok, resultOrErr) => {
        if (ok) { it.status = 'done'; it.result = resultOrErr; emit('megh:file-uploaded', { file: it.file, result: resultOrErr }); }
        else if (it.status !== 'removed') { it.status = 'error'; it.error = resultOrErr?.message || String(resultOrErr || 'Upload failed'); emit('megh:file-error', { file: it.file, error: it.error }); }
        if (it.status !== 'removed') paint(it);
        resolve();
      };
      const onProgress = (p) => { it.progress = Math.max(0, Math.min(1, p)); paint(it); };
      if (o.upload) {
        it.ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        Promise.resolve().then(() => o.upload(it.file, { onProgress, signal: it.ctrl?.signal })).then((r) => done(true, r), (e) => done(false, e));
        return;
      }
      const xhr = new XMLHttpRequest();
      it.xhr = xhr;
      xhr.open('POST', o.url);
      for (const [k, v] of Object.entries(o.headers || {})) xhr.setRequestHeader(k, v);
      const csrf = document.querySelector('meta[name="csrf-token"]')?.content;
      if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) { let r = xhr.responseText; try { r = JSON.parse(r); } catch {} done(true, r); }
        else done(false, new Error(`Upload failed (${xhr.status}${xhr.statusText ? ' ' + xhr.statusText : ''})`));
      };
      xhr.onerror = () => done(false, new Error('Network error'));
      const fd = new FormData();
      fd.append(o.field, it.file);
      xhr.send(fd);
    });
    let running = false;
    const start = async () => {
      if (running || !send) return;
      running = true;
      // three at a time
      const queue = () => items.find((it) => it.status === 'queued');
      const worker = async () => { let it; while ((it = queue())) await run(it); };
      await Promise.all([worker(), worker(), worker()]);
      running = false;
      emit('megh:upload-done', { files: items.filter((i) => i.status === 'done').map((i) => ({ file: i.file, result: i.result })) });
    };
    const add = (fileList) => {
      let files = [...fileList];
      if (!o.multiple) { api.clear(); files = files.slice(0, 1); }
      const room = o.maxFiles ? o.maxFiles - items.filter((i) => i.status !== 'error').length : Infinity;
      files.slice(0, Math.max(0, room)).forEach(addOne);
      files.slice(Math.max(0, room)).forEach((f) => { const it = addOne(f); it.status = 'error'; it.invalid = true; it.error = `Only ${o.maxFiles} file${o.maxFiles > 1 ? 's' : ''} allowed`; paint(it); });
      syncInput();
      if (o.auto) start();
    };
    input?.addEventListener('change', () => { if (input.files.length && !input._syncing) { const f = [...input.files]; if (send) input.value = ''; add(f); } });
    let depth = 0;
    zone.addEventListener('dragenter', (e) => { if (![...(e.dataTransfer?.types || [])].includes('Files')) return; e.preventDefault(); depth++; zone.classList.add('is-dragover'); });
    zone.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
    zone.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; zone.classList.remove('is-dragover'); } });
    zone.addEventListener('drop', (e) => { e.preventDefault(); depth = 0; zone.classList.remove('is-dragover'); if (e.dataTransfer?.files.length) add(e.dataTransfer.files); });
    if (o.paste) el.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); add(f); } });
    list.addEventListener('click', (e) => {
      const li = e.target.closest('.m-file-item');
      if (!li) return;
      const it = li._it;
      if (e.target.closest('[data-retry]')) { it.status = 'queued'; paint(it); start(); return; }
      if (e.target.closest('[data-remove]')) {
        const was = it.status;
        it.status = 'removed';
        it.xhr?.abort();
        it.ctrl?.abort();
        items.splice(items.indexOf(it), 1);
        li.remove();
        syncInput();
        if (was !== 'error') emit('megh:file-removed', { file: it.file });
        (list.querySelector('[data-remove]') || input)?.focus();
      }
    });
    const api = {
      el,
      get files() { return items.map((i) => ({ file: i.file, status: i.status, result: i.result, error: i.error })); },
      add,
      start,
      clear() { items.splice(0).forEach((it) => { it.status = 'removed'; it.xhr?.abort(); it.ctrl?.abort(); it.li.remove(); }); syncInput(); },
    };
    el._up = api;
    return api;
  }

  // ---------- CSV ----------
  const meghCsv = {
    detect(text) {
      const line = text.split(/\r?\n/).find((l) => l.trim()) || '';
      let best = ',', n = -1;
      for (const d of [',', ';', '\t', '|']) {
        let count = 0, q = false;
        for (const ch of line) { if (ch === '"') q = !q; else if (ch === d && !q) count++; }
        if (count > n) { n = count; best = d; }
      }
      return best;
    },
    parse(text, { delimiter, header = true } = {}) {
      text = String(text).replace(/^﻿/, '');
      const d = delimiter || meghCsv.detect(text);
      const rows = [];
      let row = [], field = '', q = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (q) {
          if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
          else field += ch;
        } else if (ch === '"' && field === '') q = true;
        else if (ch === d) { row.push(field); field = ''; }
        else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && text[i + 1] === '\n') i++;
          row.push(field); field = '';
          if (row.length > 1 || row[0] !== '') rows.push(row);
          row = [];
        } else field += ch;
      }
      if (field !== '' || row.length) { row.push(field); if (row.length > 1 || row[0] !== '') rows.push(row); }
      if (!header) return { headers: [], rows, delimiter: d };
      const headers = (rows.shift() || []).map((h) => h.trim());
      return { headers, rows, delimiter: d };
    },
    stringify(rows, columns, delimiter = ',') {
      const q = (v) => { v = v == null ? '' : String(v); return new RegExp(`["\\n\\r${delimiter === '\t' ? '\\t' : delimiter}]`).test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
      if (columns) {
        const cols = columns.map((c) => (typeof c === 'string' ? { key: c, label: c } : c));
        return [cols.map((c) => q(c.label ?? c.key)).join(delimiter), ...rows.map((r) => cols.map((c) => q(typeof c.value === 'function' ? c.value(r) : r[c.key])).join(delimiter))].join('\r\n');
      }
      return rows.map((r) => r.map(q).join(delimiter)).join('\r\n');
    },
  };

  // ---------- download ----------
  const meghDownload = (data, filename = 'download.txt', { type, columns } = {}) => {
    let blob = data;
    if (!(data instanceof Blob)) {
      const ext = filename.split('.').pop().toLowerCase();
      let text = data;
      if (Array.isArray(data)) {
        if (ext === 'json') text = JSON.stringify(data, null, 2);
        else text = (ext === 'csv' ? '﻿' : '') + meghCsv.stringify(data, columns || (data[0] && !Array.isArray(data[0]) ? Object.keys(data[0]) : null), ext === 'tsv' ? '\t' : ',');
      }
      blob = new Blob([text], { type: type || { csv: 'text/csv;charset=utf-8', tsv: 'text/tab-separated-values', json: 'application/json' }[ext] || 'text/plain;charset=utf-8' });
    }
    const a = make('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return blob;
  };

  // ---------- import wizard ----------
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function meghImport(el, config = {}) {
    if (el._imp) return el._imp;
    const o = { entity: 'rows', maxRows: 50000, templateName: 'template', previewRows: 8, ...config };
    const fields = o.fields;
    let csv = null, fileName = '', mapping = {}, checked = null, step = 0, onlyErrors = false, skipBad = true, ctrl = null;
    el.classList.add('m-importer');
    el.textContent = '';
    const head = make('div', 'm-importer-head');
    const steps = make('ol', 'm-steps');
    ['Upload', 'Match columns', 'Review', 'Import'].forEach((s) => steps.append(make('li', null, s)));
    head.append(steps);
    const body = make('div', 'm-importer-body');
    const foot = make('div', 'm-importer-foot');
    const back = make('button', 'm-btn m-btn-ghost', 'Back');
    const status = make('span', 'm-importer-status m-muted m-text-sm');
    const next = make('button', 'm-btn m-btn-primary');
    foot.append(back, status, make('span', 'm-spacer'), next);
    el.append(head, body, foot);
    const emit = (name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
    const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;

    const autoMap = () => {
      mapping = {};
      const used = new Set();
      for (const f of fields) {
        const names = [f.key, f.label, ...(f.aliases || [])].map(norm);
        const i = csv.headers.findIndex((h, j) => !used.has(j) && names.includes(norm(h)));
        if (i >= 0) { mapping[f.key] = i; used.add(i); }
      }
    };
    const validate = () => {
      const errors = [];
      const out = csv.rows.map((r, n) => {
        const row = {}, bad = {};
        for (const f of fields) {
          const i = mapping[f.key];
          let v = i == null ? '' : (r[i] ?? '').trim();
          if (!v) { if (f.required) bad[f.key] = 'Required'; row[f.key] = ''; continue; }
          if (f.type === 'email' && !EMAIL.test(v)) bad[f.key] = 'Not an email address';
          else if (f.type === 'number') { const x = Number(v.replace(/[, ]/g, '')); if (Number.isNaN(x)) bad[f.key] = 'Not a number'; else v = x; }
          else if (f.type === 'date') { const t = Date.parse(v); if (Number.isNaN(t)) bad[f.key] = 'Not a date'; else v = new Date(t).toISOString().slice(0, 10); }
          else if (f.type === 'enum' && f.options) {
            const hit = f.options.find((op) => norm(op) === norm(v));
            if (!hit) bad[f.key] = `One of: ${f.options.join(', ')}`; else v = hit;
          }
          row[f.key] = v;
        }
        if (Object.keys(bad).length) errors.push(n);
        return { line: n + 2, row, bad, raw: r };
      });
      checked = { rows: out, errors: errors.length };
    };

    const dropStep = () => {
      const wrap = make('div', 'm-importer-drop');
      const label = make('label', 'm-dropzone');
      label.append(icon('upload', 28));
      const strong = make('strong', null, 'Drop a CSV file here or browse');
      const small = make('span', 'm-text-sm', 'CSV or TSV, first row is the header · up to ' + o.maxRows.toLocaleString() + ' rows');
      const input = make('input');
      input.type = 'file';
      input.accept = '.csv,.tsv,.txt,text/csv';
      label.append(strong, small, input);
      const tpl = make('button', 'm-btn m-btn-ghost m-btn-sm');
      tpl.append(icon('download', 15), ' Download a template');
      tpl.addEventListener('click', () => meghDownload([fields.map((f) => f.label || f.key)].concat(o.templateRow ? [fields.map((f) => o.templateRow[f.key] ?? '')] : []), o.templateName + '.csv'));
      const req = make('p', 'm-text-sm m-muted m-0');
      req.innerHTML = 'Columns: ' + fields.map((f) => `<code>${f.label || f.key}</code>${f.required ? '<span class="m-text-danger" title="required">*</span>' : ''}`).join(' ');
      const err = make('p', 'm-importer-error m-text-sm m-text-danger m-0');
      err.hidden = true;
      wrap.append(label, make('div', 'm-row'), err);
      wrap.querySelector('.m-row').append(req, make('span', 'm-spacer'), tpl);
      const read = (file) => {
        err.hidden = true;
        if (!/\.(csv|tsv|txt)$/i.test(file.name) && !/csv|text/.test(file.type)) { err.textContent = `${file.name} isn't a CSV file.`; err.hidden = false; return; }
        const fr = new FileReader();
        fr.onload = () => {
          const parsed = meghCsv.parse(fr.result);
          if (!parsed.headers.length || !parsed.rows.length) { err.textContent = 'That file has no rows under the header.'; err.hidden = false; return; }
          if (parsed.rows.length > o.maxRows) { err.textContent = `That file has ${parsed.rows.length.toLocaleString()} rows; the limit is ${o.maxRows.toLocaleString()}.`; err.hidden = false; return; }
          csv = parsed;
          fileName = file.name;
          autoMap();
          go(1);
        };
        fr.onerror = () => { err.textContent = 'Couldn\'t read that file.'; err.hidden = false; };
        fr.readAsText(file);
      };
      input.addEventListener('change', () => input.files[0] && read(input.files[0]));
      label.addEventListener('dragover', (e) => { e.preventDefault(); label.classList.add('is-dragover'); });
      label.addEventListener('dragleave', () => label.classList.remove('is-dragover'));
      label.addEventListener('drop', (e) => { e.preventDefault(); label.classList.remove('is-dragover'); if (e.dataTransfer.files[0]) read(e.dataTransfer.files[0]); });
      api.loadText = (text, name = 'pasted.csv') => read(new File([text], name, { type: 'text/csv' }));
      return wrap;
    };
    const mapStep = () => {
      const wrap = make('div');
      const info = make('p', 'm-text-sm m-muted');
      info.innerHTML = `<strong class="m-text-strong">${fileName}</strong> · ${plural(csv.rows.length, 'row')} · ${plural(csv.headers.length, 'column')} · separator <code>${csv.delimiter === '\t' ? 'tab' : csv.delimiter}</code>`;
      const table = make('table', 'm-table m-table-compact m-importer-map');
      table.innerHTML = '<thead><tr><th>Field</th><th>Column in your file</th><th>First value</th><th class="m-text-right"><span class="m-sr-only">Status</span></th></tr></thead>';
      const tb = table.createTBody();
      for (const f of fields) {
        const tr = tb.insertRow();
        const name = tr.insertCell();
        name.innerHTML = `<strong>${f.label || f.key}</strong>${f.required ? ' <span class="m-text-danger" title="required">*</span>' : ''}<div class="m-muted m-text-sm">${f.type && f.type !== 'text' ? f.type : ''}${f.options ? ': ' + f.options.join(', ') : ''}</div>`;
        const sel = make('select', 'm-select m-input-sm');
        sel.setAttribute('aria-label', `Column for ${f.label || f.key}`);
        sel.append(new Option(f.required ? '— choose a column —' : '— skip —', ''));
        csv.headers.forEach((h, i) => sel.append(new Option(h || `Column ${i + 1}`, i)));
        sel.value = mapping[f.key] ?? '';
        tr.insertCell().append(sel);
        const sample = tr.insertCell();
        sample.className = 'm-mono m-text-sm m-muted m-importer-sample';
        const state = tr.insertCell();
        state.className = 'm-text-right';
        const paint = () => {
          const i = mapping[f.key];
          sample.textContent = i == null ? '' : (csv.rows.find((r) => (r[i] ?? '').trim())?.[i] ?? '');
          state.innerHTML = i != null ? '<span class="m-badge m-badge-success">matched</span>' : f.required ? '<span class="m-badge m-badge-danger">needed</span>' : '<span class="m-badge">skipped</span>';
        };
        sel.addEventListener('change', () => {
          if (sel.value === '') delete mapping[f.key]; else mapping[f.key] = Number(sel.value);
          paint();
          refreshFoot();
        });
        paint();
      }
      const unused = csv.headers.filter((_, i) => !Object.values(mapping).includes(i));
      const note = make('p', 'm-text-sm m-muted m-0');
      if (unused.length) note.innerHTML = 'Not imported: ' + unused.map((h) => `<code>${h}</code>`).join(' ');
      const scroller = make('div', 'm-table-wrap');
      scroller.append(table);
      wrap.append(info, scroller, note);
      return wrap;
    };
    const reviewStep = () => {
      validate();
      const wrap = make('div');
      const ok = checked.rows.length - checked.errors;
      const bar = make('div', 'm-importer-summary');
      bar.innerHTML = `<span class="m-importer-stat"><strong>${checked.rows.length.toLocaleString()}</strong> rows</span><span class="m-importer-stat is-ok"><strong>${ok.toLocaleString()}</strong> ready</span><span class="m-importer-stat ${checked.errors ? 'is-bad' : ''}"><strong>${checked.errors.toLocaleString()}</strong> with problems</span>`;
      const tools = make('div', 'm-row m-importer-tools');
      if (checked.errors) {
        const only = make('label', 'm-switch');
        only.innerHTML = `<input type="checkbox" ${onlyErrors ? 'checked' : ''}><span class="m-track"></span> Only rows with problems`;
        only.querySelector('input').addEventListener('change', (e) => { onlyErrors = e.target.checked; drawRows(); });
        const skip = make('label', 'm-check');
        skip.innerHTML = `<input type="checkbox" ${skipBad ? 'checked' : ''}> Skip rows with problems`;
        skip.querySelector('input').addEventListener('change', (e) => { skipBad = e.target.checked; refreshFoot(); });
        const dl = make('button', 'm-btn m-btn-sm');
        dl.append(icon('download', 15), ' Problems as CSV');
        dl.addEventListener('click', () => {
          const bad = checked.rows.filter((r) => Object.keys(r.bad).length);
          meghDownload([[...csv.headers, 'Line', 'Problems'], ...bad.map((r) => [...r.raw, r.line, Object.entries(r.bad).map(([k, m]) => `${fields.find((f) => f.key === k).label || k}: ${m}`).join('; ')])], fileName.replace(/\.\w+$/, '') + '-problems.csv');
        });
        tools.append(only, skip, make('span', 'm-spacer'), dl);
      }
      const scroller = make('div', 'm-table-wrap m-importer-preview');
      const table = make('table', 'm-table m-table-compact');
      table.innerHTML = `<thead><tr><th class="m-num">Line</th>${fields.filter((f) => mapping[f.key] != null).map((f) => `<th>${f.label || f.key}</th>`).join('')}</tr></thead>`;
      const tb = table.createTBody();
      const more = make('p', 'm-text-sm m-muted m-0');
      const drawRows = () => {
        const shown = (onlyErrors ? checked.rows.filter((r) => Object.keys(r.bad).length) : checked.rows);
        tb.textContent = '';
        for (const r of shown.slice(0, o.previewRows)) {
          const tr = tb.insertRow();
          if (Object.keys(r.bad).length) tr.className = 'is-invalid';
          const ln = tr.insertCell();
          ln.className = 'm-num m-muted';
          ln.textContent = r.line;
          for (const f of fields) {
            if (mapping[f.key] == null) continue;
            const td = tr.insertCell();
            const raw = (r.raw[mapping[f.key]] ?? '').trim();
            td.textContent = raw || '—';
            if (r.bad[f.key]) { td.className = 'is-invalid'; td.title = r.bad[f.key]; const m = make('span', 'm-importer-msg', r.bad[f.key]); td.append(m); }
          }
        }
        more.textContent = shown.length > o.previewRows ? `Showing ${o.previewRows} of ${shown.length.toLocaleString()}` : '';
      };
      drawRows();
      scroller.append(table);
      wrap.append(bar, tools, scroller, more);
      return wrap;
    };
    const importStep = () => {
      const wrap = make('div', 'm-importer-run');
      const rows = checked.rows.filter((r) => !skipBad || !Object.keys(r.bad).length).map((r) => r.row);
      const skipped = checked.rows.length - rows.length;
      const title = make('strong', 'm-importer-run-title', `Importing ${plural(rows.length, o.entity.replace(/s$/, ''))}…`);
      const prog = make('div', 'm-progress');
      prog.append(make('span'));
      const meta = make('span', 'm-text-sm m-muted', '0%');
      wrap.append(title, prog, meta);
      ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const onProgress = (p) => { const pct = Math.round(Math.max(0, Math.min(1, p)) * 100); prog.firstChild.style.width = pct + '%'; meta.textContent = `${pct}% · ${Math.round(rows.length * Math.min(1, p)).toLocaleString()} of ${rows.length.toLocaleString()}`; };
      Promise.resolve().then(() => (o.onImport ? o.onImport(rows, { onProgress, signal: ctrl?.signal }) : { created: rows.length })).then((result) => {
        onProgress(1);
        wrap.classList.add('is-done');
        title.textContent = 'Import finished';
        const parts = [];
        if (result?.created != null) parts.push(`${plural(result.created, 'new ' + o.entity.replace(/s$/, ''))}`);
        if (result?.updated) parts.push(`${result.updated.toLocaleString()} updated`);
        if (skipped) parts.push(`${skipped.toLocaleString()} skipped`);
        meta.textContent = parts.join(' · ');
        wrap.prepend(Object.assign(make('span', 'm-stat-icon is-green'), {}));
        wrap.firstChild.append(icon('check', 20));
        steps.children[3].className = 'is-done';
        next.textContent = 'Import another file';
        next.disabled = false;
        back.hidden = true;
        emit('megh:import-done', { rows, result, skipped });
      }, (err) => {
        if (err?.name === 'AbortError') return;
        wrap.classList.add('is-failed');
        prog.classList.add('is-red');
        title.textContent = 'Import failed';
        meta.textContent = err?.message || String(err);
        next.textContent = 'Try again';
        next.disabled = false;
        next.dataset.retry = '1';
        back.disabled = false;
      });
      return wrap;
    };
    const refreshFoot = () => {
      back.hidden = step === 0 || step === 3;
      back.disabled = false;
      delete next.dataset.retry;
      if (step === 0) { next.hidden = true; status.textContent = ''; return; }
      next.hidden = false;
      if (step === 1) {
        const missing = fields.filter((f) => f.required && mapping[f.key] == null);
        next.disabled = missing.length > 0;
        next.replaceChildren('Review ', icon('arrow', 15));
        status.textContent = missing.length ? `Choose a column for ${missing.map((f) => f.label || f.key).join(', ')}` : `${Object.keys(mapping).length} of ${fields.length} fields matched`;
      } else if (step === 2) {
        const n = checked.rows.length - (skipBad ? checked.errors : 0);
        next.disabled = n === 0 || (!skipBad && checked.errors > 0);
        next.replaceChildren(`Import ${plural(n, o.entity.replace(/s$/, ''))}`);
        status.textContent = !skipBad && checked.errors ? 'Fix the file or skip rows with problems' : '';
      } else if (step === 3) { next.disabled = true; next.textContent = 'Importing…'; status.textContent = ''; }
    };
    const go = (n) => {
      step = n;
      [...steps.children].forEach((li, i) => { li.className = i < n ? 'is-done' : i === n ? 'is-active' : ''; if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      body.replaceChildren([dropStep, mapStep, reviewStep, importStep][n]());
      refreshFoot();
      body.querySelector('select, input, button')?.focus({ preventScroll: true });
    };
    back.addEventListener('click', () => { ctrl?.abort(); go(Math.max(0, step - 1)); });
    next.addEventListener('click', () => {
      if (step === 3) { if (next.dataset.retry) go(3); else { csv = null; go(0); } return; }
      go(step + 1);
    });
    const api = { el, reset() { csv = null; go(0); }, loadText: null, get step() { return step; } };
    el._imp = api;
    go(0);
    return api;
  }

  window.meghUploader = meghUploader;
  window.meghCsv = meghCsv;
  window.meghDownload = meghDownload;
  window.meghImport = meghImport;
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    (node.matches('[data-uploader]') ? [node] : node.querySelectorAll('[data-uploader]')).forEach((el) => meghUploader(el));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan(document.body)); else scan(document.body);
  new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach(scan); }).observe(document.documentElement, { childList: true, subtree: true });
})();
