// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The todo list of a workstream (RULE.DEVEX.WORKSPACE.813)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream todo <workstream>
//
// The one todo list of a workstream, read from its orders, their steps and its decisions: what is done, what runs, what waits and on what, and what was decided and no step
// carries. It writes nothing: a step is ticked by `order step done`, a line is added by `order step add`, and the order changes by `order after`.

import { UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { todoLines } from "../../lib/todo-list.ts";
import { workstreamOf, writer } from "../../lib/workstream-records.ts";

export const describe = "the one todo list of a workstream: its orders and steps in the order they run, what waits, and what was decided and no step carries";

export const usage = "<workstream>";

export function run(args: string[]): number {
  const words = readWords(args);
  const { records } = writer();
  const id = words.paths[0];
  if (!id || !workstreamOf(records, id)) throw new UsageFault("needs a workstream, as its dataset id.");
  console.log(todoLines(records, id).join("\n"));
  return 0;
}
