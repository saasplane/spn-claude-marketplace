// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Whose a workstream's worktree set is (F4.20). `spnutils workspace worktree add` opens `.worktrees/<nnn>-<subject>/`; the plugin records the login that works in it as
// `owner.json` beside it, so a teammate sees whose set it is and a sweep never removes another person's. Support's `worktree sweep` removes a merged, clean, idle set.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { writeWhole } from "./workstream.ts";

/** The set folder of a workstream: `.worktrees/<nnn>-<subject>/` under the workspace, the number padded to three. Null where the id is not `<number>-<subject>`. */
export function setOf(root: string, workstream: string): string | null {
  const made = /^(\d+)-(.+)$/.exec(workstream);
  return made ? join(root, ".worktrees", `${made[1].padStart(3, "0")}-${made[2]}`.toLowerCase()) : null;
}

/** The recorded owner of a set, or null where none is recorded. */
export function ownerOfSet(set: string): string | null {
  try { return JSON.parse(readFileSync(join(set, "owner.json"), "utf8")).login ?? null; } catch { return null; }
}

/** Records `login` as the set's owner; a fault where the set does not exist or another person holds it. */
export function recordOwner(set: string, login: string, at: Date): string | null {
  if (!existsSync(set)) return `finds no worktree set at ${set}; open it with \`spnutils workspace worktree add <number>\`.`;
  const held = ownerOfSet(set);
  if (held !== null && held !== login) return `the set is ${held}'s; ${login} works on feat/<nnn>-<subject>-${login} in a set of their own.`;
  writeWhole(join(set, "owner.json"), `${JSON.stringify({ login, at: at.toISOString() }, null, 2)}\n`);
  return null;
}

/** A fault, or null: a sweep of the set is its owner's, or anyone's where no owner is recorded. */
export function sweepFault(set: string, login: string): string | null {
  const held = ownerOfSet(set);
  return held !== null && held !== login ? `the set is ${held}'s to sweep, not ${login}'s.` : null;
}
