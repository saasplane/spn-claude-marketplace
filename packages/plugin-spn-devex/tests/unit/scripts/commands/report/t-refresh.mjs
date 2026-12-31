// `report refresh check|write [--repo]` — measures the repos of the workspace's products, writes one JSONL batch of readings for each record type
// of the workspace's insights dataset to a scratch folder and PRINTS the `spnutils data record append` commands that add them; it never starts
// `spnutils`. Every case builds a workspace (a git repo whose `spn.devex.repo.json` is a WORKSPACE, a product page with a `## Realized by` table, the
// organization's records in data/datasets/sample-org/ and an empty `sample-insights` dataset) and a sibling repo with a commit on
// `develop`, puts a trip wire named `spnutils` first on the PATH (it leaves a mark if anything runs it), and runs the real command through
// `cli.ts` from the workspace. The agent's step is played by the test: it runs each printed command by reading the printed batch into the dataset
// as the real command would. It proves: the product map is read from the page, the measure is taken at the default-branch head through a detached worktree
// that is removed, one report run for each family and one refresh are batched, a prove run file with a stamp becomes one test run, a release tag one
// release (proved by a cold run at its commit), `check` writes nothing, a second write has nothing new and says so, the batches sit outside every
// repository, the command writes no file of the workspace itself and refuses outside the workspace. The work readings' batch goes to the worklog
// with its at, branch and commit where the workspace holds one, else to the insights dataset as it is, and a reading either holds is never batched again.
// A delivery reading carries the audience its KPIs' catalogue entries (`WORKSPACE_KPI`, read through Support's provider) name, none where they
// disagree or the catalogue cannot be read, and a null build origin, as the release tags are no build.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, existsSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import { PLUGIN } from "../../../../helpers/harness.mjs";
import { SEAT } from "../../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { prepareWorkBatch } from "../../../../../src/scripts/commands/report/refresh.ts";
import { providerPackage } from "../../../../../src/scripts/lib/kpis.ts";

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

// The trip wire: a `spnutils` first on the PATH that leaves a mark when anything runs it. The command must never start it.
const BIN = mkdtempSync(join(tmpdir(), "refresh-bin-"));
kept.push(BIN);
const WIRE = join(BIN, "tripped");
writeFileSync(join(BIN, "spnutils"), `#!/bin/sh\necho "$@" >> "${WIRE}"\n`, { mode: 0o755 });
const ENV = { ...process.env, TZ: "Asia/Kolkata", SPN_TELEMETRY: "off", PATH: `${BIN}${delimiter}${process.env.PATH}` };
/** One run of a command through the entry from a folder, with its exit code and what it printed. */
const commandIn = (cwd, ...args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [TOOL, ...args], { cwd, encoding: "utf8", env: ENV, stdio: "pipe" }) }; }
  catch (error) { return { code: error.status ?? 1, out: String(error.stdout ?? "") + String(error.stderr ?? "") }; }
};
const GIT = (cwd, ...args) => execFileSync("git", ["-C", cwd, "-c", "user.name=Test Caller", "-c", "user.email=t@example.com", ...args], { encoding: "utf8", stdio: "pipe" }).trim();

// ---------------------------------------------------------------------------- the repository

const APPS = { "spn.devex.repo.json": '{"mtype":"APPS","stack":"TS"}' };
const node = (dir, kind) => ({
  [`${dir}/package.json`]: `{"name":"${dir.split("/").pop()}"}`,
  [`${dir}/spn.apps.kind.json`]: `{"mtype":"${kind}"}`,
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
const CATALOGUE = { metrics: [metric("DVX.PROGRESS.WRITTEN")] };
const PRODUCT = (repos) => ["# Sample", "", "## Realized by", "", "| Repository | Role |", "| --- | --- |", ...repos.map((name, at) => `| [${name}](https://example.com/${name}) | ${at === 0 ? "lead" : "builds"} |`), "",
  "## Other", "", "| Repository | Role |", "| --- | --- |", "| not-in-map | x |", ""].join("\n");

/** The files of the organization's dataset: a definition and a records file for each record type the case states. */
const organization = (catalogue, company, kpis) => {
  const held = [
    ["WORKSPACE_CATALOGUE_METRIC", "SPDSTWorkspaceCatalogueMetric", catalogue.metrics.map((one, at) => ({ id: one.field.code, isActive: true, workspaceCatalogueId: "SAMPLE", position: at, type: "VALUE", field: { mtype: "NUMBER", code: one.field.code, label: one.field.code }, better: "NONE", aggregation: one.aggregation, aggregations: [], dimensionCodes: [], reaches: [], groupCode: null, isAdvanced: false }))],
    ["WORKSPACE_REPO", "SPDSTWorkspaceRepository", company ?? []],
    ["WORKSPACE_PRODUCT", "SPDSTWorkspaceProduct", []],
    ["WORKSPACE_TEAM", "SPDSTWorkspaceTeam", []],
    ...(kpis === null ? [] : [["WORKSPACE_KPI", "SPDSTWorkspaceKpi", kpis]]),
  ];
  const at = "data/datasets/sample-org";
  return {
    [`${at}/dataset.json`]: JSON.stringify({ code: "sample-org", name: "Sample organization", datasetType: "CONTRACT", version: "1.0.0", description: null, referenceDate: null, owner: "FOUNDATION", isActive: true }),
    [`${at}/definitions.json`]: JSON.stringify(held.map(([code, contract]) => ({ code, name: code, description: null, isActive: true, definitionType: "CONTRACT", contract, layout: "ARRAY", partitionBy: null, item: null, fields: [] }))),
    ...Object.fromEntries(held.map(([code, , records]) => [`${at}/records/${code.toLowerCase().replace(/_/g, "-")}.json`, JSON.stringify(records)])),
  };
};

/** A parent folder with the workspace and its sibling checkouts; `repos` names the siblings the product page lists. */
const world = ({ listed = ["spn-sample-ts"], siblings = { "spn-sample-ts": sample() }, catalogue = CATALOGUE, product = null, type = "WORKSPACE", company = null, kpis = null } = {}) => {
  const parent = mkdtempSync(join(tmpdir(), "refresh-"));
  kept.push(parent);
  const workspace = join(parent, "spn-ws");
  mkdirSync(workspace);
  write(workspace, {
    "spn.devex.repo.json": JSON.stringify({ mtype: type, org: "sample" }),
    "data/datasets/sample-insights/dataset.json": JSON.stringify({ code: "sample-insights", name: "Sample insights" }),
    // The insights dataset is found by the record type it defines, never by its folder's name.
    "data/datasets/sample-insights/definitions.json": JSON.stringify([{ code: "INSIGHTS_REPORT_RUN", name: "Report run", description: null, isActive: true, definitionType: "CONTRACT", contract: "SPDSTInsightsReportRun", layout: "LOG", partitionBy: null, item: null, fields: [] }]),
    // The organization model as the workspace's datasets hold it, read through Support's provider: each record type with its definition.
    ...organization(catalogue, company, kpis),
    ...(product === null ? { "docs/02-constructs/01-products/01-sample.md": PRODUCT(listed) } : product),
  });
  GIT(workspace, "init", "-q", "-b", "develop");
  GIT(workspace, "config", "user.name", "Test Caller");
  GIT(workspace, "add", "-A");
  GIT(workspace, "commit", "-q", "-m", "ws");
  const roots = {};
  for (const [name, files] of Object.entries(siblings)) roots[name] = checkout(parent, name, files);
  const applied = [];
  const run = (...args) => commandIn(workspace, "report", "refresh", ...args);
  // The agent's step: run `write`, then each printed command in order. The test plays the command: it reads the batch into the dataset.
  const agent = (...args) => {
    const out = run(...args);
    for (const [, dataset, type, file] of out.out.matchAll(/^\s+spnutils data record append (\S+) (\S+) --file (\S+)$/gm)) {
      const lines = readFileSync(file, "utf8").split("\n").filter(Boolean);
      const target = join(workspace, "data", "datasets", dataset, "records", type.toLowerCase().replace(/_/g, "-"), "applied.jsonl");
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, (existsSync(target) ? readFileSync(target, "utf8") : "") + lines.join("\n") + "\n");
      applied.push({ dataset, type, file, count: lines.length });
    }
    return { ...out, applied: [...applied] };
  };
  return { parent, workspace, roots, applied, run, agent };
};
const held = (workspace, type) => {
  const file = join(workspace, "data", "datasets", "sample-insights", "records", type.toLowerCase().replace(/_/g, "-"), "applied.jsonl");
  return existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [];
};
const calls = (w) => w.applied;
const tripped = () => existsSync(WIRE);
const reportRun = (workspace, repo, family) => held(workspace, "INSIGHTS_REPORT_RUN").find((one) => one.repo === repo && one.reportType === family);
const tree = (dir) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((one) => one.isDirectory() ? tree(join(dir, one.name)).map((rest) => `${one.name}/${rest}`) : [one.name]);
const FAMILIES = ["PROGRESS", "SETUP", "CODE", "DOCS"];
const worktreesOf = (root) => GIT(root, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree "));
/** A prove run file as `repo prove` writes it, with the stamp of #512; `commit` is the commit it proved. */
const runFile = (run, commit, { isCold = false, isPlan = false, stamp = true, environment = "CI" } = {}) => JSON.stringify({
  run, base: "origin/develop", ranAt: "2026-12-24T09:00:00Z", isPlan, casesOnly: false, durationMs: 1200,
  rows: [
    { project: "store", tier: "UNIT", outcome: "RAN", files: [{ file: "a.spec.ts" }, { file: "b.spec.ts" }] },
    { project: "store", tier: "COMPONENT", outcome: "REUSED", files: [{ file: "c.spec.ts" }] },
    { project: "web", tier: "UNIT", outcome: "NOT_AFFECTED", files: [] },
  ],
  ...(stamp ? { stamp: {
    repo: "spn-sample-ts", branch: "develop", commit, trigger: "PROVE", environment: { code: environment, identity: null }, runner: { kind: "MACHINE", signer: "tester" },
    isCold, counts: [{ project: "store", tier: "UNIT", files: 2, cases: 5, failed: 1 }], verdicts: [],
    failures: [{ outcome: "FAILED", titlePath: ["a case"], file: "a.spec.ts", tier: "UNIT", behaviourId: "COR.STORE.01", retries: 0, error: "boom", stack: null, attachments: [] }],
  } } : {}),
}, null, 2);

// ---------------------------------------------------------------------------- check

console.log("=== report refresh — check prints the records and appends nothing");
{
  const w = world();
  const page = join(w.workspace, "docs/02-constructs/01-products/01-sample.md");
  const pageBefore = readFileSync(page, "utf8");
  const looked = w.run("check");
  ok("[MKT.SCRIPTS.169] `check` exits 0 and says it would write, not that it did", looked.code === 0 && /^would write \d+ new record\(s\) for the dataset sample-insights/.test(looked.out) && !/^wrote /m.test(looked.out), looked.out);
  ok("[MKT.SCRIPTS.169] `check` names the report runs and the refresh it would append", /INSIGHTS_REPORT_RUN: 4 \(spn-sample-ts-PROGRESS-/.test(looked.out) && /INSIGHTS_REFRESH: 1 /.test(looked.out), looked.out);
  ok("[MKT.SCRIPTS.169] `check` writes nothing: no batch, no command printed to run, no record held, and the product page keeps every byte",
    !/batches written to/.test(looked.out) && !/--file \//.test(looked.out) && calls(w).length === 0 && held(w.workspace, "INSIGHTS_REPORT_RUN").length === 0 && readFileSync(page, "utf8") === pageBefore);
  ok("`check` leaves no detached worktree in the measured repo", worktreesOf(w.roots["spn-sample-ts"]).length === 1, worktreesOf(w.roots["spn-sample-ts"]).join(" | "));
}

// ---------------------------------------------------------------------------- write

console.log("\n=== report refresh — write appends a report run for each family, and the refresh");
{
  const w = world();
  const root = w.roots["spn-sample-ts"];
  const commit = GIT(root, "rev-parse", "HEAD");
  const ran = w.agent("write");
  ok("[MKT.SCRIPTS.81] `write` exits 0 and wrote the batches and printed the commands", ran.code === 0 && /^wrote the batches of \d+ new record\(s\) for the dataset sample-insights/m.test(ran.out) && /run, in this order, from the workspace:/.test(ran.out) && /then: spnutils data validate sample-insights/.test(ran.out), ran.out);
  ok("[MKT.SCRIPTS.81] one printed `spnutils data record append` for each record type with something new, to the insights dataset, report runs first",
    JSON.stringify(calls(w).map((one) => one.type)) === JSON.stringify(["INSIGHTS_REPORT_RUN", "INSIGHTS_REFRESH"])
      && calls(w).every((one) => one.dataset === "sample-insights" && one.count > 0), JSON.stringify(calls(w)));
  ok("[MKT.SCRIPTS.81] the command writes no file of its own: no `content/reports/`, and the dataset holds only the stand-in's records",
    !existsSync(join(w.workspace, "content")) && tree(join(w.workspace, "data", "datasets", "sample-insights")).every((name) => name === "dataset.json" || name === "definitions.json" || name.endsWith("/applied.jsonl")), tree(w.workspace).join(" "));
  ok("[MKT.SCRIPTS.817] the measures' catalogue, the teams, the products and the repositories are read from the workspace's records through Support's provider",
    !/! records:/.test(ran.out), ran.out);
  const runs = held(w.workspace, "INSIGHTS_REPORT_RUN");
  ok("[MKT.SCRIPTS.81] one report run for each family: PROGRESS, SETUP, CODE and DOCS, and no other",
    JSON.stringify(runs.map((one) => one.reportType).sort()) === JSON.stringify([...FAMILIES].sort()), runs.map((one) => one.reportType).join(" "));
  const progress = reportRun(w.workspace, "spn-sample-ts", "PROGRESS");
  ok("[MKT.SCRIPTS.81] a run names its repo, family, the default-branch head commit and branch, and who ran it",
    progress?.repo === "spn-sample-ts" && progress.commit === commit && progress.branch === "develop" && progress.caller === "Test Caller"
      && progress.partial === false && /^\d{4}-\d{2}-\d{2}T/.test(progress.measuredAt) && /^sha256:[0-9a-f]{16}$/.test(progress.teamsDigest), JSON.stringify(progress));
  ok("[MKT.SCRIPTS.81] a run's id is its repo, family and head commit, so the same head is one reading, with letters, digits and `. _ -` only", runs.every((one) => /^[A-Za-z0-9._-]+$/.test(one.id)) && new Set(runs.map((one) => one.id)).size === 4, runs.map((one) => one.id).join(" "));
  ok("[MKT.SCRIPTS.81] a run is stamped with its checkout, the clean tree it read and the workspace commit",
    progress?.checkout === "MAIN" && progress.clean === true && progress.dataCommit === GIT(w.workspace, "rev-parse", "HEAD") && progress.release === null && progress.ahead === null, JSON.stringify(progress));
  const rows = (progress?.rows ?? []).map((row) => `${row.metricCode}=${row.value}@${row.dimensions.REPO}`);
  ok("[MKT.SCRIPTS.81] a progress run holds the repo's counts as `DVX.PROGRESS.*` rows, and the behaviours a test fails, has not run or does not name",
    rows.includes("DVX.PROGRESS.WRITTEN=4@spn-sample-ts") && rows.includes("DVX.PROGRESS.FAILED=1@spn-sample-ts") && rows.includes("DVX.PROGRESS.PENDING=1@spn-sample-ts")
      && rows.includes("DVX.PROGRESS.PLANNED=1@spn-sample-ts") && (progress?.rows ?? []).every((row) => row.metricCode.startsWith("DVX.PROGRESS.")), rows.join(" "));
  ok("[MKT.SCRIPTS.81] `counting` holds a digest for every row's metric, the catalogue's or the code's own",
    (progress?.rows ?? []).every((row) => /^sha256:[0-9a-f]{16}$/.test(progress.counting[row.metricCode] ?? "")), JSON.stringify(progress?.counting));
  ok("[MKT.SCRIPTS.81] a metric the catalogue does not hold is read all the same and named once in `facts`, never skipped",
    /DVX\.PROGRESS\.BUILT/.test(progress?.facts?.catalogue ?? "") && !/DVX\.PROGRESS\.WRITTEN/.test(progress.facts.catalogue) && rows.some((row) => row.startsWith("DVX.PROGRESS.BUILT=")), JSON.stringify(progress?.facts));
  ok("[MKT.SCRIPTS.81] a family this command cannot measure yet is skipped, never guessed",
    ["SETUP", "CODE", "DOCS"].every((family) => { const line = reportRun(w.workspace, "spn-sample-ts", family); return line.rows.length === 0 && line.skipped[0]?.id === family && /not reachable/.test(line.skipped[0].title) && line.records.length === 0; }));
  ok("[MKT.SCRIPTS.745] a progress run names its source", progress?.source?.code === "PROGRESS" && progress.source.tool === "spn-devex", JSON.stringify(progress?.source));
  const domainRow = (progress?.rows ?? []).find((row) => row.dimensions.DOMAIN === "01-core" && row.metricCode === "DVX.PROGRESS.WRITTEN");
  ok("[MKT.SCRIPTS.745] a progress run holds a row for each domain and each node, with its total row",
    domainRow?.value === 3 && domainRow.labels?.DOMAIN === "01-core/" && (progress?.rows ?? []).some((row) => row.dimensions.NODE === "TOTAL.PACKAGES" && /^All 1 packages$/.test(row.labels?.NAME ?? "")), JSON.stringify(domainRow));
  const records = progress?.records ?? [];
  ok("[MKT.SCRIPTS.745] a progress run holds a record for each behaviour a test has not proved, FAILED first and graded POOR",
    records.filter((one) => /^PROG\.(FAIL|PEND|PLAN)\./.test(one.id)).length === 3 && records.find((one) => one.state === "FAILED")?.severity === "POOR"
      && records.every((one) => one.gap && one.decider === "AGENT" && Array.isArray(one.facts) && one.facts.every((fact) => typeof fact === "string") && typeof one.item?.title === "string"), JSON.stringify(records));
  ok("[MKT.SCRIPTS.745] every record's id is its own", new Set(records.map((one) => one.id)).size === records.length && records.every((one) => /^PROG\.[A-Z]+\.\d{3}$/.test(one.id)), records.map((one) => one.id).join(" "));
  const refresh = held(w.workspace, "INSIGHTS_REFRESH");
  ok("[MKT.SCRIPTS.81] the refresh record says who ran it, when, which repos and which command",
    refresh.length === 1 && refresh[0].caller === "Test Caller" && JSON.stringify(refresh[0].repos) === '["spn-sample-ts"]' && refresh[0].command === "report refresh write" && typeof refresh[0].at === "string" && /^[A-Za-z0-9._-]+$/.test(refresh[0].id), JSON.stringify(refresh));
  const batches = [...ran.out.matchAll(/--file (\S+)$/gm)].map((one) => one[1]);
  ok("[MKT.SCRIPTS.81] each batch is a JSONL file of one record a line, outside the workspace and the repo, and the commands name them",
    batches.length === 2 && batches.every((file) => existsSync(file) && file.endsWith(".jsonl") && !file.startsWith(w.parent) && readFileSync(file, "utf8").split("\n").filter(Boolean).every((line) => JSON.parse(line).id)), batches.join(" "));
  ok("[MKT.SCRIPTS.81] the command never starts `spnutils`: the trip wire on the PATH was not run", !tripped());
  ok("the measure is taken through a detached worktree that is removed afterwards", worktreesOf(root).length === 1, worktreesOf(root).join(" | "));
}

console.log("\n=== report refresh — a second write appends only what is new");
{
  const w = world();
  w.agent("write");
  const before = calls(w).length;
  const again = w.agent("write");
  ok("[MKT.SCRIPTS.81] a second write at the same head finds every id held, says there is nothing new and writes no batch and prints no command",
    again.code === 0 && /^nothing new for the dataset sample-insights/m.test(again.out) && !/batches written to|spnutils data record append/.test(again.out) && calls(w).length === before, again.out);
}

// ---------------------------------------------------------------------------- test runs and releases

console.log("\n=== report refresh — a prove run is one test run, a release tag one release");
{
  const w = world();
  const root = w.roots["spn-sample-ts"];
  const commit = GIT(root, "rev-parse", "HEAD");
  GIT(root, "tag", "-a", "v1.0.0", "-m", "release");
  write(root, {
    "tests/.output/prove/prove-cold.json": runFile("prove-cold", commit, { isCold: true }),
    "tests/.output/prove/prove-plan.json": runFile("prove-plan", commit, { isPlan: true }),
    "tests/.output/prove/prove-old.json": runFile("prove-old", commit, { stamp: false }),
    "tests/.output/prove/prove-machine.json": runFile("prove-machine", commit, { environment: "LOCAL" }),
  });
  const ran = w.agent("write");
  const testRuns = held(w.workspace, "INSIGHTS_TEST_RUN");
  const one = testRuns[0];
  ok("[MKT.SCRIPTS.81] a run file with a stamp is one test run; a plan and a file before the stamp are left out",
    ran.code === 0 && testRuns.length === 2 && one.id === "prove-cold" && testRuns.some((r) => r.id === "prove-machine" && r.environment.code === "LOCAL" && r.runner.signer === "tester"), ran.out);
  ok("[MKT.SCRIPTS.81] the test run holds the run's own report (its moment with milliseconds, as the contract has it) and the stamp's members, and the link to its file",
    one?.run === "prove-cold" && one.ranAt === "2026-12-24T09:00:00.000Z" && one.base === "origin/develop" && one.durationMs === 1200 && one.rows.length === 3 && one.repo === "spn-sample-ts" && one.commit === commit && one.branch === "develop"
      && one.trigger === "PROVE" && one.environment.code === "CI" && one.runner.signer === "tester" && one.isCold === true && one.counts[0].cases === 5 && one.failures[0].behaviourId === "COR.STORE.01"
      && one.link === "spn-sample-ts/tests/.output/prove/prove-cold.json" && !("stamp" in one), JSON.stringify(one));
  const release = held(w.workspace, "INSIGHTS_RELEASE")[0];
  ok("[MKT.SCRIPTS.81] a release tag is one release, with its commit and the day it was cut",
    held(w.workspace, "INSIGHTS_RELEASE").length === 1 && release.id === "spn-sample-ts-v1.0.0" && release.tag === "v1.0.0" && release.commit === commit && /^\d{4}-\d{2}-\d{2}T/.test(release.releasedAt) && release.caller === "Test Caller" && release.title === null, JSON.stringify(release));
  ok("[MKT.SCRIPTS.81] a release is proved by the cold run at its commit, counted in files ran and reused",
    release?.proof?.run === "prove-cold" && release.proof.ran === 2 && release.proof.reused === 1, JSON.stringify(release?.proof));
  ok("[MKT.SCRIPTS.81] the test runs are appended before the releases that name them",
    calls(w).map((call) => call.type).indexOf("INSIGHTS_TEST_RUN") < calls(w).map((call) => call.type).indexOf("INSIGHTS_RELEASE"), JSON.stringify(calls(w)));
  const delivery = held(w.workspace, "INSIGHTS_DELIVERY_READING")[0];
  ok("[MKT.SCRIPTS.81] the releases of each repo are one delivery reading, counted over the tags",
    delivery?.source === "DVX.DELIVERY" && delivery.rows.length === 1 && delivery.rows[0].metricCode === "DVX.DELIVERY.RELEASES" && delivery.rows[0].value === 1 && delivery.rows[0].dimensions.REPO === "spn-sample-ts", JSON.stringify(delivery));
  const run = reportRun(w.workspace, "spn-sample-ts", "PROGRESS");
  ok("[MKT.SCRIPTS.81] a report run names the latest release it is measured against, and how far ahead", run.release === "v1.0.0" && run.ahead === 0, JSON.stringify([run.release, run.ahead]));

  write(root, { "tests/.output/prove/prove-warm.json": runFile("prove-warm", commit) });
  w.agent("write");
  ok("[MKT.SCRIPTS.81] a later write appends the new run alone, and the run and release already held once only",
    held(w.workspace, "INSIGHTS_TEST_RUN").map((r) => r.id).sort().join() === "prove-cold,prove-machine,prove-warm" && held(w.workspace, "INSIGHTS_RELEASE").length === 1);
}

console.log("\n=== report refresh — a reading carries its KPI's audience and its build origin");
{
  // The provider the command reads the catalogue through is the installed Support's; where none is installed the audience reads null, never a guess.
  const provided = providerPackage(PLUGIN, dirname(PLUGIN)) !== null;
  const kpi = (id, source, audience) => ({ id, isActive: true, name: id, description: id, unit: "count", direction: "UP", owner: "ENGINEERING", source, interval: null, audience, budget: null });
  const named = world({ kpis: [kpi("KPI.RELEASES", "DVX.DELIVERY", "INTERNAL"), kpi("KPI.REWORK", "DVX.DELIVERY", "INTERNAL"), kpi("KPI.CHURN", "None yet", "PARTNER")] });
  GIT(named.roots["spn-sample-ts"], "tag", "-a", "v1.0.0", "-m", "release");
  const ran = named.agent("write");
  const delivery = held(named.workspace, "INSIGHTS_DELIVERY_READING")[0];
  ok("[MKT.SCRIPTS.81] a delivery reading carries the audience every KPI of its source names, and a null build origin: the release tags are no build",
    ran.code === 0 && delivery !== undefined && delivery.audience === (provided ? "INTERNAL" : null) && "buildOrigin" in delivery && delivery.buildOrigin === null, `${provided} ${JSON.stringify(delivery)}\n${ran.out}`);
  const split = world({ kpis: [kpi("KPI.RELEASES", "DVX.DELIVERY", "INTERNAL"), kpi("KPI.REWORK", "DVX.DELIVERY", "PARTNER")] });
  GIT(split.roots["spn-sample-ts"], "tag", "-a", "v1.0.0", "-m", "release");
  split.agent("write");
  const torn = held(split.workspace, "INSIGHTS_DELIVERY_READING")[0];
  ok("[MKT.SCRIPTS.81] where the KPIs of a source name two audiences, its reading names none", torn !== undefined && "audience" in torn && torn.audience === null, JSON.stringify(torn));
  const none = world();
  GIT(none.roots["spn-sample-ts"], "tag", "-a", "v1.0.0", "-m", "release");
  const bare = none.agent("write");
  const unnamed = held(none.workspace, "INSIGHTS_DELIVERY_READING")[0];
  ok("[MKT.SCRIPTS.81] with no KPI catalogue the reading still carries both fields, each null, and the run says the audience could not be read",
    unnamed !== undefined && unnamed.audience === null && unnamed.buildOrigin === null && /! audience: the workspace's KPI catalogue could not be read/.test(bare.out), `${JSON.stringify(unnamed)}\n${bare.out}`);
}

console.log("\n=== report refresh — a workspace with no insights dataset");
{
  const none = world();
  rmSync(join(none.workspace, "data", "datasets", "sample-insights"), { recursive: true, force: true });
  const lacking = none.agent("write");
  ok("[MKT.SCRIPTS.81] it is refused with exit 1, naming the dataset, and nothing is appended",
    lacking.code === 1 && /holds no insights dataset/.test(lacking.out) && calls(none).length === 0, lacking.out);
}

// ---------------------------------------------------------------------------- the product map

console.log("\n=== report refresh — the product map and --repo");
{
  const w = world({ listed: ["spn-sample-ts", "spn-other-ts"], siblings: { "spn-sample-ts": sample(), "spn-other-ts": sample() } });
  const one = w.agent("write", "--repo", "spn-other-ts");
  ok("[MKT.SCRIPTS.81] `--repo` measures that repo alone", one.code === 0 && held(w.workspace, "INSIGHTS_REPORT_RUN").every((r) => r.repo === "spn-other-ts") && held(w.workspace, "INSIGHTS_REPORT_RUN").length === 4, one.out);
  const unlisted = w.run("check", "--repo", "not-in-map");
  ok("`--repo` names a repo no product page lists: refused with exit 1", unlisted.code === 1 && /no product page and no active company repo record names this repo/.test(unlisted.out), unlisted.out);
  const all = world({ listed: ["spn-sample-ts", "spn-other-ts"], siblings: { "spn-sample-ts": sample(), "spn-other-ts": sample() } });
  all.agent("write");
  ok("[MKT.SCRIPTS.81] without `--repo` every repo of the map is measured, and the refresh names them",
    reportRun(all.workspace, "spn-sample-ts", "PROGRESS") !== undefined && reportRun(all.workspace, "spn-other-ts", "PROGRESS") !== undefined && held(all.workspace, "INSIGHTS_REFRESH")[0].repos.length === 2);
  ok("a table that is not under `## Realized by` is not read: `not-in-map` is never measured", !held(all.workspace, "INSIGHTS_REPORT_RUN").some((r) => r.repo === "not-in-map"));

  const free = world({ listed: ["spn-sample-ts"], siblings: { "spn-sample-ts": sample(), "spn-devex-like": sample() },
    company: [{ id: "spn-sample-ts", isActive: true, productId: "SAMPLE" }, { id: "spn-devex-like", isActive: true, productId: null }, { id: "spn-retired", isActive: false, productId: null }] });
  free.agent("write", "--repo", "spn-devex-like");
  ok("a repository with no product page, listed in the company data, is measured: all four reports are written",
    ["PROGRESS", "SETUP", "CODE", "DOCS"].every((code) => reportRun(free.workspace, "spn-devex-like", code) !== undefined));
  ok("an inactive company repo is not in the map", free.run("check", "--repo", "spn-retired").code === 1);

  const folder = world({ product: { "docs/02-constructs/01-products/02-sample/README.md": PRODUCT(["spn-sample-ts"]) } });
  ok("a product page may be a folder's README.md", folder.run("check").code === 0 && /INSIGHTS_REPORT_RUN: 4 \(spn-sample-ts-/.test(folder.run("check").out));

  const missing = world({ listed: ["spn-sample-ts", "spn-gone-ts"] });
  const lack = missing.agent("write");
  ok("a listed repo with no sibling checkout is named and not measured; the rest still are",
    lack.code === 0 && /! spn-gone-ts: no sibling checkout/.test(lack.out) && reportRun(missing.workspace, "spn-sample-ts", "PROGRESS") !== undefined, lack.out);
  const none = world({ siblings: {} });
  const nothing = none.agent("write");
  ok("a run that measured no repo exits 1 and appends nothing", nothing.code === 1 && /no repo was measured/.test(nothing.out) && calls(none).length === 0, nothing.out);
}

// ---------------------------------------------------------------------------- a repo that owes nothing

console.log("\n=== report refresh — a repo that owes no progress");
{
  const w = world({ siblings: { "spn-sample-ts": { "spn.devex.repo.json": '{"mtype":"FOUNDATION"}' } } });
  const ran = w.agent("write");
  const progress = reportRun(w.workspace, "spn-sample-ts", "PROGRESS");
  ok("[MKT.SCRIPTS.81] a foundation repository's progress run holds no row and says why in `skipped`",
    ran.code === 0 && progress.rows.length === 0 && progress.skipped.length === 1, JSON.stringify(progress));
}

// ---------------------------------------------------------------------------- refused

console.log("\n=== report refresh — refused by name, and nothing appended");
{
  const w = world();
  const outside = commandIn(w.roots["spn-sample-ts"], "report", "refresh", "write");
  ok("[MKT.SCRIPTS.81] known-bad: outside the workspace it is refused, names the workspace repo, and appends nothing",
    outside.code === 2 && /runs from the workspace repo `spn-ws` and nowhere else/.test(outside.out) && calls(w).length === 0, outside.out);
  const elsewhere = commandIn(tmpdir(), "report", "refresh", "check");
  ok("known-bad: from a folder in no repository it is refused, naming what the workspace is", elsewhere.code === 2 && /runs from the workspace repo/.test(elsewhere.out), elsewhere.out);
  const withPath = w.agent("write", w.workspace);
  ok("known-bad: a path is refused, because it runs from the workspace and reads the product map", withPath.code === 2 && /takes no path/.test(withPath.out) && calls(w).length === 0, withPath.out);

  const USAGE = "usage: spn-devex report refresh check [--repo <repo>]\n       spn-devex report refresh write [--repo <repo>]\n";
  const bare = w.run();
  ok("[MKT.SCRIPTS.111] with no action the entry prints each usage line, says an action is owed, and exits 2",
    bare.code === 2 && bare.out === USAGE + "`report refresh` needs an action.\n", bare.out);
  const flag = w.run("--check");
  ok("[MKT.SCRIPTS.111] an option typed where the action belongs is refused with exit 2 and appends nothing", flag.code === 2 && calls(w).length === 0, flag.out);
  for (const action of ["check", "write"]) {
    const option = w.run(action, "--json");
    ok(`[MKT.SCRIPTS.174] \`${action}\` refuses an option it does not take, with exit 2`, option.code === 2 && option.out.includes("does not take `--json`."), option.out);
  }
  ok("no refused run appended", calls(w).length === 0);
}

console.log("\n=== report refresh — a design topic that names no path is recorded by its topic");
{
  const files = {
    ...sample(),
    [`docs/${SEAT.constructs}/01-core/02-cache.md`]: "# 02-cache\n",
    [`docs/${SEAT.capabilities}/01-core/store/02-cache.md`]: "# 02-cache in store\n\nNo Where section yet.\n",
  };
  const w = world({ siblings: { "spn-sample-ts": files } });
  w.agent("write");
  const progress = reportRun(w.workspace, "spn-sample-ts", "PROGRESS");
  const topic = (progress?.records ?? []).find((one) => one.gap === "Not built: a design topic states no code");
  ok("[MKT.SCRIPTS.745] a topic with no Where section is a record named by its topic, never by an undefined path",
    topic !== undefined && typeof topic.where?.path === "string" && /02-cache/.test(topic.where.path)
      && /has no Where section/.test(topic.item.title) && !(progress?.records ?? []).some((one) => /undefined/.test(one.item.title) || one.where?.path === undefined),
    JSON.stringify(progress?.records));
}

// ---------------------------------------------------------------------------- the work readings' batch

{
  const day = (id) => ({ id, isActive: true, month: "2026-12", on: "2026-12-20", person: "dev", workstream: 42, arc: null, stage: "BUILD", agentMinutes: 1, tokens: 2, cost: 0.5 });
  const readings = [day("a"), day("b"), day("c"), day("d")];
  const held = { work: new Set(["a"]), worklog: new Set(["b"]) };
  const written = { at: "2026-12-29T00:00:00.000Z", branch: "develop", commit: "f".repeat(40) };
  const toWorklog = prepareWorkBatch(readings, held, true, written);
  ok("[MKT.SCRIPTS.759] with a worklog, the fresh readings go to WORKLOG_ENTRY, each with at, branch and commit",
    toWorklog.type === "WORKLOG_ENTRY" && toWorklog.records.map((one) => one.id).join() === "c,d"
      && toWorklog.records.every((one) => one.at === written.at && one.branch === "develop" && one.commit === written.commit && one.workstream === 42),
    JSON.stringify(toWorklog));
  ok("[MKT.SCRIPTS.759] a reading held in either the insights dataset or the worklog is never batched again",
    !toWorklog.records.some((one) => one.id === "a" || one.id === "b"), JSON.stringify(toWorklog.records.map((one) => one.id)));
  const toInsights = prepareWorkBatch(readings, held, false, written);
  ok("[MKT.SCRIPTS.759] with no worklog, the fresh readings go to INSIGHTS_WORK_READING as they are, with no at, branch or commit",
    toInsights.type === "INSIGHTS_WORK_READING" && toInsights.records.map((one) => one.id).join() === "c,d"
      && toInsights.records.every((one) => !("at" in one) && !("branch" in one) && !("commit" in one)),
    JSON.stringify(toInsights));
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — report refresh` : `\n  all ${total} passed — report refresh`);
process.exit(failed ? 1 : 0);
