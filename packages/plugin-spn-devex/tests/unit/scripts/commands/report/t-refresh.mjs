// `report refresh check|write [--repo]` — measures the repos of the workspace's products and appends run
// lines. Every case builds a workspace (a git repo whose `sprepo.json` is a WORKSPACE, a product page with a
// `## Realized by` table, the organization's catalogue in data/sample-workspace/records/) and a sibling repo with a commit on `develop`, runs the real
// command through `cli.ts` from the workspace, and reads the appended `SPDevExReportRun` lines back from
// `content/reports/data/devex/runs/<repo>/DVX.<FAMILY>.jsonl`. It proves: the product map is read from the page,
// the measure is taken at the default-branch head through a detached worktree that is removed, one line
// per family and one audit line are appended, `check` writes nothing, no page is edited, a metric the catalogue
// lacks is skipped, and the command refuses outside the workspace.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { PLUGIN } from "../../../../helpers/harness.mjs";
import { SEAT } from "../../../../../../plugin-support-lib/src/lib/docs-tree.ts";

const TOOL = resolve(PLUGIN, "src", "scripts", "cli.ts");
const kept = [];
process.on("exit", () => { for (const dir of kept) rmSync(dir, { recursive: true, force: true }); });

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 700)}` : ""}`);
};

const ENV = { ...process.env, TZ: "Asia/Kolkata", SPN_TELEMETRY: "off" };
/** One run of a command through the entry from a folder, with its exit code and what it printed. */
const commandIn = (cwd, ...args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [TOOL, ...args], { cwd, encoding: "utf8", env: ENV, stdio: "pipe" }) }; }
  catch (error) { return { code: error.status ?? 1, out: String(error.stdout ?? "") + String(error.stderr ?? "") }; }
};
const GIT = (cwd, ...args) => execFileSync("git", ["-C", cwd, "-c", "user.name=Test Caller", "-c", "user.email=t@example.com", ...args], { encoding: "utf8", stdio: "pipe" }).trim();

// ---------------------------------------------------------------------------- the repository

const APPS = { "sprepo.json": '{"type":"APPS","config":{"mtype":"APPS","stack":"TS"}}' };
const node = (dir, kind) => ({
  [`${dir}/package.json`]: `{"name":"${dir.split("/").pop()}"}`,
  [`${dir}/spkind.json`]: `{"kind":"${kind}","config":{"mtype":"${kind}"}}`,
});
const HEAD = ["| Id | Who | Does | Sees | Type | Tier | Status | Updated at |", "| --- | --- | --- | --- | --- | --- | --- | --- |"];
const rowsAt = (path, ...rows) => ({
  [`docs/${SEAT.behaviors}/${path}`]: [...HEAD,
    ...rows.map(([id, tier, status, at = "—"]) => `| ${id} | a person | acts | a result | POSITIVE | ${tier} | ${status} | ${at} |`), ""].join("\n"),
});
const chapter = (domain, pkg, name, path) => ({
  [`docs/${SEAT.constructs}/${domain}/${name}.md`]: `# ${name}\n`,
  [`docs/${SEAT.capabilities}/${domain}/${pkg}/${name}.md`]: [
    `# ${name} in ${pkg}`, "", "## Where", "", "| Part | Lives in | What it is |", "| --- | --- | --- |", `| a part | \`${path}\` | what it is |`, ""].join("\n"),
});
/** A repository of one package and one app: three behaviours in the domain `01-core`, and one about the whole repository. */
const sample = (stamp = "2026-09-28T02:00:00Z · full-1") => ({
  ...APPS, ...node("packages/store", "MODULE_SERVER"), ...node("apps/web", "APP_WEB"),
  "packages/store/src/app/services/StoreService.ts": "export const value = 1;\n",
  [`docs/${SEAT.behaviors}/01-core/README.md`]: "# Behaviors — Core\n",
  ...rowsAt("01-core/01-store.md", ["COR.STORE.01", "UNIT", "SUCCESS", stamp], ["COR.STORE.02", "UNIT", "PLANNED"], ["COR.STORE.03", "JOURNEY", "FAILED", stamp]),
  ...chapter("01-core", "store", "01-store", "src/app/services/StoreService.ts"),
  ...rowsAt("README.md", ["COR.REPO.01", "UNIT", "PENDING", stamp]),
});


// ---------------------------------------------------------------------------- the workspace

const write = (root, files) => {
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), body, "utf8");
  }
};
/** A sibling checkout with its files committed on `develop`. */
const checkout = (parent, name, files) => {
  const root = join(parent, name);
  mkdirSync(root, { recursive: true });
  GIT(root, "init", "-q", "-b", "develop");
  write(root, files);
  GIT(root, "add", "-A");
  GIT(root, "commit", "-q", "-m", "first");
  return root;
};
const metric = (code) => ({ type: "COUNT", field: { code }, aggregation: "SUM", filter: null, unitCode: null });
const CATALOGUE = { metrics: [metric("DVX.TESTS.SUCCESS"), metric("DVX.TESTS.WRITTEN"), metric("DVX.COVERAGE.WRITTEN"), metric("DVX.COVERAGE.BUILT")] };
const PRODUCT = (repos) => ["# Sample", "", "## Realized by", "", "| Repository | Role |", "| --- | --- |", ...repos.map((name, at) => `| [${name}](https://example.com/${name}) | ${at === 0 ? "lead" : "builds"} |`), "",
  "## Other", "", "| Repository | Role |", "| --- | --- |", "| not-in-map | x |", ""].join("\n");

/** A parent folder with the workspace and its sibling checkouts; `repos` names the siblings the product page lists. */
const world = ({ listed = ["spn-sample-ts"], siblings = { "spn-sample-ts": sample() }, catalogue = CATALOGUE, product = null, type = "WORKSPACE" } = {}) => {
  const parent = mkdtempSync(join(tmpdir(), "refresh-"));
  kept.push(parent);
  const workspace = join(parent, "spn-ws");
  mkdirSync(workspace);
  write(workspace, {
    "sprepo.json": JSON.stringify({ type: type, config: { mtype: type, org: "sample" } }),
    "data/sample-workspace/records/catalogue.json": JSON.stringify(catalogue),
    ...(product === null ? { "docs/02-constructs/01-products/01-sample.md": PRODUCT(listed) } : product),
  });
  GIT(workspace, "init", "-q", "-b", "develop");
  GIT(workspace, "config", "user.name", "Test Caller");
  GIT(workspace, "add", "-A");
  GIT(workspace, "commit", "-q", "-m", "ws");
  const roots = {};
  for (const [name, files] of Object.entries(siblings)) roots[name] = checkout(parent, name, files);
  return { parent, workspace, roots, run: (...args) => commandIn(workspace, "report", "refresh", ...args) };
};
const runs = (workspace) => join(workspace, "content", "reports", "data", "devex", "runs");
const linesOf = (workspace, repo, family) => {
  const file = join(runs(workspace), repo, `DVX.${family}.jsonl`);
  return existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [];
};
const tree = (dir) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((one) => one.isDirectory() ? tree(join(dir, one.name)).map((rest) => `${one.name}/${rest}`) : [one.name]);
const FAMILIES = ["COVERAGE", "TESTS", "AUDIT", "CODE", "DOCS"];
const worktreesOf = (root) => GIT(root, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree "));

// ---------------------------------------------------------------------------- check

console.log("=== report refresh — check prints the lines and writes nothing");
{
  const w = world();
  const page = join(w.workspace, "docs/02-constructs/01-products/01-sample.md");
  const pageBefore = readFileSync(page, "utf8");
  const looked = w.run("check");
  ok("[MKT.SCRIPTS.169] `check` exits 0 and says it would append, not that it did", looked.code === 0 && /^would append \d+ line\(s\) under /.test(looked.out) && !/^appending /m.test(looked.out), looked.out);
  ok("[MKT.SCRIPTS.169] `check` prints a run line for each family of the repo, and the audit line",
    FAMILIES.every((family) => looked.out.includes(`spn-sample-ts/DVX.${family}.jsonl: {`)) && looked.out.includes("audit.jsonl: {"), looked.out);
  ok("[MKT.SCRIPTS.169] `check` writes nothing: no runs folder, and the product page keeps every byte", !existsSync(runs(w.workspace)) && readFileSync(page, "utf8") === pageBefore);
  ok("`check` leaves no detached worktree in the measured repo", worktreesOf(w.roots["spn-sample-ts"]).length === 1, worktreesOf(w.roots["spn-sample-ts"]).join(" | "));
}

// ---------------------------------------------------------------------------- write

console.log("\n=== report refresh — write appends one run line per family and one audit line");
{
  const w = world();
  const commit = GIT(w.roots["spn-sample-ts"], "rev-parse", "HEAD");
  const ran = w.run("write");
  ok("[MKT.SCRIPTS.81] `write` exits 0 and says it appended", ran.code === 0 && /^appending 6 line\(s\) under /.test(ran.out) && /appended; the developer's commit/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.81] each family has its own file under runs/<repo>/, and the audit line is beside them",
    JSON.stringify(tree(runs(w.workspace)).sort()) === JSON.stringify(["audit.jsonl", ...FAMILIES.map((family) => `spn-sample-ts/DVX.${family}.jsonl`)].sort()), tree(runs(w.workspace)).join(" "));
  const tests = linesOf(w.workspace, "spn-sample-ts", "TESTS")[0];
  ok("[MKT.SCRIPTS.81] a run line names its repo, family, the default-branch head commit and branch, and who ran it",
    tests?.reportType === "TESTS" && tests.repo === "spn-sample-ts" && tests.commit === commit && tests.branch === "develop" && tests.caller === "Test Caller"
      && tests.partial === false && /^\d{4}-\d{2}-\d{2}T/.test(tests.measuredAt) && /^sha256:[0-9a-f]{16}$/.test(tests.teamsDigest), JSON.stringify(tests));
  const rows = (tests?.rows ?? []).map((row) => `${row.metricCode}=${row.value}@${row.dimensions.REPO}`);
  ok("[MKT.SCRIPTS.81] a tests line holds the repo's counts as rows, only for metrics the catalogue holds",
    rows.includes("DVX.TESTS.SUCCESS=1@spn-sample-ts") && (tests?.rows ?? []).every((row) => row.metricCode in tests.counting), rows.join(" "));
  ok("[MKT.SCRIPTS.81] a project's counts carry the NODE dimension",
    (tests?.rows ?? []).some((row) => row.metricCode === "DVX.TESTS.WRITTEN" && row.dimensions.NODE === "packages/store" && row.value === 3), JSON.stringify(tests?.rows));
  ok("[MKT.SCRIPTS.81] `counting` holds a digest of how each measured metric is counted",
    Object.values(tests?.counting ?? {}).length > 0 && Object.values(tests.counting).every((digest) => /^sha256:[0-9a-f]{16}$/.test(digest)), JSON.stringify(tests?.counting));
  ok("[MKT.SCRIPTS.81] a metric the catalogue does not hold is skipped by name, never written",
    (tests?.skipped ?? []).some((one) => one.id === "DVX.TESTS.FAILED" && /holds no metric/.test(one.title)) && !rows.some((row) => row.startsWith("DVX.TESTS.FAILED")), JSON.stringify(tests?.skipped));
  const coverage = linesOf(w.workspace, "spn-sample-ts", "COVERAGE")[0];
  ok("[MKT.SCRIPTS.81] a coverage line holds the coverage rows", (coverage?.rows ?? []).some((row) => row.metricCode === "DVX.COVERAGE.WRITTEN" && row.value === 4), JSON.stringify(coverage?.rows));
  ok("[MKT.SCRIPTS.81] a family this command cannot measure yet is skipped, never guessed",
    ["AUDIT", "CODE", "DOCS"].every((family) => { const line = linesOf(w.workspace, "spn-sample-ts", family)[0]; return line.rows.length === 0 && line.skipped[0]?.id === family && /not reachable/.test(line.skipped[0].title); }));
  ok("[MKT.SCRIPTS.745] a family this command cannot measure carries no record", ["AUDIT", "CODE", "DOCS"].every((family) => linesOf(w.workspace, "spn-sample-ts", family)[0].records.length === 0));
  ok("[MKT.SCRIPTS.745] a tests line names its source, and a coverage line its own",
    tests?.source?.code === "TESTS" && tests.source.tool === "spn-devex" && coverage?.source?.code === "COVERAGE", JSON.stringify([tests?.source, coverage?.source]));
  const tierRow = (tests?.rows ?? []).find((row) => row.dimensions.TIER === "UNIT" && row.metricCode === "DVX.TESTS.WRITTEN");
  ok("[MKT.SCRIPTS.745] a tests line holds a row for each tier, named by its labels",
    tierRow?.value === 3 && tierRow.labels?.NAME === "UNIT" && tierRow.labels?.TIER === "one piece on its own", JSON.stringify(tierRow));
  const domainRow = (coverage?.rows ?? []).find((row) => row.dimensions.DOMAIN === "01-core" && row.metricCode === "DVX.COVERAGE.WRITTEN");
  const wholeRow = (coverage?.rows ?? []).find((row) => row.dimensions.DOMAIN === "REPOSITORY" && row.metricCode === "DVX.COVERAGE.WRITTEN");
  ok("[MKT.SCRIPTS.745] a coverage line holds a row for each domain and the whole repository as REPOSITORY",
    domainRow?.value === 3 && domainRow.labels?.DOMAIN === "01-core/" && wholeRow?.value === 1 && wholeRow.labels?.NAME === "Whole repository"
      && !(coverage?.rows ?? []).some((row) => row.dimensions.DOMAIN && row.dimensions.DOMAIN !== "TOTAL" && row.metricCode === "DVX.COVERAGE.NOT_WRITTEN"), JSON.stringify([domainRow, wholeRow]));
  const nodeRow = (tests?.rows ?? []).find((row) => row.dimensions.NODE === "packages/store" && row.metricCode === "DVX.TESTS.WRITTEN");
  ok("[MKT.SCRIPTS.745] a node row is named by its folder, and its kind and tiers",
    nodeRow?.labels?.NAME === "store" && /^MODULE_SERVER/.test(nodeRow.labels?.NODE ?? ""), JSON.stringify(nodeRow));
  ok("[MKT.SCRIPTS.745] each table carries its own total row",
    (tests?.rows ?? []).some((row) => row.dimensions.TIER === "TOTAL" && row.labels?.NAME === "All tiers")
      && (tests?.rows ?? []).some((row) => row.dimensions.NODE === "TOTAL.PACKAGES" && /^All 1 packages$/.test(row.labels?.NAME ?? "")), JSON.stringify(tests?.rows?.filter((row) => /^TOTAL/.test(Object.values(row.dimensions).join(" ")))));
  const testRecords = tests?.records ?? [];
  ok("[MKT.SCRIPTS.745] a tests line holds a record for each behaviour a test has not proved, FAILED first and graded POOR",
    testRecords.length === 3 && testRecords[0].dimensions.CHECK === "COR.STORE.03" && testRecords[0].severity === "POOR" && testRecords[0].state === "FAILED"
      && testRecords.every((one) => one.gap && one.where?.path === one.dimensions.CHECK && one.decider === "AGENT" && Array.isArray(one.facts))
      && Object.keys(tests.groups ?? {}).length === 3 && Object.keys(tests.reasons ?? {}).length === 3, JSON.stringify(testRecords));
  ok("[MKT.SCRIPTS.745] a record carries no number outside where.count",
    [...testRecords, ...(coverage?.records ?? [])].every((one) => (one.facts ?? []).every((fact) => typeof fact === "string") && typeof one.item?.title === "string"), JSON.stringify(coverage?.records));
  const audit = readFileSync(join(runs(w.workspace), "audit.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
  ok("[MKT.SCRIPTS.81] the audit line says who ran it, when, which repos and which command",
    audit.length === 1 && audit[0].caller === "Test Caller" && JSON.stringify(audit[0].repos) === '["spn-sample-ts"]' && audit[0].command === "report refresh write" && typeof audit[0].at === "string", JSON.stringify(audit));
  ok("the measure is taken through a detached worktree that is removed afterwards", worktreesOf(w.roots["spn-sample-ts"]).length === 1, worktreesOf(w.roots["spn-sample-ts"]).join(" | "));

  w.run("write");
  ok("[MKT.SCRIPTS.81] data is append-only: a second write adds a second line per file and keeps the first",
    linesOf(w.workspace, "spn-sample-ts", "TESTS").length === 2 && readFileSync(join(runs(w.workspace), "audit.jsonl"), "utf8").trim().split("\n").length === 2);
}

console.log("\n=== report refresh — it measures the default-branch head, not the checkout's working tree");
{
  const w = world();
  const root = w.roots["spn-sample-ts"];
  const head = GIT(root, "rev-parse", "HEAD");
  GIT(root, "checkout", "-q", "-b", "feature");
  write(root, { "NEW.md": "x\n" });
  GIT(root, "add", "-A");
  GIT(root, "commit", "-q", "-m", "on feature");
  const ran = w.run("write");
  const line = linesOf(w.workspace, "spn-sample-ts", "TESTS")[0];
  ok("[MKT.SCRIPTS.81] with another branch checked out, the line is the default branch's head", ran.code === 0 && line.commit === head && line.branch === "develop", `${line?.commit} ${line?.branch}`);
}

// ---------------------------------------------------------------------------- the product map

console.log("\n=== report refresh — the product map and --repo");
{
  const w = world({ listed: ["spn-sample-ts", "spn-other-ts"], siblings: { "spn-sample-ts": sample(), "spn-other-ts": sample() } });
  const one = w.run("write", "--repo", "spn-other-ts");
  ok("[MKT.SCRIPTS.81] `--repo` measures that repo alone", one.code === 0 && tree(runs(w.workspace)).every((name) => name === "audit.jsonl" || name.startsWith("spn-other-ts/")) && linesOf(w.workspace, "spn-other-ts", "TESTS").length === 1, one.out);
  const unlisted = w.run("check", "--repo", "not-in-map");
  ok("`--repo` names a repo no product page lists: refused with exit 1", unlisted.code === 1 && /no product page names this repo/.test(unlisted.out), unlisted.out);
  const all = world({ listed: ["spn-sample-ts", "spn-other-ts"], siblings: { "spn-sample-ts": sample(), "spn-other-ts": sample() } });
  all.run("write");
  ok("[MKT.SCRIPTS.81] without `--repo` every repo of the map is measured, and the audit line names them",
    linesOf(all.workspace, "spn-sample-ts", "TESTS").length === 1 && linesOf(all.workspace, "spn-other-ts", "TESTS").length === 1
      && JSON.parse(readFileSync(join(runs(all.workspace), "audit.jsonl"), "utf8")).repos.length === 2);
  ok("a table that is not under `## Realized by` is not read: `not-in-map` is never measured", !tree(runs(all.workspace)).some((name) => name.startsWith("not-in-map")));

  const folder = world({ product: { "docs/02-constructs/01-products/02-sample/README.md": PRODUCT(["spn-sample-ts"]) } });
  ok("a product page may be a folder's README.md", folder.run("check").code === 0 && /spn-sample-ts\/DVX\.TESTS\.jsonl/.test(folder.run("check").out));

  const missing = world({ listed: ["spn-sample-ts", "spn-gone-ts"] });
  const lack = missing.run("write");
  ok("a listed repo with no sibling checkout is named and not measured; the rest still are",
    lack.code === 0 && /! spn-gone-ts: no sibling checkout/.test(lack.out) && linesOf(missing.workspace, "spn-sample-ts", "TESTS").length === 1, lack.out);
  const none = world({ siblings: {} });
  const nothing = none.run("write");
  ok("a run that measured no repo exits 1 and writes nothing", nothing.code === 1 && /no repo was measured/.test(nothing.out) && !existsSync(runs(none.workspace)), nothing.out);
}

// ---------------------------------------------------------------------------- a repo that owes nothing

console.log("\n=== report refresh — a repo that owes no coverage or tests");
{
  const w = world({ siblings: { "spn-sample-ts": { "sprepo.json": '{"type":"FOUNDATION","config":{"mtype":"FOUNDATION"}}' } } });
  const ran = w.run("write");
  const tests = linesOf(w.workspace, "spn-sample-ts", "TESTS")[0];
  ok("[MKT.SCRIPTS.81] a foundation repository's coverage and tests lines hold no row and say why in `skipped`",
    ran.code === 0 && tests.rows.length === 0 && tests.skipped.length === 1 && linesOf(w.workspace, "spn-sample-ts", "COVERAGE")[0].rows.length === 0, JSON.stringify(tests));
}

// ---------------------------------------------------------------------------- refused

console.log("\n=== report refresh — refused by name, and nothing written");
{
  const w = world();
  const outside = commandIn(w.roots["spn-sample-ts"], "report", "refresh", "write");
  ok("[MKT.SCRIPTS.81] known-bad: outside the workspace it is refused, names the workspace repo, and writes nothing",
    outside.code === 2 && /runs from the workspace repo `spn-ws` and nowhere else/.test(outside.out) && !existsSync(runs(w.workspace)), outside.out);
  const elsewhere = commandIn(tmpdir(), "report", "refresh", "check");
  ok("known-bad: from a folder in no repository it is refused, naming what the workspace is", elsewhere.code === 2 && /runs from the workspace repo/.test(elsewhere.out), elsewhere.out);
  const withPath = w.run("write", w.workspace);
  ok("known-bad: a path is refused, because it runs from the workspace and reads the product map", withPath.code === 2 && /takes no path/.test(withPath.out) && !existsSync(runs(w.workspace)), withPath.out);

  const USAGE = "usage: spn-devex report refresh check [--repo <repo>]\n       spn-devex report refresh write [--repo <repo>]\n";
  const bare = w.run();
  ok("[MKT.SCRIPTS.111] with no action the entry prints each usage line, says an action is owed, and exits 2",
    bare.code === 2 && bare.out === USAGE + "`report refresh` needs an action.\n", bare.out);
  const flag = w.run("--check");
  ok("[MKT.SCRIPTS.111] an option typed where the action belongs is refused with exit 2 and writes nothing", flag.code === 2 && !existsSync(runs(w.workspace)), flag.out);
  for (const action of ["check", "write"]) {
    const option = w.run(action, "--json");
    ok(`[MKT.SCRIPTS.174] \`${action}\` refuses an option it does not take, with exit 2`, option.code === 2 && option.out.includes("does not take `--json`."), option.out);
  }
  ok("no refused run wrote", !existsSync(runs(w.workspace)));
}

console.log("\n=== report refresh — a design topic that names no path is recorded by its topic");
{
  const files = {
    ...sample(),
    [`docs/${SEAT.constructs}/01-core/02-cache.md`]: "# 02-cache\n",
    [`docs/${SEAT.capabilities}/01-core/store/02-cache.md`]: "# 02-cache in store\n\nNo Where section yet.\n",
  };
  const w = world({ siblings: { "spn-sample-ts": files } });
  w.run("write");
  const coverage = linesOf(w.workspace, "spn-sample-ts", "COVERAGE")[0];
  const topic = (coverage?.records ?? []).find((one) => one.gap === "Not built: a design topic states no code");
  ok("[MKT.SCRIPTS.745] a topic with no Where section is a record named by its topic, never by an undefined path",
    topic !== undefined && typeof topic.where?.path === "string" && /02-cache/.test(topic.where.path)
      && /has no Where section/.test(topic.item.title) && !(coverage?.records ?? []).some((one) => /undefined/.test(one.item.title) || one.where?.path === undefined),
    JSON.stringify(coverage?.records));
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — report refresh` : `\n  all ${total} passed — report refresh`);
process.exit(failed ? 1 : 0);
