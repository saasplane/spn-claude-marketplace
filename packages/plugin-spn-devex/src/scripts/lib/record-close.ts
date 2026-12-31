// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md — RULE.DEVEX.WORKSPACE.483 and .778 for a workstream of records
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// WHAT A CLOSE OF A WORKSTREAM OF RECORDS DOES WITHOUT ARCS. The retrospective raises each pattern it finds as an OPEN suggestion, which the close gate then holds until
// it is decided. The full run a release was approved for is proved at its ship, so a commit of the work made after the newest ship is one no run proved.
//
//   called by: commands/workstream/close.ts

import { all } from "./workstream-records.ts";
import { ordersOf, readOrder } from "./order-records.ts";

/** Each repository whose newest commit for the work is later than the workstream's newest shipped release, one line each. */
export function staleShipFaults(records: string, workstream: string, commitOf: (repo: string) => { sha: string; at: string } | null): string[] {
  const shipped = (all(records, "release") as any[]).filter((one) => one.workstreamId === workstream && one.status === "SHIPPED" && one.shippedAt)
    .map((one) => String(one.shippedAt)).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
  if (!shipped) return [];
  const repos = new Set(ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one) => one !== null && one.isActive !== false && one.status !== "STOPPED").map((one) => one!.repo));
  return [...repos].flatMap((repo) => {
    const commit = commitOf(repo);
    return commit && Date.parse(commit.at) > Date.parse(shipped)
      ? [`${repo}'s commit ${commit.sha} at ${commit.at} came after the last release shipped, ${shipped}, so no full run proved it: open a fix change and ship it (RULE.DEVEX.WORKSPACE.778)`]
      : [];
  });
}
