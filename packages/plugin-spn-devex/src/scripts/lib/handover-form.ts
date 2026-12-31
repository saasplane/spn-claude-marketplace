// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/01-workspace/runbooks/handover.md § Message shape
// The runbook is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE HANDOVER OF A WORKSTREAM OF RECORDS: its lines, written by `workstream handover` and read back by the Stop hook, kept in one place so the two cannot differ.
// It opens on `handover · <workstream>`, which no other block does, so it is never taken for the nine-label block of an arc (042 alone), nor that block for this one.
//
//   called by: lib/record-lifecycle.ts (writes it), events/stop.ts (reads it)

/** The first line, which names the workstream by its number. */
export const HANDOVER_HEAD = /^handover · (\d+)\b/m;

/** The labels in their order. `decisions since` carries the day it counts from before its colon. */
export const RECORD_LABELS = ["open orders", "open decisions", "decided, and in no step", "running", "decisions since", "Standing directions", "pins", "live now", "continue", "do not touch"] as const;

const labelled = (label: string): RegExp => new RegExp(`^${label === "decisions since" ? "decisions since [^:\\n]+" : label}:(.*)$`, "m");

/** What the command writes on a line only the agent can say, until it is given. */
export const OWED_MARK = "(yours to add:";

/** Whether a fence body is the handover of a workstream of records, whole or not. */
export const isRecordHandover = (body: string): boolean => HANDOVER_HEAD.test(body);

/** The labels a records handover lacks, in order. */
export const missingLabels = (body: string): string[] => RECORD_LABELS.filter((label) => !labelled(label).test(body));

/** The two lines the agent owes that still say so, or say nothing. */
export const owedLines = (body: string): string[] =>
  ["continue", "do not touch"].filter((label) => { const said = labelled(label).exec(body)?.[1].trim(); return said !== undefined && (said === "" || said.startsWith(OWED_MARK)); });
