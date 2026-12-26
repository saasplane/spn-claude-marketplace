// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds.md § The map: where each kind may stand
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex rules place <kind> [--for <subject>]
//
// Where a new file of a kind goes, as a REAL path in this workspace: the kind's place with each placeholder derived from the workspace's
// own members, worlds and node kinds (`lib/workspace-places.ts`), and the subject put at its last placeholder. It is the second question
// of the one resolver, beside `rules show --path`, which says what a path is; this one says what path a new file takes. A kind states
// more than one place where it has more than one file (`workstream-order:report`). A kind with no place stated says so, and exits 1, so
// the agent asks or reads the owning chapter and does not guess. Where no workspace is found or a node of the kind does not exist, the
// stated place is printed with the reason it could not be derived.

import { UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { loadKinds, loadPlaceholders, placeOf } from "../../lib/file-kinds.ts";
import { folderExists, resolvePlace, rootOf } from "../../lib/workspace-places.ts";

export const describe = "where a new file of a kind goes, with the subject put into its place";
export const usage = "<kind>[:<place>] [--for <subject>]";

export function run(args: string[]): number {
  const words = readWords(args, { for: VALUE });
  if (words.paths.length !== 1) throw new UsageFault("takes one kind id: `rules place <kind>[:<place>] [--for <subject>]`.");
  const [id, name = ""] = words.paths[0].split(":");
  const kinds = loadKinds();
  const kind = kinds.find((one) => one.id === id);
  if (!kind) { console.log(`no kind is \`${id}\`; the kinds are ${kinds.map((one) => one.id).join(", ") || "none installed"}`); return 1; }
  const subject = words.value("for") ?? undefined;
  const template = placeOf(kind, subject, name);
  if (!template) {
    const named = (kind.places ?? []).filter((one) => one.name).map((one) => `${kind.id}:${one.name}`);
    console.log(name && kind.place ? `${kind.id} states no place named \`${name}\`${named.length ? `; it states ${named.join(", ")}` : ""}` : `${kind.id} states no place yet${kind.card === "needs a card" ? " (its card is still owed)" : ""}: ${kind.lives}`);
    return 1;
  }
  const root = rootOf(process.cwd());
  const real = root ? resolvePlace(placeOf(kind, undefined, name) ?? template, root, loadPlaceholders(), { cwd: process.cwd(), subject }) : null;
  if (!real) {
    console.log(template);
    console.log(`not derived: ${root ? `this workspace holds no node of the kind the place names` : "no workspace is found above here"}; the place is stated in the book`);
    console.log(`${kind.family}${kind.command ? `, written by ${kind.command}` : ""} · ${kind.lives}`);
    return 0;
  }
  console.log(real.path);
  console.log(`${kind.family}${kind.command ? `, written by ${kind.command}` : ""} · ${kind.lives}`);
  console.log(folderExists(real) ? "its folder exists" : "its folder does not exist yet");
  for (const line of [...real.chose, ...real.notes]) console.log(`  ${line}`);
  return 0;
}
