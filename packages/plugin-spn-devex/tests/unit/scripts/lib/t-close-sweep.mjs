// `lib/close-sweep.ts` — a close removes what the workstream left under the machine's cache and its clean set of
// worktrees, and nothing shared, running, another workstream's or in doubt (RULE.DEVEX.WORKSPACE.819). Every folder
// here is a temporary fixture, and the running programs are stood in.
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { sweepCache, sweepLines, sweepWorktrees } = await import("../../../../src/scripts/lib/close-sweep.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const base = realpathSync(mkdtempSync(join(tmpdir(), "spn-close-sweep-")));
const home = join(base, "home"), root = join(base, "code"), cache = join(home, "cache");
const names = ["042-review", "042-restructure-viewer", "043-review", "h61-site", "design-system", "plugins", "042-restructure-served"];
for (const name of names) { mkdirSync(join(cache, name), { recursive: true }); writeFileSync(join(cache, name, "a.txt"), "a"); }
writeFileSync(join(cache, "server.log"), "log");
mkdirSync(root, { recursive: true });
const there = (name) => existsSync(join(cache, name));

console.log("=== the cache folders a close takes");
const swept = sweepCache(root, "042-restructure", home, () => [join(cache, "042-restructure-served")]);
ok("[MKT.SCRIPTS.821] the workstream's review copies and temporary folders go", !there("042-review") && !there("042-restructure-viewer"), JSON.stringify(swept));
ok("[MKT.SCRIPTS.821] another workstream's folder and every shared cache stay", there("043-review") && there("design-system") && there("plugins") && existsSync(join(cache, "server.log")));
ok("[MKT.SCRIPTS.822] a folder a running program uses stays", there("042-restructure-served"));
const lines = sweepLines(swept);
ok("[MKT.SCRIPTS.822] one line names what stayed and why, and not another workstream's", lines.filter((line) => line.startsWith("not cleaned:")).length === 1 && lines.at(-1).includes("h61-site (its name says no workstream)") && lines.at(-1).includes("042-restructure-served (a running program uses it)") && !lines.at(-1).includes("043-review"), lines.join(" | "));
mkdirSync(join(cache, "042-review"));
ok("[MKT.SCRIPTS.822] where the running programs cannot be read, nothing goes", sweepCache(root, "042-restructure", home, () => null).removed.length === 0 && there("042-review"));
ok("[MKT.SCRIPTS.822] a temporary workspace never cleans a home outside the temporary folder", sweepCache(root, "042-restructure", process.cwd(), () => []).removed.length === 0);

console.log("\n=== the set of worktrees");
const set = join(root, ".worktrees", "042-restructure");
mkdirSync(set, { recursive: true });
const calls = [];
const call = (ok_) => (args) => { calls.push(args.join(" ")); return { ok: ok_, missing: false, out: ok_ ? "" : "it holds work" }; };
ok("[MKT.SCRIPTS.822] a set a server runs from is left, and no command is run", sweepWorktrees(root, "042-restructure", call(true), () => [`node ${set}/app/server.js`]).left.length === 1 && calls.length === 0);
ok("[MKT.SCRIPTS.821] a clean set is removed by the command that owns it", sweepWorktrees(root, "042-restructure", call(true), () => []).removed.length === 1 && calls[0] === "workspace worktree remove 042", calls.join(" | "));
ok("[MKT.SCRIPTS.822] a set the command refuses is left with its reason", sweepWorktrees(root, "042-restructure", call(false), () => []).left[0]?.why === "it holds work");
rmSync(set, { recursive: true });
ok("[MKT.SCRIPTS.821] with no set nothing is run", sweepWorktrees(root, "042-restructure", call(true), () => []).removed.length === 0);

rmSync(base, { recursive: true, force: true });
console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
