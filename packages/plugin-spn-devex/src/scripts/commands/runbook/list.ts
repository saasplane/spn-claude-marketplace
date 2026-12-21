// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/07-operate.md § Runbooks — one construct for every recurring moment
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex runbook list [--json]
//
// Every runbook the installed plugins carry: id, title, stage and triggers, read from the heads of their pages. It writes nothing.

import { FLAG, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { loadRunbooks } from "../../lib/runbooks.ts";

export const describe = "every runbook the installed plugins carry: id, title, stage and triggers";
export const usage = "[--json]";

export function run(args: string[]): number {
  const words = readWords(args, { json: FLAG });
  if (words.paths.length) throw new UsageFault("takes no name.");
  const all = loadRunbooks();
  if (words.given("json")) {
    console.log(JSON.stringify(all.map(({ id, title, stage, owner, triggers }) => ({ id, title, stage, owner, triggers })), null, 2));
    return 0;
  }
  if (!all.length) { console.log("no runbooks in the installed plugins"); return 1; }
  const width = Math.max(...all.map((one) => one.id.length));
  for (const one of all) console.log(`${one.id.padEnd(width)}  ${one.stage.padEnd(8)}  ${one.title}\n${" ".repeat(width + 12)}when: ${one.triggers.join(" · ")}`);
  return 0;
}
