// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The loop — RULE.DEVEX.WORKSPACE.236, .777, .782 for a workstream of records
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// WHAT THE GATES READ OF A WORKSTREAM OF RECORDS, which has no folder, no arc and no go plan: which workstreams are open, which order covers a write, and whether a
// release is approved for a repository.
//
//   called by: checks/confirmed.ts, checks/test-run.ts, lib/window.ts, events/prompt.ts

import { type Order, claimHolds, ordersOf, readOrder } from "./order-records.ts";
import { all } from "./workstream-records.ts";

/** A workstream's records id is a digit string: its number. */
export const isRecordName = (name: string): boolean => /^\d+$/.test(name);

/** The open workstreams of the records. */
export const openRecordWorkstreams = (records: string): any[] => (all(records, "workstream") as any[]).filter((one) => one.status === "OPEN" && one.isActive !== false);

/** The open workstreams a window answers for: the ones it binds, or every open one where it binds none. */
export function windowRecordWorkstreams(records: string, bound: ReadonlySet<string>): string[] {
  const open = openRecordWorkstreams(records).map((one) => String(one.id));
  return bound.size ? open.filter((id) => bound.has(id)) : open;
}

/** The orders of these workstreams that are in use. */
export const ordersIn = (records: string, workstreams: readonly string[]): Order[] => workstreams.flatMap((ws) =>
  ordersOf(records, ws).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.isActive !== false));

/**
 * Whether a claimed order covers a write into a repository (RULE.DEVEX.WORKSPACE.782): it runs there under a claim that still holds, and it is this person's
 * where the person is known. An order is made from a change of answered decisions, so its claim is the go.
 */
export const claimedOrderCovers = (records: string, workstreams: readonly string[], repo: string, login: string | null, now: Date = new Date()): boolean =>
  ordersIn(records, workstreams).some((order) => order.repo === repo && order.status === "RUNNING" && claimHolds(order, now) && (login === null || order.runner === login));

/** Whether a release of an open workstream is APPROVED and holds work in the repository, or in any repository where none is named (RULE.DEVEX.WORKSPACE.777). */
export function approvedReleaseFor(records: string, repo: string | null): boolean {
  const open = new Set(openRecordWorkstreams(records).map((one) => String(one.id)));
  const approved = (all(records, "release") as any[]).filter((one) => one.status === "APPROVED" && one.isActive !== false && open.has(String(one.workstreamId)));
  if (!approved.length) return false;
  if (repo === null) return true;
  const changes = (all(records, "change") as any[]).filter((one) => approved.some((release) => release.id === one.releaseId));
  return ordersIn(records, [...open]).some((order) => order.repo === repo && changes.some((change) => change.id === order.changeId));
}
