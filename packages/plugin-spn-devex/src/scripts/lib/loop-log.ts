// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Loop records
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The loop event stream: `.spndevex/.debug/telemetry/loop.jsonl`, one line for each event of the four steps, read, discuss, write and prove.
//
//   { ts, window, work, step, event, kind?, path?, outcome?, ms?, thing? }
//
// THE EVENTS BY STEP. read: kind-card, cited, reread, shown-file-uncited. discuss: marked, card-raised, panel-verdict, reply, file-change-table, decided-without-anchor, uncited-claim.
// write: note, verify (a commit's files: ok, noted, refused or not-checked), commit, review, fixed. prove: command-timing (a command's p50 and p95, lib/command-timing.ts), proof, ready-claimed, ready-refused, act-refused, push, pr-open, merge, release, serve-start, serve-stop, install.
//
// ONE FILE FOR EACH WRITER. `hooks.jsonl` is high volume and `loop.jsonl` is rare, so a merged file would rotate the rare lines away
// first. They share one envelope (`ts`, `window`, `work`, `step`) and `debug loop show` joins them by work or step.
// PATHS, KINDS AND COUNTS ONLY: never a file's content and never the developer's words. An append, so it costs under a millisecond, and
// a log past 20 MB is renamed `loop.1.jsonl` like the other logs; one previous file is kept, so a raw log covers a day or two and the weekly
// reading in the Insights dataset is the durable history. It writes only while telemetry is on, and never throws.
// AN ESCAPE comes only from `workstream correction write --step`, never from a guess.
//
//   called by: checks/file-kind.ts, checks/commit-verify.ts, events/closed.ts, events/stop.ts, events/pretooluse.ts, commands/workstream/correction.ts, lib/command-timing.ts

import { appendFileSync, renameSync, statSync } from "node:fs";
import { join } from "node:path";
import { WORKSTREAMS, WORKSTREAM_STATES } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { telemetryDir } from "../../../../plugin-support-lib/src/lib/timing.ts";

export type Step = "read" | "discuss" | "write" | "prove" | "escape";
export type LoopEvent = {
  step: Step;
  event: string;
  kind?: string;
  path?: string;
  outcome?: string;
  ms?: number;
  /** On a correction: which of the twelve things the agent manages the corrected act was on (lib/loop-things.ts). */
  thing?: string;
  /** A `command-timing` line: how many runs, and the 50th and 95th percentile of their ms. */
  count?: number;
  p50?: number;
  p95?: number;
};

/** An order file's path, read from the folder names the docs tree declares: the workstreams container, a lifecycle state, a workstream, an arc, and the order. */
const ORDER_PATH = new RegExp(`/${WORKSTREAMS}/(?:${WORKSTREAM_STATES.join("|")})/([^/]+)/notes/([^/]+)/orders/([^/]+?)(?:\\.md)?$`);

export const LOOP_LOG = "loop.jsonl";
/** The size past which the log is renamed, as the other logs are. */
export const ROTATE_AT = 20 * 1024 * 1024;

/** An order's brief in the dataset, read as `<workstream>#<order-id>`. */
const ORDER_BRIEF = /workstreams-order\/(([1-9]\d*)-[a-z0-9][a-z0-9-]*-O\d+)\/brief\.md$/;

/** The work's name for a line: `<workstream>/<arc>#<order>` read from an order file's path, else the empty string. */
export function workName(anchor: string | undefined): string {
  const brief = ORDER_BRIEF.exec(anchor ?? "");
  if (brief) return `${brief[2]}#${brief[1]}`;
  const found = ORDER_PATH.exec(anchor ?? "");
  return found ? `${found[1]}/${found[2]}#${found[3]}` : "";
}

/** Append one event. `window` is the session id and `work` the work context's name; neither is ever content. */
export function loopEvent(root: string | null, window: string | undefined, work: string, event: LoopEvent): void {
  try {
    const dir = telemetryDir(root);
    if (!dir) return;
    const file = join(dir, LOOP_LOG);
    try { if (statSync(file).size > ROTATE_AT) renameSync(file, join(dir, "loop.1.jsonl")); } catch { /* no log yet */ }
    appendFileSync(file, JSON.stringify({ ts: new Date().toISOString(), window: window ?? "", work, ...event }) + "\n");
  } catch { /* a line that cannot be written is a line missing, and nothing more */ }
}
