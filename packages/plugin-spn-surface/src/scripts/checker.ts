// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The door the verify step opens in this plugin: a changed file in, the faults its checks find out. It runs the checks the write hook runs,
// each on the lines the change adds, and hands Surface code to the reader of the stack the repository declares.
import { existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { ChangedFile, Checked, CheckFinding } from "../../../plugin-support-lib/src/lib/checker.ts";
import { findingsOf } from "../../../plugin-support-lib/src/lib/checker.ts";
import { stackOf } from "../../../plugin-support-lib/src/lib/stack.ts";
import { CHECK as GUIDANCE } from "./checks/design-guidance.ts";
import { CHECK as WORDING } from "./checks/design-wording.ts";
import { CHECK as PRODUCT_NAME } from "./checks/product-name.ts";
import { CHECK as STORY_ORDER } from "./checks/story-order.ts";
import { isWebSource } from "./lib/node.ts";

/** Checks that read the added words alone, and the one that reads the whole file: the order of its stories. */
const WORDS = [GUIDANCE, WORDING, PRODUCT_NAME];

/** The notes of a stack's reader that the text after a change holds and the text before it did not. */
type Reader = { introduced?: (before: string | null, after: string) => Array<{ rule: string; line: number; text: string }> };

/** Whether a stack ships a reader. One that is there and does not load throws, so the step names this plugin as one that did not run. */
const ships = (stack: string): boolean =>
  basename(stack) === stack && existsSync(join(dirname(import.meta.dirname), "providers", stack, "scripts", "checks", "surface.ts"));

/** The faults a change brings to one file, or null where no check of this plugin reads its shape. */
export async function check(file: ChangedFile): Promise<Checked> {
  const found: CheckFinding[] = [];
  // The word checks read a few names out of any page, so a file they pass has not been checked: only the two below count as read.
  for (const one of WORDS) if (one.watched(file.path)) found.push(...findingsOf(one.name, one.run({ file_path: file.path, content: file.added })));
  let read = false;
  if (STORY_ORDER.watched(file.path)) {
    read = true;
    const was = file.before === null ? null : STORY_ORDER.run({ file_path: file.path, content: file.before });
    found.push(...findingsOf(STORY_ORDER.name, STORY_ORDER.run({ file_path: file.path, content: file.after }), { was }));
  }
  const stack = isWebSource(file.path) ? stackOf(file.path) : null;
  if (stack && ships(stack)) {
    // The path is composed from the declaration: a static import would be this file naming a stack.
    const reader: Reader = await import(`../providers/${stack}/scripts/checks/surface.ts`);
    if (typeof reader.introduced === "function") {
      read = true;
      for (const note of reader.introduced(file.before, file.after)) found.push({ check: note.rule, refuse: false, line: note.line, message: note.text });
    }
  }
  return read || found.length ? found : null;
}
