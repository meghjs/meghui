// Builds the documentation site from docs/*.md into _site/ (GitHub Pages: https://meghjs.github.io/meghui/).
// The pages use Megh UI itself: the kit's CSS, its header and sidebar, its code blocks (highlighting and
// copy come from megh-ui-future.js), and its command palette as the search (Ctrl/⌘+K).
//   node scripts/build-docs.mjs          (npm run docs)
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "docs");
const html = join(root, "html");
const out = join(root, "_site");
const version = JSON.parse(readFileSync(join(root, "lerna.json"), "utf8")).version;

// Navigation: [group, [file, ...]]. Titles and icons come from each page's front matter.
const NAV = [
  ["Introduction", ["index", "getting-started"]],
  ["Foundations", ["theming", "icons", "components"]],
  ["Platforms", ["html", "react", "angular", "vue", "xaml"]],
  ["Project", ["contributing"]],
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (s) => s.replace(/<[^>]+>/g, "").toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9 -]/g, "").trim().replace(/\s+/g, "-");
const icon = (name) => `<svg class="m-icon"><use href="#i-${name}"/></svg>`;

// The kit highlights these languages; map the others onto the closest one.
const LANG = { ts: "ts", tsx: "ts", typescript: "ts", js: "js", javascript: "js", jsx: "js", mjs: "js", html: "html", vue: "html",
  xml: "html", xaml: "html", css: "css", scss: "css", json: "json", sh: "sh", bash: "sh", shell: "sh", powershell: "sh",
  diff: "diff", console: "console", csharp: "ts", cs: "ts", md: "", text: "" };

function parse(file) {
  const src = readFileSync(join(docs, `${file}.md`), "utf8").replace(/\r\n/g, "\n");
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = {};
  if (m) for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).replace(/#.*$/, "").trim();
  }
  return { file, meta, body: m ? src.slice(m[0].length) : src };
}

function render(page) {
  const toc = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slug(text);
        if (depth === 2 || depth === 3) toc.push({ depth, id, text: text.replace(/<[^>]+>/g, "") });
        if (depth === 1) return `<h1 id="${id}">${text}</h1>\n`;
        return `<h${depth} id="${id}"><a class="docs-anchor" href="#${id}" aria-label="Link to this section">#</a>${text}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const l = (lang || "").split(/\s/)[0].toLowerCase();
        const hl = LANG[l] ?? "";
        return `<div class="m-code-block">${l ? `<span class="m-code-lang">${esc(l)}</span>` : ""}`
          + `<button class="m-btn m-btn-sm m-btn-icon m-code-copy" data-copy aria-label="Copy">${icon("copy")}</button>`
          + `<pre class="m-code"${hl ? ` data-lang="${hl}"` : ""}><code>${esc(text)}</code></pre></div>\n`;
      },
      table(token) {
        const cell = (c) => this.parser.parseInline(c.tokens);
        const head = token.header.map((c) => `<th${c.align ? ` style="text-align:${c.align}"` : ""}>${cell(c)}</th>`).join("");
        const rows = token.rows.map((r) => `<tr>${r.map((c) => `<td${c.align ? ` style="text-align:${c.align}"` : ""}>${cell(c)}</td>`).join("")}</tr>`).join("\n");
        return `<div class="m-table-wrap"><table class="m-table"><thead><tr>${head}</tr></thead><tbody>\n${rows}\n</tbody></table></div>\n`;
      },
      blockquote({ tokens }) {
        return `<div class="docs-note">${icon("info")}<div>${this.parser.parse(tokens)}</div></div>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:/.test(href);
        return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ""}${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
      },
    },
  });
  return { content: marked.parse(page.body), toc };
}

// ---------------------------------------------------------------- build

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "assets"), { recursive: true });
for (const f of ["megh-ui-future.css", "megh-ui-future.js", "megh-logo.svg"]) cpSync(join(html, f), join(out, "assets", f));
cpSync(join(docs, "docs.css"), join(out, "assets", "docs.css"));
writeFileSync(join(out, ".nojekyll"), "");

const sprite = readFileSync(join(html, "megh-icons.svg"), "utf8").replace(/<!--[\s\S]*?-->\n?/, "");
const pages = NAV.flatMap(([group, files]) => files.map((f) => ({ group, ...parse(f) })));
for (const p of pages) Object.assign(p, render(p));

const sidebar = (current) => NAV.map(([group, files]) =>
  `<p class="m-sidebar-label">${esc(group)}</p>\n` + files.map((f) => {
    const p = pages.find((x) => x.file === f);
    const badge = p.meta.badge ? ` <span class="m-badge m-badge-brand">${esc(p.meta.badge)}</span>` : "";
    return `<a href="${f}.html" class="m-sidebar-link${f === current ? " is-active" : ""}"${f === current ? ' aria-current="page"' : ""}>`
      + `${icon(p.meta.icon || "file-text")} <span class="m-sidebar-text">${esc(p.meta.title)}</span>${badge}</a>`;
  }).join("\n")).join("\n");

// Search = the kit's command palette, one item per page and per section.
const palette = `<dialog class="m-command" id="docs-search" data-command data-hotkey="k" aria-label="Search the docs">
  <div class="m-command-input">${icon("search")}<input type="text" placeholder="Search the docs…" aria-label="Search the docs" role="combobox" aria-expanded="true" aria-controls="docs-search-list" autocomplete="off"><kbd>Esc</kbd></div>
  <ul class="m-command-list" id="docs-search-list" role="listbox">
${pages.map((p) => `    <li class="m-command-group" role="presentation">${esc(p.meta.title)}</li>
    <li class="m-command-item" role="option" data-keywords="${esc(p.group)} ${esc(p.file)}"><a href="${p.file}.html">${icon(p.meta.icon || "file-text")} ${esc(p.meta.title)}</a></li>
${p.toc.filter((t) => t.depth === 2).map((t) => `    <li class="m-command-item" role="option" data-keywords="${esc(p.meta.title)}"><a href="${p.file}.html#${t.id}">${icon("hash")} ${esc(t.text)}</a></li>`).join("\n")}`).join("\n")}
  </ul>
  <div class="m-command-empty" hidden>Nothing matches.</div>
  <div class="m-command-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
</dialog>`;

const PREPAINT = `<script>try { const t = localStorage.getItem('megh-ui-future-theme');
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch {}</script>`;

pages.forEach((p, i) => {
  const prev = pages[i - 1], next = pages[i + 1];
  const toc = p.toc.filter((t) => t.depth === 2);
  const desc = p.body.split("\n").find((l) => l && !l.startsWith("#") && !l.startsWith(">") && !l.startsWith("|")) || "";
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${PREPAINT}
<title>${p.file === "index" ? "Megh UI · Documentation" : `${esc(p.meta.title)} · Megh UI`}</title>
<meta name="description" content="${esc(desc.replace(/[`*[\]]/g, "").replace(/\(([^)]*)\)/g, "").slice(0, 160))}">
<link rel="icon" href="assets/megh-logo.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="assets/megh-ui-future.css">
<link rel="stylesheet" href="assets/docs.css">
</head>
<body>
${sprite}
<header class="m-app-header">
  <a href="index.html" class="m-header-box m-brand">
    <img src="assets/megh-logo.svg" alt="MeghJs">
    <span class="m-brand-divider"></span>
    <span class="m-brand-name">Megh UI</span>
  </a>
  <span class="m-badge m-badge-brand m-hide-mobile">v${esc(version)}</span>
  <div class="m-header-spacer"></div>
  <button class="m-header-box docs-search-btn" type="button" data-command-open="docs-search" aria-label="Search the docs">
    ${icon("search")} <span class="m-hide-mobile">Search</span> <kbd class="m-hide-mobile">Ctrl K</kbd>
  </button>
  <div class="m-header-spacer"></div>
  <a class="m-header-box m-hide-mobile" href="https://github.com/meghjs/meghui" target="_blank" rel="noopener">
    ${icon("git-branch")}<span><span class="m-line-1">Source</span><span class="m-line-2">GitHub</span></span>
  </a>
  <button class="m-header-box" type="button" data-theme-toggle>
    <svg class="m-icon" style="font-size:18px"><use href="#i-moon"/></svg>
    <span class="m-hide-mobile"><span class="m-line-1">Theme</span><span class="m-line-2" data-theme-label>System</span></span>
  </button>
  <button class="m-header-box m-menu-toggle" type="button" data-sidebar-toggle="docs-nav" aria-label="Menu" aria-expanded="false"><svg class="m-icon" style="font-size:18px"><use href="#i-menu"/></svg></button>
</header>
<div class="m-app">
  <aside class="m-sidebar m-sidebar-offcanvas" id="docs-nav" aria-label="Documentation">
    <nav class="m-sidebar-nav">
${sidebar(p.file)}
    </nav>
  </aside>
  <main class="m-page">
    <div class="docs-layout">
      <article class="docs">
${p.content}
        <nav class="docs-pager" aria-label="Previous and next page">
          ${prev ? `<a class="m-card is-hoverable" href="${prev.file}.html"><span class="m-muted m-text-sm">${icon("arrow-left")} Previous</span><strong>${esc(prev.meta.title)}</strong></a>` : "<span></span>"}
          ${next ? `<a class="m-card is-hoverable docs-next" href="${next.file}.html"><span class="m-muted m-text-sm">Next ${icon("arrow-right")}</span><strong>${esc(next.meta.title)}</strong></a>` : "<span></span>"}
        </nav>
        <footer class="docs-footer m-muted m-text-sm">
          Megh UI v${esc(version)} · MIT ·
          <a href="https://github.com/meghjs/meghui/edit/main/docs/${p.file}.md" target="_blank" rel="noopener">Edit this page</a>
        </footer>
      </article>
${toc.length > 1 ? `      <nav class="docs-toc" aria-label="On this page">
        <p class="m-sidebar-label">On this page</p>
${toc.map((t) => `        <a href="#${t.id}">${esc(t.text)}</a>`).join("\n")}
      </nav>` : ""}
    </div>
  </main>
</div>
${palette}
<script src="assets/megh-ui-future.js" defer></script>
</body>
</html>
`;
  writeFileSync(join(out, `${p.file}.html`), page);
});

// Old demo URLs (/react/, /angular/) now point at the guides.
for (const [dir, to] of [["react", "../react.html"], ["angular", "../angular.html"]]) {
  mkdirSync(join(out, dir), { recursive: true });
  writeFileSync(join(out, dir, "index.html"), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"><a href="${to}">Moved</a>\n`);
}
writeFileSync(join(out, "404.html"), `<!doctype html><meta charset="utf-8"><title>Not found · Megh UI</title><meta http-equiv="refresh" content="3; url=/meghui/"><p style="font-family:system-ui;padding:2rem">That page doesn't exist. Taking you to the <a href="/meghui/">Megh UI docs</a>…</p>\n`);

console.log(`docs: ${pages.length} pages → ${out}`);
