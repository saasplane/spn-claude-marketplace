// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The commands
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A behaviour proved by hand stands in a report run as a record whose cause is `PROVED_BY_HAND` (F2.92). A refresh measures the repository again and writes a new run, and
// that measure knows nothing of a hand proof; this file carries each such record from the repository's newest earlier run into the new one, so a measured run never wipes it.

/** The cause a record stands under when a person proved the behaviour by hand; its short code is `HAND`. */
export const PROVED_BY_HAND = "PROVED_BY_HAND: a person proved the behaviour by hand";

/** The kind of the run source of a hand proof. */
export const MANUAL_SOURCE_KIND = "MANUAL";

type RunLike = { id?: string; repo: string; reportType: string; measuredAt: string; records: any[]; facts: Record<string, string> | null };

/** The records of the repository's newest earlier run of the family whose cause is `PROVED_BY_HAND`, newest line per record id. */
export function manualRecordsOf(held: readonly RunLike[], repo: string, family: string): { from: string | null; records: any[] } {
  const runs = held.filter((one) => one.repo === repo && one.reportType === family).sort((a, b) => String(a.measuredAt).localeCompare(String(b.measuredAt)));
  const byId = new Map<string, any>();
  let from: string | null = null;
  for (const run of runs)
    for (const record of run.records ?? [])
      if (typeof record.gap === "string" && record.gap.startsWith("PROVED_BY_HAND")) { byId.set(record.id, record); from = run.id ?? from; }
  return { from, records: [...byId.values()] };
}

/**
 * The new run with the hand proofs of the earlier runs carried in. A measured record of the same id is the measure's own and stays where the measure no longer finds the
 * behaviour wanting; a hand proof is never overwritten by a measured line of another source, so it is added unless a PROVED_BY_HAND record of that id is already there.
 * The run's `facts` say how many were carried and from which run.
 */
export function withManualProofs<T extends RunLike>(run: T, held: readonly RunLike[]): T {
  const { from, records } = manualRecordsOf(held, run.repo, run.reportType);
  const carried = records.filter((one) => !run.records.some((have) => have.id === one.id && String(have.gap).startsWith("PROVED_BY_HAND")));
  if (!carried.length) return run;
  const kept = run.records.filter((have) => !carried.some((one) => one.id === have.id));
  return { ...run, records: [...kept, ...carried], facts: { ...(run.facts ?? {}), manual: `${carried.length} behaviour(s) proved by hand, carried from ${from ?? "an earlier run"}` } };
}
