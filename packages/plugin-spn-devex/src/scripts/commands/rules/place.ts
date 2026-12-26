// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds.md § The map: where each kind may stand
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex rules place <kind> [--for <subject>]
//
// Where a new file of a kind goes: the kind's place with the subject put at its last placeholder. It is the second question of the one
// resolver, beside `rules show --path`, which says what a path is; this one says what path a new file takes. A kind with no place stated
// says so, and exits 1, so the agent asks or reads the owning chapter and does not guess.

import { UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { loadKinds, placeOf } from "../../lib/file-kinds.ts";

export const describe = "where a new file of a kind goes, with the subject put into its place";
export const usage = "<kind> [--for <subject>]";

export function run(args: string[]): number {
  const words = readWords(args, { for: VALUE });
  if (words.paths.length !== 1) throw new UsageFault("takes one kind id: `rules place <kind> [--for <subject>]`.");
  const kinds = loadKinds();
  const kind = kinds.find((one) => one.id === words.paths[0]);
  if (!kind) { console.log(`no kind is \`${words.paths[0]}\`; the kinds are ${kinds.map((one) => one.id).join(", ") || "none installed"}`); return 1; }
  const place = placeOf(kind, words.value("for") ?? undefined);
  if (!place) { console.log(`${kind.id} states no place yet${kind.card === "needs a card" ? " (its card is still owed)" : ""}: ${kind.lives}`); return 1; }
  console.log(place);
  console.log(`${kind.family}${kind.command ? `, written by ${kind.command}` : ""} · ${kind.lives}`);
  return 0;
}
