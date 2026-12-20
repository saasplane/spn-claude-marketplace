// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md § Goals, sources and the time ledger
// (RULE.DEVEX.FUNCTION.122 and RULE.DEVEX.FUNCTION.123). The chapter is the source of truth; a rule change is edited
// there first, then here, in the same change.
//
// The time ledger as a source of dated rows: what the hooks record (each command's `ms` and its `stage`, each model turn's
// `ms` and tokens) read into rows of one day, one workstream and one stage, which a report shows by lifecycle stage.
//
// THE ROW SHAPE IS SUPPORT'S, WRITTEN HERE FIRST. Support 25.3.0 reads the same telemetry in its own `report-work.ts` and
// checks the rows the same way (`checkWorkRows`). A plugin cannot import a Support release, so this carries the shape
// and `ledgerReachable` gates every write on the workspace's Support checkout being at that version or later: before it, a
// refresh says the source is not written and why, and never writes a row Support would refuse.
//
// A ROW IS A DAY. `DAY` is the UTC date of the line, `WORKSTREAM` its number (`NONE` for work that names none) and `STAGE`
// one of Ideate, Build, Test, Deliver or `NONE`, which a page shows as Outside a stage. The telemetry's other stages
// (Bootstrap, Measure, Operate) have no row in Support's set, so they count as `NONE` and are noted, never dropped.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { logFiles, telemetryFolder } from "../../../../plugin-support-lib/src/lib/debug-store.ts";

/** The Support release that reads this ledger. */
export const LEDGER_SUPPORT_VERSION = "25.3.0";

/** The lifecycle stages the source names, in the order the work runs, and the member for work that names none. */
export const LEDGER_STAGES = ["IDEATE", "BUILD", "TEST", "DELIVER"] as const;
export const LEDGER_NONE = "NONE";

/** The metrics of the source, each summed over a range of days. */
export const LEDGER_METRICS = ["DVX.WORK.COMMAND_MINUTES", "DVX.WORK.AGENT_MINUTES", "DVX.WORK.TOKENS"] as const;
const [COMMAND_MINUTES, AGENT_MINUTES, TOKENS] = LEDGER_METRICS;

export type LedgerRow = { metricCode: string; value: number; dimensions: { DAY: string; WORKSTREAM: string; STAGE: string }; labels: null };

/** What the ledger found beside its rows: lines with a time that name no stage or no workstream, and stages outside the source's set. */
export type LedgerNotes = { outsideStage: number; outsideWorkstream: number; foreignStage: number };

type Line = { mtype?: string; at?: string; ms?: number | null; workstream?: number | string | null; stage?: string | null;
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

/** The version of the Support checkout beside the workspace, or null where there is none. */
export function supportVersion(workspace: string): string | null {
  try {
    const file = join(workspace, "spn-support-ts", "package.json");
    if (!existsSync(file)) return null;
    const version = (JSON.parse(readFileSync(file, "utf8")) as { version?: unknown }).version;
    return typeof version === "string" ? version : null;
  } catch { return null; }
}

/** Why the source is not written now, or null where Support reads it. */
export function ledgerReachable(workspace: string): string | null {
  const version = supportVersion(workspace);
  if (version === null) return `no Support checkout beside the workspace, so the version that reads the ledger (${LEDGER_SUPPORT_VERSION}) cannot be confirmed`;
  return atLeast(version) ? null : `the Support checkout is ${version} and the ledger is read from ${LEDGER_SUPPORT_VERSION}`;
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
  const notes: LedgerNotes = { outsideStage: 0, outsideWorkstream: 0, foreignStage: 0 };
  const add = (metric: string, dimensions: LedgerRow["dimensions"], value: number): void => {
    const key = `${metric}|${dimensions.DAY}|${dimensions.WORKSTREAM}|${dimensions.STAGE}`;
    const held = sums.get(key);
    if (held) held.value += value; else sums.set(key, { metricCode: metric, value, dimensions, labels: null });
  };
  for (const line of lines) {
    const kind = line.mtype;
    if ((kind !== "COMMAND" && kind !== "TEST" && kind !== "TURN") || typeof line.at !== "string") continue;
    let stage = typeof line.stage === "string" && line.stage ? line.stage : LEDGER_NONE;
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
    }
  }
  const rows = [...sums.values()].sort((a, b) => `${a.dimensions.DAY}${a.metricCode}${a.dimensions.WORKSTREAM}${a.dimensions.STAGE}`
    .localeCompare(`${b.dimensions.DAY}${b.metricCode}${b.dimensions.WORKSTREAM}${b.dimensions.STAGE}`));
  return { rows, notes };
}

/** The one-line note a write says once when work falls outside a stage or a workstream; null where none does. */
export function describeNotes(notes: LedgerNotes): string | null {
  if (!notes.outsideStage && !notes.outsideWorkstream) return null;
  const foreign = notes.foreignStage ? `, ${notes.foreignStage} of them in a stage the source does not name` : "";
  return `the ledger holds ${notes.outsideStage} timed line(s) with no stage${foreign} and ${notes.outsideWorkstream} with no workstream; they count as Outside a stage and No workstream`;
}

/** What refuses a row, the way Support's check does: no day, a metric the source does not name, a stage outside the set. */
export function checkRows(rows: LedgerRow[]): string[] {
  const errors: string[] = [];
  const stages = new Set<string>([...LEDGER_STAGES, LEDGER_NONE]);
  rows.forEach((row, at) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.dimensions.DAY)) errors.push(`row ${at} (${row.metricCode}) is undated`);
    if (!(LEDGER_METRICS as readonly string[]).includes(row.metricCode)) errors.push(`row ${at} names the metric ${row.metricCode}, which the source does not hold`);
    if (!stages.has(row.dimensions.STAGE)) errors.push(`row ${at} (${row.metricCode}) names the stage ${row.dimensions.STAGE}`);
  });
  return errors;
}

/** The last day a source file already holds, so a write appends only the days after it; null for a file with none. */
export function lastDayIn(file: string): string | null {
  if (!existsSync(file)) return null;
  let last: string | null = null;
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim()) continue;
    try {
      for (const row of (JSON.parse(raw) as { rows?: LedgerRow[] }).rows ?? []) if (last === null || row.dimensions.DAY > last) last = row.dimensions.DAY;
    } catch { /* a torn line is skipped */ }
  }
  return last;
}

/** The names a folder holds, or none; kept here so a caller needs no `fs` of its own. */
export const namesIn = (dir: string): string[] => { try { return readdirSync(dir); } catch { return []; } };
