// `checks/push-tiers.ts` — a `git push` waits for a whole, green, stamped run of the tree at HEAD
// (the book's RULE.DEVEX.WORKSPACE.281).
//
// Each case builds a throwaway git repository with a node in it, marks `origin/develop` at its first commit,
// lands changes as commits, writes run files and stamps beside them the way spnutils does, and calls the
// check's own function. The stamp's content hash is computed here from `git ls-files -s`, independently of
// the check, so a hash the check gets wrong fails a case.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const { applies, checkPushTiers, contentHash, readPushes, tiersTouched } = await import("../../../../src/scripts/checks/push-tiers.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-push-tiers-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

const git = (repo, ...args) => execFileSync("git", ["-C", repo, "-c", "user.name=t", "-c", "user.email=t@t", ...args], { encoding: "utf8" });

/** A repository holding `files`, all committed, so a later change is a change. */
function repository(name, files) {
  const repo = join(BASE, name);
  mkdirSync(repo, { recursive: true });
  git(repo, "init", "-q");
  write(repo, files);
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "base");
  git(repo, "update-ref", "refs/remotes/origin/develop", "HEAD");
  return repo;
}
/** Lands the named paths as one commit on top of origin/develop: a push carries commits, never the index. */
function land(repo, ...paths) {
  git(repo, "add", ...paths);
  git(repo, "commit", "-q", "-m", "change");
}
function write(repo, files) {
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), body, "utf8");
  }
}

/** The hash a stamp records for a node, from what the index holds for it. */
function indexHash(repo, node) {
  const lines = git(repo, "ls-files", "-s", "--", node).split("\n").filter(Boolean).map((line) => {
    const [meta, path] = line.split("\t");
    return [path.slice(node === "." ? 0 : node.length + 1), meta.split(" ")[1]];
  }).sort((left, right) => (left[0] < right[0] ? -1 : 1));
  return createHash("sha256").update(lines.map(([path, id]) => `${path}\t${id}\n`).join("")).digest("hex");
}

/** A run file and its stamp, as `spnutils apps test` and `spnutils infra test` leave them. */
function leaveRun(repo, node, tier, { content, narrowed = false, status = "SUCCESS", stamped = true, name = "r1", flag = "narrowed" }) {
  const runs = join(repo, node, "tests", ".output", tier, "runs");
  mkdirSync(runs, { recursive: true });
  writeFileSync(join(runs, `${name}.json`), JSON.stringify({ run: name, tier: tier.toUpperCase(), phase: null, ranAt: "2026-10-23T21:00:00Z", env: "local",
    results: [{ id: "X.Y.01", tier: tier.toUpperCase(), status, title: "a case" }] }), "utf8");
  if (stamped) {
    writeFileSync(join(runs, `${name}.stamp.json`), JSON.stringify({ run: name, tier: tier.toUpperCase(), content, [flag]: narrowed, stampedAt: "2026-10-23T21:00:00Z" }), "utf8");
  }
}

const push = (repo, command = "git push", cwd = repo) => ({ tool_name: "Bash", cwd, tool_input: { command } });
const verdictOf = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");
const denial = (verdict) => verdict?.deny ?? "";

/** An apps node `pkg` of the given kind, with a source file and a case file, committed, then a source change staged. */
function appsRepo(name, kind = "SUPPORT_WEB") {
  const repo = repository(name, {
    "pkg/spn.apps.kind.json": JSON.stringify({ kind, name: "Pkg", config: { mtype: kind } }),
    "pkg/package.json": JSON.stringify({ name: "pkg", private: true }),
    "pkg/src/a.ts": "export const a = 1;\n",
    "pkg/tests/unit/a.spec.ts": "it('a', () => {});\n",
    "pkg/docs/readme.txt": "docs\n",
    "pkg/README.md": "# pkg\n",
    "loose.txt": "outside any node\n",
  });
  return repo;
}
function appsRepoNoOrigin(name) {
  const repo = appsRepo(name);
  git(repo, "update-ref", "-d", "refs/remotes/origin/develop");
  stageSource(repo);
  return repo;
}
const stageSource = (repo) => { write(repo, { "pkg/src/a.ts": "export const a = 2;\n" }); land(repo, "pkg/src/a.ts"); };

console.log("=== a push that touches no tier passes");
{
  const repo = appsRepo("docs-only");
  write(repo, { "pkg/README.md": "# pkg\n\nmore\n", "pkg/docs/readme.txt": "more docs\n" });
  land(repo, "pkg/README.md", "pkg/docs/readme.txt");
  ok("[MKT.HOOKS.63] a push of a markdown file and a docs folder of a node passes with no run at all", verdictOf(checkPushTiers(push(repo))) === "silent");
  write(repo, { "loose.txt": "changed\n" });
  land(repo, "loose.txt");
  ok("[MKT.HOOKS.63] a push of a file outside every node passes", verdictOf(checkPushTiers(push(repo))) === "silent");
  ok("[MKT.HOOKS.63] a call that is not a push gets no verdict", checkPushTiers({ tool_name: "Bash", cwd: repo, tool_input: { command: "git status" } }) === null);
  ok("[MKT.HOOKS.63] a dry run pushes nothing and is left out", readPushes("git push --dry-run", repo).length === 0 && readPushes("git push", repo).length === 1);
}

console.log("\n=== an app-owned module is part of its app's run");
{
  const repo = repository("app-module", {
    "app/spn.apps.kind.json": JSON.stringify({ kind: "APP_WEB", name: "App", config: { mtype: "APP_WEB" } }),
    "app/package.json": JSON.stringify({ name: "app", private: true }),
    "app/src/modules/site/spn.apps.kind.json": JSON.stringify({ kind: "MODULE_WEB", name: "Site", config: { mtype: "MODULE_WEB" } }),
    "app/src/modules/site/entry/page.ts": "export const page = 1;\n",
  });
  write(repo, { "app/src/modules/site/entry/page.ts": "export const page = 2;\n" });
  land(repo, "app/src/modules/site/entry/page.ts");
  const refused = checkPushTiers(push(repo));
  ok("[MKT.HOOKS.64] a change in a module with a manifest and no package.json asks for its app's tiers, by the app's name",
    denial(refused).includes("`app`, component") && denial(refused).includes("spnutils apps test component commit-component app") && !denial(refused).includes("site"), denial(refused));
}

console.log("\n=== a CONTRACT package owes the unit tier at a push");
{
  const repo = repository("contract-kind", {
    "pkg/spn.apps.kind.json": JSON.stringify({ kind: "CONTRACT", name: "module-contract-iam-ts", config: { mtype: "CONTRACT", code: "IAM" } }),
    "pkg/package.json": JSON.stringify({ name: "module-contract-iam-ts", private: true }),
    "pkg/src/contract/states/Role.ts": "export type IRole = { id: string };\n",
  });
  write(repo, { "pkg/src/contract/states/Role.ts": "export type IRole = { id: string; name: string };\n" });
  land(repo, "pkg/src/contract/states/Role.ts");
  const refused = checkPushTiers(push(repo));
  ok("a change in a CONTRACT package asks for its unit tier, by the package's name, and for no other",
    denial(refused).includes("`pkg`, unit") && denial(refused).includes("spnutils apps test unit commit-unit pkg") && !denial(refused).includes("component"), denial(refused));
}

console.log("\n=== a touched node without a whole, green run on this content is refused, naming its command");
{
  const none = appsRepo("no-stamp");
  stageSource(none);
  const refused = checkPushTiers(push(none));
  ok("[MKT.HOOKS.64] a node with no run file is refused", verdictOf(refused) === "deny", JSON.stringify(refused));
  ok("[MKT.HOOKS.64] the refusal names the node, the tier and the command to run",
    denial(refused).includes("`pkg`, unit") && denial(refused).includes("spnutils apps test unit commit-unit pkg"), denial(refused));
  ok("[MKT.HOOKS.64] and every tier the kind owes, one line each", denial(refused).includes("`pkg`, component") && denial(refused).includes("spnutils apps test component commit-component pkg"), denial(refused));

  const bare = appsRepo("bare-run");
  stageSource(bare);
  leaveRun(bare, "pkg", "unit", { content: "", stamped: false });
  ok("[MKT.HOOKS.64] a run file with no stamp counts as no proof", denial(checkPushTiers(push(bare))).includes("no stamp file beside it"), denial(checkPushTiers(push(bare))));

  const narrowed = appsRepo("narrowed");
  stageSource(narrowed);
  leaveRun(narrowed, "pkg", "unit", { content: indexHash(narrowed, "pkg"), narrowed: true });
  ok("[MKT.HOOKS.64] a narrowed run is refused", denial(checkPushTiers(push(narrowed))).includes("narrowed"), denial(checkPushTiers(push(narrowed))));

  // Support 12 spells the stamp's flag `isNarrowed`; a stamp in either spelling is read the same way.
  const spelled = appsRepo("narrowed-is");
  stageSource(spelled);
  leaveRun(spelled, "pkg", "unit", { content: indexHash(spelled, "pkg"), flag: "isNarrowed" });
  leaveRun(spelled, "pkg", "component", { content: indexHash(spelled, "pkg"), flag: "isNarrowed" });
  ok("[MKT.HOOKS.64] a whole run stamped with isNarrowed false counts as green", checkPushTiers(push(spelled)) === null, denial(checkPushTiers(push(spelled))));
  const spelledNarrow = appsRepo("narrowed-is-true");
  stageSource(spelledNarrow);
  leaveRun(spelledNarrow, "pkg", "unit", { content: indexHash(spelledNarrow, "pkg"), narrowed: true, flag: "isNarrowed" });
  ok("[MKT.HOOKS.64] a run stamped with isNarrowed true is refused", denial(checkPushTiers(push(spelledNarrow))).includes("narrowed"), denial(checkPushTiers(push(spelledNarrow))));

  const stale = appsRepo("stale");
  stageSource(stale);
  leaveRun(stale, "pkg", "unit", { content: indexHash(stale, "pkg") });
  write(stale, { "pkg/src/a.ts": "export const a = 3;\n" });
  land(stale, "pkg/src/a.ts");
  ok("[MKT.HOOKS.64] a stamp whose content differs from the staged content is refused", denial(checkPushTiers(push(stale))).includes("other content"), denial(checkPushTiers(push(stale))));

  const red = appsRepo("red");
  stageSource(red);
  leaveRun(red, "pkg", "unit", { content: indexHash(red, "pkg"), status: "FAILED" });
  ok("[MKT.HOOKS.64] a run with a failed result is refused", denial(checkPushTiers(push(red))).includes("not all green"), denial(checkPushTiers(push(red))));

  const live = appsRepo("live-skipped");
  stageSource(live);
  leaveRun(live, "pkg", "unit", { content: indexHash(live, "pkg") });
  leaveRun(live, "pkg", "component", { content: indexHash(live, "pkg") });
  const liveFile = join(live, "pkg", "tests", ".output", "unit", "runs", "r1.json");
  writeFileSync(liveFile, JSON.stringify({ run: "r1", tier: "UNIT", phase: null, ranAt: "2026-10-27T00:00:00Z", env: "local", results: [{ id: "X.01", status: "SUCCESS" }, { id: "X.02", status: "PENDING" }] }), "utf8");
  ok("[MKT.HOOKS.64] a run whose other cases are skipped live cases counts as green", checkPushTiers(push(live)) === null, denial(checkPushTiers(push(live))));

  const skipped = appsRepo("all-skipped");
  stageSource(skipped);
  leaveRun(skipped, "pkg", "unit", { content: indexHash(skipped, "pkg") });
  const skippedFile = join(skipped, "pkg", "tests", ".output", "unit", "runs", "r1.json");
  writeFileSync(skippedFile, JSON.stringify({ run: "r1", tier: "UNIT", phase: null, ranAt: "2026-10-27T00:00:00Z", env: "local", results: [{ id: "X.02", status: "PENDING" }] }), "utf8");
  ok("[MKT.HOOKS.64] a run where every case was skipped is refused", denial(checkPushTiers(push(skipped))).includes("every case it ran was skipped"), denial(checkPushTiers(push(skipped))));
}

{
  const empty = appsRepo("empty-run");
  stageSource(empty);
  leaveRun(empty, "pkg", "unit", { content: indexHash(empty, "pkg") });
  const runFile = join(empty, "pkg", "tests", ".output", "unit", "runs", "r1.json");
  writeFileSync(runFile, JSON.stringify({ run: "r1", tier: "UNIT", phase: null, ranAt: "2026-10-23T21:00:00Z", env: "local", results: [] }), "utf8");
  const refused = checkPushTiers(push(empty));
  ok("[MKT.HOOKS.64] a run with no results is refused like a red one, naming its command",
    denial(refused).includes("proved nothing") && denial(refused).includes("spnutils apps test unit commit-unit pkg"), denial(refused));
}

console.log("\n=== a node that owes a tier and carries no case of it yet passes on a whole run, with a warning");
{
  // An APP_WEB node whose component folder is kept by `.gitkeep` alone, as an app with no screen to mount leaves it.
  const repo = repository("no-case-yet", {
    "app/spn.apps.kind.json": JSON.stringify({ kind: "APP_WEB", name: "App", config: { mtype: "APP_WEB" } }),
    "app/package.json": JSON.stringify({ name: "app", private: true }),
    "app/src/a.ts": "export const a = 1;\n",
    "app/tests/component/.gitkeep": "",
  });
  write(repo, { "app/package.json": JSON.stringify({ name: "app", private: true, version: "0.0.2" }) });
  land(repo, "app/package.json");
  ok("[MKT.HOOKS.501] with no run at all the push is still refused", denial(checkPushTiers(push(repo))).includes("`app`, component: no run file"), denial(checkPushTiers(push(repo))));

  const emptyRun = (at) => {
    leaveRun(at, "app", "component", { content: indexHash(at, "app") });
    writeFileSync(join(at, "app", "tests", ".output", "component", "runs", "r1.json"),
      JSON.stringify({ run: "r1", tier: "COMPONENT", phase: null, ranAt: "2026-11-07T11:00:00Z", env: "local", results: [] }), "utf8");
  };
  emptyRun(repo);
  const warned = checkPushTiers(push(repo));
  ok("[MKT.HOOKS.501] a whole run on this content that ran no case passes with a warning, not a refusal", verdictOf(warned) === "note", JSON.stringify(warned));
  ok("[MKT.HOOKS.501] the warning names the node and the tier, and the rule that makes it a warning",
    (warned?.note ?? "").includes("`app` owes the component tier and carries no case of it yet") && (warned?.note ?? "").includes("RULE.SUPPORT.APPS.114"), warned?.note);

  const narrowedEmpty = repository("no-case-yet-narrowed", {
    "app/spn.apps.kind.json": JSON.stringify({ kind: "APP_WEB", name: "App", config: { mtype: "APP_WEB" } }),
    "app/package.json": JSON.stringify({ name: "app", private: true }),
    "app/tests/component/.gitkeep": "",
  });
  write(narrowedEmpty, { "app/package.json": JSON.stringify({ name: "app", private: true, version: "0.0.2" }) });
  land(narrowedEmpty, "app/package.json");
  leaveRun(narrowedEmpty, "app", "component", { content: indexHash(narrowedEmpty, "app"), narrowed: true });
  ok("[MKT.HOOKS.501] a narrowed run is refused even where the node carries no case", denial(checkPushTiers(push(narrowedEmpty))).includes("narrowed"), denial(checkPushTiers(push(narrowedEmpty))));

  write(repo, { "app/tests/component/a.ct.spec.tsx": "test('a', () => {});\n" });
  land(repo, "app/tests/component/a.ct.spec.tsx");
  emptyRun(repo);
  ok("[MKT.HOOKS.501] once the folder holds a case file, a run that ran no case is refused as before",
    denial(checkPushTiers(push(repo))).includes("it ran no case, so it proved nothing"), denial(checkPushTiers(push(repo))));
}

console.log("\n=== a node a later arc proves, and a go's full run (E2229, E2230)");
{
  // A WORKSPACE of its own for each case: the repository `spn-probe` sits in it, beside an open workstream `050-probe` holding arc N001.
  const workspaceWith = (name, { rows = [], entries = [], go = null }) => {
    const root = join(BASE, name);
    const arc = join(root, ".spndevex", "workstreams", "open", "050-probe", "arcs", "N001");
    mkdirSync(arc, { recursive: true });
    writeFileSync(join(arc, "state.json"), JSON.stringify({ schemaVersion: 2, arc: "N001", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows }), "utf8");
    writeFileSync(join(arc, "sheet.json"), JSON.stringify({ schemaVersion: 1, releaseChain: [], dependsOn: [], stack: null, entries }), "utf8");
    if (go) writeFileSync(join(arc, "go.json"), JSON.stringify(go), "utf8");
    const repo = repository(`${name}/spn-probe`, {
      "pkg/spn.apps.kind.json": JSON.stringify({ kind: "SUPPORT_WEB", name: "Pkg", config: { mtype: "SUPPORT_WEB" } }),
      "pkg/package.json": JSON.stringify({ name: "pkg", private: true }),
      "pkg/src/a.ts": "export const a = 1;\n",
      "pkg/src/b.ts": "export const b = 1;\n",
      "pkg/src/c.ts": "export const c = 1;\n",
    });
    return repo;
  };
  const entry = (id, path) => ({ id, op: "edit", file: `spn-probe:${path}`, what: "x", decidedBy: [], facts: ["f1"], then: [], rules: [], callers: [], tiers: {}, docs: [], book: [] });
  const row = (state, extra = {}) => ({ id: "1", parent: "N001", title: "code", kind: "change", work: "CODE", repo: "spn-probe", state, entries: ["E1", "E2"], provedBy: "N002", ...extra });
  const entries = [entry("E1", "pkg/src/a.ts"), entry("E2", "pkg/src/b.ts")];
  const change = (repo, ...paths) => { write(repo, Object.fromEntries(paths.map((path) => [path, `export const x = 2;\n`]))); land(repo, ...paths); };

  const proved = workspaceWith("ws504", { rows: [row("ready")], entries });
  change(proved, "pkg/src/a.ts", "pkg/src/b.ts");
  const passed = checkPushTiers(push(proved));
  ok("[MKT.HOOKS.504] a push of a node whose changed paths are all entries of CODE rows naming provedBy passes with a note",
    verdictOf(passed) === "note" && (passed?.note ?? "").includes("`pkg`: proved by N002, as the landing gate reads it"), JSON.stringify(passed));

  const outside = workspaceWith("ws504-outside", { rows: [row("ready")], entries });
  change(outside, "pkg/src/a.ts", "pkg/src/c.ts");
  ok("[MKT.HOOKS.504] a node with one changed path outside those entries is refused as before",
    denial(checkPushTiers(push(outside))).includes("`pkg`, unit: no run file"), JSON.stringify(checkPushTiers(push(outside))));

  const landed = workspaceWith("ws504-done", { rows: [row("landed")], entries });
  change(landed, "pkg/src/a.ts", "pkg/src/b.ts");
  ok("[MKT.HOOKS.504] a row that is done proves nothing later, so its node is refused as before",
    verdictOf(checkPushTiers(push(landed))) === "deny", JSON.stringify(checkPushTiers(push(landed))));

  const unnamed = workspaceWith("ws504-unnamed", { rows: [row("ready", { provedBy: null })], entries });
  change(unnamed, "pkg/src/a.ts", "pkg/src/b.ts");
  ok("[MKT.HOOKS.504] a row that names no provedBy proves nothing later, so its node is refused as before",
    verdictOf(checkPushTiers(push(unnamed))) === "deny", JSON.stringify(checkPushTiers(push(unnamed))));

  const fullPart = (state) => ({ id: "full-spn-probe", repo: "spn-probe", work: "TEST", entries: [], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "sonnet", signature: "", state });
  const planOf = (state) => ({ schemaVersion: 1, lead: "N001", scope: ["N001"], writtenAt: "2026-11-14T09:00+05:30", parts: [fullPart(state)] });
  const full = workspaceWith("ws505", { go: planOf("ready") });
  change(full, "pkg/src/a.ts");
  const refused = denial(checkPushTiers(push(full)));
  ok("[MKT.HOOKS.505] a refused push in a repository whose open go holds an unlanded full-<repo> part names the go's start command",
    refused.includes("workstream go start 050/N001 full-spn-probe"), refused);
  ok("[MKT.HOOKS.505] and not the per-node commands", !refused.includes("spnutils apps test") && refused.includes("`pkg`, unit: no run file"), refused);

  const finished = workspaceWith("ws505-landed", { go: planOf("landed") });
  change(finished, "pkg/src/a.ts");
  const perNode = denial(checkPushTiers(push(finished)));
  ok("[MKT.HOOKS.505] a full part that has landed is no run to start: the per-node commands stand",
    perNode.includes("spnutils apps test unit commit-unit") && !perNode.includes("workstream go start"), perNode);
}

console.log("\n=== a whole green stamped run on exactly this content passes");
{
  const repo = appsRepo("green");
  stageSource(repo);
  const content = indexHash(repo, "pkg");
  leaveRun(repo, "pkg", "unit", { content });
  ok("[MKT.HOOKS.65] with one owed tier still unproven the push is refused", verdictOf(checkPushTiers(push(repo))) === "deny");
  leaveRun(repo, "pkg", "component", { content });
  ok("[MKT.HOOKS.65] with every owed tier whole, green and stamped on this content it passes", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));

  write(repo, { "pkg/src/a.ts": "export const a = 4;\n" });
  land(repo, "pkg/src/a.ts");
  ok("[MKT.HOOKS.65] one byte staged after the runs makes them stale", verdictOf(checkPushTiers(push(repo))) === "deny");
}
{
  const repo = appsRepo("case-file");
  write(repo, { "pkg/tests/unit/a.spec.ts": "it('a', () => { expect(1).toBe(1); });\n" });
  land(repo, "pkg/tests/unit/a.spec.ts");
  leaveRun(repo, "pkg", "unit", { content: indexHash(repo, "pkg") });
  ok("[MKT.HOOKS.65] a case file touches its own tier alone, so the other owed tier is not asked for", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));
  ok("[MKT.HOOKS.65] and a case file of a tier the kind does not owe touches nothing", tiersTouched("tests/journey/x.spec.ts", ["unit", "component"]).length === 0);
  const owesNone = appsRepo("owes-none", "APP_SERVER");
  stageSource(owesNone);
  ok("[MKT.HOOKS.65] a kind that owes only contract and journey asks for no tier at the push", verdictOf(checkPushTiers(push(owesNone))) === "silent");
}

console.log("\n=== an infra node is found by spn.infra.package.json");
{
  const infra = (name) => repository(name, {
    "packages/infra-org/spn.infra.package.json": JSON.stringify({ name: "@spn/infra-org", version: "0.1.0" }),
    "packages/infra-org/src/spn.infra.estate.json": JSON.stringify({ type: "ORGANIZATION", config: { mtype: "ORGANIZATION" } }),
    "packages/infra-org/src/main.tf": "# tf\n",
  });
  const repo = infra("infra-red");
  write(repo, { "packages/infra-org/src/main.tf": "# tf changed\n" });
  land(repo, "packages/infra-org/src/main.tf");
  const refused = checkPushTiers(push(repo));
  ok("[MKT.HOOKS.66] a change to an infra node is refused with no run, naming the infra command",
    verdictOf(refused) === "deny" && denial(refused).includes("`packages/infra-org`") && denial(refused).includes("spnutils infra test commit infra-org"), denial(refused));
  ok("[MKT.HOOKS.66] and names the type's tiers", denial(refused).includes("contract") && denial(refused).includes("integration"), denial(refused));
  const content = indexHash(repo, "packages/infra-org");
  leaveRun(repo, "packages/infra-org", "contract", { content });
  ok("[MKT.HOOKS.66] one of the two tiers proven is not enough", verdictOf(checkPushTiers(push(repo))) === "deny");
  leaveRun(repo, "packages/infra-org", "integration", { content });
  ok("[MKT.HOOKS.66] both tiers whole, green and stamped pass", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));
}

console.log("\n=== a manifest inside another node's tests/ folder is a fixture, never a node");
{
  const repo = repository("fixture-manifest", {
    "tool/spn.apps.kind.json": JSON.stringify({ kind: "APP_UTILITY", name: "Tool", config: { mtype: "APP_UTILITY" } }),
    "tool/package.json": JSON.stringify({ name: "tool", private: true }),
    "tool/tests/fixtures/estate-x/spn.infra.package.json": JSON.stringify({ name: "@spn/estate-x", version: "0.1.0" }),
    "tool/tests/fixtures/estate-x/src/spn.infra.estate.json": JSON.stringify({ type: "ORGANIZATION", config: { mtype: "ORGANIZATION" } }),
    "tool/tests/fixtures/estate-x/src/main.tf": "# tf\n",
  });
  write(repo, { "tool/tests/fixtures/estate-x/src/main.tf": "# tf changed\n" });
  land(repo, "tool/tests/fixtures/estate-x/src/main.tf");
  const refused = checkPushTiers(push(repo));
  ok("[MKT.HOOKS.78] a change to a fixture asks for the tiers of the node whose tests hold it, and names no infra node",
    denial(refused).includes("`tool`, unit") && denial(refused).includes("`tool`, integration") && !denial(refused).includes("estate-x") && !denial(refused).includes("infra test"), denial(refused));
  const content = indexHash(repo, "tool");
  leaveRun(repo, "tool", "unit", { content });
  leaveRun(repo, "tool", "integration", { content });
  ok("[MKT.HOOKS.78] and the outer node's whole, green runs pass it", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));
}

console.log("\n=== a push is measured from its base, and carries commits only");
{
  const repo = appsRepo("hotfix-base");
  const branch = git(repo, "branch", "--show-current").trim();
  // origin/main stays at the first commit; a change is committed, and origin/develop moves up to it.
  git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
  stageSource(repo);
  git(repo, "update-ref", "refs/remotes/origin/develop", "HEAD");
  ok("[MKT.HOOKS.67] a branch with nothing since origin/develop carries nothing, so a push of it passes", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));
  git(repo, "config", `branch.${branch}.spnBase`, "main");
  const refused = checkPushTiers(push(repo));
  ok("[MKT.HOOKS.67] a branch whose git config records `spnBase` main is measured from origin/main, and is refused without a stamp",
    verdictOf(refused) === "deny" && denial(refused).includes("spnutils apps test unit commit-unit pkg"), denial(refused));
  const content = indexHash(repo, "pkg");
  leaveRun(repo, "pkg", "unit", { content });
  leaveRun(repo, "pkg", "component", { content });
  ok("[MKT.HOOKS.67] with the whole stamped runs on the tree at HEAD the hotfix push passes", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));
  write(repo, { "pkg/src/a.ts": "export const a = 99;\n" });
  git(repo, "add", "pkg/src/a.ts");
  ok("[MKT.HOOKS.67] a change staged or left in the working tree after the runs is not carried, so the push still passes", verdictOf(checkPushTiers(push(repo))) === "silent", denial(checkPushTiers(push(repo))));
  ok("[MKT.HOOKS.67] a push in a folder git does not know, or with no origin/develop, gets no verdict",
    checkPushTiers(push(repo, "git push", join(BASE, "nowhere"))) === null && checkPushTiers(push(appsRepoNoOrigin("no-origin"))) === null);
}

console.log("\n=== the content hash is pinned");
{
  const repo = repository("pinned", { "node/a.txt": "alpha\n", "node/src/b.txt": "beta\n" });
  const blobs = git(repo, "ls-files", "-s", "--", "node").trim().split("\n").map((line) => line.split(/\s+/)[1]);
  const entries = new Map([["node/a.txt", blobs[0]], ["node/src/b.txt", blobs[1]]]);
  ok("[MKT.HOOKS.68] the blob ids are git's own for `alpha\\n` and `beta\\n`",
    blobs[0] === git(repo, "hash-object", "node/a.txt").trim() && blobs[1] === git(repo, "hash-object", "node/src/b.txt").trim());
  const PINNED = "53351ac4132ba64749a0815fd79531c10cd5f430cb8906b11f92372f3f6c81b9";
  ok("[MKT.HOOKS.68] node/a.txt = `alpha\\n` and node/src/b.txt = `beta\\n`, hashed by path and index blob id, give one fixed answer",
    contentHash(entries, "node") === PINNED && indexHash(repo, "node") === PINNED, `${contentHash(entries, "node")} / ${blobs.join(" ")}`);
  ok("[MKT.HOOKS.68] the order the entries arrive in changes nothing",
    contentHash(new Map([...entries].reverse()), "node") === contentHash(entries, "node"));
}

console.log("\n=== a push of a TypeScript node also waits for the repository's own Prettier to accept the files it changes");
{
  // A stand-in for the pinned Prettier: it flags a file holding the word UNFORMATTED, skips what `.prettierignore` names,
  // and records how it was called, so the case reads the flags and the folder the check used.
  const STUB = [
    "#!/usr/bin/env node",
    'const fs = require("node:fs");',
    'const args = process.argv.slice(2);',
    'fs.appendFileSync(__dirname + "/prettier.calls", JSON.stringify({ cwd: process.cwd(), args }) + "\\n");',
    'const ignored = fs.existsSync(".prettierignore") ? fs.readFileSync(".prettierignore", "utf8").split("\\n").filter(Boolean) : [];',
    'let bad = false;',
    'for (const file of args.filter((arg) => !arg.startsWith("--"))) {',
    '  if (ignored.some((rule) => file === rule || file.startsWith(rule))) continue;',
    '  if (!/\\.(ts|tsx|json)$/.test(file)) continue;',
    '  if (fs.readFileSync(file, "utf8").includes("UNFORMATTED")) { console.error("[warn] " + file); bad = true; }',
    '}',
    'if (bad) console.error("[warn] Code style issues found in the above file. Run Prettier to fix.");',
    "process.exit(bad ? 1 : 0);",
    "",
  ].join("\n");
  const FORMATTED = "export const a = 1;\n";
  const BAD = "export const a   =   1; // UNFORMATTED\n";
  const calls = (repo) => { try { return readFileSync(join(repo, "node_modules", ".bin", "prettier.calls"), "utf8").trim().split("\n").map((line) => JSON.parse(line)); } catch { return []; } };

  /** A TypeScript repository with one node, the stub installed unless `installed` is false, and `.prettierignore` as given. */
  function fmtRepo(name, { stack = "TS", installed = true, ignore = "" } = {}) {
    const repo = repository(name, {
      "spn.devex.repo.json": JSON.stringify({ type: "APPS", name: "R", config: { mtype: "APPS", stack } }),
      "pkg/spn.apps.kind.json": JSON.stringify({ kind: "APP_SERVER", name: "Pkg", config: { mtype: "APP_SERVER" } }),
      "pkg/package.json": JSON.stringify({ name: "pkg", private: true }),
      "pkg/src/a.ts": FORMATTED,
      "pkg/src/gen/g.ts": FORMATTED,
      "pkg/src/keep.ts": BAD,
      "pkg/README.md": "# pkg\n",
      ".prettierignore": ignore,
    });
    if (installed) {
      mkdirSync(join(repo, "node_modules", ".bin"), { recursive: true });
      writeFileSync(join(repo, "node_modules", ".bin", "prettier"), STUB, { mode: 0o755 });
    }
    return repo;
  }

  const bad = fmtRepo("fmt-bad");
  write(bad, { "pkg/src/a.ts": BAD });
  land(bad, "pkg/src/a.ts");
  const refused = checkPushTiers(push(bad));
  ok("[MKT.HOOKS.82] a changed file Prettier would reformat refuses the push, naming the file and the fix",
    verdictOf(refused) === "deny" && denial(refused).includes("`pkg/src/a.ts`") && denial(refused).includes("pnpm exec prettier --write pkg/src/a.ts"), denial(refused));
  const ran = calls(bad);
  ok("[MKT.HOOKS.82] the repository's own Prettier ran as --check --ignore-unknown from the repository root, on the changed file alone",
    ran.length === 1 && ran[0].args.join(" ") === "--check --ignore-unknown pkg/src/a.ts" && realpathSync(ran[0].cwd) === bad, JSON.stringify(ran));

  const good = fmtRepo("fmt-good");
  write(good, { "pkg/src/a.ts": "export const a = 2;\n" });
  land(good, "pkg/src/a.ts");
  ok("[MKT.HOOKS.82] a changed file Prettier accepts passes", verdictOf(checkPushTiers(push(good))) === "silent", denial(checkPushTiers(push(good))));

  const unchanged = fmtRepo("fmt-unchanged");
  write(unchanged, { "pkg/src/a.ts": "export const a = 3;\n" });
  land(unchanged, "pkg/src/a.ts");
  ok("[MKT.HOOKS.82] an unformatted file the push does not change passes, and is not even handed to Prettier",
    verdictOf(checkPushTiers(push(unchanged))) === "silent" && !calls(unchanged).some((call) => call.args.includes("pkg/src/keep.ts")));

  const ignored = fmtRepo("fmt-ignored", { ignore: "pkg/src/gen/\n" });
  write(ignored, { "pkg/src/gen/g.ts": BAD });
  land(ignored, "pkg/src/gen/g.ts");
  ok("[MKT.HOOKS.82] a changed file the repository's .prettierignore keeps out passes", verdictOf(checkPushTiers(push(ignored))) === "silent", denial(checkPushTiers(push(ignored))));

  const docsOnly = fmtRepo("fmt-docs");
  write(docsOnly, { "pkg/README.md": "# pkg\n\nmore\n" });
  land(docsOnly, "pkg/README.md");
  ok("[MKT.HOOKS.82] a push that changes no file Prettier handles passes", verdictOf(checkPushTiers(push(docsOnly))) === "silent", denial(checkPushTiers(push(docsOnly))));

  const removed = fmtRepo("fmt-removed");
  git(removed, "rm", "-q", "pkg/src/keep.ts");
  git(removed, "commit", "-q", "-m", "delete");
  ok("[MKT.HOOKS.82] a deleted file is not checked", verdictOf(checkPushTiers(push(removed))) === "silent" && calls(removed).length === 0, denial(checkPushTiers(push(removed))));

  const missing = fmtRepo("fmt-missing", { installed: false });
  write(missing, { "pkg/src/a.ts": "export const a = 4;\n" });
  land(missing, "pkg/src/a.ts");
  const noPrettier = checkPushTiers(push(missing));
  ok("[MKT.HOOKS.82] Prettier not installed refuses the push, naming pnpm install", verdictOf(noPrettier) === "deny" && denial(noPrettier).includes("pnpm install"), denial(noPrettier));

  const other = fmtRepo("fmt-py", { stack: "PY" });
  write(other, { "pkg/src/a.ts": BAD });
  land(other, "pkg/src/a.ts");
  ok("[MKT.HOOKS.82] a node of a repository that is not TypeScript is not checked", verdictOf(checkPushTiers(push(other))) === "silent" && calls(other).length === 0, denial(checkPushTiers(push(other))));
}

console.log("\n=== the push gate asks `spnutils repo prove --plan` where the repository's world has it");
{
  // A stand-in `spnutils` first on the PATH: it logs the call it got, and prints the table or the failure a case set.
  const bin = join(BASE, "fake-bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "spnutils"), [
    "#!/bin/sh",
    'echo "$PWD|$*" >> "$FAKE_PROVE_LOG"',
    'if [ -n "$FAKE_PROVE_STDERR" ]; then echo "$FAKE_PROVE_STDERR" >&2; exit "${FAKE_PROVE_EXIT:-1}"; fi',
    'cat "$FAKE_PROVE_TABLE"',
    "exit 0",
    "",
  ].join("\n"), { mode: 0o755 });
  const prettier = "#!/bin/sh\nexit 0\n";
  process.env.PATH = `${bin}:${process.env.PATH}`;

  const HEAD = ["package      tier       would                                      ran  reused  time  note",
    "-----------  ---------  -----------------------------------------  ---  ------  ----  ----"];
  const table = (...rows) => ["· plan prove-20261223T070959 against origin/develop", ...HEAD, ...rows].join("\n") + "\n";
  const row = (pkg, tier, would, ran, reused) => `${pkg.padEnd(11)}  ${tier.padEnd(9)}  ${would.padEnd(41)}  ${String(ran).padEnd(3)}  ${String(reused).padEnd(6)}  —`;

  /** A TypeScript repository whose one node owes unit and component, a source change committed after the base. */
  function proveRepo(name, { change = true } = {}) {
    const repo = repository(name, {
      "spn.devex.repo.json": JSON.stringify({ type: "APPS", name: "R", config: { mtype: "APPS", stack: "TS" } }),
      "pkg/spn.apps.kind.json": JSON.stringify({ kind: "SUPPORT_WEB", name: "Pkg", config: { mtype: "SUPPORT_WEB" } }),
      "pkg/package.json": JSON.stringify({ name: "pkg", private: true }),
      "pkg/src/a.ts": "export const a = 1;\n",
      "pkg/tests/unit/a.spec.ts": "it('a', () => {});\n",
      "pkg/README.md": "# pkg\n",
    });
    mkdirSync(join(repo, "node_modules", ".bin"), { recursive: true });
    writeFileSync(join(repo, "node_modules", ".bin", "prettier"), prettier, { mode: 0o755 });
    if (change) stageSource(repo);
    return repo;
  }
  /** Sets what the stand-in prints for the next call, and where it logs. */
  function plan(repo, text, failure = null) {
    writeFileSync(join(repo, "plan.txt"), text, "utf8");
    process.env.FAKE_PROVE_TABLE = join(repo, "plan.txt");
    process.env.FAKE_PROVE_LOG = join(repo, "prove.log");
    if (failure) { process.env.FAKE_PROVE_STDERR = failure.stderr; process.env.FAKE_PROVE_EXIT = String(failure.exit ?? 1); }
    else { delete process.env.FAKE_PROVE_STDERR; delete process.env.FAKE_PROVE_EXIT; }
  }
  const asked = (repo) => { try { return readFileSync(join(repo, "prove.log"), "utf8").trim().split("\n"); } catch { return []; } };

  const clean = proveRepo("prove-clean");
  plan(clean, table(row("pkg", "unit", "reused (unchanged inputs)", 0, 6), row("pkg", "component", "not affected", 0, 0), row("pkg", "journey", "skipped (it holds no journey test file)", 0, 0)));
  const passed = checkPushTiers(push(clean));
  ok("[MKT.HOOKS.93] a push passes when the plan reports nothing to run, with no run file and no stamp in the node", passed === null, JSON.stringify(passed));
  const calls = asked(clean);
  ok("[MKT.HOOKS.93] the gate asked `repo prove --plan` against the base the push is measured from, from the repository's top",
    calls.length === 1 && realpathSync(calls[0].split("|")[0]) === clean && calls[0].split("|")[1] === "repo prove --plan --base origin/develop", JSON.stringify(calls));

  const owing = proveRepo("prove-owing");
  leaveRun(owing, "pkg", "unit", { content: indexHash(owing, "pkg") });
  leaveRun(owing, "pkg", "component", { content: indexHash(owing, "pkg") });
  plan(owing, table(row("pkg", "unit", "run", 6, 0), row("pkg", "component", "reused (unchanged inputs)", 0, 2)));
  const refused = checkPushTiers(push(owing));
  ok("[MKT.HOOKS.93] a push is refused when the plan reports files to run, whatever whole run the node holds", verdictOf(refused) === "deny", JSON.stringify(refused));
  ok("[MKT.HOOKS.93] the refusal names each package and tier with its file count, and not a tier that has a verdict",
    denial(refused).includes("`pkg`, unit: 6 files") && !denial(refused).includes("component"), denial(refused));
  ok("[MKT.HOOKS.93] it names the command that proves them, and no stamp or whole-run command",
    denial(refused).includes("spnutils repo prove --base origin/develop") && !denial(refused).includes("apps test") && !denial(refused).includes("stamp"), denial(refused));

  const narrowAsk = proveRepo("prove-narrow");
  plan(narrowAsk, table(row("pkg", "component", "run", 1, 0)));
  ok("[MKT.HOOKS.93] a single file reads in the singular", denial(checkPushTiers(push(narrowAsk))).includes("`pkg`, component: 1 file would run"), denial(checkPushTiers(push(narrowAsk))));

  // Until the speed work keys every file, the gate asks for the tiers of what the push ships, not every node the plan reaches (the developer, 12-23).
  const reach = proveRepo("prove-reach");
  plan(reach, table(row("pkg", "unit", "reused (unchanged inputs)", 0, 6), row("other", "unit", "run", 3, 0), row("pkg", "journey", "run", 2, 0)));
  const reachPass = checkPushTiers(push(reach));
  ok("[MKT.HOOKS.93] a package the plan reaches that the push does not change, and a tier the push does not touch, are not asked for", reachPass === null, JSON.stringify(reachPass));
  const shipped = proveRepo("prove-shipped");
  plan(shipped, table(row("other", "unit", "run", 3, 0), row("pkg", "unit", "run", 4, 0)));
  ok("[MKT.HOOKS.93] the changed package's own tier is still asked for, and only it", denial(checkPushTiers(push(shipped))).includes("`pkg`, unit: 4 files") && !denial(checkPushTiers(push(shipped))).includes("`other`"), denial(checkPushTiers(push(shipped))));

  const docs = proveRepo("prove-docs", { change: false });
  write(docs, { "pkg/README.md": "# pkg\n\nmore\n" });
  land(docs, "pkg/README.md");
  plan(docs, table(row("pkg", "unit", "run", 6, 0)));
  ok("[MKT.HOOKS.93] a push that touches no tier does not ask the plan at all", checkPushTiers(push(docs)) === null && asked(docs).length === 0, JSON.stringify(asked(docs)));

  const old = proveRepo("prove-old");
  plan(old, "", { stderr: "error: unknown command 'prove'", exit: 1 });
  const fell = checkPushTiers(push(old));
  ok("[MKT.HOOKS.94] where the installed spnutils has no `repo prove`, today's check stands and the refusal says so",
    verdictOf(fell) === "deny" && denial(fell).includes("spnutils apps test unit commit-unit pkg") && denial(fell).includes("no `repo prove` yet"), denial(fell));

  const oldGreen = proveRepo("prove-old-green");
  leaveRun(oldGreen, "pkg", "unit", { content: indexHash(oldGreen, "pkg") });
  leaveRun(oldGreen, "pkg", "component", { content: indexHash(oldGreen, "pkg") });
  plan(oldGreen, "", { stderr: "error: unknown command 'prove'", exit: 1 });
  const oldPassed = checkPushTiers(push(oldGreen));
  ok("[MKT.HOOKS.94] and a whole, green stamped run still passes there, with a note that says why the older check read it",
    verdictOf(oldPassed) === "note" && oldPassed.note.includes("no `repo prove` yet"), JSON.stringify(oldPassed));

  const broke = proveRepo("prove-broke");
  plan(broke, "", { stderr: "error: git notes could not be fetched", exit: 1 });
  const unsure = checkPushTiers(push(broke));
  ok("[MKT.HOOKS.94] a plan that fails for another reason allows the push and says it could not ask",
    verdictOf(unsure) === "note" && unsure.note.includes("could not ask `spnutils repo prove --plan`"), JSON.stringify(unsure));

  // THE ONE QUESTION: every owed file has a verdict for its exact key. A narrowed run is no ground to refuse, and no proof.
  const narrowedHeld = proveRepo("prove-narrowed-held");
  leaveRun(narrowedHeld, "pkg", "unit", { content: indexHash(narrowedHeld, "pkg"), narrowed: true });
  plan(narrowedHeld, table(row("pkg", "unit", "reused (unchanged inputs)", 0, 6), row("pkg", "component", "not affected", 0, 0)));
  const narrowedPass = checkPushTiers(push(narrowedHeld));
  ok("[MKT.HOOKS.614] [RULE.SUPPORT.APPS.228] a push whose node holds only a narrowed run is not refused for narrowness when every owed file has a verdict", narrowedPass === null, JSON.stringify(narrowedPass));
  const unproven = proveRepo("prove-unproven-file");
  leaveRun(unproven, "pkg", "unit", { content: indexHash(unproven, "pkg") });
  plan(unproven, table(row("pkg", "unit", "run", 1, 5), row("pkg", "component", "not affected", 0, 0)));
  const unprovenRefused = checkPushTiers(push(unproven));
  ok("[MKT.HOOKS.614] [RULE.SUPPORT.APPS.228] a push with an owed file that has no verdict is refused, naming its package and tier, even beside a whole stamped run",
    verdictOf(unprovenRefused) === "deny" && denial(unprovenRefused).includes("`pkg`, unit: 1 file would run") && denial(unprovenRefused).includes("narrowed by files or names"), denial(unprovenRefused));
  const reusedKey = proveRepo("prove-reused-key");
  plan(reusedKey, table(row("pkg", "unit", "reused (unchanged inputs)", 0, 9), row("pkg", "component", "reused (unchanged inputs)", 0, 3)));
  ok("[MKT.HOOKS.614] verdicts reused for the keys of the pushed tree count as a whole green run: the push passes with no run file", checkPushTiers(push(reusedKey)) === null);

  const infra = repository("prove-infra", {
    "spn.devex.repo.json": JSON.stringify({ type: "INFRA", name: "I", config: { mtype: "INFRA", stack: "TS" } }),
    "node/spn.infra.package.json": JSON.stringify({ name: "node" }),
    "node/src/spn.infra.estate.json": JSON.stringify({ type: "SUPPORT" }),
    "node/src/a.json": "{}\n",
  });
  write(infra, { "node/src/a.json": '{"a":1}\n' });
  land(infra, "node/src/a.json");
  plan(infra, table());
  const infraRefused = checkPushTiers(push(infra));
  ok("[MKT.HOOKS.94] an estate node keeps today's check, because its world has no `repo prove` yet",
    verdictOf(infraRefused) === "deny" && denial(infraRefused).includes("spnutils infra test commit node") && asked(infra).length === 0, denial(infraRefused));
}

console.log("\n=== the fast path");
ok("[MKT.HOOKS.63] a `git push`, with options or after a `cd`, applies", applies("", "git push origin HEAD") && applies("", "cd spn-x && git -C spn-x push -u origin feat/x"));
ok("[MKT.HOOKS.63] a command that only names the word, and a `git commit`, do not", !applies("", "echo push") && !applies("", "git commit -m x") && !applies("", "ls"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
