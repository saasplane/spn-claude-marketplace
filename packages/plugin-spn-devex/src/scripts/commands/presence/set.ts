// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A new window by presence
//           RULE.DEVEX.WORKSPACE.790, a command's name ends in an action: `presence set <state>`
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex presence set away|present|watching [--said "<words>"]
//
// Writes the `presence` node as AWAY, PRESENT or WATCHING, with the developer's words. It is the one writer of that node and writes no other.

import { resolve } from "node:path";
import { UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { workspaceRoot } from "../../../../../plugin-support-lib/src/lib/timing.ts";
import { type PresenceState, writeState } from "../../lib/presence.ts";

export const describe = "record that the developer is away, present or watching this session from elsewhere, with the words that said so";
export const usage = "away|present|watching [--said \"<words>\"]";

const STATES: Record<string, PresenceState> = { away: "AWAY", present: "PRESENT", watching: "WATCHING" };

export function run(args: string[]): number {
  const words = readWords(args, { said: VALUE });
  const [state, ...more] = words.paths;
  if (!state || more.length || !Object.hasOwn(STATES, state)) throw new UsageFault("takes one state: `presence set away|present|watching [--said \"<words>\"]`.");
  const root = workspaceRoot(resolve(process.env.SPN_WORKSPACE ?? process.cwd()));
  if (!root) throw new UsageFault("finds no workspace above this folder.");
  try { writeState(root, STATES[state], words.value("said")); }
  catch (error) { throw new UsageFault((error as Error).message); }
  console.log(`presence  ${STATES[state]}`);
  return 0;
}
