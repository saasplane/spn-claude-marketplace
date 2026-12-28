// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/07-operate.md § Runbooks — one construct for every recurring moment
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex runbook show <id|trigger>
//
// One runbook: its steps in order, each with its command or its rule, and what it is done when. The key is an id, or the words of a trigger
// that only one runbook has. It writes nothing; the page itself, with its why, sits at the path printed last.

import { UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { eventWorkspace } from "../../lib/payload.ts";
import { findRunbook, loadRunbooks, readChecklist } from "../../lib/runbooks.ts";

export const describe = "one runbook's steps, each with its command or rule, and its done-when";
export const usage = "<id|trigger>";

export function run(args: string[]): number {
  const words = readWords(args);
  if (words.paths.length !== 1) throw new UsageFault("takes one id or trigger.");
  const all = loadRunbooks();
  const one = findRunbook(all, words.paths[0]);
  if (!one) {
    console.log(`no one runbook is "${words.paths[0]}"; the ids are ${all.map((each) => each.id).join(", ") || "none installed"}`);
    return 1;
  }
  console.log(`${one.id} — ${one.title}  (${one.stage}, ${one.owner}${one.blocking ? ", blocking" : ""}${one.trust ? ", trust" : ""})`);
  console.log(`when: ${one.triggers.join(" · ")}`);
  const session = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim() || undefined;
  const root = eventWorkspace(process.cwd());
  const list = root ? readChecklist(root, session)[one.id] : undefined;
  one.steps.forEach((step, index) => {
    const mark = list?.steps[step.id];
    console.log(`${index + 1}. ${mark ? `[${mark.status}] ` : ""}${step.do}`);
    if (mark?.evidence) console.log(`     evidence: ${mark.evidence}`);
    if (mark?.words) console.log(`     waived: ${mark.words}`);
    if (step.command) console.log(`     run: ${step.command}`);
    if (step.rule) console.log(`     rule: ${step.rule}`);
  });
  console.log(`done when: ${[one.doneWhen.check && `check ${one.doneWhen.check}`, one.doneWhen.artifact].filter(Boolean).join("; ") || "no check reads it yet"}`);
  console.log(`page: ${one.file}`);
  return 0;
}
