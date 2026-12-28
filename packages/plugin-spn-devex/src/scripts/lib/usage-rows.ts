// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md § Goals, sources and the time ledger (RULE.DEVEX.FUNCTION.122 and RULE.DEVEX.FUNCTION.123)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The rows of `DVX.WORK` and `DVX.DELIVERY` that the shared workstreams dataset answers: the `usage.jsonl` of every order and workstream, summed by day,
// workstream and stage, and the lead time and failed releases of the shipped releases. Raw telemetry stays on the machine; only these summaries are shared.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { LEDGER_METRICS, LEDGER_NONE, LEDGER_STAGES, type LedgerRow } from "./work-ledger.ts";
import { readUsage, usageFiles } from "./order-records.ts";

const [, AGENT_MINUTES, TOKENS, COST] = LEDGER_METRICS;

/** The workstream a dataset id names, as the ledger keys it: its number (`51-cloud` is `51`). */
export const numberOf = (id: string): string => String(Number(id.split("-")[0]));

/** The ledger rows of the dataset's usage lines; a stage outside the source's set counts as `NONE`. */
export function datasetWorkRows(records: string): LedgerRow[] {
  const sums = new Map<string, LedgerRow>();
  const add = (metric: string, day: string, workstream: string, stage: string, value: number): void => {
    const key = `${metric}|${day}|${workstream}|${stage}`;
    const held = sums.get(key);
    if (held) held.value += value; else sums.set(key, { metricCode: metric, value, dimensions: { DAY: day, WORKSTREAM: workstream, STAGE: stage }, labels: null });
  };
  for (const { file, workstream } of usageFiles(records)) {
    for (const one of readUsage(file)) {
      const stage = (LEDGER_STAGES as readonly string[]).includes(one.stage) ? one.stage : LEDGER_NONE;
      const ws = numberOf(workstream);
      add(AGENT_MINUTES, one.day, ws, stage, one.agentHours * 60);
      add(TOKENS, one.day, ws, stage, one.tokensIn + one.tokensOut);
      if (typeof one.cost === "number") add(COST, one.day, ws, stage, one.cost);
    }
  }
  return [...sums.values()];
}

/** The workstream numbers the dataset holds, so a machine's ledger rows for them are not counted twice. */
export function datasetWorkstreams(records: string): Set<string> {
  try { return new Set(readdirSync(join(records, "workstreams-workstream")).filter((name) => name.endsWith(".json")).map((name) => numberOf(name.slice(0, -5)))); } catch { return new Set(); }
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
