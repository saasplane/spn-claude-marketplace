// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream branches (RULE.DEVEX.WORKSPACE.314)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The records a hook reads: each workstream from the branch that holds it, or from `develop` once merged, by the reader `workstream status` uses, so the session start, the
// prompt and the turn's end never take an older copy beside another workstream for the work that is open.

import { recordsOf } from "./order-records.ts";
import { currentPerson } from "./person.ts";
import { everyWorkstream } from "./record-branch.ts";

const held = new Map<string, string | null>();

/** The records folder of a workspace as its branches hold it, resolved once for each run of a hook; the checkout's own files where git cannot answer, null with no dataset. */
export function heldRecords(root: string): string | null {
  const known = held.get(root);
  if (known !== undefined) return known;
  let records = recordsOf(root);
  try { if (records !== null) records = everyWorkstream(records, currentPerson(root) ?? ""); } catch { /* the checkout's own files */ }
  held.set(root, records);
  return records;
}
