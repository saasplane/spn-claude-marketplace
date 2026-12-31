// The helper agents that have run on this machine, one line each, so a reader named for a review can be looked up (RULE.DEVEX.WORKSPACE.812). The subagent-stop
// event writes them and `order step done` reads them. A name with no record is said as a warning and never refused: the agent picks how a step is checked.
//
//   called by: events/subagentstop.ts (writes), commands/workstream/order.ts (reads)

import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const file = (root: string): string => join(root, ".spndevex", ".debug", "workspace", "agent-runs.jsonl");

export function noteAgentRun(root: string, agent: string, type: string): void {
  if (!type) return;
  try {
    mkdirSync(dirname(file(root)), { recursive: true });
    appendFileSync(file(root), `${JSON.stringify({ at: new Date().toISOString(), agent, type })}\n`);
  } catch { /* a run that cannot be recorded only makes a reader's name unread */ }
}

/** Whether an agent of this name has run here: a type, with or without its plugin's prefix. */
export function agentRan(root: string, name: string): boolean {
  try {
    return readFileSync(file(root), "utf8").split("\n").some((line) => {
      if (!line.trim()) return false;
      const type = String((JSON.parse(line) as { type?: unknown }).type ?? "");
      return type === name || type.endsWith(`:${name}`);
    });
  } catch { return false; }
}
