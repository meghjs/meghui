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
