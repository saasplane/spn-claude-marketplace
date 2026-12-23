// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md
//           docs/02-constructs/02-support/06-analytics/05-measures.md
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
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
import { datasetsRootOf } from "../../lib/kpis.ts";
import { KPI_METRICS, checkRows, describeNotes, ledgerReachable, ledgerRoot, ledgerRows, lastDayIn, provingRows, readLines, readReleaseTags, releaseRows } from "../../lib/work-ledger.ts";
import { foundationAbsence as testsAbsence, measure as measureTests } from "../behaviours/coverage.ts";
import { foundationAbsence as coverageAbsence, levelRows, measure as measureCoverage } from "../coverage/measure.ts";

export const describe = "measure the repos of the workspace's products and append the run lines to the workspace's data";

/** The five families of a run, and the ones this command can measure today. */
const FAMILIES = ["COVERAGE", "TESTS", "AUDIT", "CODE", "DOCS"] as const;
type Family = (typeof FAMILIES)[number];
const MEASURED: Family[] = ["COVERAGE", "TESTS"];

/** The statuses a tests report counts, and the ones a record is written for. */
const STATUSES = ["SUCCESS", "FAILED", "PENDING", "PLANNED"] as const;
const OPEN_STATUSES = ["FAILED", "PENDING", "PLANNED"] as const;

/** The tiers in the order a ladder climbs them, and each one's plain line. */
const TIER_LADDER = ["UNIT", "COMPONENT", "INTEGRATION", "CONTRACT", "JOURNEY"];
const TIER_LINES: Record<string, string> = {
  UNIT: "one piece on its own", COMPONENT: "a screen piece in a browser", INTEGRATION: "several pieces working together",
  JOURNEY: "a whole journey", CONTRACT: "a published interface",
};

type Counts = Record<string, number | null>;
type Labels = Record<string, string> | null;
type MeasuredRow = { member: string; labels: Labels; counts: Counts };
/** One table of a page: its dimension, its rows, and its own total row under the member it is read by. */
type Table = { dimension: string; rows: MeasuredRow[]; total: MeasuredRow };
type Source = { code: string; kind: string; tool: string; version: string | null; command: string };
type Group = { count: string | null; count2: string | null; facts: Record<string, number> | null };
type Numbers = {
  digest: string;
  repo: Counts;
  tables: Table[];
  records: Rec[];
  source: Source;
  groups: Record<string, Group>;
  reasons: Record<string, string>;
};

// ---------------------------------------------------------------------------- the records

type Rec = {
  id: string; groupCode: string; severity: string; decider: string; dimensions: Record<string, string>; item: Item;
  where: { path: string; line: number | null; count: number | null } | null;
  gap: string | null; state: string | null; reason: string | null; link: string | null; facts: string[] | null;
};

/** Each cause a record stands under, with the unit a page counts it in and why the decider may close it. */
const CAUSES: Record<string, { short: string; group: Group; reason: string }> = {
  "FAILED: a test of the behaviour fails": { short: "FAIL", group: { count: "{n} behaviour(s)", count2: "{n} behaviour(s)", facts: null },
    reason: "a failing test is fixed in the code or the test it names, and the row states the level it owes" },
  "PENDING: a test exists and has not run": { short: "PEND", group: { count: "{n} behaviour(s)", count2: "{n} behaviour(s)", facts: null },
    reason: "writing the missing test or running the skipped one is local, and a rule states the level it owes" },
  "PLANNED: no test names the behaviour": { short: "PLAN", group: { count: "{n} behaviour(s)", count2: "{n} behaviour(s)", facts: null },
    reason: "writing the missing test or running the skipped one is local, and a rule states the level it owes" },
  "Not built: a Where path resolves to nothing": { short: "BUILT", group: { count: "{n} path(s), behind {behind} behaviour(s)", count2: "{n} path(s)", facts: null },
    reason: "a Where row whose path resolves to nothing is closed by correcting the row or building the seat; no consumer changes" },
  "Not proved: no passing test at its own level": { short: "PROV", group: { count: "{n} behaviour(s)", count2: "{n} behaviour(s)", facts: null },
    reason: "writing the missing test, or running the one that was skipped, is local and a rule states it" },
  "Not proved: whole repository": { short: "WHOL", group: { count: "{n} behaviour(s)", count2: null, facts: null },
    reason: "a behaviour about the whole repository is proved by a test of the whole, which a rule states" },
  "Not written: a file or folder in `src/` that no design topic names": { short: "WRIT", group: { count: "{n} file(s) and folder(s)", count2: "{n} seat(s)", facts: null },
    reason: "a Where row for a built seat is closed by the agent; no code changes" },
  "Where rows that name a whole folder": { short: "WHER", group: { count: "{n} row(s)", count2: null, facts: null },
    reason: "a Where row that names a layer folder is closed by naming the files in it; no code changes" },
  "Ids used twice": { short: "DUPL", group: { count: "{n} id(s)", count2: null, facts: null },
    reason: "giving a row an id of its own is local and the book states it" },
};
const TEST_CAUSE: Record<string, string> = {
  FAILED: "FAILED: a test of the behaviour fails", PENDING: "PENDING: a test exists and has not run", PLANNED: "PLANNED: no test names the behaviour",
};
const TEST_SENTENCE: Record<string, string> = {
  FAILED: "A test of it fails.", PENDING: "A test exists and has not run.", PLANNED: "No test names it yet.",
};

/** Writes the records of one family, numbering each cause's records from 001 and keeping the causes it used. */
function recordWriter(family: string, repo: string) {
  const records: Rec[] = [];
  const numbers = new Map<string, number>();
  const add = (gap: string, one: { title: string; dimensions: Record<string, string>; where: Rec["where"]; state: string; severity?: string; facts: string[] }) => {
    const short = CAUSES[gap]?.short ?? "FIND";
    const next = (numbers.get(short) ?? 0) + 1;
    numbers.set(short, next);
    const id = `${family === "TESTS" ? "TESTS" : "COV"}.${short}.${String(next).padStart(3, "0")}`;
    records.push({
      id, groupCode: "DEVEX", severity: one.severity ?? "FAIR", decider: "AGENT", dimensions: { REPO: repo, ...one.dimensions },
      item: item(id, one.title), where: one.where, gap, state: one.state, reason: null, link: null, facts: one.facts,
    });
  };
  const used = () => {
    const gaps = [...new Set(records.map((one) => one.gap as string))];
    return {
      groups: Object.fromEntries(gaps.map((gap) => [gap, { ...(CAUSES[gap]?.group ?? { count: null, count2: null, facts: null }) }])),
      reasons: Object.fromEntries(gaps.map((gap) => [gap, CAUSES[gap]?.reason ?? "the measure names it, and the decider closes it"])),
    };
  };
  return { records, add, used };
}

/** The sentence a row promises: its persona and what it does. */
const promise = (row: { who?: string; does?: string }): string =>
  `A row promises that ${row.who ? `a ${row.who.toLowerCase()}` : "someone"} ${row.does ?? "does what it names"}.`;

/** A duplicate-id finding as a record of its own, or null for any other finding. */
const duplicateOf = (message: string): string | null => /^(\S+) is declared by \d+ rows/.exec(message)?.[1] ?? null;

// ---------------------------------------------------------------------------- the measurements

const sum = (values: number[]): number => values.reduce((all, one) => all + one, 0);
const kindOf = (root: string, path: string): string => readJSON(join(root, path, "spkind.json"))?.kind ?? "UNDECLARED";
const tablesOf = (levels: Array<{ path: string } & MeasuredRow>, folder: string, noun: string): Table => {
  const rows = levels.filter((level) => level.path.startsWith(`${folder}/`)).map(({ member, labels, counts }) => ({ member, labels, counts }));
  return { dimension: "NODE", rows, total: { member: `TOTAL.${folder.toUpperCase()}`, labels: { NAME: `All ${rows.length} ${noun}` }, counts: totalOf(rows) } };
};

/** A tests report's numbers and records, from `behaviours coverage show` and the join the coverage report counts projects by. */
function testsNumbers(root: string, repo: string): Numbers {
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
    member: measured.tier, labels: { NAME: measured.tier, TIER: TIER_LINES[measured.tier] ?? measured.tier.toLowerCase() },
    counts: { Runs: measured.runs.length, ...countsOf(measured) },
  }));
  const untiered: Tally = {
    written: everything.written - tiered.written, built: everything.built - tiered.built,
    status: Object.fromEntries(STATUSES.map((status) => [status, everything.status[status] - tiered.status[status]])),
  };
  if (untiered.written > 0) tierRows.push({ member: "NONE", labels: { NAME: "NONE", TIER: "a row that names no level" }, counts: { Runs: 0, ...countsOf(untiered) } });
  const runs = new Set<string>(result.tiers.flatMap((tier: any) => tier.runs.map((run: any) => run.run)));
  const total: Counts = { Runs: runs.size, ...countsOf(everything) };

  // Apps and Packages: a project counts the rows of the constructs it has a chapter for, and names the tiers it owes.
  const tiersOf = (path: string): string =>
    TIER_LADDER.filter((tier) => result.tiers.some((one: any) => one.tier === tier && (one.owedBy ?? []).some((owner: string) => owner === path || owner.startsWith(`${path}/`))))
      .map((tier) => tier.toLowerCase()).join(" · ");
  const rows = result.rows as Array<{ id: string; file: string; status: string | null; tier: string; who: string; does: string; run: string | null }>;
  const levels = levelRows(root, rows);
  const nodeOf = new Map<string, string>();
  for (const level of levels) for (const row of level.rows) if (!nodeOf.has(row.id)) nodeOf.set(row.id, level.name);
  const levelTable = levels.map((level) => {
    const tiers = tiersOf(level.path);
    return {
      path: level.path, member: level.path,
      labels: { NAME: level.name, NODE: tiers === "" ? kindOf(root, level.path) : `${kindOf(root, level.path)} - ${tiers}` },
      counts: {
        Written: level.rows.length, Built: level.built.length,
        ...Object.fromEntries(STATUSES.map((status) => [status, level.rows.filter((row) => row.status === status).length])),
      } as Counts,
    };
  });

  // Records: one for each row a test has not yet proved, FAILED first.
  const writer = recordWriter("TESTS", repo);
  for (const status of OPEN_STATUSES) {
    for (const row of rows.filter((one) => one.status === status)) {
      const node = nodeOf.get(row.id) ?? null;
      const tier = TIER_LADDER.includes(String(row.tier).toUpperCase()) ? String(row.tier).toUpperCase() : "NONE";
      writer.add(TEST_CAUSE[status], {
        title: `${promise(row)} ${TEST_SENTENCE[status]}`,
        dimensions: { ...(node === null ? {} : { NODE: node }), TIER: tier, CHECK: row.id },
        where: { path: row.id, line: null, count: null }, state: status, severity: status === "FAILED" ? "POOR" : "FAIR",
        facts: [...(node === null ? [] : [node]), tier, status, row.run ? `cites ${row.run}` : "cites no run"],
      });
    }
  }

  return {
    digest: result.digest,
    repo: total,
    tables: [
      { dimension: "TIER", rows: tierRows, total: { member: "TOTAL", labels: { NAME: "All tiers" }, counts: total } },
      { dimension: "DOMAIN", rows: repositoryRows(result, countsOf), total: { member: "TOTAL", labels: { NAME: "All behaviours" }, counts: countsOf(everything) } },
      tablesOf(levelTable, "apps", "apps"),
      tablesOf(levelTable, "packages", "packages"),
    ],
    records: writer.records,
    source: { code: "TESTS", kind: "tests", tool: "spn-devex", version: null, command: "spn-devex behaviours coverage show . --json" },
    ...writer.used(),
  };
}

/** A coverage report's numbers and records, from `coverage measure`. */
function coverageNumbers(root: string, repo: string): Numbers {
  const result = measureCoverage(root) as Record<string, any>;
  type Side = { written: { rows: number }; built: { rows: number }; proved: { rows: number } };
  const sides = (one: Side): Counts => ({
    Written: one.written.rows, Built: one.built.rows, Proved: one.proved.rows,
    "Not built": one.written.rows - one.built.rows, "Not proved": one.written.rows - one.proved.rows,
  });
  const all = result.repositoryLevel;
  const levels = [...result.apps, ...result.packages];
  const levelTable = levels.map((level: any) => ({
    path: level.path, member: level.path, labels: { NAME: level.name, NODE: level.kind ?? kindOf(root, level.path) },
    counts: { ...sides(level), "Not written": level.builtNotStated.count } as Counts,
  }));

  // The rows behind each id, for the sentence a record says; read once, from the tests measure.
  let rows: Array<{ id: string; file: string; tier: string; who: string; does: string; status: string | null }> = [];
  try { rows = (measureTests(root) as Record<string, any>).rows ?? []; } catch { /* a record then names its id alone */ }
  const rowOf = new Map(rows.map((row) => [row.id, row]));

  const writer = recordWriter("COVERAGE", repo);
  const notBuilt = "Not built: a Where path resolves to nothing";
  for (const level of levels) {
    for (const missing of level.statedNotBuilt?.items ?? []) {
      // A topic with no Where section, or one that declares no code, names no path: the record is the topic itself.
      if (missing.path === undefined) {
        writer.add("Not built: a design topic states no code", {
          title: `The design topic \`${missing.construct}\` ${missing.reason === "the chapter has no `## Where` section" ? "has no Where section" : "declares no code in its Where section"}, so nothing in \`${level.name}/\` is built for it.`,
          dimensions: { NODE: level.name, CHECK: "Where table" }, where: { path: missing.chapter ?? missing.construct, line: null, count: null }, state: "WARN",
          facts: ["Not built", level.name, missing.construct],
        });
        continue;
      }
      writer.add(notBuilt, {
        title: `The design topic \`${missing.construct}\` names \`${missing.path}\` in its Where table, and it does not exist in \`${level.name}/\`.`,
        dimensions: { NODE: level.name, CHECK: "Where table" }, where: { path: missing.path, line: null, count: null }, state: "WARN",
        facts: ["Not built", level.name, missing.construct],
      });
    }
  }
  for (const level of levels) {
    for (const id of level.builtNotProved?.ids ?? []) {
      const row = rowOf.get(id);
      const tier = row && TIER_LADDER.includes(String(row.tier).toUpperCase()) ? String(row.tier).toUpperCase() : "NONE";
      writer.add("Not proved: no passing test at its own level", {
        title: `${row ? promise(row) : `${id} is built.`} No passing test at its own level proves it.`,
        dimensions: { NODE: level.name, TIER: tier, CHECK: id }, where: { path: id, line: null, count: null }, state: "WARN",
        facts: ["Not proved", level.name, tier],
      });
    }
  }
  const wholeFiles = new Set<string>((result.wholeRepository?.files ?? []) as string[]);
  for (const row of rows.filter((one) => wholeFiles.has(one.file) && one.status !== "SUCCESS" && one.status !== "MANUAL")) {
    writer.add("Not proved: whole repository", {
      title: `${promise(row)} No passing test proves it.`, dimensions: { CHECK: row.id },
      where: { path: row.id, line: null, count: null }, state: "WARN", facts: ["Not proved", "whole repository"],
    });
  }
  for (const level of levels) {
    for (const seat of level.builtNotStated?.seats ?? []) {
      writer.add("Not written: a file or folder in `src/` that no design topic names", {
        title: `\`${seat.seat}\` is built in \`${level.name}/\`, and no design topic names it in a Where table.`,
        dimensions: { NODE: level.name, CHECK: "Where table" }, where: { path: seat.seat, line: null, count: null }, state: "WARN",
        facts: ["Not written", level.name, seat.proved ? "proved" : "not proved"],
      });
    }
  }
  for (const level of levels) {
    for (const folder of level.declaresNothing ?? []) {
      writer.add("Where rows that name a whole folder", {
        title: `The design topic \`${folder.chapter}\` names \`${folder.path}\`, a whole folder, in its Where table, so it states no seat in \`${level.name}/\`.`,
        dimensions: { NODE: level.name, CHECK: "Where table" }, where: { path: folder.path, line: null, count: null }, state: "WARN",
        facts: ["Where row", level.name, folder.chapter],
      });
    }
  }
  for (const finding of result.findings ?? []) {
    const id = duplicateOf(String(finding.message));
    if (id === null) continue;
    writer.add("Ids used twice", {
      title: String(finding.message), dimensions: { CHECK: id }, where: { path: String(finding.file), line: null, count: null }, state: "WARN",
      facts: ["Ids used twice", id],
    });
  }
  const used = writer.used();
  if (used.groups[notBuilt]) used.groups[notBuilt].facts = { behind: all.written.rows - all.built.rows };

  return {
    digest: result.digest,
    repo: { ...sides(all), "Not written": all.builtNotStated.count },
    tables: [
      // Not written counts seats in `src/`, which a domain does not have, so a domain's row leaves it out.
      { dimension: "DOMAIN", rows: repositoryRows(result, sides), total: { member: "TOTAL", labels: { NAME: "All behaviours" }, counts: sides(all) } },
      tablesOf(levelTable, "apps", "apps"),
      tablesOf(levelTable, "packages", "packages"),
    ],
    records: writer.records,
    source: { code: "COVERAGE", kind: "coverage", tool: "spn-devex", version: null, command: "spn-devex coverage measure . --json" },
    ...used,
  };
}

/** The Repository table's rows: one for each domain, by its folder, then the whole repository as the member REPOSITORY. */
function repositoryRows(result: Record<string, any>, countsOf: (one: any) => Counts): MeasuredRow[] {
  const files = ((result.wholeRepository?.files ?? []) as string[]).map((file) => file.replace(/^docs\//, ""));
  return [
    ...result.domains.map((domain: any) => ({
      member: domain.domain, labels: { NAME: domain.name, DOMAIN: `${domain.domain}/` }, counts: countsOf(domain),
    })),
    { member: "REPOSITORY", labels: { NAME: "Whole repository", DOMAIN: files.join(" · ") || "the whole repository" }, counts: countsOf(result.wholeRepository) },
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

type Row = { metricCode: string; value: number; dimensions: Record<string, string>; labels: Labels };
/** SPDataItem: id and title, every other field null (support-contract-ts data/item.ts). */
type Item = { id: string; title: string; description: null; media: null; eyebrow: null; titleParts: null; descriptionParts: null; titleFacts: []; facts: []; factsPlacement: null; mediaPlacement: null; mediaAlign: null; factsDisplay: null };
const item = (id: string, title: string): Item => ({ id, title, description: null, media: null, eyebrow: null, titleParts: null, descriptionParts: null, titleFacts: [], facts: [], factsPlacement: null, mediaPlacement: null, mediaAlign: null, factsDisplay: null });
type Run = {
  reportType: Family; repo: string; commit: string; branch: string; measuredAt: string; teamsDigest: string;
  counting: Record<string, string>; caller: string; partial: boolean; rows: Row[]; records: Rec[];
  commands: string[]; scope: string; skipped: Item[];
  source: Source | null; facts: Record<string, string> | null; reasons: Record<string, string> | null; groups: Record<string, Group> | null;
};

/** A record holds a rule, a location, a severity and words, never a value: a field the contract does not name is refused,
 *  and the one number it may carry is `where.count`. */
const RECORD_KEYS = new Set(["id", "groupCode", "severity", "decider", "dimensions", "item", "where", "gap", "state", "reason", "link", "facts"]);
function refuseValues(records: Rec[]): void {
  for (const record of records) {
    const extra = Object.keys(record).filter((key) => !RECORD_KEYS.has(key));
    if (extra.length > 0) throw new UsageFault(`refuses a record carrying ${extra.join(", ")}: a record holds a rule, a location and a severity, never a value.`);
    if ((record.facts ?? []).some((fact) => typeof fact !== "string")) throw new UsageFault(`refuses record ${record.id}: its facts are words, never a value.`);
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
    commands: [`spn-devex report refresh write --repo ${repo}`], scope, skipped: [], source: null, facts: null, reasons: null, groups: null };
  if (!MEASURED.includes(family)) { run.skipped.push(item(family, `the ${family.toLowerCase()} measure is not reachable by this command yet`)); return run; }
  const absence = (family === "TESTS" ? testsAbsence(root) : coverageAbsence(root)) as { absence?: string } | null;
  if (absence !== null) { run.skipped.push(item(family, String(absence.absence ?? "nothing to measure here"))); return run; }
  try {
    const numbers = family === "TESTS" ? testsNumbers(root, repo) : coverageNumbers(root, repo);
    const code = (label: string) => `DVX.${family}.${label.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
    const missing = new Set<string>();
    const put = (label: string, value: number, dimensions: Record<string, string>, labels: Labels) => {
      const metric = metricOf(catalogue, code(label));
      if (metric === null) { missing.add(code(label)); return; }
      run.rows.push({ metricCode: metric.field.code, value, dimensions, labels });
      run.counting[metric.field.code] = countingOf(metric);
    };
    const putAll = (counts: Counts, dimensions: Record<string, string>, labels: Labels) => {
      for (const [column, count] of Object.entries(counts)) if (count !== null) put(column, count, dimensions, labels);
    };
    putAll(numbers.repo, { REPO: repo }, null);
    for (const table of numbers.tables) {
      for (const row of [...table.rows, table.total]) putAll(row.counts, { REPO: repo, [table.dimension]: row.member }, row.labels);
    }
    for (const code of missing) run.skipped.push(item(code, `the catalogue holds no metric ${code}, so it is not written`));
    run.source = numbers.source;
    run.records = numbers.records;
    run.groups = numbers.groups;
    run.reasons = numbers.reasons;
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
  // The organization model: the catalogue, the teams and each product's repositories sit in the records of the private
  // `data/datasets/<org>-workspace/` dataset (the one dataset folder whose name ends in `-workspace`).
  const dataDir = datasetsRootOf(workspace);
  const datasetName = existsSync(dataDir) ? readdirSync(dataDir).filter((name) => name.endsWith("-workspace") && existsSync(join(dataDir, name, "records"))).sort()[0] : undefined;
  const records = join(dataDir, datasetName ?? "-workspace", "records");
  const catalogue = readJSON(join(records, "catalogue.json"));
  const productsDir = join(records, "products");
  const products = existsSync(productsDir)
    ? readdirSync(productsDir).filter((name) => name.endsWith(".json") && !name.endsWith(".catalogue.json")).sort()
        .map((name) => { const product = readJSON(join(productsDir, name)); return { code: product?.code ?? null, repos: product?.repos ?? [] }; })
    : [];
  // A run line is read for the teams and products as they stood when it was measured; the digest says which.
  const teamsDigest = digestOf({ teams: readJSON(join(records, "teams.json"))?.teams ?? [], products });
  const map = productRepos(workspace);
  const named = words.value("repo");
  if (named !== null && !map.includes(named)) { console.error(`${named}: no product page names this repo in its \`## Realized by\` table`); return 1; }
  const repos = named === null ? map : [named];
  const at = withOffset(new Date());
  const caller = git(workspace, "config", "user.name") || process.env.USER || "unknown";
  const lines: Array<{ file: string; line: unknown }> = [];
  const runs = join(workspace, "content", "reports", "data", "devex", "runs");
  const measured: string[] = [];
  const roots: string[] = [];
  for (const repo of repos) {
    const root = resolve(dirname(workspace), repo);
    if (!existsSync(join(root, "sprepo.json"))) { console.log(`! ${repo}: no sibling checkout at ${root}, so it is not measured`); continue; }
    const made = atDefaultHead(root, (folder, commit, branch) =>
      FAMILIES.map((family) => ({ file: join(runs, repo, `DVX.${family}.jsonl`), line: measureRepo(folder, repo, family, catalogue, at, commit, branch, teamsDigest, caller, repo) })));
    if (made === null) { console.log(`! ${repo}: no default branch found, so it is not measured`); continue; }
    measured.push(repo);
    roots.push(root);
    lines.push(...made);
  }
  if (measured.length === 0) { console.error("no repo was measured"); return 1; }
  lines.push({ file: join(runs, "audit.jsonl"), line: { caller, at, repos: measured, command: `report refresh ${write ? "write" : "check"}` } });
  // THE TIME LEDGER, `DVX.WORK`: the days of the hooks' telemetry after the last day the file holds, written only where the Support checkout reads them.
  // The ledger and the Support checkout sit at the workspace root, one folder above the workspace repository, found the way every command finds it.
  // Beside the ledger's rows go the KPI readings that the ledger and the release tags answer (`KPI_METRICS`); a KPI with no such source writes nothing.
  const workFile = join(workspace, "content", "reports", "data", "devex", "work", "DVX.WORK.jsonl");
  const ledgerFolder = ledgerRoot(workspace);
  const unreachable = ledgerReachable(workspace) ?? (ledgerFolder === null ? "no workspace root (a folder with the workspace's `.spndevex`) above the workspace repository, so there is no ledger to read" : null);
  const workNotes: string[] = [];
  if (unreachable !== null || ledgerFolder === null) workNotes.push(`! DVX.WORK: not written; ${unreachable}`);
  else {
    const today = at.slice(0, 10), after = lastDayIn(workFile);
    const all = ledgerRows(readLines(ledgerFolder));
    const fresh = all.rows.filter((row) => row.dimensions.DAY < today && (after === null || row.dimensions.DAY > after));
    const refused = checkRows(fresh);
    if (refused.length) workNotes.push(`! DVX.WORK: not written; ${refused[0]}`);
    else if (fresh.length) {
      const note = describeNotes(all.notes);
      lines.push({ file: workFile, line: { source: "DVX.WORK", measuredAt: at, caller, rows: fresh, note } });
    } else workNotes.push("! DVX.WORK: no finished day to add");
    const last = (code: string) => lastDayIn(workFile, [code]);
    const kpis = [
      ...releaseRows(readReleaseTags(roots), { releases: last("KPI.RELEASES"), rework: last("KPI.REWORK") }, today),
      ...provingRows(all.rows.filter((row) => row.dimensions.DAY < today), last("KPI.PROVING_SHARE")),
    ];
    const bad = checkRows(kpis);
    if (bad.length) workNotes.push(`! DVX.WORK: KPI readings not written; ${bad[0]}`);
    else if (kpis.length) lines.push({ file: workFile, line: { source: "DVX.WORK", measuredAt: at, caller, rows: kpis, note: `KPI readings from the ledger and the release tags: ${KPI_METRICS.filter((code) => kpis.some((row) => row.metricCode === code)).join(", ")}` } });
    const unread = KPI_METRICS.filter((code) => !kpis.some((row) => row.metricCode === code) && last(code) === null);
    if (unread.length) workNotes.push(`! DVX.WORK: no reading yet for ${unread.join(", ")}; they stay "Not measured yet"`);
  }
  console.log(`${write ? "appending" : "would append"} ${lines.length} line(s) under ${runs}`);
  for (const one of lines) {
    console.log(`  ${one.file.startsWith(runs) ? one.file.slice(runs.length + 1) : one.file.slice(workspace.length + 1)}: ${JSON.stringify(one.line)}`);
    if (write) { mkdirSync(dirname(one.file), { recursive: true }); appendFileSync(one.file, `${JSON.stringify(one.line)}\n`, "utf8"); }
  }
  for (const note of workNotes) console.log(note);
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
