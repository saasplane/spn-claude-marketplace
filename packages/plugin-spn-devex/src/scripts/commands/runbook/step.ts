// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/07-operate.md § Runbooks — one construct for every recurring moment
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex runbook step <id> <step|n> done|waive|na [--evidence "…"] [--words "…"]
//
// Marks one step of the window's checklist of a blocking runbook. The checklist is raised when the runbook's moment passes (every step open), and
// the stop hook ends no reply while a step is open. `done` takes its evidence, `waive` the developer's words, `na` the reason as evidence.

import { UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { eventWorkspace } from "../../lib/payload.ts";
import { markStep } from "../../lib/runbooks.ts";

export const describe = "mark a step of a blocking runbook's checklist done, waived or not applicable";
export const usage = "<id> <step|n> done|waive|na [--evidence \"…\"] [--words \"…\"]";

const STATUS = { done: "done", waive: "waived", na: "na" } as const;

export function run(args: string[]): number {
  const words = readWords(args, { evidence: VALUE, words: VALUE });
  if (words.paths.length !== 3) throw new UsageFault("takes a runbook id, a step and done, waive or na.");
  const [id, step, how] = words.paths;
  if (!Object.hasOwn(STATUS, how)) throw new UsageFault("the third word is done, waive or na.");
  const session = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim() || undefined;
  const root = eventWorkspace(process.cwd());
  if (!root || !session) { console.log("no window to keep a checklist in (run inside a Claude Code window in a workspace)."); return 1; }
  const refused = markStep(root, session, id, step, STATUS[how as keyof typeof STATUS], words.value("evidence"), words.value("words"));
  if (refused) { console.log(refused); return 1; }
  console.log(`${id} step ${step}: ${STATUS[how as keyof typeof STATUS]}`);
  return 0;
}
