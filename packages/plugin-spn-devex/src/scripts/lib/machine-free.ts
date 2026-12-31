// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md (RULE.DEVEX.WORKSPACE.805)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Whether the developer has said the machine is free, so heavy runs may go side by side. Their words set it, and their next message ends it, since they are
// back: a message that says it again keeps it, and so does one sent while they are watching from elsewhere. Kept in `.spndevex/.debug/workspace/`, as it spans windows.
//
//   called by: events/prompt.ts (hears the words), checks/heavy-run.ts (reads it)

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { workspaceDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";

const FREE = /\b(?:the |my |this )?(?:machine|mac|laptop|computer)(?:'s|’s| is)(?: all| now| completely)? (?:free|yours|idle)\b|\b(?:i(?:'|’)?m|i am) not using (?:the|my|this) (?:machine|mac|laptop|computer)\b/i;
const NOT_FREE = /\b(?:not|never|isn(?:'|’)?t|if|when|once|until|unless|whether|is) (?:the |my |this )?(?:machine|mac|laptop|computer)\b|\bmachine (?:is not|isn(?:'|’)?t)\b/i;

const fileOf = (root: string): string => join(workspaceDir(root), "machine-free.json");

/** Whether a message says the machine is free now; a question or a condition about it does not. */
export const saysMachineFree = (text: string): boolean => FREE.test(text) && !NOT_FREE.test(text);

/** Reads one message of the developer's: their words set it, and any other message ends it, unless they are watching from elsewhere. Throws nothing. */
export function hearMachineFree(root: string, text: string, watching: boolean): void {
  try {
    if (saysMachineFree(text)) {
      mkdirSync(dirname(fileOf(root)), { recursive: true });
      writeFileSync(fileOf(root), `${JSON.stringify({ said: text.trim().slice(0, 80), at: new Date().toISOString() })}\n`);
    } else if (!watching) rmSync(fileOf(root), { force: true });
  } catch { /* a note that cannot be kept leaves the default: one heavy run at a time */ }
}

/** Whether the developer's words stand that the machine is free. A note that does not read is no. */
export function machineIsFree(root: string | null): boolean {
  if (!root) return false;
  try { return typeof JSON.parse(readFileSync(fileOf(root), "utf8")).said === "string"; } catch { return false; }
}
