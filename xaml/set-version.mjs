// Copies this folder's package.json version into the NuGet package (src/MeghUI/MeghUI.csproj <Version>).
// npm runs it as the "version" lifecycle script, so `lerna version` bumps MeghJs.MeghUI along with the
// npm packages; `git add` makes the change part of lerna's release commit.
// Then it builds the NuGet package into ../artifacts/nuget, ready to upload to nuget.org by hand
// (Windows only, as the WPF library needs it; --no-pack skips it; a failed build only warns).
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
if (!process.argv.includes("--no-pack")) {
  if (process.platform !== "win32") {
    console.log("NuGet package not built: needs Windows (run `npm run pack` in xaml/ there)");
  } else {
    const outDir = join(here, "..", "artifacts", "nuget");
    try {
      execFileSync("dotnet", ["pack", csproj, "-c", "Release", "-o", outDir, "-nologo", "-v", "q"], { stdio: "inherit" });
      console.log(`NuGet package: ${join(outDir, `MeghJs.MeghUI.${version}.nupkg`)} (upload it to nuget.org)`);
    } catch {
      console.warn("NuGet package not built: `dotnet pack` failed. Run `npm run pack:nuget` to retry.");
    }
  }
}
