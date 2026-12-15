// Assembles the docs site in _site/ (GitHub Pages serves it at https://meghjs.github.io/meghui/):
//   /           the HTML kit showcase (html/index.html with its CSS, scripts and logo)
//   /react/     the React demo   (npm run demo:build -w @meghjs/meghui-react first)
//   /angular/   the Angular demo (npm run demo:build -w @meghjs/meghui-angular first)
// Every path in them is relative, so the site works under any base path.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "_site");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const html = join(root, "html");
for (const f of readdirSync(html)) {
  if (f === "index.html" || f === "megh-logo.svg" || /^megh-ui-.*\.(css|js)$/.test(f)) cpSync(join(html, f), join(out, f));
}

for (const name of ["react", "angular"]) {
  const dist = join(root, name, "demo", "dist");
  if (!existsSync(join(dist, "index.html"))) throw new Error(`${name} demo not built: run npm run demo:build -w @meghjs/meghui-${name}`);
  cpSync(dist, join(out, name), { recursive: true });
}

writeFileSync(join(out, ".nojekyll"), ""); // serve files as they are, no Jekyll processing
console.log(`site assembled in ${out}`);
