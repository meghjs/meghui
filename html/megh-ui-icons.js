/*
 * Megh UI kit — Futuristic edition: icons. v0.3. Optional, zero dependencies.
 *
 * Adds the icon sprite (megh-icons.svg) to the page, so icons work with no
 * other step, also from a CDN:
 *
 *   <script src="https://cdn.jsdelivr.net/npm/@meghjs/meghui@0.3/megh-ui-icons.js" defer></script>
 *   <svg class="m-icon"><use href="#i-users"/></svg>
 *
 * It loads megh-icons.svg from the folder this script came from. Options on
 * the script tag:
 *
 *   data-icons="/path/megh-icons.svg"   load the sprite from somewhere else
 *
 * Does nothing when the page already has the sprite.
 */
(() => {
  if (window.meghIcons) return; // loaded twice
  const me = document.currentScript;
  const url = (me && me.getAttribute('data-icons')) || (me && me.src && new URL('megh-icons.svg', me.src).href);
  const has = () => !!document.getElementById('i-plus');
  if (!url) {
    console.warn('Megh UI: load megh-ui-icons.js with a <script src> tag, or set data-icons="/path/megh-icons.svg"');
    return;
  }
  const sprite = has() ? Promise.resolve() : fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(r.status)));
  const ready = new Promise((resolve) => {
    const add = () => sprite.then((svg) => {
      if (svg && !has()) document.body.insertAdjacentHTML('afterbegin', svg);
    }).catch((e) => console.warn('Megh UI: could not load icons from', url, e)).then(resolve);
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  });
  // meghIcons.ready resolves once the icons are in the page
  window.meghIcons = { url, ready };
})();
