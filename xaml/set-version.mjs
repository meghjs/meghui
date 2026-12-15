// Copies this folder's package.json version into the NuGet package (src/MeghUI/MeghUI.csproj <Version>).
// npm runs it as the "version" lifecycle script, so `lerna version` bumps MeghJs.MeghUI along with the
// npm packages; `git add` makes the change part of lerna's release commit.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const { version } = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
const csproj = join(here, "src", "MeghUI", "MeghUI.csproj");
const xml = readFileSync(csproj, "utf8");
if (!/<Version>[^<]*<\/Version>/.test(xml)) throw new Error("no <Version> in MeghUI.csproj");
const next = xml.replace(/<Version>[^<]*<\/Version>/, `<Version>${version}</Version>`);
if (next !== xml) writeFileSync(csproj, next);
console.log(`MeghJs.MeghUI version ${version}`);
if (!process.argv.includes("--no-git")) {
  try { execFileSync("git", ["add", csproj], { cwd: here, stdio: "ignore" }); } catch { /* not a git checkout */ }
}
