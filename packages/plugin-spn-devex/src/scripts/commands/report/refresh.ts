// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md
//           docs/02-constructs/02-support/06-analytics/05-measures.md
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
// Decided shape: workstream 042-restructure N031, notes/N031/work/insights-units-map.md (the report families and the test run report).
//
// Measure every repo of the workspace's products and prepare the readings for the workspace's insights dataset.
//
//     spn-devex report refresh check [--repo <repo>]     print the records a write would batch
//     spn-devex report refresh write [--repo <repo>]     write the batches and print the commands that append them
//
// RUN FROM THE WORKSPACE REPO, and nowhere else. It reads the product map from each product page under
// `docs/02-constructs/01-products/` (a file, or a folder's `README.md`): the Repository column of its
// `## Realized by` table, the first row being the lead repo. Each repo is a sibling folder of the workspace.
// The report families are PROGRESS, SETUP, CODE and DOCS; it measures the one it can reach (PROGRESS: what is written, built and
// proved) and lists the rest in `skipped`; a family it cannot measure is never guessed.
//
// `write` computes every reading for the workspace's `<org>-insights` dataset and writes one JSONL batch per record type to a scratch folder
// (the OS temp folder, never a repository), then PRINTS the commands that append them, in order:
// `spnutils data record append <dataset> <RECORD_TYPE> --file <batch>`. The command never starts `spnutils`, and writes no
// file of the dataset, no `content/reports/` and no JSONL line there; the agent runs each printed command (the report skill's step), then
// `spnutils data validate <dataset>`. The record types:
//   INSIGHTS_REPORT_RUN       one for each repo and family;
//   INSIGHTS_REFRESH          one for the run;
//   INSIGHTS_WORK_READING     one person's finished day on a workstream, a deliverable and a stage (`DVX.WORK`), where the workspace holds no worklog;
//   WORKLOG_ENTRY             the same day in the worklog dataset (`<org>-worklog`, `spn-worklog`) where one defines it, with the
//                             moment, branch and commit of the workspace it was written from;
//   INSIGHTS_KPI_READING      one for each KPI and finished day the ledger and the release tags answer;
//   INSIGHTS_DELIVERY_READING the releases of each repo (`DVX.DELIVERY`);
//   each reading carries the `audience` its KPI's catalogue entry names (`WORKSPACE_KPI` of the workspace dataset, read through
//   Support's provider; null where the entry names none) and its `buildOrigin`, null for all of these: they read the ledger and the
//   release tags, never a build, so none is a local build counted as a release (RULE.DEVEX.FUNCTION.138, .141, .142);
//   INSIGHTS_RELEASE          each release tag a repo holds, with the cold run that proved it where one was kept;
//   INSIGHTS_TEST_RUN         one for each `repo prove` run file that carries a stamp, built from that file alone.
// A record whose id the dataset already holds is left out, so a second refresh has only what is new; with nothing new it writes nothing and says so. Data is append-only and
// private: the developer's commit puts the records in the workspace repo, never this command. It never edits a page file and never
// writes a number into one.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { type Action, VALUE, readWords, repositoryOf, UsageFault } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { constructsDir, docsOf } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { withOffset } from "../../lib/clock.ts";
import { KPI_METRICS, checkRows, describeNotes, ledgerReachable, ledgerRoot, ledgerRows, provingRows, readLines, readReleaseTags, releaseRows } from "../../lib/work-ledger.ts";
import { datasetDeliveryRows, datasetWorkReadings, machineWorkReadings } from "../../lib/usage-rows.ts";
import { recordsOf } from "../../lib/order-records.ts";
import { audienceOfSource, datasetDefining, datasetsRootOf, kpiCollectors, workspaceRecords } from "../../lib/kpis.ts";
import { currentPerson } from "../../lib/person.ts";
import { PROVED_BY_HAND, withManualProofs } from "../../lib/manual-proofs.ts";
import { foundationAbsence as testsAbsence, measure as measureTests } from "../behaviours/coverage.ts";
import { foundationAbsence as coverageAbsence, levelRows, measure as measureCoverage } from "../coverage/measure.ts";

export const describe = "measure the repos of the workspace's products and write the readings for the workspace's insights dataset as batches, printing the commands that append them";

/** The four report families of a run (the Test run report is its own record, one for each prove run), and the ones this command can measure today. */
const FAMILIES = ["PROGRESS", "SETUP", "CODE", "DOCS"] as const;
type Family = (typeof FAMILIES)[number];
const MEASURED: Family[] = ["PROGRESS"];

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
/** A cause's words: how its count is said, on its own line and under it. */
type GroupWords = { count: string | null; count2: string | null; facts: Record<string, number> | null };
/** A cause as the run line keeps it: its words, how many records it has, their state, and how many each project has. A page draws its folds from these where the records are not at hand. */
type Group = GroupWords & { findings: number; state: string | null; members: Record<string, number> | null };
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
const CAUSES: Record<string, { short: string; group: GroupWords; reason: string }> = {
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
  [PROVED_BY_HAND]: { short: "HAND", group: { count: "{n} behaviour(s)", count2: "{n} behaviour(s)", facts: null },
    reason: "a proof made by hand is kept by the person who made it, who says where it was made and why it holds; a measured run does not close it" },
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
    const id = `${family === "PROGRESS" ? "PROG" : family}.${short}.${String(next).padStart(3, "0")}`;
    records.push({
      id, groupCode: "DEVEX", severity: one.severity ?? "FAIR", decider: "AGENT", dimensions: { REPO: repo, ...one.dimensions },
      item: item(id, one.title), where: one.where, gap, state: one.state, reason: null, link: null, facts: one.facts,
    });
  };
  const used = () => {
    const gaps = [...new Set(records.map((one) => one.gap as string))];
    const groupOf = (gap: string): Group => {
      const held = records.filter((one) => one.gap === gap);
      // Counted by project, the dimension a progress report folds by once more; a record of no project is in `findings` alone.
      const members: Record<string, number> = {};
      for (const { dimensions } of held) if (dimensions.NODE) members[dimensions.NODE] = (members[dimensions.NODE] ?? 0) + 1;
      return {
        ...(CAUSES[gap]?.group ?? { count: null, count2: null, facts: null }),
        findings: held.length,
        state: (held.find((one) => /^FAIL/.test(one.state ?? "")) ?? held[0])?.state ?? null,
        members: Object.keys(members).length === 0 ? null : members,
      };
    };
    return {
      groups: Object.fromEntries(gaps.map((gap) => [gap, groupOf(gap)])),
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
const kindOf = (root: string, path: string): string => readJSON(join(root, path, "spn.apps.kind.json"))?.mtype ?? "UNDECLARED";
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
  const writer = recordWriter("PROGRESS", repo);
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

  const writer = recordWriter("PROGRESS", repo);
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
  const repos: string[] = [];
  for (const name of existsSync(base) ? readdirSync(base).sort() : []) {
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
  // A repository that belongs to no product (the devex repo, the workspace) has no product page, but the company data lists it: the map is every active repo there too.
  for (const repo of companyRepos(workspace)) if (!repos.includes(repo)) repos.push(repo);
  return repos;
}

/** The active repositories of the organization's company data: the records of the workspace dataset (the one that defines `WORKSPACE_REPO`), `workspace-repo.json` or a `repos/` folder. */
function companyRepos(workspace: string): string[] {
  const out: string[] = [];
  const base = datasetsRootOf(workspace);
  const found = datasetDefining(base, "WORKSPACE_REPO");
  if (found === null) return out;
  const rows = readJSON(join(base, found, "records", "workspace-repo.json"));
  for (const row of Array.isArray(rows) ? rows : []) if (row?.isActive !== false && typeof row?.id === "string" && !out.includes(row.id)) out.push(row.id);
  return out;
}

/**
 * A progress report's numbers and records: how much is written, built and proved (`coverage measure`), and beside them the behaviours
 * a test fails, has not run, or does not name (`behaviours coverage show`), each as the records of one family.
 */
function progressNumbers(root: string, repo: string): Numbers {
  const coverage = coverageNumbers(root, repo);
  let tests: Numbers | null = null;
  if (testsAbsence(root) === null) { try { tests = testsNumbers(root, repo); } catch { /* the tests measure is the second source: progress stands without it */ } }
  if (tests === null) return coverage;
  const open = Object.fromEntries(OPEN_STATUSES.map((status) => [status, tests.repo[status] ?? 0]));
  return {
    ...coverage,
    repo: { ...coverage.repo, ...open },
    records: [...coverage.records, ...tests.records],
    groups: { ...coverage.groups, ...tests.groups },
    reasons: { ...coverage.reasons, ...tests.reasons },
    source: { ...coverage.source, code: "PROGRESS", kind: "progress", command: `${coverage.source.command} && ${tests.source.command}` },
  };
}

/** The workspace a command was run from, or the refusal naming the workspace. */
function workspaceOf(): string {
  const here = repositoryOf(process.cwd());
  if (here !== null && readJSON(join(here, "spn.devex.repo.json"))?.mtype === "WORKSPACE") return here;
  let named = "the workspace repo (its `spn.devex.repo.json` says the mtype `WORKSPACE`)";
  if (here !== null) {
    const sibling = readdirSync(dirname(here)).find((name) => readJSON(join(dirname(here), name, "spn.devex.repo.json"))?.mtype === "WORKSPACE");
    if (sibling) named = `the workspace repo \`${sibling}\``;
  }
  throw new UsageFault(`runs from ${named} and nowhere else. Run it from there.`);
}

function measureRepo(root: string, repo: string, family: Family, catalogue: any, at: string, commit: string, branch: string, teamsDigest: string, caller: string, scope: string): Run {
  const run: Run = { reportType: family, repo, commit, branch, measuredAt: at, teamsDigest, counting: {}, caller, partial: false, rows: [], records: [],
    commands: [`spn-devex report refresh write --repo ${repo}`], scope, skipped: [], source: null, facts: null, reasons: null, groups: null };
  if (!MEASURED.includes(family)) { run.skipped.push(item(family, `the ${family.toLowerCase()} measure is not reachable by this command yet`)); return run; }
  const absence = coverageAbsence(root) as { absence?: string } | null;
  if (absence !== null) { run.skipped.push(item(family, String(absence.absence ?? "nothing to measure here"))); return run; }
  try {
    const numbers = progressNumbers(root, repo);
    const code = (label: string) => `DVX.${family}.${label.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
    const missing = new Set<string>();
    const put = (label: string, value: number, dimensions: Record<string, string>, labels: Labels) => {
      // A measure the catalogue does not hold yet is still read: its counting rule is then the code alone.
      const metric = metricOf(catalogue, code(label));
      if (metric === null) missing.add(code(label));
      run.rows.push({ metricCode: code(label), value, dimensions, labels });
      run.counting[code(label)] = metric === null ? digestOf({ code: code(label) }) : countingOf(metric);
    };
    const putAll = (counts: Counts, dimensions: Record<string, string>, labels: Labels) => {
      for (const [column, count] of Object.entries(counts)) if (count !== null) put(column, count, dimensions, labels);
    };
    putAll(numbers.repo, { REPO: repo }, null);
    for (const table of numbers.tables) {
      for (const row of [...table.rows, table.total]) putAll(row.counts, { REPO: repo, [table.dimension]: row.member }, row.labels);
    }
    if (missing.size > 0) run.facts = { catalogue: `the catalogue holds no metric ${[...missing].sort().join(", ")} yet; each is read with the counting rule of its code alone` };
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

// ---------------------------------------------------------------------------- the insights dataset

/** The insights dataset's record types, and the names their folders carry under `records/`. */
const REPORT_RUN = "INSIGHTS_REPORT_RUN", REFRESH = "INSIGHTS_REFRESH", WORK_READING = "INSIGHTS_WORK_READING", KPI_READING = "INSIGHTS_KPI_READING",
  DELIVERY_READING = "INSIGHTS_DELIVERY_READING", RELEASE = "INSIGHTS_RELEASE", TEST_RUN = "INSIGHTS_TEST_RUN";
/** The worklog's one record type: a work reading with the moment, branch and commit it was written from. */
const WORKLOG_ENTRY = "WORKLOG_ENTRY";
/** Written in this order: a release names the run that proved it, so the runs go first. */
const APPEND_ORDER = [TEST_RUN, REPORT_RUN, RELEASE, DELIVERY_READING, KPI_READING, WORK_READING, WORKLOG_ENTRY, REFRESH];
const typeFolder = (code: string): string => code.toLowerCase().replace(/_/g, "-");

/** A record id: letters, digits and `. _ -`, the rest of a name made into `-`. */
const idOf = (...parts: string[]): string => parts.join("-").replace(/[^A-Za-z0-9._-]+/g, "-");
/** A moment as an id carries it: `2026-12-16T17:54+05:30` is `2026-12-16T17-54-0530`. */
const stampOf = (at: string): string => at.replace(/[+-](\d\d):(\d\d)$/, "-$1$2").replace(/:/g, "-");

/** The workspace's insights dataset: the folder of `data/datasets/` that defines `INSIGHTS_REPORT_RUN`, `spn-metrics` for SaaS Plane. Null where there is none. */
function insightsDataset(workspace: string): { code: string; folder: string } | null {
  const base = datasetsRootOf(workspace);
  const name = datasetDefining(base, "INSIGHTS_REPORT_RUN");
  return name === null ? null : { code: name, folder: join(base, name) };
}

/**
 * The work readings a refresh appends, and where: a reading already held in either the insights dataset or the worklog is
 * left out, and the rest go to the worklog (`WORKLOG_ENTRY`, each with the moment, branch and commit it is written from)
 * where the workspace holds one, else to the insights dataset (`INSIGHTS_WORK_READING`) as they are.
 */
export function prepareWorkBatch<T extends { id: string }>(
  readings: T[], held: { work: Set<string>; worklog: Set<string> }, hasWorklog: boolean,
  written: { at: string; branch: string | null; commit: string | null },
): { type: string; records: Record<string, unknown>[] } {
  const fresh = readings.filter((one) => !held.work.has(one.id) && !held.worklog.has(one.id));
  return hasWorklog
    ? { type: WORKLOG_ENTRY, records: fresh.map((one) => ({ ...one, at: written.at, branch: written.branch, commit: written.commit })) }
    : { type: WORK_READING, records: fresh };
}

/** The workspace's worklog: the folder beside the insights dataset that defines `WORKLOG_ENTRY`, `spn-worklog` for SaaS Plane. Null where there is none. */
function worklogDataset(dataDir: string): { code: string; folder: string } | null {
  const name = datasetDefining(dataDir, WORKLOG_ENTRY);
  return name === null ? null : { code: name, folder: join(dataDir, name) };
}

/** The lines of every part file of a record type, read to know what the dataset already holds (never to change it). */
function heldRecords(folder: string, type: string): any[] {
  const at = join(folder, "records", typeFolder(type));
  const out: any[] = [];
  for (const name of existsSync(at) ? readdirSync(at).sort() : []) {
    if (!name.endsWith(".jsonl")) continue;
    for (const line of readFileSync(join(at, name), "utf8").split("\n")) { if (line.trim()) { try { out.push(JSON.parse(line)); } catch { /* a torn line holds nothing */ } } }
  }
  return out;
}

/** The latest day a KPI holds a reading for, or null. */
const lastKpiDay = (held: any[], kpi: string): string | null =>
  held.filter((one) => one.kpiId === kpi).map((one) => String(one.dimensions?.DAY ?? "")).filter(Boolean).sort().pop() ?? null;

// ---------------------------------------------------------------------------- what a repo holds beyond its measure

type Tag = { tag: string; commit: string; releasedAt: string };

/** The release tags `v<a>.<b>.<c>` of a checkout, each with the commit it names and the moment it was cut. */
function releaseTagsOf(root: string): Tag[] {
  const text = git(root, "for-each-ref", "--format=%(refname:short)|%(objectname)|%(*objectname)|%(creatordate:iso-strict)", "refs/tags/v[0-9]*");
  const tags: Tag[] = [];
  for (const row of text.split("\n")) {
    const [tag, object, peeled, date] = row.trim().split("|");
    if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag) || !date) continue;
    tags.push({ tag, commit: peeled || object, releasedAt: new Date(date).toISOString() });
  }
  return tags.sort((a, b) => a.releasedAt.localeCompare(b.releasedAt));
}

/** The run files of `repo prove` that carry a stamp, from the checkout and each of its worktrees; a plan, which ran nothing, is left out. */
function runFilesOf(root: string): any[] {
  const places = [root, ...git(root, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree ")).map((line) => line.slice(9))];
  const byRun = new Map<string, any>();
  for (const place of places) {
    const folder = join(place, "tests", ".output", "prove");
    for (const name of existsSync(folder) ? readdirSync(folder).sort() : []) {
      if (!name.endsWith(".json")) continue;
      const file = readJSON(join(folder, name));
      if (file?.stamp && typeof file.run === "string" && file.isPlan !== true && !byRun.has(file.run)) byRun.set(file.run, file);
    }
  }
  return [...byRun.values()];
}

/** The environments whose runs the workspace records. LOCAL is a run on a machine: it is recorded and labelled, and never proves an environment. */
const RECORDED_ENVIRONMENTS = new Set(["LOCAL", "CI", "DEV", "QA", "UAT"]);
const ENVIRONMENT_PROOF = new Set(["CI", "DEV", "QA", "UAT"]);

/** The reading of one prove run, from its run file alone: the run's own report and its stamp, and the link to the file. */
function testRunRecord(file: any): Record<string, unknown> {
  const { stamp, ...report } = file;
  return {
    // The contract's moment carries milliseconds (`2026-12-23T23:39:57.000Z`); a run file written by the runner may omit them.
    id: idOf(file.run), isActive: true, ...report, ranAt: Number.isNaN(Date.parse(file.ranAt)) ? file.ranAt : new Date(file.ranAt).toISOString(),
    repo: stamp.repo, link: `${stamp.repo}/tests/.output/prove/${file.run}.json`, branch: stamp.branch ?? null, commit: stamp.commit ?? null,
    trigger: stamp.trigger ?? null, environment: stamp.environment ?? null, runner: stamp.runner ?? null, isCold: stamp.isCold === true,
    counts: stamp.counts ?? [], verdicts: stamp.verdicts ?? [], failures: stamp.failures ?? [],
  };
}

/** The files a run ran and the files it reused, counted over its rows. */
const filesOf = (file: any, outcome: string): number =>
  sum((file.rows ?? []).filter((row: any) => row.outcome === outcome).map((row: any) => (row.files ?? []).length));

/** The report run's record: the measure, stamped with the checkout it read. */
function reportRunRecord(run: Run, at: string, tags: Tag[], root: string, dataCommit: string): Record<string, unknown> {
  const latest = tags[tags.length - 1] ?? null;
  const gitDir = git(root, "rev-parse", "--absolute-git-dir"), common = git(root, "rev-parse", "--git-common-dir");
  const ahead = latest === null ? null : Number(git(root, "rev-list", "--count", `${latest.commit}..${run.commit}`));
  return {
    // One reading for a repo, a family and the commit it was measured at: a second refresh of the same head has nothing new.
    id: idOf(run.repo, run.reportType, run.commit.slice(0, 12)), isActive: true, reportType: run.reportType, repo: run.repo, commit: run.commit, branch: run.branch,
    measuredAt: run.measuredAt, teamsDigest: run.teamsDigest, counting: run.counting, caller: run.caller, partial: run.partial, rows: run.rows,
    records: run.records, commands: run.commands, scope: run.scope, skipped: run.skipped, source: run.source, facts: run.facts, reasons: run.reasons, groups: run.groups,
    // The measure is taken in a clean detached worktree of the default branch's head, so the tree is clean.
    checkout: gitDir !== "" && common !== "" && resolve(root, common) !== gitDir ? "WORKTREE" : "MAIN", release: latest?.tag ?? null,
    ahead: ahead !== null && Number.isFinite(ahead) ? ahead : null, clean: true, tools: null, dataCommit: dataCommit || null,
    verdict: null, recommendations: null, note: null,
  };
}

/** Writes one record type's batch, a record a line, into the scratch folder (never in a repository), and returns its path. */
function writeBatch(folder: string, type: string, records: unknown[]): string {
  const file = join(folder, `${typeFolder(type)}.jsonl`);
  writeFileSync(file, records.map((one) => `${JSON.stringify(one)}\n`).join(""), "utf8");
  return file;
}

function run(args: string[], write: boolean): number {
  const words = readWords(args, { repo: VALUE });
  if (words.paths.length > 0) throw new UsageFault("takes no path; it runs from the workspace and reads the product map.");
  const workspace = workspaceOf();
  const insights = insightsDataset(workspace);
  if (insights === null) { console.error("the workspace holds no insights dataset (a folder under `data/datasets/` that defines INSIGHTS_REPORT_RUN, `<org>-metrics`): make it with `spnutils data dataset add <org>-metrics --known insights`, then refresh"); return 1; }
  // The organization model: the measures' catalogue, the teams, the products and each product's repositories are records
  // of the workspace's datasets, each found by the record type it defines and read through Support's provider.
  const dataDir = dirname(insights.folder);
  const unread: string[] = [];
  const recordsOfType = (type: string): any[] => {
    const read = workspaceRecords(workspace, dirname(workspace), type);
    if (read === null) unread.push(type);
    return read ?? [];
  };
  const byId = (a: any, b: any): number => String(a.id).localeCompare(String(b.id));
  const catalogue = { metrics: recordsOfType("WORKSPACE_CATALOGUE_METRIC") };
  const repositories = recordsOfType("WORKSPACE_REPO").sort(byId);
  const products = recordsOfType("WORKSPACE_PRODUCT").sort(byId)
    .map((product) => ({ code: String(product.id), repos: repositories.filter((one) => one.productId === product.id).map((one) => String(one.id)) }));
  // A reading is read for the teams and products as they stood when it was measured; the digest says which.
  const teamsDigest = digestOf({ teams: recordsOfType("WORKSPACE_TEAM").sort(byId), products });
  const map = productRepos(workspace);
  const named = words.value("repo");
  if (named !== null && !map.includes(named)) { console.error(`${named}: no product page and no active company repo record names this repo`); return 1; }
  const repos = named === null ? map : [named];
  const now = new Date();
  const at = now.toISOString();
  const caller = git(workspace, "config", "user.name") || process.env.USER || "unknown";
  const dataCommit = git(workspace, "rev-parse", "HEAD");
  // The work readings go to the worklog where the workspace holds one, each carrying the workspace's branch and commit.
  const worklog = worklogDataset(dataDir);
  const datasetOf = (type: string): { code: string; folder: string } => (type === WORKLOG_ENTRY && worklog !== null ? worklog : insights);
  const branch = git(workspace, "rev-parse", "--abbrev-ref", "HEAD") || "unknown";
  const held = Object.fromEntries(APPEND_ORDER.map((type) => [type, heldRecords(datasetOf(type).folder, type)]));
  const heldIds = (type: string): Set<string> => new Set(held[type].map((one) => String(one.id)));
  const pending: Record<string, any[]> = Object.fromEntries(APPEND_ORDER.map((type) => [type, []]));
  const add = (type: string, ...more: any[]) => { const ids = heldIds(type); for (const one of more) if (!ids.has(one.id) && !pending[type].some((other) => other.id === one.id)) pending[type].push(one); };
  const notes: string[] = [];
  if (unread.length > 0) notes.push(`! records: ${unread.join(", ")} could not be read from the workspace's datasets through Support's provider, so the readings are written without them`);
  const measured: string[] = [];
  const roots: string[] = [];
  const tagsOf = new Map<string, Tag[]>();
  for (const repo of repos) {
    const root = resolve(dirname(workspace), repo);
    if (!existsSync(join(root, "spn.devex.repo.json"))) { console.log(`! ${repo}: no sibling checkout at ${root}, so it is not measured`); continue; }
    const tags = releaseTagsOf(root);
    const made = atDefaultHead(root, (folder, commit, branch) =>
      FAMILIES.map((family) => reportRunRecord(measureRepo(folder, repo, family, catalogue, at, commit, branch, teamsDigest, caller, repo), at, tags, root, dataCommit)));
    if (made === null) { console.log(`! ${repo}: no default branch found, so it is not measured`); continue; }
    measured.push(repo);
    roots.push(root);
    tagsOf.set(repo, tags);
    // A behaviour proved by hand in an earlier run is carried into this one, never overwritten by the measure (F2.92).
    add(REPORT_RUN, ...made.map((one) => withManualProofs(one as any, held[REPORT_RUN] as any[])));
    // The test runs of `repo prove`, each read from its run file alone; a cold run is the proof of the release at its commit.
    // A local run is recorded with environment LOCAL, so it is never mixed with an environment's run (F2.90 item 2, changed 12-28).
    const files = runFilesOf(root).filter((file) => RECORDED_ENVIRONMENTS.has(file.stamp.environment?.code));
    add(TEST_RUN, ...files.map(testRunRecord));
    // A local run never counts as an environment's proof of a release.
    const cold = files.filter((file) => file.stamp.isCold === true && file.stamp.commit && ENVIRONMENT_PROOF.has(file.stamp.environment?.code));
    add(RELEASE, ...tags.map((tag) => {
      const proof = cold.find((file) => file.stamp.commit === tag.commit);
      return { id: idOf(repo, tag.tag), isActive: true, repo, tag: tag.tag, commit: tag.commit, releasedAt: tag.releasedAt, caller, title: null,
        proof: proof === undefined ? null : { run: idOf(proof.run), ran: filesOf(proof, "RAN"), reused: filesOf(proof, "REUSED") } };
    }));
  }
  if (measured.length === 0) { console.error("no repo was measured"); return 1; }
  const stamp = stampOf(at);
  // The releases, cut by repository: the tags are the whole record of them. The lead time
  // and the failed releases are read from the workstreams dataset's releases, changes and decisions, where the workspace holds it.
  const releaseRowsOf = measured.filter((repo) => (tagsOf.get(repo) ?? []).length > 0)
    .map((repo) => ({ metricCode: "DVX.DELIVERY.RELEASES", value: (tagsOf.get(repo) ?? []).length, dimensions: { REPO: repo }, labels: null }));
  const sharedRecords = ledgerRoot(workspace) === null ? null : recordsOf(ledgerRoot(workspace) as string);
  if (sharedRecords !== null) releaseRowsOf.push(...datasetDeliveryRows(sharedRecords));
  // Whose experience each reading describes is the catalogue's word, never this command's: a KPI's entry names its audience, and a
  // reading of the ledger or the release tags reads no build, so its build origin is null (the contract's `SPDSTInsightsBuildOriginType`).
  const collectors = kpiCollectors(workspace, dirname(workspace));
  if (collectors === null) notes.push("! audience: the workspace's KPI catalogue could not be read through Support's provider, so the readings carry no audience");
  const audienceOf = (kpi: string): string | null => collectors?.get(kpi)?.audience ?? null;
  if (releaseRowsOf.length > 0) add(DELIVERY_READING, { id: idOf("DVX.DELIVERY", digestOf(releaseRowsOf).slice(7, 19)), isActive: true, source: "DVX.DELIVERY", measuredAt: at, caller, rows: releaseRowsOf,
    audience: audienceOfSource(collectors, "DVX.DELIVERY"), buildOrigin: null });
  // THE TIME LEDGER, `DVX.WORK`: the days of the hooks' telemetry after the last day the dataset holds, written only where the Support checkout reads them.
  // The ledger and the Support checkout sit at the workspace root, one folder above the workspace repository, found the way every command finds it.
  // Beside the ledger go the KPI readings that the ledger and the release tags answer (`KPI_METRICS`); a KPI with no such source writes nothing.
  const ledgerFolder = ledgerRoot(workspace);
  const unreachable = ledgerReachable(workspace) ?? (ledgerFolder === null ? "no workspace root (a folder with the workspace's `.spndevex`) above the workspace repository, so there is no ledger to read" : null);
  if (unreachable !== null || ledgerFolder === null) notes.push(`! DVX.WORK: not written; ${unreachable}`);
  else {
    const today = withOffset(now).slice(0, 10);
    // A reading is one person's day on a workstream, a deliverable and a stage (Support's `SPDSTInsightsWorkReading`). This machine's ledger gives the signed-in
    // person's days; the shared usage log adds the other logins' days, each with the workstream and the deliverable its line names (MKT.SCRIPTS.759).
    const shared = recordsOf(ledgerFolder);
    const machine = ledgerRows(readLines(ledgerFolder));
    const all = { notes: machine.notes, rows: machine.rows };
    const person = currentPerson(ledgerFolder);
    const finished = machine.rows.filter((row) => row.dimensions.DAY < today);
    const readings = [...(shared === null ? [] : datasetWorkReadings(shared, today, person)), ...(person === null ? [] : machineWorkReadings(finished, person))];
    if (person === null && finished.length) notes.push("! DVX.WORK: this machine's own days are not written; no signed-in person could be read (set `git config user.email`)");
    const batch = prepareWorkBatch(readings, { work: heldIds(WORK_READING), worklog: heldIds(WORKLOG_ENTRY) }, worklog !== null,
      { at: new Date().toISOString(), branch, commit: dataCommit });
    if (batch.records.length) {
      add(batch.type, ...batch.records);
      const said = describeNotes(all.notes); if (said) notes.push(said);
    }
    else notes.push("! DVX.WORK: no finished day to add");
    const last = (code: string) => lastKpiDay(held[KPI_READING], code);
    const kpis = [
      ...releaseRows(readReleaseTags(roots), { releases: last("KPI.RELEASES"), rework: last("KPI.REWORK") }, today),
      ...provingRows(all.rows.filter((row) => row.dimensions.DAY < today), last("KPI.PROVING_SHARE")),
    ];
    const bad = checkRows(kpis);
    if (bad.length) notes.push(`! KPI readings not written; ${bad[0]}`);
    else add(KPI_READING, ...kpis.map((row) => ({ id: idOf(row.metricCode, row.dimensions.DAY), isActive: true, kpiId: row.metricCode, measuredAt: at, caller, value: row.value, dimensions: { DAY: row.dimensions.DAY },
      audience: audienceOf(row.metricCode), buildOrigin: null, folded: null })));
    const unread = KPI_METRICS.filter((code) => !kpis.some((row) => row.metricCode === code) && last(code) === null);
    if (unread.length) notes.push(`! KPI: no reading yet for ${unread.join(", ")}; they stay "Not measured yet"`);
  }
  // The refresh is the audit of a run that added readings: a run with nothing new adds none.
  if (sum(APPEND_ORDER.map((type) => pending[type].length)) > 0) add(REFRESH, { id: idOf(caller, stamp), isActive: true, caller, at, repos: measured, command: `report refresh ${write ? "write" : "check"}` });
  const total = sum(APPEND_ORDER.map((type) => pending[type].length));
  const types = APPEND_ORDER.filter((type) => pending[type].length > 0);
  if (total === 0) console.log(`nothing new for the dataset ${insights.code}: every reading is held, and nothing is written`);
  else console.log(`${write ? "wrote the batches of" : "would write"} ${total} new record(s) for the dataset ${insights.code}`);
  // The batches go to a scratch folder of their own, and the command only prints what to run: it never starts a process, and the agent runs `spnutils`.
  const folder = write && total > 0 ? mkdtempSync(join(tmpdir(), "spn-insights-")) : null;
  const commands: string[] = [];
  for (const type of types) {
    console.log(`  ${type}: ${pending[type].length} (${pending[type].slice(0, 3).map((one) => one.id).join(", ")}${pending[type].length > 3 ? ", …" : ""})`);
    commands.push(`spnutils data record append ${datasetOf(type).code} ${type} --file ${folder === null ? `<batch of ${type}>` : writeBatch(folder, type, pending[type])}`);
  }
  for (const note of notes) console.log(note);
  if (total > 0) {
    console.log(folder === null ? "run, in this order, after a write:" : `batches written to ${folder}; run, in this order, from the workspace:`);
    for (const command of commands) console.log(`  ${command}`);
    console.log(`then: spnutils data validate ${insights.code}${pending[WORKLOG_ENTRY].length > 0 && worklog !== null ? ` and spnutils data validate ${worklog.code}` : ""}`);
  }
  return 0;
}

export const actions: Record<string, Action> = {
  check: {
    describe: "print the records a write would batch for the insights dataset, for the repos of the workspace's products",
    usage: "[--repo <repo>]",
    run: (args) => run(args, false),
  },
  write: {
    describe: "measure the repos of the workspace's products, write one batch of readings for each record type, and print the `spnutils data record append` commands that add them",
    usage: "[--repo <repo>]",
    run: (args) => run(args, true),
  },
};
