// Megh UI docs: one platform choice for every tabbed example on the site, remembered between visits.
(() => {
  const KEY = 'megh-docs-platform';
  const apply = (platform) => {
    document.querySelectorAll('.docs-tabs').forEach((block) => {
      if (!block.querySelector(`[data-code-file="${platform}"]`)) return;
      block.querySelectorAll('[data-code-file]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.codeFile === platform)));
      block.querySelectorAll('pre[data-code-panel]').forEach((p) => { p.hidden = p.dataset.codePanel !== platform; });
      const label = block.querySelector('.m-code-head .m-code-lang');
      if (label) label.textContent = block.querySelector(`pre[data-code-panel="${platform}"]`)?.dataset.label || '';
    });
  };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  if (saved) apply(saved);
  document.addEventListener('click', (e) => {
    const tab = e.target.closest?.('.docs-tabs [data-code-file]');
    if (!tab) return;
    const y = tab.getBoundingClientRect().top;
    apply(tab.dataset.codeFile);
    window.scrollBy(0, tab.getBoundingClientRect().top - y);   // keep the clicked tab where it was
    try { localStorage.setItem(KEY, tab.dataset.codeFile); } catch {}
  });
})();

// Icon browser: <div data-icon-browser></div> on a page lists every icon in the page's sprite, with search
// (names and the words in icon-keywords.js), preview sizes, and click to copy the markup for the platform
// picked in the code tabs.
(() => {
  const root = document.querySelector('[data-icon-browser]');
  if (!root) return;
  const words = window.MEGH_ICON_KEYWORDS || {};
  const names = [...document.querySelectorAll('symbol[id^="i-"]')].map((s) => s.id.slice(2)).sort();
  const markup = (n) => {
    let platform = 'html';
    try { platform = localStorage.getItem('megh-docs-platform') || 'html'; } catch {}
    return { react: `<MIcon name="${n}" />`, vue: `<MIcon name="${n}" />`, angular: `<m-icon name="${n}" />`, wpf: `<megh:Icon Glyph="${n}"/>` }[platform]
      || `<svg class="m-icon"><use href="#i-${n}"/></svg>`;
  };
  const svg = (n) => `<svg class="m-icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  root.classList.add('m-card', 'docs-icons');
  root.innerHTML = `
    <div class="m-toolbar">
      <div class="m-input-icon">${svg('search')}<input class="m-input" type="search" placeholder="Search ${names.length} icons: user, delete, github…" aria-label="Search icons" autocomplete="off"></div>
      <nav class="m-segmented" aria-label="Preview size">${[16, 20, 24, 32].map((s) => `<button type="button" data-size="${s}"${s === 24 ? ' class="is-active" aria-pressed="true"' : ' aria-pressed="false"'}>${s}</button>`).join('')}</nav>
      <span class="m-spacer"></span>
      <span class="m-text-sm m-muted" aria-live="polite" data-count></span>
    </div>
    <div class="m-card-body">
      <div class="docs-icon-grid" style="--icon-size:24px"></div>
      <p class="docs-icon-empty" hidden>No icon matches “<span></span>”.</p>
    </div>
    <div class="m-table-more">${svg('info')} Click an icon to copy its markup for the platform picked in the code tabs.</div>`;
  const grid = root.querySelector('.docs-icon-grid'), search = root.querySelector('input'), count = root.querySelector('[data-count]'), empty = root.querySelector('.docs-icon-empty');
  const tiles = names.map((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'docs-icon-tile';
    b.dataset.name = n;
    b.dataset.words = `${n} ${words[n] || ''}`.toLowerCase();
    b.setAttribute('aria-label', `${n}: copy markup`);
    b.innerHTML = `${svg(n)}<span>${n}</span>`;
    grid.append(b);
    return b;
  });
  const filter = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    for (const t of tiles) {
      const hit = !q || q.split(/\s+/).every((w) => t.dataset.words.includes(w));
      t.hidden = !hit;
      const n = t.dataset.name, at = q ? n.indexOf(q) : -1;
      t.querySelector('span').innerHTML = at >= 0 ? `${n.slice(0, at)}<mark>${n.slice(at, at + q.length)}</mark>${n.slice(at + q.length)}` : n;
      if (hit) shown++;
    }
    count.textContent = q ? `${shown} of ${tiles.length} icons` : `${tiles.length} icons`;
    empty.hidden = shown > 0;
    empty.querySelector('span').textContent = search.value.trim();
  };
  search.addEventListener('input', filter);
  search.addEventListener('keydown', (e) => { if (e.key === 'Escape' && search.value) { e.stopPropagation(); search.value = ''; filter(); } });
  filter();
  grid.addEventListener('click', async (e) => {
    const t = e.target.closest('.docs-icon-tile');
    if (!t) return;
    const text = markup(t.dataset.name);
    try { await navigator.clipboard.writeText(text); window.meghToast?.(`Copied ${text}`, { type: 'success', timeout: 1800 }); }
    catch { window.meghToast?.('Copy failed', { type: 'warning' }); }
    t.classList.add('is-copied');
    setTimeout(() => t.classList.remove('is-copied'), 900);
  });
  root.querySelector('.m-segmented').addEventListener('click', (e) => {
    const b = e.target.closest('[data-size]');
    if (!b) return;
    grid.style.setProperty('--icon-size', b.dataset.size + 'px');
    b.parentElement.querySelectorAll('[data-size]').forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  });
})();
