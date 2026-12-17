// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md
//           docs/02-constructs/02-support/05-analytics/05-measures.md
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
// Decided shape: workstream 042-restructure N025, work/s173-final.md § Measuring and storing and § Contracts.
//
// Measure every repo of the workspace's products and append the run to the workspace's data.
//
//     spn-devex report refresh check [--repo <repo>]     print the lines a write would append
//     spn-devex report refresh write [--repo <repo>]     append them
//
// RUN FROM THE WORKSPACE REPO, and nowhere else. It reads the product map from each product page under
// `docs/02-constructs/01-products/` (a file, or a folder's `README.md`): the Repository column of its
// `## Realized by` table, the first row being the lead repo. Each repo is a sibling folder of the workspace.
// For each repo it measures the families it can reach (coverage, tests) and lists the rest in `skipped`;
// a family it cannot measure is never guessed.
//
// `write` appends one `SPArtifactReportRun` JSON line per family to
// `content/reports/data/devex/runs/<repo>/DVX.<FAMILY>.jsonl` and one audit line to `.../runs/audit.jsonl`.
// Data is append-only and private: the developer's commit puts the lines in the workspace repo, never this
// command. It never edits a page file and never writes a number into one.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { type Action, VALUE, readWords, repositoryOf, UsageFault } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { constructsDir, docsOf } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { withOffset } from "../../lib/clock.ts";
import { foundationAbsence as testsAbsence, measure as measureTests } from "../behaviours/coverage.ts";
import { foundationAbsence as coverageAbsence, levelRows, measure as measureCoverage } from "../coverage/measure.ts";

export const describe = "measure the repos of the workspace's products and append the run lines to the workspace's data";

/** The five families of a run, and the ones this command can measure today. */
const FAMILIES = ["COVERAGE", "TESTS", "AUDIT", "CODE", "DOCS"] as const;
type Family = (typeof FAMILIES)[number];
const MEASURED: Family[] = ["COVERAGE", "TESTS"];

/** The statuses a tests report counts. */
const STATUSES = ["SUCCESS", "FAILED", "PENDING", "PLANNED"] as const;

type Counts = Record<string, number | null>;
type MeasuredRow = { label: string; matches: (name: string, second: string) => boolean; counts: Counts };
type Numbers = {
  digest: string;
  measuredAt: string | null | undefined;
  tiles: Array<{ label: string; count: number; of: number | null }>;
  states: Array<{ label: string; count: number }>;
  tables: Array<{ heading: string; rows: MeasuredRow[]; total: Counts }>;
  answers: Record<string, number>;
};

// ---------------------------------------------------------------------------- the measurements

const sum = (values: number[]): number => values.reduce((all, one) => all + one, 0);

/** A tests report's numbers, from `behaviours coverage show` and the join the coverage report counts projects by. */
function testsNumbers(root: string): Numbers {
  const result = measureTests(root) as Record<string, any>;
  type Tally = { written: number; built: number; status: Record<string, number> };
  const countsOf = (one: Tally): Counts =>
    ({ Written: one.written, Built: one.built, ...Object.fromEntries(STATUSES.map((status) => [status, one.status[status] ?? 0])) });
  const added = (all: Tally[]): Tally => ({
    written: sum(all.map((one) => one.written)), built: sum(all.map((one) => one.built)),
    status: Object.fromEntries(STATUSES.map((status) => [status, sum(all.map((one) => one.status[status] ?? 0))])),
  });
  const everything = added([...result.domains, result.wholeRepository]);

  // By tier: each tier the repository owes or names, and the rows whose Tier cell names none.
  const tiered = added(result.tiers);
  const tierRows: MeasuredRow[] = result.tiers.map((measured: any) => ({
    label: `${measured.tier[0]}${measured.tier.slice(1).toLowerCase()}`,
    matches: (name: string) => name.toUpperCase() === measured.tier,
    counts: { Runs: measured.runs.length, ...countsOf(measured) },
  }));
  const untiered: Tally = {
    written: everything.written - tiered.written, built: everything.built - tiered.built,
    status: Object.fromEntries(STATUSES.map((status) => [status, everything.status[status] - tiered.status[status]])),
  };
  if (untiered.written > 0) {
    tierRows.push({ label: "No test level", matches: (name: string) => /^no test level/i.test(name), counts: { Runs: 0, ...countsOf(untiered) } });
  }
  const runs = new Set<string>(result.tiers.flatMap((tier: any) => tier.runs.map((run: any) => run.run)));

  // Apps and Packages: a project counts the rows of the constructs it has a chapter for.
  const levels = levelRows(root, result.rows as Array<{ file: string; status: string | null }>).map((level) => ({
    path: level.path,
    row: {
      label: level.name,
      matches: (name: string) => name === level.name,
      counts: {
        Written: level.rows.length, Built: level.built.length,
        ...Object.fromEntries(STATUSES.map((status) => [status, level.rows.filter((row) => row.status === status).length])),
      } as Counts,
    },
  }));
  const levelTable = (heading: string, folder: string) => {
    const rows = levels.filter((level) => level.path.startsWith(`${folder}/`)).map((level) => level.row);
    return { heading: heading, rows: rows, total: totalOf(rows) };
  };

  return {
    digest: result.digest,
    measuredAt: result.measuredAt,
    tiles: STATUSES.map((status) => ({ label: status, count: everything.status[status], of: everything.written })),
    states: STATUSES.map((status) => ({ label: status, count: everything.status[status] })),
    answers: {},
    tables: [
      { heading: "By tier", rows: tierRows, total: { Runs: runs.size, ...countsOf(everything) } },
      { heading: "Repository", rows: repositoryRows(result, countsOf), total: countsOf(everything) },
      levelTable("Apps", "apps"),
      levelTable("Packages", "packages"),
    ],
  };
}

/** A coverage report's numbers, from `coverage measure`. */
function coverageNumbers(root: string): Numbers {
  const result = measureCoverage(root) as Record<string, any>;
  type Side = { written: { rows: number }; built: { rows: number }; proved: { rows: number } };
  const sides = (one: Side): Counts => ({
    Written: one.written.rows, Built: one.built.rows, Proved: one.proved.rows,
    "Not built": one.written.rows - one.built.rows, "Not proved": one.written.rows - one.proved.rows,
  });
  const all = result.repositoryLevel;
  const levelRow = (level: any): MeasuredRow =>
    ({ label: level.name, matches: (name: string) => name === level.name, counts: { ...sides(level), "Not written": level.builtNotStated.count } });
  const levelTable = (heading: string, levels: any[]) => {
    const rows = levels.map(levelRow);
    return { heading: heading, rows: rows, total: totalOf(rows) };
  };
  return {
    digest: result.digest,
    measuredAt: undefined,
    tiles: [
      { label: "Written", count: all.written.rows, of: null },
      { label: "Built", count: all.built.rows, of: all.written.rows },
      { label: "Proved", count: all.proved.rows, of: all.written.rows },
      { label: "Not written", count: all.builtNotStated.count, of: null },
    ],
    states: [{ label: "Proved", count: all.proved.rows }, { label: "Not proved", count: all.written.rows - all.proved.rows }],
    answers: {
      written: all.written.rows, built: all.built.rows, proved: all.proved.rows, builtNotStated: all.builtNotStated.count,
      notBuilt: all.written.rows - all.built.rows, notProved: all.written.rows - all.proved.rows,
    },
    tables: [
      // Not written counts seats in `src/`, which a domain does not have, so its cell is a dash on the page.
      { heading: "Repository", rows: repositoryRows(result, (one: Side) => ({ ...sides(one), "Not written": null })),
        total: { ...sides(all), "Not written": all.builtNotStated.count } },
      levelTable("Apps", result.apps),
      levelTable("Packages", result.packages),
    ],
  };
}

/** The Repository table's rows: one for each domain, found by its folder or its name, then the whole-repository row. */
function repositoryRows(result: Record<string, any>, countsOf: (one: any) => Counts): MeasuredRow[] {
  return [
    ...result.domains.map((domain: any) => ({
      label: domain.domain,
      matches: (name: string, second: string) => second.replace(/\/$/, "") === domain.domain || name === domain.name,
      counts: countsOf(domain),
    })),
    {
      label: "the behaviours about the whole repository",
      matches: (name: string, second: string) => /README\.md$/.test(second) || /whole repository/i.test(name),
      counts: countsOf(result.wholeRepository),
    },
  ];
}

/** A table's total row: each column summed over its rows, a column no row counts left out. */
function totalOf(rows: MeasuredRow[]): Counts {
  const total: Counts = {};
  for (const row of rows) {
    for (const [column, count] of Object.entries(row.counts)) {
      if (count !== null) total[column] = (total[column] ?? 0) + count;
    }
  }
  return total;
}
// ---------------------------------------------------------------------------- the run line

type Row = { metricCode: string; value: number; dimensions: Record<string, string> };
type Rec = { id: string; groupCode: string; severity: string; decider: string; dimensions: Record<string, string>; item: unknown };
/** SPDataItem: id and title, every other field null (support-contract-ts data/item.ts). */
type Item = { id: string; title: string; description: null; media: null; eyebrow: null; titleParts: null; descriptionParts: null; titleFacts: []; facts: []; factsPlacement: null; mediaPlacement: null; mediaAlign: null; factsDisplay: null };
const item = (id: string, title: string): Item => ({ id, title, description: null, media: null, eyebrow: null, titleParts: null, descriptionParts: null, titleFacts: [], facts: [], factsPlacement: null, mediaPlacement: null, mediaAlign: null, factsDisplay: null });
type Run = {
  reportType: Family; repo: string; commit: string; branch: string; measuredAt: string; teamsDigest: string;
  counting: Record<string, string>; caller: string; partial: boolean; rows: Row[]; records: Rec[];
  commands: string[]; scope: string; skipped: Item[];
};

/** A record holds a rule, a location and a severity, never a value: anything else is refused. */
const RECORD_KEYS = new Set(["id", "groupCode", "severity", "decider", "dimensions", "item"]);
function refuseValues(records: Rec[]): void {
  for (const record of records) {
    const extra = Object.keys(record).filter((key) => !RECORD_KEYS.has(key));
    if (extra.length > 0) throw new UsageFault(`refuses a record carrying ${extra.join(", ")}: a record holds a rule, a location and a severity, never a value.`);
  }
}

const digestOf = (value: unknown): string => `sha256:${createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16)}`;
const readJSON = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };
const git = (root: string, ...args: string[]): string => { try { return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };

/** The catalogue's metric whose field code is the code, or null. */
const metricOf = (catalogue: any, code: string): any => (catalogue?.metrics ?? []).find((metric: any) => metric?.field?.code === code) ?? null;

/** How one metric is counted: a short digest of its type, field code, aggregation, filter and unitCode. */
const countingOf = (metric: any): string =>
  digestOf({ type: metric.type ?? null, code: metric.field?.code ?? null, aggregation: metric.aggregation ?? null, filter: metric.filter ?? null, unitCode: metric.unitCode ?? null });

/** The default branch of a repo: the remote's when it has one, the local one otherwise. Returns the ref to check out and its name. */
function defaultBranch(root: string): { ref: string; name: string } | null {
  if (git(root, "remote") !== "") {
    let name = git(root, "symbolic-ref", "--short", "refs/remotes/origin/HEAD").replace(/^origin\//, "");
    if (name === "") name = /ref: refs\/heads\/(\S+)\s+HEAD/.exec(git(root, "ls-remote", "--symref", "origin", "HEAD"))?.[1] ?? "";
    if (name !== "" && git(root, "rev-parse", "--verify", `refs/remotes/origin/${name}`) !== "") return { ref: `refs/remotes/origin/${name}`, name };
  }
  for (const name of ["develop", "main", "master"]) if (git(root, "rev-parse", "--verify", `refs/heads/${name}`) !== "") return { ref: `refs/heads/${name}`, name };
  return null;
}

/** Runs `use` in a detached worktree of the default branch's head, and removes the worktree even on failure. */
function atDefaultHead<T>(root: string, use: (folder: string, commit: string, branch: string) => T): T | null {
  const head = defaultBranch(root);
  if (head === null) return null;
  const folder = join(mkdtempSync(join(tmpdir(), "spn-refresh-")), "head");
  execFileSync("git", ["-C", root, "worktree", "add", "--detach", folder, head.ref], { stdio: "ignore" });
  try {
    return use(folder, git(folder, "rev-parse", "HEAD"), head.name);
  } finally {
    try { execFileSync("git", ["-C", root, "worktree", "remove", "--force", folder], { stdio: "ignore" }); } catch { /* fall through */ }
    rmSync(dirname(folder), { recursive: true, force: true });
    try { execFileSync("git", ["-C", root, "worktree", "prune"], { stdio: "ignore" }); } catch { /* nothing to prune */ }
  }
}

/** How a run tells the lead repo from the others: the product map, read from each product page. */
function productRepos(workspace: string): string[] {
  const base = join(constructsDir(docsOf(workspace)), "01-products");
  if (!existsSync(base)) return [];
  const repos: string[] = [];
  for (const name of readdirSync(base).sort()) {
    const full = join(base, name);
    const page = statSync(full).isDirectory() ? join(full, "README.md") : full;
    if (!/\.md$/.test(page) || name === "README.md" || !existsSync(page)) continue;
    const lines = readFileSync(page, "utf8").split("\n");
    const at = lines.findIndex((line) => /^## Realized by\s*$/.test(line));
    if (at < 0) continue;
    let column = -1;
    for (const line of lines.slice(at + 1)) {
      if (/^## /.test(line)) break;
      if (!line.trim().startsWith("|")) continue;
      const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      if (column < 0) { column = cells.findIndex((cell) => /^Repository$/i.test(cell)); continue; }
      if (column < 0 || /^[-: ]+$/.test(cells[0])) continue;
      const repo = /^\[([^\]]+)\]/.exec(cells[column] ?? "")?.[1] ?? (cells[column] ?? "").replace(/`/g, "");
      if (repo && !repos.includes(repo)) repos.push(repo);
    }
  }
  return repos;
}

/** The workspace a command was run from, or the refusal naming the workspace. */
function workspaceOf(): string {
  const here = repositoryOf(process.cwd());
  if (here !== null && readJSON(join(here, "sprepo.json"))?.type === "WORKSPACE") return here;
  let named = "the workspace repo (its `sprepo.json` declares the type `WORKSPACE`)";
  if (here !== null) {
    const sibling = readdirSync(dirname(here)).find((name) => readJSON(join(dirname(here), name, "sprepo.json"))?.type === "WORKSPACE");
    if (sibling) named = `the workspace repo \`${sibling}\``;
  }
  throw new UsageFault(`runs from ${named} and nowhere else. Run it from there.`);
}

function measureRepo(root: string, repo: string, family: Family, catalogue: any, at: string, commit: string, branch: string, teamsDigest: string, caller: string, scope: string): Run {
  const run: Run = { reportType: family, repo, commit, branch, measuredAt: at, teamsDigest, counting: {}, caller, partial: false, rows: [], records: [],
    commands: [`spn-devex report refresh write --repo ${repo}`], scope, skipped: [] };
  if (!MEASURED.includes(family)) { run.skipped.push(item(family, `the ${family.toLowerCase()} measure is not reachable by this command yet`)); return run; }
  const absence = (family === "TESTS" ? testsAbsence(root) : coverageAbsence(root)) as { absence?: string } | null;
  if (absence !== null) { run.skipped.push(item(family, String(absence.absence ?? "nothing to measure here"))); return run; }
  try {
    const numbers = family === "TESTS" ? testsNumbers(root) : coverageNumbers(root);
    const code = (label: string) => `DVX.${family}.${label.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
    const missing = new Set<string>();
    const put = (label: string, value: number, dimensions: Record<string, string>) => {
      const metric = metricOf(catalogue, code(label));
      if (metric === null) { missing.add(code(label)); return; }
      run.rows.push({ metricCode: metric.field.code, value, dimensions });
      run.counting[metric.field.code] = countingOf(metric);
    };
    for (const tile of numbers.tiles) put(tile.label, tile.count, { REPO: repo });
    for (const table of numbers.tables) {
      if (table.heading !== "Apps" && table.heading !== "Packages") continue;
      for (const row of table.rows)
        for (const [column, count] of Object.entries(row.counts))
          if (count !== null) put(column, count, { REPO: repo, NODE: `${table.heading.toLowerCase()}/${row.label}` });
    }
    for (const code of missing) run.skipped.push(item(code, `the catalogue holds no metric ${code}, so it is not written`));
  } catch (error) {
    run.partial = true;
    run.skipped.push(item(family, `the measure stopped: ${(error as Error).message}`));
  }
  refuseValues(run.records);
  return run;
}

function run(args: string[], write: boolean): number {
  const words = readWords(args, { repo: VALUE });
  if (words.paths.length > 0) throw new UsageFault("takes no path; it runs from the workspace and reads the product map.");
  const workspace = workspaceOf();
  // The organization model (S181): the catalogue, the teams and each product's repositories sit in data/company/.
  const company = join(workspace, "data", "company");
  const catalogue = readJSON(join(company, "catalogue.data.json"));
  const productsDir = join(company, "products");
  const products = existsSync(productsDir)
    ? readdirSync(productsDir).filter((name) => name.endsWith(".data.json") && !name.endsWith(".catalogue.data.json")).sort()
        .map((name) => { const product = readJSON(join(productsDir, name)); return { code: product?.code ?? null, repos: product?.repos ?? [] }; })
    : [];
  // A run line is read for the teams and products as they stood when it was measured; the digest says which.
  const teamsDigest = digestOf({ teams: readJSON(join(company, "teams.data.json"))?.teams ?? [], products });
  const map = productRepos(workspace);
  const named = words.value("repo");
  if (named !== null && !map.includes(named)) { console.error(`${named}: no product page names this repo in its \`## Realized by\` table`); return 1; }
  const repos = named === null ? map : [named];
  const at = withOffset(new Date());
  const caller = git(workspace, "config", "user.name") || process.env.USER || "unknown";
  const lines: Array<{ file: string; line: unknown }> = [];
  const runs = join(workspace, "content", "reports", "data", "devex", "runs");
  const measured: string[] = [];
  for (const repo of repos) {
    const root = resolve(dirname(workspace), repo);
    if (!existsSync(join(root, "sprepo.json"))) { console.log(`! ${repo}: no sibling checkout at ${root}, so it is not measured`); continue; }
    const made = atDefaultHead(root, (folder, commit, branch) =>
      FAMILIES.map((family) => ({ file: join(runs, repo, `DVX.${family}.jsonl`), line: measureRepo(folder, repo, family, catalogue, at, commit, branch, teamsDigest, caller, repo) })));
    if (made === null) { console.log(`! ${repo}: no default branch found, so it is not measured`); continue; }
    measured.push(repo);
    lines.push(...made);
  }
  if (measured.length === 0) { console.error("no repo was measured"); return 1; }
  lines.push({ file: join(runs, "audit.jsonl"), line: { caller, at, repos: measured, command: `report refresh ${write ? "write" : "check"}` } });
  console.log(`${write ? "appending" : "would append"} ${lines.length} line(s) under ${runs}`);
  for (const one of lines) {
    console.log(`  ${one.file.slice(runs.length + 1)}: ${JSON.stringify(one.line)}`);
    if (write) { mkdirSync(dirname(one.file), { recursive: true }); appendFileSync(one.file, `${JSON.stringify(one.line)}\n`, "utf8"); }
  }
  if (write) console.log("  appended; the developer's commit puts the lines in the workspace repo");
  return 0;
}

export const actions: Record<string, Action> = {
  check: {
    describe: "print the run lines a write would append for the repos of the workspace's products",
    usage: "[--repo <repo>]",
    run: (args) => run(args, false),
  },
  write: {
    describe: "measure the repos of the workspace's products and append one run line per family, and one audit line",
    usage: "[--repo <repo>]",
    run: (args) => run(args, true),
  },
};
