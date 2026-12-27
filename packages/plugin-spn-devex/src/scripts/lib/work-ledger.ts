// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md § Goals, sources and the time ledger
// (RULE.DEVEX.FUNCTION.122 and RULE.DEVEX.FUNCTION.123). The chapter is the source of truth; a rule change is edited
// there first, then here, in the same change.
//
// The time ledger as a source of dated rows: what the hooks record (each command's `ms` and its `stage`, each model turn's
// `ms` and tokens) read into rows of one day, one workstream and one stage, which a report shows by lifecycle stage.
//
// ROWS BEFORE THIS PLUGIN VERSION CARRY THE OLD STAGE TAGGING (a turn took the last skill loaded, and a test script or an unmatched command took the window's stage); the ledger is append-only, so they are not rewritten.
//
// THE ROW SHAPE IS SUPPORT'S, WRITTEN HERE FIRST. Support 25.3.0 reads the same telemetry in its own `report-work.ts` and
// checks the rows the same way (`checkWorkRows`). A plugin cannot import a Support release, so this carries the shape
// and `ledgerReachable` gates every write on the workspace's Support checkout being at that version or later: before it, a
// refresh says the source is not written and why, and never writes a row Support would refuse.
//
// A ROW IS A DAY. `DAY` is the UTC date of the line, `WORKSTREAM` its number (`NONE` for work that names none) and `STAGE`
// one of Ideate, Design, Build, Test, Deliver or `NONE`, which a page shows as Outside a stage. Bootstrap is no stage (the book's lifecycle chapter): work
// the telemetry tags `BOOTSTRAP` is Ideate work and is counted as `IDEATE`. The telemetry's other stages (Measure, Operate) have no row in
// Support's set, so they count as `NONE` and are noted, never dropped.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { logFiles, telemetryFolder } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { workspaceRoot } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { priceOf } from "./model-prices.ts";

/** The Support release that reads this ledger. */
export const LEDGER_SUPPORT_VERSION = "25.3.0";

/** The lifecycle stages the source names, in the order the work runs, and the member for work that names none. */
export const LEDGER_STAGES = ["IDEATE", "DESIGN", "BUILD", "TEST", "DELIVER"] as const;
export const LEDGER_NONE = "NONE";

/**
 * The metrics of the source, each summed over a range of days. `DVX.WORK.COST` is the dollars the turns' tokens cost at the price table of
 * `debug cost show` (an estimate); a turn whose model the table lacks adds no cost and is noted, so a missing price is a gap, never a zero.
 */
export const LEDGER_METRICS = ["DVX.WORK.COMMAND_MINUTES", "DVX.WORK.AGENT_MINUTES", "DVX.WORK.TOKENS", "DVX.WORK.COST"] as const;
const [COMMAND_MINUTES, AGENT_MINUTES, TOKENS, COST] = LEDGER_METRICS;
/** The metrics a day's finished rows are appended for as a group; the cost is appended on its own days, since it was added after the others. */
export const LEDGER_METRICS_BEFORE_COST = [COMMAND_MINUTES, AGENT_MINUTES, TOKENS] as const;
export const LEDGER_COST = COST;

/** The KPIs the ledger and git answer, each a reading of a day and a value in the work source. A KPI with no source here stays "Not measured yet". */
export const KPI_METRICS = ["KPI.RELEASES", "KPI.REWORK", "KPI.PROVING_SHARE"] as const;
const [RELEASES, REWORK, PROVING_SHARE] = KPI_METRICS;

/** A KPI reading: a day and a value, with no workstream and no stage. */
export type KpiRow = { metricCode: string; value: number; dimensions: { DAY: string }; labels: null };

export type LedgerRow = { metricCode: string; value: number; dimensions: { DAY: string; WORKSTREAM: string; STAGE: string }; labels: null };

/** What the ledger found beside its rows: lines with a time that name no stage or no workstream, and stages outside the source's set. */
export type LedgerNotes = { outsideStage: number; outsideWorkstream: number; foreignStage: number; unpriced: number };

type Line = { mtype?: string; at?: string; model?: string | null; ms?: number | null; workstream?: number | string | null; stage?: string | null;
              tokens?: { in?: number; out?: number; cacheRead?: number; cacheWrite?: number } };

/** `a.b.c` as three numbers, or null where it is not one. */
function parts(version: string): number[] | null {
  const found = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
  return found ? [Number(found[1]), Number(found[2]), Number(found[3])] : null;
}

/** Whether `version` is `wanted` or later. A version that does not read is not. */
export function atLeast(version: string | null, wanted: string = LEDGER_SUPPORT_VERSION): boolean {
  const have = version === null ? null : parts(version), need = parts(wanted);
  if (!have || !need) return false;
  for (let at = 0; at < 3; at++) if (have[at] !== need[at]) return have[at] > need[at];
  return true;
}

/**
 * The folder that holds the ledger: the workspace root, the one folder with a `.spndevex` of the workspace's own, found by walking up from
 * the workspace repository the way every other command finds it (`SPN_WORKSPACE` first). The repository itself holds no ledger.
 */
export function ledgerRoot(workspace: string): string | null {
  return workspaceRoot(resolve(process.env.SPN_WORKSPACE ?? workspace));
}

/** The highest `v<a>.<b>.<c>` tag of a git checkout, or null where it has none or is no checkout. */
function highestTag(checkout: string): string | null {
  try {
    if (!existsSync(join(checkout, ".git"))) return null;
    const names = execFileSync("git", ["-C", checkout, "tag", "--list", "v[0-9]*.[0-9]*.[0-9]*"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .split("\n").map((name) => name.trim().replace(/^v/, "")).filter((name) => parts(name) !== null && /^\d+\.\d+\.\d+$/.test(name));
    names.sort((a, b) => { const x = parts(a) as number[], y = parts(b) as number[]; return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
    return names.at(-1) ?? null;
  } catch { return null; }
}

/** The `version` a `package.json` names, or null. */
function versionIn(file: string): string | null {
  try {
    if (!existsSync(file)) return null;
    const version = (JSON.parse(readFileSync(file, "utf8")) as { version?: unknown }).version;
    return typeof version === "string" ? version : null;
  } catch { return null; }
}

/**
 * The version of Support the workspace stands on, or null where none can be read. Support's `package.json` says 0.0.1 and takes its
 * version from the release tag, so the order is: the latest version tag of the `spn-support-ts` checkout (beside the workspace
 * repository, or at the workspace root), then the installed `@saasplane/utility-ts` (in the repository's `node_modules` or the root's), then the checkout's
 * own `package.json`.
 */
export function supportVersion(workspace: string): string | null {
  const here = resolve(workspace), root = ledgerRoot(workspace);
  const places = [dirname(here), root, here].filter((one): one is string => one !== null);
  const checkouts = [...new Set(places.map((place) => join(place, "spn-support-ts")))];
  for (const checkout of checkouts) { const tag = highestTag(checkout); if (tag) return tag; }
  for (const place of [here, ...places]) { const installed = versionIn(join(place, "node_modules", "@saasplane", "utility-ts", "package.json")); if (installed) return installed; }
  for (const checkout of checkouts) { const own = versionIn(join(checkout, "package.json")); if (own) return own; }
  return null;
}

/** Why the source is not written now, or null where Support reads it. */
export function ledgerReachable(workspace: string): string | null {
  const version = supportVersion(workspace);
  if (version === null) return `no Support checkout beside the workspace, and no installed utility-ts, so the version that reads the ledger (${LEDGER_SUPPORT_VERSION}) cannot be confirmed`;
  return atLeast(version) ? null : `Support is ${version} and the ledger is read from ${LEDGER_SUPPORT_VERSION}`;
}

/** The telemetry lines of a workspace, `hooks` and `usage` with their rotated copies; a line that does not read is skipped. */
export function readLines(root: string): Line[] {
  const out: Line[] = [];
  const folder = telemetryFolder(root);
  if (!existsSync(folder)) return out;
  for (const name of ["hooks", "usage"]) {
    for (const file of logFiles(join(folder, `${name}.jsonl`))) {
      for (const raw of readFileSync(file, "utf8").split("\n")) {
        if (!raw.trim()) continue;
        try { out.push(JSON.parse(raw) as Line); } catch { /* a torn line is skipped */ }
      }
    }
  }
  return out;
}

/**
 * The ledger's rows. A command or a test run adds its duration to COMMAND_MINUTES; a model turn adds its duration to
 * AGENT_MINUTES and its four token counts to TOKENS; every other line counts nothing.
 */
export function ledgerRows(lines: Line[]): { rows: LedgerRow[]; notes: LedgerNotes } {
  const sums = new Map<string, LedgerRow>();
  const notes: LedgerNotes = { outsideStage: 0, outsideWorkstream: 0, foreignStage: 0, unpriced: 0 };
  const add = (metric: string, dimensions: LedgerRow["dimensions"], value: number): void => {
    const key = `${metric}|${dimensions.DAY}|${dimensions.WORKSTREAM}|${dimensions.STAGE}`;
    const held = sums.get(key);
    if (held) held.value += value; else sums.set(key, { metricCode: metric, value, dimensions, labels: null });
  };
  for (const line of lines) {
    const kind = line.mtype;
    if ((kind !== "COMMAND" && kind !== "TEST" && kind !== "TURN") || typeof line.at !== "string") continue;
    let stage = typeof line.stage === "string" && line.stage ? line.stage : LEDGER_NONE;
    if (stage === "BOOTSTRAP") stage = "IDEATE";                       // Bootstrap is no stage: `DEVEX_BOOTSTRAP` counts as IDEATE
    const foreign = stage !== LEDGER_NONE && !(LEDGER_STAGES as readonly string[]).includes(stage);
    if (foreign) stage = LEDGER_NONE;
    const workstream = line.workstream === null || line.workstream === undefined ? LEDGER_NONE : String(line.workstream);
    const dimensions = { DAY: line.at.slice(0, 10), WORKSTREAM: workstream, STAGE: stage };
    const minutes = typeof line.ms === "number" && line.ms > 0 ? line.ms / 60000 : 0;
    if (minutes > 0) {
      if (stage === LEDGER_NONE) notes.outsideStage += 1;
      if (workstream === LEDGER_NONE) notes.outsideWorkstream += 1;
      if (foreign) notes.foreignStage += 1;
      add(kind === "TURN" ? AGENT_MINUTES : COMMAND_MINUTES, dimensions, minutes);
    }
    if (kind === "TURN" && line.tokens) {
      const { in: input = 0, out = 0, cacheRead = 0, cacheWrite = 0 } = line.tokens;
      add(TOKENS, dimensions, input + out + cacheRead + cacheWrite);
      const money = priceOf(line.model, { input, output: out, cacheRead, cacheWrite });
      if (money === null) notes.unpriced += 1; else add(COST, dimensions, money);
    }
  }
  const rows = [...sums.values()].sort((a, b) => `${a.dimensions.DAY}${a.metricCode}${a.dimensions.WORKSTREAM}${a.dimensions.STAGE}`
    .localeCompare(`${b.dimensions.DAY}${b.metricCode}${b.dimensions.WORKSTREAM}${b.dimensions.STAGE}`));
  return { rows, notes };
}

/** The one-line note a write says once when work falls outside a stage or a workstream; null where none does. */
export function describeNotes(notes: LedgerNotes): string | null {
  const unpriced = notes.unpriced ? `${notes.unpriced} turn(s) on a model with no price add tokens and no cost` : "";
  if (!notes.outsideStage && !notes.outsideWorkstream) return unpriced || null;
  const foreign = notes.foreignStage ? `, ${notes.foreignStage} of them in a stage the source does not name` : "";
  return `the ledger holds ${notes.outsideStage} timed line(s) with no stage${foreign} and ${notes.outsideWorkstream} with no workstream; they count as Outside a stage and No workstream${unpriced ? `; ${unpriced}` : ""}`;
}

/** The rows a check reads: a ledger row, or a KPI reading (a day and a value, with no workstream and no stage). */
type AnyRow = { metricCode: string; dimensions: { DAY: string; STAGE?: string } };

/** What refuses a row, the way Support's check does: no day, a metric the source does not name, a stage outside the set. */
export function checkRows(rows: AnyRow[]): string[] {
  const errors: string[] = [];
  const stages = new Set<string>([...LEDGER_STAGES, LEDGER_NONE]);
  const named = new Set<string>([...LEDGER_METRICS, ...KPI_METRICS]);
  rows.forEach((row, at) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.dimensions.DAY)) errors.push(`row ${at} (${row.metricCode}) is undated`);
    if (!named.has(row.metricCode)) errors.push(`row ${at} names the metric ${row.metricCode}, which the source does not hold`);
    if (row.dimensions.STAGE !== undefined && !stages.has(row.dimensions.STAGE)) errors.push(`row ${at} (${row.metricCode}) names the stage ${row.dimensions.STAGE}`);
  });
  return errors;
}

/** The last day a source file already holds for the metrics named (the ledger's by default), so a write appends only the days after it; null for a file with none. */
export function lastDayIn(file: string, metrics: readonly string[] = LEDGER_METRICS_BEFORE_COST): string | null {
  if (!existsSync(file)) return null;
  let last: string | null = null;
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim()) continue;
    try {
      for (const row of (JSON.parse(raw) as { rows?: LedgerRow[] }).rows ?? []) if (metrics.includes(row.metricCode) && (last === null || row.dimensions.DAY > last)) last = row.dimensions.DAY;
    } catch { /* a torn line is skipped */ }
  }
  return last;
}

/** The names a folder holds, or none; kept here so a caller needs no `fs` of its own. */
export const namesIn = (dir: string): string[] => { try { return readdirSync(dir); } catch { return []; } };

/** One release: a version tag of a repository and the UTC day it was cut. */
export type ReleaseTag = { version: string; day: string };

/** The release tags of the checkouts, `v<a>.<b>.<c>`, each with the UTC day of its tag (or its commit, for a lightweight tag). */
export function readReleaseTags(checkouts: string[]): ReleaseTag[] {
  const out: ReleaseTag[] = [];
  for (const checkout of checkouts) {
    let text = "";
    try {
      text = execFileSync("git", ["-C", checkout, "for-each-ref", "--format=%(refname:short)|%(creatordate:iso-strict)", "refs/tags/v[0-9]*"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    } catch { continue; }
    for (const row of text.split("\n")) {
      const [name, date] = row.trim().split("|");
      const stamp = Date.parse(date ?? "");
      if (!name || !/^v\d+\.\d+\.\d+$/.test(name) || Number.isNaN(stamp)) continue;
      out.push({ version: name.slice(1), day: new Date(stamp).toISOString().slice(0, 10) });
    }
  }
  return out;
}

/**
 * The release readings from the tags, for each finished day after the last one written: `KPI.RELEASES` is the tags cut that day and
 * `KPI.REWORK` the ones among them that are patches (a Z above 0). A day with no tag has no row; the tags are the whole record of releases.
 */
export function releaseRows(tags: ReleaseTag[], after: { releases: string | null; rework: string | null }, today: string): KpiRow[] {
  const days = new Map<string, { releases: number; rework: number }>();
  for (const tag of tags) {
    if (tag.day >= today) continue;
    const held = days.get(tag.day) ?? { releases: 0, rework: 0 };
    held.releases += 1;
    if ((parts(tag.version)?.[2] ?? 0) > 0) held.rework += 1;
    days.set(tag.day, held);
  }
  const rows: KpiRow[] = [];
  for (const [day, held] of days) {
    if (after.releases === null || day > after.releases) rows.push({ metricCode: RELEASES, value: held.releases, dimensions: { DAY: day }, labels: null });
    if (held.rework > 0 && (after.rework === null || day > after.rework)) rows.push({ metricCode: REWORK, value: held.rework, dimensions: { DAY: day }, labels: null });
  }
  return rows.sort((a, b) => `${a.dimensions.DAY}${a.metricCode}`.localeCompare(`${b.dimensions.DAY}${b.metricCode}`));
}

/**
 * `KPI.PROVING_SHARE` from the ledger's rows: for a day, the percent of its minutes (command and agent) that fall in the Test stage. It is
 * read only from the first day that holds a Test-stage command, since a test run carried the stage Test only from then, and a day before
 * that would read near zero for want of a tag; those days stay unmeasured. A day after `after` only.
 */
export function provingRows(ledger: LedgerRow[], after: string | null): KpiRow[] {
  const days = new Map<string, { all: number; test: number; tagged: boolean }>();
  for (const row of ledger) {
    if (row.metricCode !== COMMAND_MINUTES && row.metricCode !== AGENT_MINUTES) continue;
    const held = days.get(row.dimensions.DAY) ?? { all: 0, test: 0, tagged: false };
    held.all += row.value;
    if (row.dimensions.STAGE === "TEST") { held.test += row.value; if (row.metricCode === COMMAND_MINUTES) held.tagged = true; }
    days.set(row.dimensions.DAY, held);
  }
  const first = [...days].filter(([, held]) => held.tagged).map(([day]) => day).sort()[0];
  if (first === undefined) return [];
  return [...days].filter(([day, held]) => day >= first && held.all > 0 && (after === null || day > after)).sort(([a], [b]) => a.localeCompare(b))
    .map(([day, held]) => ({ metricCode: PROVING_SHARE, value: Math.round((held.test / held.all) * 1000) / 10, dimensions: { DAY: day }, labels: null }));
}
