// `rules place` and `rules show --unknown` — the workspace map as commands: a real path for a new file of a kind, derived from the
// workspace's own repositories and nodes, and a sweep of the tracked files no kind names, for a repository or for the whole workspace.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PLUGIN } from "../../../../helpers/harness.mjs";

const TOOL = join(PLUGIN, "src", "scripts", "cli.ts");
const ENV = { ...process.env, SPN_TELEMETRY: "off" };
delete ENV.SPN_WORKSPACE;
/** `rules` typed with exactly these words from a folder: what it printed, its exit code, and how long it took. */
const typed = (cwd, ...words) => {
  const began = performance.now();
  try { return { out: execFileSync("node", [TOOL, "rules", ...words], { encoding: "utf8", stdio: "pipe", env: ENV, cwd }), code: 0, ms: performance.now() - began }; }
  catch (error) { return { out: `${error.stdout ?? ""}${error.stderr ?? ""}`, code: error.status ?? -1, ms: performance.now() - began }; }
};
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-rules-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
const root = join(BASE, "ws");
const write = (rel, text = "{}") => {
  mkdirSync(join(root, rel, ".."), { recursive: true }); writeFileSync(join(root, rel), text);
  if (rel.endsWith("/spn.apps.kind.json")) writeFileSync(join(root, rel, "..", "package.json"), JSON.stringify({ name: rel.split("/")[2] }));
};
const git = (repo, ...args) => execFileSync("git", ["-C", join(root, repo), ...args], { stdio: "pipe", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } });
mkdirSync(join(root, ".spndevex", ".debug", "sessions", "s1"), { recursive: true });
mkdirSync(join(root, ".spndevex", "workstreams", "open", "007-demo", "notes", "N001", "orders"), { recursive: true });
write("spn-apps-ts/spn.devex.repo.json", JSON.stringify({ type: "APPS", config: { stack: "TS" } }));
write("spn-apps-ts/package.json", JSON.stringify({ name: "apps" }));
write("spn-apps-ts/packages/module-server-aaa-ts/spn.apps.kind.json", JSON.stringify({ kind: "MODULE_SERVER" }));
write("spn-apps-ts/packages/module-server-aaa-ts/src/app/services/AAAKnownService.ts", "export class AAAKnownService {}\n");
write("spn-apps-ts/packages/module-server-aaa-ts/src/stray/notes.txt", "x\n");
write("spn-book/spn.devex.repo.json", JSON.stringify({ type: "FOUNDATION" }));
write("spn-book/docs/02-constructs/01-devex/01-page.md", "# x\n");
for (const repo of ["spn-apps-ts", "spn-book"]) { git(repo, "init", "-q"); git(repo, "add", "."); git(repo, "commit", "-q", "-m", "x"); }

console.log("=== rules place: a real path from the workspace");
const service = typed(root, "place", "server-service", "--for", "AAAFoo");
ok("[RULE.DEVEX.AGENT.219] a service goes in the first server module of the workspace, with the subject as its name", service.code === 0 && service.out.split("\n")[0] === join(root, "spn-apps-ts/packages/module-server-aaa-ts/src/app/services/AAAFooService.ts"), service.out);
ok("the answer says its folder exists", service.out.includes("its folder exists"));
const asked = typed(join(root, "spn-book"), "place", "docs-seat-page", "--for", "09-x");
ok("a docs page is placed in the repository that holds docs, and a seat is a real folder", asked.code === 0 && asked.out.split("\n")[0] === join(root, "spn-book/docs/02-constructs/01-devex/09-x.md"), asked.out);
const order = typed(root, "place", "workstream-order:report", "--for", "fix-1");
ok("a named place is asked for as kind:name, stated in the workstreams dataset's record folder, and said as not derived where the workspace holds no such dataset", order.code === 0 && order.out.split("\n")[0] === "<records>/workstreams-order/fix-1/report.md" && order.out.includes("not derived"), order.out);
ok("a place that is not stated for the kind is said, with the ones it has", typed(root, "place", "workstream-order:nope").out.includes("states no place named `nope`") && typed(root, "place", "workstream-order:nope").code === 1);
ok("a kind that states no place says so and exits 1", typed(root, "place", "concept").code === 1 && typed(root, "place", "concept").out.includes("states no place yet"));
ok("an unknown kind lists the kinds and exits 1", typed(root, "place", "no-such-kind").code === 1 && typed(root, "place", "no-such-kind").out.includes("the kinds are"));
const outside = typed(BASE, "place", "server-service", "--for", "AAAFoo");
ok("outside any workspace the stated place is printed with the reason it was not derived", outside.code === 0 && outside.out.includes("<server module>/src/app/services/AAAFooService.ts") && outside.out.includes("not derived"), outside.out);
ok("a workspace with no node of the kind says it was not derived", typed(root, "place", "web-hook", "--for", "x").out.includes("not derived"));

console.log("=== rules show --unknown: the sweep");
const repo = typed(join(root, "spn-apps-ts"), "show", "--unknown");
ok("a repository sweep lists its groups and exits 1 where files are loose", repo.code === 1 && repo.out.includes("that no kind names") && repo.out.includes("notes.txt"), repo.out);
const sweep = typed(root, "show", "--unknown");
ok("[RULE.DEVEX.AGENT.215] run at the workspace it sweeps each repository and prints one block each", sweep.code === 1 && sweep.out.includes("spn-apps-ts:") && sweep.out.includes("spn-book:") && sweep.out.includes("in 2 repositories"), sweep.out);
ok(`the workspace sweep runs in under 5 seconds (measured ${(sweep.ms / 1000).toFixed(2)} s)`, sweep.ms < 5000);
ok("a folder that is neither a repository nor a workspace sweeps nothing and exits 0", typed(BASE, "show", "--unknown").code === 0);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
