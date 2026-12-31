// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md § Goals and time (RULE.DEVEX.FUNCTION.122 and RULE.DEVEX.FUNCTION.123)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The readings of `DVX.WORK` and the rows of `DVX.DELIVERY` that the shared workstreams dataset answers: the other people's usage lines, summed by day
// and stage into Support's `SPDSTInsightsWorkReading` (one record for a person's day, cut by workstream, deliverable and stage), and the lead time and failed
// releases of the shipped releases. Raw telemetry stays on the machine; only these summaries are shared.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { LEDGER_METRICS, type LedgerRow } from "./work-ledger.ts";
import { allUsage, type Money, usd } from "./order-records.ts";

const [, AGENT_MINUTES, TOKENS, COST] = LEDGER_METRICS;

/** The workstream a dataset id names, as the ledger keys it: its number (`55` is `55`; a folder name, `042-restructure`, is `42`). */
export const numberOf = (id: string): string => String(Number(id.split("-")[0]));

/** One day of one person's agent work on a workstream at a stage: the record of the Insights dataset's `INSIGHTS_WORK_READING` (Support's `SPDSTInsightsWorkReading`). */
export type WorkReading = {
  id: string; isActive: true; month: string; on: string; person: string; workstreamId: string | null; deliverableId: string | null; stage: string | null;
  agentMinutes: number; tokens: number; cost: Money | null;
};

const READING_STAGES: readonly string[] = ["IDEATE", "DESIGN", "BUILD", "TEST", "DELIVER", "MEASURE", "OPERATE"];

/** The id of a reading: `<on>-<person>-<workstream>-<deliverable>-<stage>` with each part the entry has (a part it has none of is left out). */
export const readingId = (one: Pick<WorkReading, "on" | "person" | "workstreamId" | "stage"> & { deliverableId?: string | null }): string =>
  [one.on, one.person, one.workstreamId, one.deliverableId, one.stage?.toLowerCase()].filter((part) => part !== null && part !== undefined && part !== "").join("-");

const round = (value: number, places = 2): number => Math.round(value * 10 ** places) / 10 ** places;

/**
 * The work readings of the dataset's usage log for the logins other than `except` (the signed-in person, whose days the machine's ledger reads with their workstream), one per
 * person, day, workstream, deliverable and stage. A usage line names its workstream by its id and the deliverable it was spent on; one that names none gives a reading that names none.
 * A stage outside the contract's set is null. Only a finished day (before `today`) is a reading.
 */
export function datasetWorkReadings(records: string, today: string, except: string | null): WorkReading[] {
  const sums = new Map<string, WorkReading>();
  for (const one of allUsage(records)) {
    if (one.day >= today || one.login === except) continue;
    const entry = { on: one.day, person: one.login, workstreamId: one.workstreamId === null || one.workstreamId === undefined ? null : String(one.workstreamId),
      deliverableId: one.deliverableId ?? null, stage: READING_STAGES.includes(one.stage) ? one.stage : null };
    const key = readingId(entry);
    const held = sums.get(key);
    if (held) {
      held.agentMinutes = round(held.agentMinutes + one.agentMinutes);
      held.tokens += one.tokensIn + one.tokensOut;
      held.cost = usd(round((held.cost?.amount ?? 0) + one.cost.amount, 4));
    } else sums.set(key, { id: key, isActive: true, month: one.day.slice(0, 7), ...entry, agentMinutes: round(one.agentMinutes), tokens: one.tokensIn + one.tokensOut, cost: one.cost });
  }
  return [...sums.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** This machine's ledger rows (a day, a workstream, a stage and, where the work names one, a deliverable each) as readings of `person`. */
export function machineWorkReadings(rows: readonly LedgerRow[], person: string): WorkReading[] {
  const sums = new Map<string, WorkReading>();
  for (const row of rows) {
    const { DAY, WORKSTREAM, STAGE, DELIVERABLE } = row.dimensions;
    if (![AGENT_MINUTES, TOKENS, COST].includes(row.metricCode as never)) continue;
    const entry = { on: DAY, person, workstreamId: /^\d+$/.test(WORKSTREAM) ? String(Number(WORKSTREAM)) : null, deliverableId: DELIVERABLE ?? null, stage: READING_STAGES.includes(STAGE) ? STAGE : null };
    const key = readingId(entry);
    const held = sums.get(key) ?? { id: key, isActive: true as const, month: DAY.slice(0, 7), ...entry, agentMinutes: 0, tokens: 0, cost: null };
    if (row.metricCode === AGENT_MINUTES) held.agentMinutes = round(row.value);
    else if (row.metricCode === TOKENS) held.tokens = Math.round(row.value);
    else held.cost = usd(round(row.value, 4));
    sums.set(key, held);
  }
  return [...sums.values()].sort((a, b) => a.id.localeCompare(b.id));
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
 * Lead time (days from a change's first answered decision to the release that shipped it, averaged for each repository the release versioned) and
 * failed releases (releases a fix change names in `foundIn`), from the `WORKSTREAMS_RELEASE`, `WORKSTREAMS_CHANGE` and `WORKSTREAMS_DECISION` records of the dataset.
 */
export function datasetDeliveryRows(records: string): DeliveryRow[] {
  const releases = all(records, "workstreams-release").filter((one) => one.status === "SHIPPED" && one.shippedAt);
  const changes = new Map(all(records, "workstreams-change").map((one) => [one.id, one]));
  const decisions = new Map(all(records, "workstreams-decision").map((one) => [one.id, one]));
  const days = new Map<string, number[]>(), failed = new Map<string, number>();
  const failedIds = new Set([...changes.values()].map((one) => one.foundIn).filter(Boolean));
  for (const release of releases) {
    const repos: string[] = (release.versions ?? []).map((one: { repo: string }) => one.repo);
    for (const id of [...changes.values()].filter((one) => one.releaseId === release.id).map((one) => one.id)) {
      const said = ((changes.get(id)?.decisionIds ?? []) as string[]).map((d) => decisions.get(d)).filter((d) => d?.status === "ANSWERED" && d.decidedAt).map((d) => new Date(d.decidedAt).getTime());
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
