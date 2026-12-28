// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md § Goals, sources and the time ledger (RULE.DEVEX.FUNCTION.122 and RULE.DEVEX.FUNCTION.123)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The readings of `DVX.WORK` and the rows of `DVX.DELIVERY` that the shared workstreams dataset answers: the `usage.jsonl` of every order and workstream, summed by day,
// person, workstream and stage into Support's `SPDSTInsightsWorkReading` (one record for a person's day), and the lead time and failed releases of the shipped releases. Raw telemetry stays on the machine; only these summaries are shared.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { LEDGER_METRICS, type LedgerRow } from "./work-ledger.ts";
import { allUsage } from "./order-records.ts";

const [, AGENT_MINUTES, TOKENS, COST] = LEDGER_METRICS;

/** The workstream a dataset id names, as the ledger keys it: its number (`51-cloud` is `51`). */
export const numberOf = (id: string): string => String(Number(id.split("-")[0]));

/** One day of one person's agent work on a workstream at a stage: the record of the Insights dataset's `INSIGHTS_WORK_READING` (Support's `SPDSTInsightsWorkReading`). */
export type WorkReading = {
  id: string; isActive: true; month: string; on: string; person: string; workstream: number | null; arc: string | null; stage: string | null;
  agentMinutes: number; tokens: number; cost: number | null;
};

const READING_STAGES: readonly string[] = ["IDEATE", "DESIGN", "BUILD", "TEST", "DELIVER", "MEASURE", "OPERATE"];

/** The id of a reading: `<on>-<person>-<workstream>-<arc>-<stage>` with each part the entry has (a part it has none of is left out). */
export const readingId = (one: Pick<WorkReading, "on" | "person" | "workstream" | "arc" | "stage">): string =>
  [one.on, one.person, one.workstream, one.arc, one.stage?.toLowerCase()].filter((part) => part !== null && part !== undefined && part !== "").join("-");

const round = (value: number, places = 2): number => Math.round(value * 10 ** places) / 10 ** places;

/**
 * The work readings of the dataset's usage lines, one per person, day, workstream and stage: a line of an order and a line of its workstream on one day and stage are
 * one reading (their minutes, tokens and priced cost add; the cost is null only where no turn of the reading was priced, so a gap is never a zero, and a part-priced day's shortfall is counted by `unpricedTurns`). A stage outside the contract's set
 * is null. Only a finished day (before `today`) is a reading.
 */
export function datasetWorkReadings(records: string, today: string): WorkReading[] {
  const sums = new Map<string, WorkReading & { priced: boolean }>();
  for (const one of allUsage(records)) {
    if (one.day >= today) continue;
    const stage = READING_STAGES.includes(one.stage) ? one.stage : null;
    const entry = { on: one.day, person: one.login, workstream: Number(numberOf(one.workstream)), arc: null, stage };
    const key = readingId(entry);
    const held = sums.get(key);
    const priced = (one.unpricedTurns ?? 0) === 0;
    if (held) {
      held.agentMinutes = round(held.agentMinutes + one.agentHours * 60);
      held.tokens += one.tokensIn + one.tokensOut;
      held.cost = round((held.cost ?? 0) + one.cost, 4);
      held.priced &&= priced;
    } else sums.set(key, { id: key, isActive: true, month: one.day.slice(0, 7), ...entry, agentMinutes: round(one.agentHours * 60), tokens: one.tokensIn + one.tokensOut, cost: one.cost, priced });
  }
  return [...sums.values()].map(({ priced, ...reading }) => ({ ...reading, cost: !priced && reading.cost === 0 ? null : reading.cost })).sort((a, b) => a.id.localeCompare(b.id));
}

/** How many turns of the dataset's usage lines have no price, so a refresh says its cost is short by them (never silently). */
export const unpricedTurns = (records: string): number => allUsage(records).reduce((sum, one) => sum + (one.unpricedTurns ?? 0), 0);

/** This machine's ledger rows (a day, a workstream and a stage each) as readings of `person`; the workstreams the dataset holds are left to its own usage lines. */
export function machineWorkReadings(rows: readonly LedgerRow[], person: string, skip: ReadonlySet<string>): WorkReading[] {
  const sums = new Map<string, WorkReading>();
  for (const row of rows) {
    const { DAY, WORKSTREAM, STAGE } = row.dimensions;
    if (skip.has(WORKSTREAM) || ![AGENT_MINUTES, TOKENS, COST].includes(row.metricCode as never)) continue;
    const entry = { on: DAY, person, workstream: /^\d+$/.test(WORKSTREAM) ? Number(WORKSTREAM) : null, arc: null, stage: READING_STAGES.includes(STAGE) ? STAGE : null };
    const key = readingId(entry);
    const held = sums.get(key) ?? { id: key, isActive: true as const, month: DAY.slice(0, 7), ...entry, agentMinutes: 0, tokens: 0, cost: null };
    if (row.metricCode === AGENT_MINUTES) held.agentMinutes = round(row.value);
    else if (row.metricCode === TOKENS) held.tokens = Math.round(row.value);
    else held.cost = round(row.value, 4);
    sums.set(key, held);
  }
  return [...sums.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** The workstream numbers the dataset holds usage lines for, so a machine's ledger rows for them are not counted twice; a workstream with none yet keeps its machine rows. */
export function datasetWorkstreams(records: string): Set<string> {
  return new Set(allUsage(records).map((one) => numberOf(one.workstream)));
}

const all = (records: string, type: string): any[] => {
  const folder = join(records, type);
  if (!existsSync(folder)) return [];
  const out: any[] = [];
  for (const name of readdirSync(folder)) if (name.endsWith(".json")) try { out.push(JSON.parse(readFileSync(join(folder, name), "utf8"))); } catch { /* an unreadable record counts nowhere */ }
  return out;
};

export type DeliveryRow = { metricCode: string; value: number; dimensions: { REPO: string }; labels: null };

/**
 * Lead time (days from a change's first decided decision to the release that shipped it, averaged for each repository the release versioned) and
 * failed releases (releases a fix change names in `foundIn`), from the records of the shipped releases.
 */
export function datasetDeliveryRows(records: string): DeliveryRow[] {
  const releases = all(records, "workstreams-release").filter((one) => one.status === "SHIPPED" && one.shippedAt);
  const changes = new Map(all(records, "workstreams-change").map((one) => [one.id, one]));
  const decisions = new Map(all(records, "workstreams-decision").map((one) => [one.id, one]));
  const days = new Map<string, number[]>(), failed = new Map<string, number>();
  const failedIds = new Set([...changes.values()].map((one) => one.foundIn).filter(Boolean));
  for (const release of releases) {
    const repos: string[] = (release.versions ?? []).map((one: { repo: string }) => one.repo);
    for (const id of release.changeIds ?? []) {
      const said = ((changes.get(id)?.decisionIds ?? []) as string[]).map((d) => decisions.get(d)).filter((d) => d?.status === "DECIDED" && d.at).map((d) => new Date(d.at).getTime());
      if (!said.length) continue;
      const lead = (new Date(release.shippedAt).getTime() - Math.min(...said)) / 86_400_000;
      for (const repo of repos) days.set(repo, [...(days.get(repo) ?? []), lead]);
    }
    if (failedIds.has(release.id)) for (const repo of repos) failed.set(repo, (failed.get(repo) ?? 0) + 1);
  }
  const rows: DeliveryRow[] = [];
  for (const [repo, leads] of days) rows.push({ metricCode: "DVX.DELIVERY.LEAD_TIME", value: Math.round(leads.reduce((a, b) => a + b, 0) / leads.length * 10) / 10, dimensions: { REPO: repo }, labels: null });
  for (const [repo, count] of failed) rows.push({ metricCode: "DVX.DELIVERY.FAILED_RELEASES", value: count, dimensions: { REPO: repo }, labels: null });
  return rows.sort((a, b) => a.metricCode.localeCompare(b.metricCode) || a.dimensions.REPO.localeCompare(b.dimensions.REPO));
}
