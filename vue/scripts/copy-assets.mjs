// After tsc: copy the kit CSS and logos into dist, and point the compiled JSX at our own runtime (src/jsx-runtime.ts).
import { cpSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, dirname, sep } from "node:path";

cpSync("src/styles", "dist/styles", { recursive: true });
cpSync("src/assets", "dist/assets", { recursive: true });
let n = 0;
const walk = (dir) => readdirSync(dir).forEach((f) => {
  const p = join(dir, f);
  if (statSync(p).isDirectory()) return walk(p);
  if (!p.endsWith(".js") || p === join("dist", "jsx-runtime.js")) return;
  const src = readFileSync(p, "utf8");
  if (!src.includes('"vue/jsx-runtime"')) return;
  let rel = relative(dirname(p), join("dist", "jsx-runtime.js")).split(sep).join("/");
  if (!rel.startsWith(".")) rel = "./" + rel;
  writeFileSync(p, src.replaceAll('"vue/jsx-runtime"', JSON.stringify(rel)));
  n++;
});
walk("dist");
console.log(`copied styles → dist/styles, logos → dist/assets; ${n} files use dist/jsx-runtime.js`);
