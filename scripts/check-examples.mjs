// Type-checks the React, Angular and Vue examples on the component pages against the real packages.
//   node scripts/check-examples.mjs                 every page
//   node scripts/check-examples.mjs button modal    only these pages
// Each ```lang tab=react|angular|vue fence must be a complete file:
//   react    a .tsx module (imports + a component)          → tsc, against react/src
//   angular  a .ts standalone component (inline template)   → ngc with strictTemplates, against angular/dist
//   vue      a .vue SFC (<script setup lang="ts"> + template) → vue-tsc, against vue/dist
// Files are written to .docs-check/<platform>/<page>-<n>.<ext>; errors point at those files.
// Needs the Angular and Vue packages built (npm run build -w @meghjs/meghui-angular / -vue).
import { execSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = join(root, "docs", "components");
const out = process.env.CHECK_OUT || join(root, ".docs-check");   // CHECK_OUT: a folder of your own when several runs overlap
const abs = (...p) => join(root, ...p).split("\\").join("/");
const only = process.argv.slice(2);

rmSync(out, { recursive: true, force: true });
const ext = { react: "tsx", angular: "ts", vue: "vue" };
const count = { react: 0, angular: 0, vue: 0 };
for (const p of Object.keys(ext)) mkdirSync(join(out, p), { recursive: true });

for (const f of readdirSync(pagesDir).filter((f) => f.endsWith(".md"))) {
  const page = f.slice(0, -3);
  if (only.length && !only.includes(page)) continue;
  const src = readFileSync(join(pagesDir, f), "utf8").replace(/\r\n/g, "\n");
  const n = { react: 0, angular: 0, vue: 0 };
  for (const m of src.matchAll(/^```\w+[ \t]+tab=(react|angular|vue)[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm)) {
    const plat = m[1];
    n[plat]++; count[plat]++;
    writeFileSync(join(out, plat, `${page}-${n[plat]}.${ext[plat]}`), m[2] + "\n");
  }
}

const base = { target: "ES2022", module: "ESNext", moduleResolution: "Bundler", strict: true, skipLibCheck: true,
  lib: ["ES2022", "DOM", "DOM.Iterable"], noEmit: true, noUnusedLocals: false, noUnusedParameters: false, types: [] };
// The output folder may live outside the repo: resolve packages from the repo's node_modules.
const nm = (ws) => ({ "*": [abs(ws, "node_modules", "@types", "*"), abs(ws, "node_modules", "*"), abs("node_modules", "@types", "*"), abs("node_modules", "*")] });
writeFileSync(join(out, "react", "tsconfig.json"), JSON.stringify({ compilerOptions: { ...base, jsx: "react-jsx",
  paths: { "@meghjs/meghui-react": [abs("react", "src", "index.ts")], ...nm("react") } }, include: ["*.tsx"] }, null, 2));
writeFileSync(join(out, "vue", "tsconfig.json"), JSON.stringify({ compilerOptions: { ...base, jsx: "preserve",
  paths: { "@meghjs/meghui-vue": [abs("vue", "dist", "index.d.ts")], ...nm("vue") } }, include: ["*.vue"] }, null, 2));
writeFileSync(join(out, "angular", "tsconfig.json"), JSON.stringify({
  compilerOptions: { ...base, noEmit: false, outDir: "./out", experimentalDecorators: false, useDefineForClassFields: false,
    paths: { "@meghjs/meghui-angular": [abs("angular", "dist", "types", "meghjs-meghui-angular.d.ts")], ...nm("angular") } },
  angularCompilerOptions: { strictTemplates: true, strictInjectionParameters: true },
  include: ["*.ts"] }, null, 2));

const run = (plat, cmd) => {
  if (!count[plat]) return true;
  try {
    execSync(cmd, { cwd: join(out, plat), stdio: "pipe", encoding: "utf8" });
    console.log(`✓ ${plat}: ${count[plat]} examples`);
    return true;
  } catch (e) {
    const text = `${e.stdout || ""}${e.stderr || ""}`.trim();
    console.log(`✗ ${plat}: ${count[plat]} examples\n${text}\n`);
    return false;
  }
};
const bin = (name) => `node "${join(root, "node_modules", ...name.split("/"))}"`;
const ok = [
  run("react", `${bin("typescript/bin/tsc")} -p tsconfig.json`),
  run("vue", `node "${join(root, "vue", "node_modules", "vue-tsc", "bin", "vue-tsc.js")}" -p tsconfig.json`),
  run("angular", `${bin("@angular/compiler-cli/bundles/src/bin/ngc.js")} -p tsconfig.json`),
].every(Boolean);
process.exit(ok ? 0 : 1);
